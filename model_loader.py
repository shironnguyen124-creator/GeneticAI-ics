import torch
import torch.nn as nn
from efficient_kan import KAN
from pina import LabelTensor

class KANWrapper(nn.Module):
    def __init__(self, kan_model):
        super().__init__()
        self.kan = kan_model

    def forward(self, x):
        x_tensor = x.tensor if hasattr(x, "tensor") else x
        out = self.kan(x_tensor)
        return LabelTensor(out, labels=["A"])

def load_model(checkpoint_path: str, device=None):
    if device is None:
        device = "cuda" if torch.cuda.is_available() else "cpu"
    
    kan_core = KAN(layers_hidden=[2, 48, 48, 1], grid_size=10, spline_order=3)
    model = KANWrapper(kan_core)
    
    checkpoint = torch.load(checkpoint_path, map_location=device)
    model.load_state_dict(checkpoint["model_state_dict"])
    model.eval()
    model.to(device)
    return model, device