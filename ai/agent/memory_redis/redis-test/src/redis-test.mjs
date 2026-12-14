import Redis from 'ioredis'


const redis = new Redis({
    host:'localhost',
    port:6380,
    db:0
})

redis.on('connect' , () => {
    console.log("redis已连接...");
})

async function runRedis() {
    // await redis.set("高等数学","必修课")
    // await redis.set("code","001",'EX',300)
    // console.log(await redis.get("高等数学"));
    
    // await redis.hset("user:1011","name","李四","age",28)
    // await redis.hset("user:1022","name","王五","age",1500)


   await redis.lpush("task:list","任务1","任务2")
    
}

runRedis()