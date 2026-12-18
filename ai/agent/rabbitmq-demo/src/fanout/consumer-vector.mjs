import { connect } from '../config.mjs';

const EXCHANGE = 'doc.parse.fanout';
// 本消费者专属队列 es 
const QUEUE = 'doc.vector';

async function main() {
  const { channel } = await connect();

  await channel.assertExchange(EXCHANGE, 'fanout', { durable: true });
  await channel.assertQueue(QUEUE, { durable: true });

  await channel.bindQueue(QUEUE, EXCHANGE, '');
  console.log(`[fanout] vector 消费者监听: ${QUEUE}`);

  channel.consume(QUEUE, (msg) => {
    if (!msg) return ;

    const data = JSON.parse(msg.content.toString());
    console.log(`[es] 收到消息, 写入 vector:`, 
      data.docId, data.source);
    channel.ack(msg);
  })
}

main()
  .catch(console.error);
