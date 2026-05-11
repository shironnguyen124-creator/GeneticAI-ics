from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from google import genai           
from google.genai import types 
import mph
import json
import re
import os
import time

app = Flask(__name__)
CORS(app) 

# 1. Cấu hình Google Gemini (Sử dụng SDK mới nhất)
API_KEY = "AIzaSyDW4WBZHKvpgZtS2SGL7lK0RRc7hUmINOU"
client_gemini = genai.Client(api_key=API_KEY)

instruction = """
Bạn là trợ lý điều khiển mô phỏng COMSOL. 
Nhiệm vụ của bạn là đọc yêu cầu người dùng và trích xuất các tham số dưới dạng JSON.

Các tham số cần trích xuất (nếu có):
- 'current': Dòng điện (Ampe)
- 'turns': Số vòng dây (số nguyên)
- 'conductivity': Độ dẫn điện (S/m)
- 'area': Tiết diện dây (mm2)

Quy tắc:
1. Chỉ trả về 1 chuỗi JSON duy nhất. Không giải thích.
2. Nếu không có tham số nào, trả về {}
Ví dụ: {"current": 10, "turns": 200, "conductivity": 58000000, "area": 0.5}
"""

# 2. Cấu hình đường dẫn
MODEL_PATH = r"C:\Users\admin\OneDrive\Desktop\PTW\no_specimen.mph" 
EXPORT_FOLDER = r"C:\Users\admin\OneDrive\Desktop\PTW\exports"

if not os.path.exists(EXPORT_FOLDER):
    os.makedirs(EXPORT_FOLDER)

# Khởi tạo COMSOL
client_comsol = None
model_comsol = None

def get_comsol():
    global client_comsol, model_comsol
    if client_comsol is None:
        try:
            print("Đang khởi động COMSOL Server...")
            client_comsol = mph.start()
            model_comsol = client_comsol.load(MODEL_PATH)
            print("Đã tải xong file MPH.")
        except Exception as e:
            print(f"Lỗi khởi động COMSOL: {e}")
    return model_comsol

# Route để tải file về React
@app.route('/download/<filename>')
def download_file(filename):
    return send_from_directory(EXPORT_FOLDER, filename, as_attachment=True)

# 3. API xử lý Chat chính
@app.route('/chat', methods=['POST'])
def chat():
    data = request.json
    user_message = data.get("message")

    try:
        # BƯỚC A: Gửi tin nhắn cho Gemini
        response = client_gemini.models.generate_content(
            model='gemini-2.5-flash',
            config=types.GenerateContentConfig(system_instruction=instruction),
            contents=user_message
        )
        
        # Trích xuất JSON từ phản hồi của AI
        json_match = re.search(r'\{.*\}', response.text, re.DOTALL)
        if not json_match:
            return jsonify({"reply": "Tôi chưa hiểu tham số bạn muốn chỉnh. Hãy thử nói: 'Đặt dòng điện 5A, 100 vòng dây'"})
        
        params = json.loads(json_match.group())

        # BƯỚC B: Cập nhật vào COMSOL
        comsol = get_comsol()
        if not comsol:
            return jsonify({"reply": "Lỗi: Không thể kết nối với COMSOL."}), 500

        # Truy cập các Feature (Coil 1 và Coil 2)
        # Giả sử Tag là 'coil1' và 'coil2'. Nếu lỗi, hãy kiểm tra lại Tag trong COMSOL.
        coil1 = comsol.java.component('comp1').physics('mf').feature('coil1')
        coil2 = comsol.java.component('comp1').physics('mf').feature('coil2')
        
        log_changes = []

        if 'current' in params:
            val = f"{params['current']}[A]"
            coil1.set('ICoil', val)
            coil2.set('ICoil', val)
            log_changes.append(f"Dòng điện -> {params['current']}A")

        if 'turns' in params:
            val = str(params['turns'])
            coil1.set('N', val)
            coil2.set('N', val)
            log_changes.append(f"Số vòng dây -> {params['turns']}")

        if 'conductivity' in params:
            val = f"{params['conductivity']}[S/m]"
            coil1.set('sigma', val)
            coil2.set('sigma', val)
            log_changes.append(f"Độ dẫn điện -> {params['conductivity']} S/m")

        if 'area' in params:
            val = f"{params['area']}[mm^2]"
            coil1.set('A', val)
            coil2.set('A', val)
            log_changes.append(f"Tiết diện dây -> {params['area']} mm²")

        # BƯỚC C: Lưu file mới để tải về
        if log_changes:
            timestamp = int(time.time())
            new_filename = f"sim_result_{timestamp}.mph"
            new_file_path = os.path.join(EXPORT_FOLDER, new_filename)
            
            comsol.save(new_file_path)
            
            download_url = f"http://localhost:5000/download/{new_filename}"
            reply = "🚀 Hệ thống đã sẵn sàng: " + ", ".join(log_changes)
            
            return jsonify({
                "reply": reply,
                "parameters": params,
                "downloadUrl": download_url,
                "fileName": new_filename
            })
        else:
            return jsonify({"reply": "Tôi nghe rồi, nhưng chưa thấy tham số nào để thay đổi."})

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"reply": "Xin lỗi, hệ thống gặp trục trặc.", "error": str(e)}), 500

if __name__ == '__main__':
    # Khởi động sẵn COMSOL khi chạy Server để lần chat đầu tiên không bị chậm
    get_comsol()
    app.run(port=5000, debug=True)