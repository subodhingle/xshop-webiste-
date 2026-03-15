import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MessageCircle, X, Send, Bot, Sparkles } from 'lucide-react';
import { toggleChat } from '../../store/slices/uiSlice';
import api from '../../lib/api';

const SESSION_ID = 'session-' + Math.random().toString(36).substr(2, 9);

const QUICK_REPLIES = ['Track my order', 'Return policy', 'Best deals today', 'Recommend products'];

export default function ChatWidget() {
  const dispatch = useDispatch();
  const { chatOpen } = useSelector(s => s.ui);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm your ShopX assistant. How can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(text) {
    const userMsg = (text || input).trim();
    if (!userMsg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);
    try {
      const { data } = await api.post('/chatbot/message', { message: userMsg, sessionId: SESSION_ID });
      setMessages(prev => [...prev, { role: 'assistant', content: data.message }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage();
  }

  return (
    <>
      <button
        onClick={() => dispatch(toggleChat())}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-brand-500 to-orange-400 hover:from-brand-600 hover:to-orange-500 text-white rounded-2xl shadow-glow-lg z-40 transition-all duration-300 hover:scale-110 flex items-center justify-center"
        aria-label="Open chat"
      >
        {chatOpen ? <X size={22} /> : <MessageCircle size={22} />}
        {!chatOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse" />
        )}
      </button>

      {chatOpen && (
        <div className="fixed bottom-24 right-6 w-80 sm:w-96 rounded-2xl shadow-2xl z-40 flex flex-col overflow-hidden border border-white/10" style={{ height: '500px', background: 'rgba(18,18,26,0.97)', backdropFilter: 'blur(20px)' }}>
          <div className="bg-gradient-to-r from-brand-500 to-orange-400 p-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
              <Bot size={18} className="text-white" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-white text-sm">ShopX Assistant</p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-green-300 rounded-full animate-pulse" />
                <p className="text-xs text-white/80">Online · Always here to help</p>
              </div>
            </div>
            <button onClick={() => dispatch(toggleChat())} className="text-white/70 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                {msg.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-500 to-orange-400 flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                    <Sparkles size={10} className="text-white" />
                  </div>
                )}
                <div className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-brand-500 to-orange-400 text-white rounded-br-sm'
                    : 'bg-white/8 text-gray-200 rounded-bl-sm border border-white/5'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-500 to-orange-400 flex items-center justify-center mr-2 flex-shrink-0">
                  <Sparkles size={10} className="text-white" />
                </div>
                <div className="bg-white/8 border border-white/5 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1">
                  {[0,1,2].map(i => (
                    <span key={i} className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {messages.length <= 2 && (
            <div className="px-4 pb-2 flex flex-wrap gap-2">
              {QUICK_REPLIES.map(r => (
                <button key={r} onClick={() => sendMessage(r)} className="text-xs px-3 py-1.5 rounded-full border border-brand-500/30 text-brand-400 hover:bg-brand-500/10 transition-colors">
                  {r}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="p-3 border-t border-white/5 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-brand-500/50 transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="w-10 h-10 bg-gradient-to-r from-brand-500 to-orange-400 hover:from-brand-600 hover:to-orange-500 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-105 flex-shrink-0"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
