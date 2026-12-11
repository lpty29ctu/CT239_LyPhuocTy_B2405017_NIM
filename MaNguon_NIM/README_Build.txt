====================================================================
MÃ NGUỒN TRÒ CHƠI NIM (CT239) - HƯỚNG DẪN CHẠY VÀ ĐÓNG GÓI LẠI
====================================================================

1. CẤU TRÚC THƯ MỤC MÃ NGUỒN
- main.py         : Điểm khởi chạy ứng dụng Desktop (Python + Eel), tự dò trình duyệt
                    đa máy (Chrome -> Edge -> Default) và lưu/tải nim_save.json.
- main.spec       : Cấu hình đóng gói PyInstaller (--onefile, window mode, icon).
- NIM.py          : Phiên bản Console ban đầu dùng kiểm chứng thuật toán Nim-sum.
- GiaoDien/       : Giao diện HTML/CSS/JS (index.html, style.css, script.js, logo.ico).
- requirements.txt: Danh sách thư viện Python cần thiết.

2. CHẠY TRỰC TIẾP TỪ MÃ NGUỒN (WINDOWS / MACOS / LINUX)
   python -m venv .venv
   # Windows:
   .\.venv\Scripts\activate
   # macOS/Linux:
   # source .venv/bin/activate
   pip install -r requirements.txt
   python main.py

3. ĐÓNG GÓI LẠI THÀNH FILE CHẠY ĐỘC LẬP (NIM.exe)
   pyinstaller --noconfirm --clean main.spec
   -> File thực thi nằm tại thư mục dist\NIM.exe (trên Windows).
====================================================================
