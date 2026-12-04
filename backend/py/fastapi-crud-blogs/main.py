from fastapi import FastAPI
from fastapi.openapi.docs import get_swagger_ui_html
# 引入database 模块 
from database import engine, Base
from routers import users
from routers import posts

import models
# python 实例化不用new 
# 自动地将 __init__ 方法调用 
# 便捷
# 建表 orm 自动根据模型类创建表
Base.metadata.create_all(bind=engine)

app = FastAPI(
  title="Blog API",
  description="FastAPI + SQLAlchemy 博客系统",
  version="1.0.0",
  # 关闭默认 /docs（它从 cdn.jsdelivr.net 加载 swagger 静态资源，国内打不开会白屏）
  docs_url=None,
)
# 装饰器模式
@app.get("/")
def root():
    return {"message": "Blog API", "docs": "/docs"}

# 自定义文档页，把 swagger 的 js/css 换成国内可访问的镜像
@app.get("/docs", include_in_schema=False)
def custom_swagger_ui():
  return get_swagger_ui_html(
    openapi_url=app.openapi_url,
    title=app.title + " - Swagger UI",
    swagger_js_url="https://cdn.staticfile.net/swagger-ui/5.11.0/swagger-ui-bundle.js",
    swagger_css_url="https://cdn.staticfile.net/swagger-ui/5.11.0/swagger-ui.css",
  )

# 模块路由
# 用户模块路由
app.include_router(users.router)
# 文章模块路由
app.include_router(posts.router)