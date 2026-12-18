import { connect } from '../config.mjs';
// 交换机名称。 Producer 只往Exchange发消息， 从不直接写某个Queue
const EXCHANGE = 'doc.parse.fanout';
// fanout 行为， 把消息广播给所有绑定了该交换机的Queue, 完全忽略 routing key。
async function main() {
  const { connection, channel } = await connect();
  await channel.assertExchange(EXCHANGE, 'fanout', { durable: true })
  const message = {
    docId: `doc-${Date.now()}`,
    markdown: '# Hello RAG \n\n 这是解析后的 Markdown 内容',
    source: 'report.pdf'
  }
  // 第二个参数 routeKey 为空， 表示广播给所有绑定的Queue
  channel.publish(EXCHANGE, '' , Buffer.from(JSON.stringify(message)));

  setTimeout(async () => {
    await channel.close();
    await connection.close();
  }, 500);
}
main()
  .catch(console.error);