const { Kafka } = require('kafkajs');

const kafka = new Kafka({
  clientId: 'product-service',
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(',')
});

const producer = kafka.producer();
let connected = false;

async function connectProducer() {
  await producer.connect();
  connected = true;
  console.log('Kafka producer connected');
}

async function publishEvent(topic, payload) {
  if (!connected) return;
  await producer.send({
    topic,
    messages: [{ key: payload.productId?.toString(), value: JSON.stringify({ ...payload, timestamp: Date.now() }) }]
  });
}

module.exports = { connectProducer, publishEvent };
