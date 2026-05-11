# main.py — viết lại hoàn chỉnh

import threading
import torch
from efficient_kan import KAN
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from concurrent.futures import ThreadPoolExecutor
import socketio
import mph
import base64
import os
from model_loader import load_model
from model_forward import predict_points
from training import run_training
import uvicorn

# ✅ Tạo FastAPI và Socket.IO RIÊNG BIỆT
app = FastAPI()
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")

# ✅ Mount socketio tại /socket.io/ thay vì /
# FastAPI xử lý /train, /stop, /process bình thường
# Socket.IO xử lý /socket.io/... riêng
socket_app = socketio.ASGIApp(sio, other_asgi_app=app)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Đang khởi động COMSOL Client ngầm...")
client = mph.start() 

# 1. Cập nhật Class nhận dữ liệu
class ImageRequest(BaseModel):
    filePath: str
    turns: str    # Số vòng dây
    current: str  # Dòng điện
    radius: str   # Bán kính (cm)
    height: str   # Chiều cao (cm)

from pathlib import Path

@app.post("/get-simulation-image")
async def get_image(request: ImageRequest):
    model = None
    try:
        file_path = str(Path(request.filePath).resolve())
        if not os.path.exists(file_path):
            return {"error": f"Không tìm thấy file: {file_path}"}

        print(f"🚀 Loading model: {file_path}")
        model = client.load(file_path)

        # 1. Cập nhật tham số
        print("⚙️ Setting parameters...")
        param_obj = model.java.param()
        param_obj.set('N', str(request.turns))
        param_obj.set('I', f"{request.current}[A]")
        param_obj.set('r_sol', f"{request.radius}[cm]")
        param_obj.set('h_sol', f"{request.height}[cm]")

        # 2. Tính toán
        print("⚡ Solving...")
        study_tags = list(model.java.study().tags())
        if not study_tags:
            return {"error": "File .mph không có Study để chạy."}
        model.java.study(study_tags[0]).run()

        print("🖼️ Exporting image...")
        result_obj = model.java.result()
        plot_tags = list(result_obj.tags())
        if not plot_tags:
            return {"error": "Không tìm thấy Plot Group nào để xuất ảnh."}

        export_tag = "temp_web_export"
        existing_exports = list(result_obj.export().tags())
        
        if export_tag not in existing_exports:
            result_obj.export().create(export_tag, "Image")
        
        temp_filename = os.path.abspath("temp_output.png")
        img_export = result_obj.export(export_tag)
        
        img_export.set("filename", temp_filename)
        
        # Thử gán plot group
        try:
            img_export.set("plotgroup", plot_tags[0]) 
        except:
            try:
                img_export.set("    ", plot_tags[0])
            except Exception as e:
                return {"error": f"Không thể gán Plot Group: {str(e)}"}

        img_export.set("imagetype", "png")
        
        print(f"📸 Rendering image...")
        img_export.run()

        # Đọc file ảnh vừa tạo và chuyển sang Base64 để gửi về React
        with open(temp_filename, "rb") as image_file:
            encoded_string = base64.b64encode(image_file.read()).decode('utf-8')
        
        return {"image": encoded_string}

    except Exception as e:
        print(f"❌ Lỗi trong get_image: {e}")
        return {"error": str(e)}
    
    finally:
        # Giải phóng model để tránh tràn RAM
        if model:
            print("🧹 Đóng model COMSOL...")
            # model.remove() # Tùy vào phiên bản mph, thường dùng để giải phóng bộ nhớ

# ===== Socket.IO events =====
@sio.event
async def connect(sid, environ):
    print(f"Client connected: {sid}")
# ... các phần còn lại giữ nguyên

# ===== Socket.IO events =====
@sio.event
async def connect(sid, environ):
    print(f"Client connected: {sid}")

@sio.event
async def disconnect(sid):
    print(f"Client disconnected: {sid}")

@sio.event
async def training_data(sid, data):
    print(f"Relaying data for epoch {data.get('epoch')}")
    await sio.emit("training_data", data,skip_sid=sid)

# ===== Model =====
model, device = load_model(r'C:\Users\admin\OneDrive\Desktop\PTW\non-mu_kan-48-48-g10_latin-epoch7000_BEST_epoch6855.pt')

# ===== Routes =====
class DataInput(BaseModel):
    x: float
    y: float

@app.post("/process")
async def process(data: DataInput):
    with torch.no_grad():
        az = predict_points(model, device=device, x=data.x, y=data.y)
    return {"result": az}

stop_event = threading.Event()
executor   = ThreadPoolExecutor(max_workers=1)

class TrainConfig(BaseModel):
    max_epochs:   int
    lbfgs_epochs: int
    hidden_size:  int
    grid_size:    int
    lr_lbfgs:     float
    n_interior:   int
    n_boundary:   int
    optimizer:    str
    use_lbfgs:    bool
    device:       str

@app.post("/train")
async def train(config: TrainConfig):
    print("--- DỮ LIỆU NHẬN TỪ FRONT-END ---")
    print(config.dict()) 
    global executor
    stop_event.clear()
    executor = ThreadPoolExecutor(max_workers=1)
    executor.submit(run_training_safe, config, stop_event)
    return {"status": "started"}

@app.post("/stop")
async def stop():
    stop_event.set()
    return {"status": "stopping"}

from concurrent.futures import ThreadPoolExecutor
import traceback

def run_training_safe(config, stop_event):
    try:
        run_training(config, stop_event)
    except Exception as e:
        print(f"❌ Training crashed: {e}")
        traceback.print_exc()

if __name__ == "__main__":
    uvicorn.run(socket_app, host="0.0.0.0", port=8000)