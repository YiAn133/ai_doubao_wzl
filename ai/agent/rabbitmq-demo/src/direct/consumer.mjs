import { connect } from '../config.mjs';

const EXCHANGE = 'doc.task.direct';
const routingKey = process.argv[2] || 'info';
// 本消费者专属队列 es 
const QUEUE = `doc.task.${routingKey}`;

async function main() {
  const { channel } = await connect();

  await channel.assertExchange(EXCHANGE, 'direct', { durable: true });
  await channel.assertQueue(QUEUE, { durable: true });

  await channel.bindQueue(QUEUE, EXCHANGE, routingKey);
  console.log(`[direct] 消费者监听队列= ${QUEUE}`);

  channel.consume(QUEUE, (msg) => {
    if (!msg) return ;

    const data = JSON.parse(msg.content.toString());
    console.log(`[direct/${routingKey}] 收到消息, `, 
      data);
    channel.ack(msg);
  })
}

main()
  .catch(console.error);
