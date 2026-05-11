import torch
import threading
import io as io_bytes
import base64
import matplotlib
matplotlib.use("Agg")  # ← Bắt buộc khi dùng matplotlib không có màn hình (server)
import matplotlib.pyplot as plt
import numpy as np
import socketio

from pina import Trainer, Condition
from pina.problem import SpatialProblem
from pina.operator import grad
from pina.solver import PINN
from pina.domain import CartesianDomain
from pina.equation import Equation, FixedValue
from pina.callback.refinement.r3_refinement import R3Refinement
from pina import LabelTensor
from efficient_kan import KAN
from lightning.pytorch.loggers import CSVLogger
from lightning.pytorch.callbacks import ModelCheckpoint, Callback
from tqdm import tqdm
import torch.nn as nn
import torch.optim as optim

import matplotlib.pyplot as plt
import io as io_bytes
import base64
import socketio
from pina import LabelTensor
from lightning.pytorch.callbacks import Callback
import time

class WebSocketCallback(Callback):
    def __init__(self, server_url="http://localhost:8000", solver_ref=None,phase="Adam"):
        self.solver_ref = solver_ref
        self.phase = phase
        self.sio = socketio.Client()
        self.global_epochs= 0
        self.global_maxepochs = 0
        
        for attempt in range(5):
            try:
                self.sio.connect(server_url)
                print(f"✅ Connected to {server_url}")
                break
            except Exception as e:
                print(f"⚠️ Attempt {attempt+1} failed: {e}")
                time.sleep(1)

    def set_total_epochs(self, total):
        self.global_maxepochs = total

    def _render_physics_plots(self, solver):
        device = next(solver.model.parameters()).device
        N = 60
        x = np.linspace(0, 2, N)
        y = np.linspace(0, 2, N)
        XX, YY = np.meshgrid(x, y)
        
        pts = torch.tensor(
            np.stack([XX.ravel(), YY.ravel()], axis=1),
            dtype=torch.float32, device=device, requires_grad=True
        )
        lbl_pts = LabelTensor(pts, labels=["x", "y"])
        solver.model.eval()
    
        A = solver.model(lbl_pts)
        grad_A = torch.autograd.grad(A.sum(), pts, create_graph=False)[0]
    
        Bx = grad_A[:, 1].detach().cpu().numpy().reshape(N, N)
        By = -grad_A[:, 0].detach().cpu().numpy().reshape(N, N)
        A_vals = A.tensor.detach().cpu().numpy().reshape(N, N)
        B_mag = np.sqrt(Bx**2 + By**2)
    
        # Subsample quiver để nhẹ hơn
        skip = 4
        xs = XX[::skip, ::skip]
        ys = YY[::skip, ::skip]
        bx_s = Bx[::skip, ::skip]
        by_s = By[::skip, ::skip]
    
        return {
            "grid": {
                "x": x.tolist(),           # 1D (N,)
                "y": y.tolist(),           # 1D (N,)
                "A":  A_vals.tolist(),     # 2D (N, N)
                "B_mag": B_mag.tolist(),   # 2D (N, N)
                "quiver": {                # vector field thưa
                    "x":  xs.ravel().tolist(),
                    "y":  ys.ravel().tolist(),
                    "bx": bx_s.ravel().tolist(),
                    "by": by_s.ravel().tolist(),
                }
            }
        }


    

    def on_train_epoch_end(self, trainer, pl_module):

        metrics = trainer.callback_metrics
        epoch = trainer.current_epoch
        max_epochs = trainer.max_epochs

        def to_float(x):
            return float(x.detach().cpu().item()) if x is not None else 0

        data = {
            "epoch": epoch,
            "global_epoch": self.global_epochs, # 🔥 quan trọng
            "total_epochs": self.global_maxepochs, # Đổi từ max_epoch thành total_epochs cho rõ ràng
            "max_epochs": self.global_maxepochs,   # Gửi cả key này để đề phòng Frontend dùng nó
            "pde_loss": to_float(metrics.get("pde_loss")),
            "bc_loss": (
                to_float(metrics.get("bc_left_loss")) +
                to_float(metrics.get("bc_right_loss")) +
                to_float(metrics.get("bc_top_loss")) +
                to_float(metrics.get("bc_bottom_loss"))
            ),
            "phase": self.phase
        }

        if epoch % 10 == 0 and self.solver_ref is not None:
            try:
                plots = self._render_physics_plots(self.solver_ref)
                data.update(plots)  
            except Exception as e:
                print(f"⚠️ Lỗi render: {e}")

        if self.sio.connected:
            self.sio.emit("training_data", data)

        self.global_epochs += 1


