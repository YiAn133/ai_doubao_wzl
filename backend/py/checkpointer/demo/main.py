# Python 的静态类型检测 ，只在IDE 里生效，运行时不强制校验
# TypedDict 用来给字典规定固定的键和类型
# Literal 限定变量只能取几个指定值
from typing import TypedDict, Literal
from fastapi import FastAPI
from langgraph.graph import StateGraph, START, END
# 检查点 中断， 状态 用内存保存
from langgraph.checkpoint.memory import MemorySaver
from pydantic import BaseModel
# langgraph 多用途指令对象， 能更新状态， 动态跳转节点
from langgraph.types import Command

# Annotaion.Root
# TypedDict 基类 作用是给字典规定固定的键和类型
class WorkflowState(TypedDict):
  step: int
  msg: str

# 工作节点1
def node1(state: WorkflowState) -> dict:
  print("执行节点1")
  return { "step": 1, "msg": "节点1完成" }

# 工作节点2
def node2(state: WorkflowState) -> dict:
  print("执行节点1")
  return { "step": 2, "msg": "节点2完成， 等待人工审核" }

def human_review(state: WorkflowState) -> dict:
  print("人工审核通过，进入节点3")
  return { "step": 3, "msg": "审核完成" }  

def node4(state: WorkflowState) -> dict:
  print("执行节点4,流程结束")
  return { "step": 4, "msg": "全部完成" }

builder = StateGraph(WorkflowState)
builder.add_node("node1", node1)
builder.add_node("node2", node2)
builder.add_node("human_review", human_review)
builder.add_node("node4", node4)

builder.add_edge(START, "node1")
builder.add_edge("node1", "node2")
builder.add_edge("node2", "human_review")
builder.add_edge("human_review", "node4")
builder.add_edge("node4", END)

# 内存检查点存储器
# 先保存当前状态， 停下来，
# 从这个保存状态恢复， 继续执行
checkpointer = MemorySaver()

graph = builder.compile(
  # 检查点 标记中断 保存当下状态， 便于恢复
  checkpointer=checkpointer,
  # interrupt 中断  在human_review 节点执行前
  interrupt_before=["human_review"]
)

app = FastAPI(title="LangGraph Human-in-the-Loop Demo")
# 用户输入 校验
class ResumeRequest(BaseModel):
  approved: bool

def make_config(thread_id: str) -> dict:
  return {
    "configurable": {
      # `thread_id`是会话唯一标识 不同的用户 会话状态 会不同
      "thread_id": thread_id
    }
  }

# agent 运行 会话状态 
@app.post("/start")
def start_workflow(thread_id: str = "demo-thread-001"):
  config = make_config(thread_id)
  # 暂停后的状态
  result = graph.invoke({"step": 0, "msg": ""}, config)
  print(result)
  # 下一个节点等控制信息的完整状态视图
  snapshot = graph.get_state(config)
  print(snapshot)
  return {
    "status": "interrupted",
    "thread_id": thread_id,
    "current_state": result,
    "next_nodes": list(snapshot.next),
    "message": "流程已暂停, 等待人工审核"
  }

@app.post("/resume")
def resume_workflow(req: ResumeRequest, thread_id: str = "demo-thread-001"):
  config = make_config(thread_id)

  if  not req.approved:
    return {
      "status": "rejected",
      "thread_id": thread_id,
      "message": "人工审核未通过，流程已暂停"
    }
  # 从checkpointer 恢复状态， 继续执行
  final_result = graph.invoke(Command(resume=True), config)
  snapshot = graph.get_state(config)
  return {
    "status": "completed" if len(snapshot.next) == 0 else "interrupted",
    "thread_id": thread_id,
    "final_state": final_result,
    "next_nodes": list(snapshot.next),
    "message": "审核通过， 流程继续执行"
  }

@app.get("/state")
def get_state(thread_id: str = "demo-thread-001"):
  config = make_config(thread_id)
  snapshot = graph.get_state(config)
  return {
    "thread_id": thread_id,
    "values": snapshot.values,
    "config": snapshot.config,
    "next_nodes": list(snapshot.next),
  }  