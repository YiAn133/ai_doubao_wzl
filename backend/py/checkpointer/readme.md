# 检查点 checkpointer

之前设计Agent 都是用langgraph 画一个基于状态的图， 用于定义和执行复杂的流程。
如果在执行过程中， Agent发生了错误或需要暂停等待用户确认（授权）， checkpointer 来保存和恢复执行。

以企业报销审批Agent为例：
场景流程
- 员工提交了5万元的差旅报销， Agent 自动核验发票， 行程单都合规 
但超过2万需要主管授权才能打款。
- 暂停 interrupt() 挂起， 把报销信息和langgraph 图状态保存（内存|数据库 sqlite）
- 主管审批， agent 恢复执行， 
- 通知员工-》 发送报销到账信息。 
