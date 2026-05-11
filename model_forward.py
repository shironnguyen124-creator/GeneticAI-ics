import torch
import numpy as np
from pina import LabelTensor

def predict_grid(model, device, nx=100, ny=100, scale=3.77e-4):
    x_p = np.linspace(0, 2, nx)
    y_p = np.linspace(0, 2, ny)
    X_p, Y_p = np.meshgrid(x_p, y_p, indexing="xy")

    XY_p = LabelTensor(
        torch.tensor(
            np.stack([X_p.flatten(), Y_p.flatten()], axis=1),
            dtype=torch.float32
        ),
        labels=["x", "y"]
    ).to(next(model.parameters()).to(device))

    model.eval()
    with torch.no_grad():
        A_pred = model(XY_p)

    return {
        "x": X_p.flatten(),
        "y": Y_p.flatten(),
        "Az":A_pred.cpu().numpy().flatten() * scale
    }

def predict_points(model, device, x, y, scale=3.77e-4):
    xy = torch.tensor([[x, y]], dtype=torch.float32).to(device)
    XY_pa = LabelTensor(xy, labels=["x", "y"])  # chỉ nhận tensor + labels

    with torch.no_grad():
        A_pred = model(XY_pa)

    return float(A_pred.cpu().numpy().flatten()[0] * scale)