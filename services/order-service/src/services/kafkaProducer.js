const { Kafka } = require('kafkajs');
const kafka = new Kafka({ clientId: 'order-service', brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(',') });
const producer = kafka.producer();
let connected = false;

async function connectProducer() {
  await producer.connect();
  connected = true;
}

async function publishEvent(topic, payload) {
  if (!connected) return;
  await producer.send({ topic, messages: [{ key: payload.orderId, value: JSON.stringify({ ...payload, timestamp: Date.now() }) }] });
}

module.exports = { connectProducer, publishEvent };
