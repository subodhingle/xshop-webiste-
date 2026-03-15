const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
const { chat } = require('./services/chatService');

const app = express();
const PORT = process.env.PORT || 3011;
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/message', async (req, res) => {
  const { message, sessionId } = req.body;
  const userId = req.headers['x-user-id'] || 'anonymous';
  if (!message || !sessionId) return res.status(400).json({ error: 'message and sessionId required' });

  const result = await chat(sessionId, userId, message);
  res.json(result);
});

app.get('/history/:sessionId', async (req, res) => {
  const Conversation = require('./models/Conversation');
  const conv = await Conversation.findOne({ sessionId: req.params.sessionId });
  res.json(conv || { messages: [] });
});

app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

async function start() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/chatbot')
    .then(() => console.log('Chatbot MongoDB connected'))
    .catch(e => console.warn('MongoDB unavailable:', e.message));
  app.listen(PORT, () => console.log(`Chatbot service on port ${PORT}`));
}
start();
