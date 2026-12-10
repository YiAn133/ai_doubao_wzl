from fastapi import FastAPI
# cors 跨域
from fastapi.middleware.cors import CORSMiddleware
# 当前目录 相对路径
from .routers import upload

app = FastAPI(title="File Upload API")
# 中间件
app.add_middleware(
  CORSMiddleware,
  # 允许的源 白名单
  # Access-Control-Allow-Origin
  allow_origins=["http://localhost:5173"],
  # 是否允许携带凭证 cookie  
  # Access-Control-Allow-Credentials
  allow_credentials=True,
  # 允许的请求方法
  # Access-Control-Allow-Methods
  allow_methods=["*"],
  # 允许的请求头
  # Access-Control-Allow-Headers Authorization
  allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "File Upload API", "docs": "/docs"}

app.include_router(upload.router)