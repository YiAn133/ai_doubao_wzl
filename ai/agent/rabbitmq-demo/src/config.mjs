import amqp from 'amqplib';

export const RABBITMQ_URL = process.env.RABBITMQ_URL ||
'amqp://admin:Admin%40123456@localhost:5672';

export async function connect() {
  // 创建一个TCP 链接  Connection
  const connection = await amqp.connect(RABBITMQ_URL);
  // 在连接上创建一个通道 Channel  用于发送和接收消息
  const channel = await connection.createChannel();
  return { connection, channel }
}

// producer -> connection(channel) -> Borck -> connection(channel) -> consumer