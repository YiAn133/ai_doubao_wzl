from fastapi import HTTPException, status, UploadFile
from pathlib import Path
from ..config import ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, MAX_FILE_SIZE, UPLOAD_DIR
# python 内置模块 用来生成全局唯一的ID, 
import uuid 

def validate_file(file: UploadFile) -> None:
  if not file.filename:
    raise HTTPException(
      status_code=status.HTTP_400_BAD_REQUEST, 
      detail="文件名无效"
    )
  # a.jpg -> .jpg
  # 拿到文件后缀，转换为小写
  ext = Path(file.filename).suffix.lower()
  if ext not in ALLOWED_EXTENSIONS:
    raise HTTPException(
      status_code=status.HTTP_400_BAD_REQUEST, 
      detail=f"不支持的文件类型: {ext}"
    )
  if  file.content_type not in ALLOWED_MIME_TYPES:
    raise HTTPException(
      status_code=status.HTTP_400_BAD_REQUEST, 
      detail=f"不支持的文件类型: {file.content_type}"
    )

  if file.size > MAX_FILE_SIZE:
    raise HTTPException(
      status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, 
      detail="文件大小超过限制"
    )

  


def save_file(file: UploadFile) -> dict:
  # 自动创建父目录 目录已创建 不会报错
  UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

  original_name = Path(file.filename).name
  # stem 文件名
  unique_name = f"{Path(original_name).stem}_{uuid.uuid4().hex}{Path(original_name).suffix}"
  target_path = UPLOAD_DIR / unique_name
  # 创建一个写入流
  # with 语句 会自动关闭文件
  # as 取个别名
  with target_path.open("wb") as buffer:
    # 每次读取1MB 
    # 赋值 判断是否为空
    while chunk := file.file.read(1024 * 1024):
      buffer.write(chunk)
  
  return {
    "original_name": original_name,
    "saved_name": unique_name,
    "size": target_path.stat().st_size
  }