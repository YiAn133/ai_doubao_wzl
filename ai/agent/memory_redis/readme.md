# Redis: 实现 Agent 短期记忆存储的最佳方案

## 你了解Agent Memory 吗？ 你是怎么设计的？

Agent Memory 本质上就是解决一个问题： 大模型（无状态） 本身没有可靠的、跨请求的持久记忆能力， 但是业务
又希望它能够记住之前发生的事情， 并且在后续对话中利用这些信息。

内存messages（本轮会话记忆）-> redis(短期记忆 内存数据库 快) -> psql （存储+向量化 长期记忆）

- 短期记忆主要解决当前会话的问题， 比如用户前面说了什么、当前任务进行到哪一步了。 这部分我倾向于用redis 存储，
方便快速读取， 也比较适合设置过期时间。 
- 长期记忆主要解决**跨会话**的问题， 比如用户的个人偏好、长期目标、以及历史交互中值得保留的信息。
会使用psql (vector) , 更方便的Mem0 记忆管理方案。 负责记忆提取、更新和检索， 底层再根据具体架构使用向量数据库。
- 另外还有一个非常重要的问题， 就是上下文窗口有限。 

如果我们每次都把完整的聊天记录塞给大模型，随着对话变长， 不仅容易超出token 限制， 还会增加推理成本和响应延迟。
所以， 我会结合上下文截断、总结和相关记忆检索。 

简单来说， 就是Redis 管当前会话短期记忆， Mem0(psql)管跨会话长期记忆， 把当前真正需要的信息组装成Prompt, 交给大模型。 

- 什么是负载均衡？
负载均衡就是把用户请求分给多台服务器， 不让某一台扛太多压力，避免卡死， 提升整体速度，
一台挂了还能让别的顶上。 
nginx 可以实现负载均衡配置
```json
http {
  upstream backend {
    server  192.168.1.10：8081；
    server  192.168.1.11: 8081;
    ...
  }
}
``` 
- 负载均衡算法
  - 轮询： 请求挨个分给服务器
  - 加权轮询： 强的服务器多接点或
  - 最少链接： 挑现在活儿最少的服务器
  - IP 哈希： 同一个用户， 一直分到同一台服务器。 

## Redis 用于短期记忆存储
Redis 是一个高性能的键值型内存数据库， 也是后端开发中最常用的**缓存**中间件之一。 

它的数据默认存在内存里， 读写延迟通常在亚毫秒级， 天生就适合处理像对话上下文这样的高频读写场景。

redis 几个特性， 完美匹配Agent 短期记忆的需求

- 支持 TTL (过期时间) Time To Live 
会话闲置一段时间后， 数据会自动过期清理， 不用我们写额外的定时清理逻辑， 非常省心。
- 多实例共享数据
所有Agent 服务实例都能连接同一个Redis  , 用户的会话上下文在任何实例上都能被读取， 完美解决了
负载均衡下的会话共享问题。 
- 丰富的数据结构
  String 存放对话简要
  Hash 存会话元信息
  List 直接存对话列表 
- 持久化 

## 使用redis 
- 连接
- CRUD 
  - key 索引 
  - 数据结构  
    - string 
    试用场景： 倒计时验证码 verification:mobile:13800000000、Token 、登录会话、计数器、配置项、文本类短期
    记忆（总结）文章阅读数 incr counter:article:1024  分布式锁 set lock:order:2001 "locked" nx ed 10 
    - 核心命令
    set  key value  存
    get key    取
    setex key 秒数  value 
    incr key 
    decr key
    incrby key 步长 
  - TTL 

## 二、 Hash  哈希

试用场景： 用户信息、商品资料、 购物车 、结构对话上下文 

hset  key field value 
hmset key field1 value1  field2 value2 
hget key field
hgetall key 取所有字段
hkeys  key 取所有字段名
hvals key 取所有字段值
hincrby key field 增量

## 三、 List  列表
试用场景： 消息队列、任务队列、操作日志、聊天历史、有序记录
双向的链表 

lpush key value1 value2 
rpush key value1 value2
lrange key 0 -1 
lpop key 
rpop key
llen key 

## 四、 Set 集合
使用场景： 数组去重、每日签到 IP 黑名单  共同的好友 权限标签

sadd key value1 value2 ... 
smembers key
sismember key value 检查元素是否在集合中
sinter key1 key2 ... 取多个集合的交集
sunion key1 key2 ... 取多个集合的并集
sdiff key1 key2 ... 取多个集合的差集

## 五、 ZSet 有序集合 
使用场景： 各类排行榜、 内容热度排序、 用户积分排名、权重队列
zadd key score member
zrange key 0 -1 
zrevrange key 0 -1 
zscore key member 
zrank key member

## 六、 位图
二进制

## 七、 Geo 地理位置
使用场景： 附近门店、附近的人、两地距离计算、位置检索
核心命令：
geoadd key 精度 维度 名称
geodist key 名称1 名称2 km 


## 基于redis 实现 agent 短期记忆的存储

基于redis 实现了短期记忆的存储， 具体的摘要+截断的压缩逻辑是用deepagents的
summarizationMiddleware 中间件。

Agent 基本都是用Redis 做短期记忆的存储， 用PostgreSQL 做历史消息、长期记忆存储。

我们学了Redis 的7种数据类型
String, Hash, List, Set, zset, bitmap , geo 
Redis + DeepAgents 实现了短期记忆。

一般会把每轮消息存入PSQL 做历史消息， 还能用于基于向量做长期记忆的检索