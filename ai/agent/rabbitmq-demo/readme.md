# RabbitMQ Agent 中异步处理的标配方案 

RAG 流程里， pdf,docx， pptx 各类文档上传会解析为 markdown 格式。 
然后会分片存入向量数据库(milvus), 也会存入 ElasticSearch做全文检索...
那解析的接口做向量化、ES存储， 需要同步等他们完成么？ 

没有必要， 可以异步做。
后端如果要做异步处理， 一般都是用 **消息队列 MQ**
## RabbitMQ 核心概念

### Producer 生产者

###  Consumer 消费者

### Connection 连接  tcp

Exchange 有4种

- fanout:  把消息放到这个交换机所有Queue
- direct:  把消息放到交换机的指定Key 的队列
- topic： 把消息放到交换机的指定key的队列， 支持模糊匹配。