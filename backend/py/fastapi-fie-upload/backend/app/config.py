from pathlib import Path
# 文件自身的路径 
# 项目根目录
BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"

# SET 集合 不重复
ALLOWED_EXTENSIONS={".jpg", ".jpeg", ".png", ".pdf", ".docx"}

ALLOWED_MIME_TYPES={
  "image/jpeg",
  "image/jpg",
  "image/png",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
}

MAX_FILE_SIZE = 10*1024*1024 # 10MB