class TqdmProgressBar(Callback):
    def on_train_start(self, trainer, pl_module):
        self.pbar = tqdm(total=trainer.max_epochs, desc="Training", unit="epoch", colour="green")

    def on_train_epoch_end(self, trainer, pl_module):
        loss = trainer.callback_metrics.get("train_loss", 0)
        self.pbar.set_postfix({"loss": f"{loss:.6f}"})
        self.pbar.update(1)

    def on_train_end(self, trainer, pl_module):
        self.pbar.close()


def smooth_box(x, a, b, k=120):
    return 0.5 * (torch.tanh(k * (x - a)) - torch.tanh(k * (x - b)))


def J_theta(input_):
    x = input_.extract(["x"])
    y = input_.extract(["y"])
    x0, y0 = 1.0, 1.0
    height, thickness, gap = 0.25, 0.05, 0.25
    y1, y2 = y0 - height / 2, y0 + height / 2
    x_left1  = x0 - (gap / 2 + thickness)
    x_left2  = x0 - gap / 2
    x_right1 = x0 + gap / 2
    x_right2 = x0 + (gap / 2 + thickness)
    J0 = 1.0 / (thickness * height)
    inside_y = smooth_box(y, y1, y2)
    right = smooth_box(x, x_right1, x_right2)
    left  = smooth_box(x, x_left1,  x_left2)
    return J0 * (right - left) * inside_y * 1.01


def maxwell_pde(input_, output_):
    A_xx = grad(grad(output_, input_, components=["A"], d=["x"]), input_, d=["x"])
    A_yy = grad(grad(output_, input_, components=["A"], d=["y"]), input_, d=["y"])
    return -(1.0) * (A_xx + A_yy) - J_theta(input_)


class CoilMagnetic2D(SpatialProblem):
    output_variables = ["A"]
    spatial_domain = CartesianDomain({"x": [0.0, 2.0], "y": [0.0, 2.0]})
    domains = {
        "interior": CartesianDomain({"x": [0.0, 2.0], "y": [0.0, 2.0]}),
        "left":     CartesianDomain({"x": 0.0,        "y": [0.0, 2.0]}),
        "right":    CartesianDomain({"x": 2.0,        "y": [0.0, 2.0]}),
        "bottom":   CartesianDomain({"x": [0.0, 2.0], "y": 0.0}),
        "top":      CartesianDomain({"x": [0.0, 2.0], "y": 2.0}),
    }
    conditions = {
        "pde":      Condition(domain="interior", equation=Equation(maxwell_pde)),
        "bc_left":  Condition(domain="left",     equation=FixedValue(0.0)),
        "bc_right": Condition(domain="right",    equation=FixedValue(0.0)),
        "bc_bottom":Condition(domain="bottom",   equation=FixedValue(0.0)),
        "bc_top":   Condition(domain="top",      equation=FixedValue(0.0)),
    }


class KANWrapper(nn.Module):
    def __init__(self, kan_model):
        super().__init__()
        self.kan = kan_model

    def forward(self, x):
        x_tensor = x.tensor if hasattr(x, "tensor") else x
        out = self.kan(x_tensor)
        return LabelTensor(out, labels=["A"])

