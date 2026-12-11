import json
import os
import shutil
import sys
import eel
import eel.chrome
import eel.edge


def get_resource_dir():
    """Trả về đường dẫn thư mục chứa tài nguyên GiaoDien (tương thích PyInstaller onefile)."""
    if getattr(sys, 'frozen', False) and hasattr(sys, '_MEIPASS'):
        base_dir = sys._MEIPASS
    else:
        base_dir = os.path.dirname(os.path.abspath(__file__))
    return os.path.join(base_dir, 'GiaoDien')


def get_application_dir():
    """Trả về thư mục chứa file thực thi NIM.exe hoặc main.py."""
    if getattr(sys, 'frozen', False):
        return os.path.dirname(os.path.abspath(sys.executable))
    return os.path.dirname(os.path.abspath(__file__))


def resolve_save_file():
    """Ưu tiên lưu nim_save.json cạnh file chạy; fallback sang %APPDATA% nếu bị khóa quyền ghi."""
    app_dir = get_application_dir()
    primary_file = os.path.join(app_dir, 'nim_save.json')
    try:
        if os.path.exists(primary_file):
            with open(primary_file, 'a', encoding='utf-8'):
                pass
            return primary_file
        probe_path = os.path.join(app_dir, '.nim_write_test')
        with open(probe_path, 'w', encoding='utf-8') as f:
            f.write('ok')
        os.remove(probe_path)
        return primary_file
    except OSError:
        appdata = os.environ.get('APPDATA') or os.path.expanduser('~')
        fallback_dir = os.path.join(appdata, 'NIM_Game_CT239')
        os.makedirs(fallback_dir, exist_ok=True)
        return os.path.join(fallback_dir, 'nim_save.json')


def ensure_stdio():
    """Tránh lỗi NoneType.write khi PyInstaller chạy ở chế độ console=False trên Windows."""
    if sys.stdout is None:
        sys.stdout = open(os.devnull, 'w', encoding='utf-8')
    if sys.stderr is None:
        sys.stderr = open(os.devnull, 'w', encoding='utf-8')


def has_windows_edge():
    """Kiểm tra Microsoft Edge có sẵn trên Windows."""
    if sys.platform not in ('win32', 'win64'):
        return False
    if shutil.which('msedge'):
        return True
    candidates = [
        r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
        r'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
    ]
    if any(os.path.isfile(p) for p in candidates):
        return True
    try:
        import winreg
        for root in (winreg.HKEY_CURRENT_USER, winreg.HKEY_LOCAL_MACHINE):
            try:
                key = winreg.OpenKey(root, r'SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe')
                val, _ = winreg.QueryValueEx(key, None)
                winreg.CloseKey(key)
                if val and os.path.isfile(val):
                    return True
            except OSError:
                pass
    except Exception:
        pass
    return False


def detect_browser_mode():
    """Tự động chọn trình duyệt tối ưu: Chrome -> Edge -> Trình duyệt mặc định của hệ điều hành."""
    try:
        if eel.chrome.find_path():
            return 'chrome'
    except Exception:
        pass
    if has_windows_edge():
        return 'edge'
    return 'default'


ensure_stdio()
eel.init(get_resource_dir())
SAVE_FILE = resolve_save_file()


@eel.expose
def save_game(data):
    try:
        piles = data.get('piles') if isinstance(data, dict) else None
        if not data or not isinstance(piles, list) or not any(isinstance(c, (int, float)) and c > 0 for c in piles):
            if os.path.exists(SAVE_FILE):
                os.remove(SAVE_FILE)
            return True
        os.makedirs(os.path.dirname(SAVE_FILE), exist_ok=True)
        with open(SAVE_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False)
        return True
    except Exception as e:
        print('Lỗi khi lưu file:', e)
        return False


@eel.expose
def load_game():
    if os.path.exists(SAVE_FILE):
        try:
            with open(SAVE_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            return None
    return None


def on_close_window(page, sockets):
    print('Đang dọn dẹp tiến trình ngầm và tắt ứng dụng...')
    os._exit(0)


if __name__ == '__main__':
    selected_mode = detect_browser_mode()
    launch_kwargs = {
        'mode': selected_mode,
        'port': 0,  # Tự động cấp phát cổng trống, tránh đụng cổng 8000
        'size': (1080, 760),
        'close_callback': on_close_window,
    }
    if selected_mode in ('chrome', 'edge'):
        launch_kwargs['cmdline_args'] = ['--window-size=1080,760', '--disable-http-cache']

    try:
        eel.start('index.html', **launch_kwargs)
    except EnvironmentError:
        # Fallback an toàn tuyệt đối sang trình duyệt mặc định nếu mode cụ thể thất bại
        eel.start(
            'index.html',
            mode='default',
            port=0,
            close_callback=on_close_window,
        )
