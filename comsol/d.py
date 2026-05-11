import mph

# Khởi động và tải file
client = mph.start()
model = client.load(r'C:\Users\admin\OneDrive\Desktop\PTW\file_cua_ban.mph')

try:
    # Truy cập vào Coil 1 (thay 'coil1' bằng Tag thật của bạn nếu khác)
    coil1 = model.java.component('comp1').physics('mf').feature('coil1')

    # 1. Chỉnh Number of turns (Số vòng dây)
    # Tên biến thường là 'N'
    coil1.set('N', '200')

    # 2. Chỉnh Coil wire cross-section area (Tiết diện dây)
    # Tên biến thường là 'A'
    coil1.set('A', '0.5[mm^2]')

    # 3. Chỉnh Coil conductivity (Độ dẫn điện)
    # Lưu ý: Để chỉnh được cái này, mục "Electrical conductivity" 
    # trong COMSOL phải được chọn là "User defined" (không phải From material)
    # Ta có thể ép kiểu nó sang User Defined bằng code:
    coil1.set('conductionModel', 'homogenizedMultiTurn') # Đảm bảo đúng mode
    coil1.set('sigma', '5.8e7[S/m]') # Ví dụ độ dẫn của đồng

    # Tương tự cho Coil 2
    coil2 = model.java.component('comp1').physics('mf').feature('coil2')
    coil2.set('N', '150')
    coil2.set('A', '1.0[mm^2]')
    coil2.set('sigma', '5.8e7[S/m]')

    print("Cập nhật thành công các thông số chuyên sâu.")

    # Lưu file
    model.save(r'C:\Users\admin\OneDrive\Desktop\PTW\file_cap_nhat.mph')

except Exception as e:
    print(f"Lỗi: {e}")