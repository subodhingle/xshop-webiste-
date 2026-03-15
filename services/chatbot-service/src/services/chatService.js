const OpenAI = require('openai');
const axios = require('axios');
const Conversation = require('../models/Conversation');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const ORDER_SERVICE    = process.env.ORDER_SERVICE_URL    || 'http://localhost:3003';
const PRODUCT_SERVICE  = process.env.PRODUCT_SERVICE_URL  || 'http://localhost:3002';

const SYSTEM_PROMPT = `You are a helpful customer support assistant for an e-commerce platform.
You can help customers with:
- Finding products and recommendations
- Checking order status and tracking
- Return and refund policies
- General shopping assistance

Return policy: Items can be returned within 30 days of delivery in original condition.
Refund processing takes 5-7 business days.

When a customer asks about an order, ask for their order ID.
Be concise, friendly, and helpful. If you cannot help, escalate to a human agent.`;

async function detectIntent(message) {
  const lower = message.toLowerCase();
  if (lower.match(/order|track|shipment|delivery|where is/)) return 'order_tracking';
  if (lower.match(/return|refund|exchange/)) return 'returns';
  if (lower.match(/product|recommend|suggest|find|search/)) return 'product_discovery';
  if (lower.match(/cancel/)) return 'cancellation';
  if (lower.match(/payment|charge|bill/)) return 'payment';
  return 'general';
}

async function handleOrderTracking(message, userId, authToken) {
  const orderIdMatch = message.match(/[A-Z0-9-]{8,}/);
  if (!orderIdMatch) return null;

  try {
    const { data } = await axios.get(`${ORDER_SERVICE}/${orderIdMatch[0]}`, {
      headers: { 'x-user-id': userId }
    });
    return `Your order ${data.order_number} is currently **${data.status}**. Estimated delivery: ${new Date(data.estimated_delivery).toLocaleDateString()}.`;
  } catch {
    return null;
  }
}

async function handleProductSearch(message) {
  try {
    const { data } = await axios.get(`${PRODUCT_SERVICE}/search?q=${encodeURIComponent(message)}&limit=3`);
    if (!data.hits?.length) return null;
    const list = data.hits.map(p => `- ${p.name} ($${p.price})`).join('\n');
    return `Here are some products that might interest you:\n${list}`;
  } catch {
    return null;
  }
}

async function chat(sessionId, userId, userMessage) {
  let conversation = await Conversation.findOne({ sessionId });
  if (!conversation) {
    conversation = new Conversation({ userId, sessionId, messages: [] });
  }

  const intent = await detectIntent(userMessage);
  conversation.context.intent = intent;

  // Try intent-specific handlers first
  let contextualResponse = null;
  if (intent === 'order_tracking') contextualResponse = await handleOrderTracking(userMessage, userId);
  if (intent === 'product_discovery') contextualResponse = await handleProductSearch(userMessage);

  conversation.messages.push({ role: 'user', content: userMessage });

  // Build messages for OpenAI
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...(contextualResponse ? [{ role: 'system', content: `Context: ${contextualResponse}` }] : []),
    ...conversation.messages.slice(-10).map(m => ({ role: m.role, content: m.content }))
  ];

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    max_tokens: 500,
    temperature: 0.7
  });

  const assistantMessage = completion.choices[0].message.content;
  conversation.messages.push({ role: 'assistant', content: assistantMessage });
  conversation.updatedAt = new Date();
  await conversation.save();

  return { message: assistantMessage, intent, sessionId };
}

module.exports = { chat };
