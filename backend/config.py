import os
import sys

def get_base_path():
    # If running as a PyInstaller bundle
    if hasattr(sys, '_MEIPASS'):
        return sys._MEIPASS
    # If running normally (source code)
    return os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))

def get_data_path():
    # Ensure data (DB, uploads) is saved in a persistent location, not in the temp bundle folder
    if hasattr(sys, '_MEIPASS'):
        # For Linux, we might want to save in the same directory as the executable
        # or in a hidden home folder. Let's use the folder where the executable resides.
        return os.path.dirname(sys.executable)
    return get_base_path()

class Config:
    BASE_DIR = get_base_path()
    DATA_DIR = get_data_path()
    
    SQLALCHEMY_DATABASE_URI = f"sqlite:///{os.path.join(DATA_DIR, 'dounitex_stock.db')}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    UPLOAD_FOLDER = os.path.join(DATA_DIR, 'uploads')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max upload
    
    # Static files are always relative to the bundle/source BASE_DIR
    STATIC_FOLDER = os.path.join(BASE_DIR, 'frontend', 'build')
    TEMPLATE_FOLDER = os.path.join(BASE_DIR, 'frontend', 'build')