def run_training(config, stop_event: threading.Event):
    torch.set_float32_matmul_precision("high")

    if config.device == "cuda" and torch.cuda.is_available():
        torch.cuda.init()
        torch.cuda.set_device(0)
        dummy = torch.zeros(1).cuda()
        del dummy

    problem = CoilMagnetic2D()
    problem.discretise_domain(n=config.n_interior, mode="latin", domains=["interior"])
    for side in ["left", "right", "bottom", "top"]:
        problem.discretise_domain(n=config.n_boundary, mode="latin", domains=[side])

    kan_core = KAN(
        layers_hidden=[2, config.hidden_size, config.hidden_size, 1],
        grid_size=config.grid_size,
        spline_order=3,
    )

    model = KANWrapper(kan_core)
    solver = PINN(problem, model)

    if config.optimizer == "adam":
        solver._optimizer = optim.Adam(solver.model.parameters(), lr=1e-3)

    elif config.optimizer == "adamw":
        solver._optimizer = optim.AdamW(solver.model.parameters(), lr=1e-3)

    elif config.optimizer == "sgd":
        solver._optimizer = optim.SGD(solver.model.parameters(), lr=1e-3, momentum=0.9)

    elif config.optimizer == "rmsprop":
        solver._optimizer = optim.RMSprop(solver.model.parameters(), lr=1e-3)


    # Truyền solver vào callback để render heatmap
    ws_cb = WebSocketCallback(server_url="http://localhost:8000", solver_ref=solver,phase="None")
    total_epochs = config.max_epochs + config.lbfgs_epochs
    if config.use_lbfgs:
        total_epochs = config.max_epochs + config.lbfgs_epochs
    else:
        total_epochs = config.max_epochs

    ws_cb.set_total_epochs(total_epochs)

    class StopCallback(Callback):
        def on_train_epoch_end(self, trainer, pl_module):
            if stop_event.is_set():
                print("⛔ Nhận lệnh dừng training!")
                trainer.should_stop = True  # ← cách đúng để dừng Trainer

    accelerator = "gpu" if config.device == "cuda" else "cpu"
    devices     = 1 if config.device == "cuda" else "auto"
    logger      = CSVLogger("logs", name="adam")
    ws_cb.phase = config.optimizer
    trainer = Trainer(
        solver,
        max_epochs=config.max_epochs,
        accelerator=accelerator,
        devices=devices,
        logger=logger,
        callbacks=[
            R3Refinement(sample_every=2500, condition_to_update=["pde"]),
            TqdmProgressBar(),
            ws_cb,
            StopCallback(),
        ],
    )
    trainer.train()

    if stop_event.is_set():
        print("Training bị dừng sớm, bỏ qua L-BFGS.")
        return

    if config.use_lbfgs:
        ws_cb.phase ="L-BFGS"
        print("Switching to L-BFGS...")
        solver._optimizer = torch.optim.LBFGS(
            solver.model.parameters(),
            lr=config.lr_lbfgs,
            max_iter=20,
            line_search_fn="strong_wolfe",
        )
        logger_lbfgs   = CSVLogger("logs", name="L_BFGS")
        checkpoint_lbfgs = ModelCheckpoint(
            dirpath="checkpoints_lbfgs",
            filename="best_lbfgs",
            monitor="train_loss",
            mode="min",
            save_top_k=1,
        )
        trainer_lbfgs = Trainer(
            solver,
            max_epochs=config.lbfgs_epochs,
            logger=logger_lbfgs,
            accelerator=accelerator,
            devices=devices,
            callbacks=[checkpoint_lbfgs, StopCallback(),ws_cb],
            
        )
        trainer_lbfgs.train()

        torch.save({"model_state_dict": solver.model.state_dict()}, "model_LAST.pt")
        if checkpoint_lbfgs.best_model_path:
            ckpt = torch.load(checkpoint_lbfgs.best_model_path)
            best_epoch = ckpt.get("epoch", "N/A")
            solver.load_state_dict(ckpt["state_dict"])
            torch.save({"model_state_dict": solver.model.state_dict()}, f"model_BEST_epoch{best_epoch}.pt")