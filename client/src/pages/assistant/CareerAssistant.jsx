import { useEffect, useRef, useState } from 'react';
import { Bot, MessageSquare, Plus, Send, Sparkles, Trash2, User } from 'lucide-react';
import { motion } from 'framer-motion';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import * as assistantService from '../../services/careerAssistant.service.js';

const suggestions = [
  'Help me prepare for an interview',
  'How can I improve my job search?',
  'Review my career direction',
];

const CareerAssistant = () => {
  const [conversations, setConversations] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const loadConversations = async () => {
    try {
      const { data } = await assistantService.getConversations();
      setConversations(data.data.conversations);
    } catch {
      setError('Could not load your conversation history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadConversations(); }, []);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const startNewChat = () => {
    setConversationId(null);
    setMessages([]);
    setError('');
    setHistoryOpen(false);
    inputRef.current?.focus();
  };

  const openConversation = async (id) => {
    setError('');
    setHistoryOpen(false);
    try {
      const { data } = await assistantService.getConversation(id);
      setConversationId(data.data.conversation.id);
      setMessages(data.data.conversation.messages);
    } catch {
      setError('Could not open this conversation.');
    }
  };

  const send = async (event) => {
    event?.preventDefault();
    const message = input.trim();
    if (!message || sending) return;
    setInput('');
    setError('');
    setMessages((current) => [...current, { role: 'user', content: message }]);
    setSending(true);
    try {
      const { data } = await assistantService.sendMessage({ conversationId, message });
      const conversation = data.data.conversation;
      setConversationId(conversation.id);
      setMessages(conversation.messages);
      setConversations((current) => [
        { id: conversation.id, title: conversation.title, updatedAt: conversation.updatedAt },
        ...current.filter((item) => item.id !== conversation.id),
      ].slice(0, 50));
    } catch (err) {
      setError(err.response?.data?.message || 'The assistant could not respond. Please try again.');
      setMessages((current) => current.slice(0, -1));
      setInput(message);
    } finally {
      setSending(false);
    }
  };

  const removeConversation = async (event, id) => {
    event.stopPropagation();
    try {
      await assistantService.deleteConversation(id);
      setConversations((current) => current.filter((item) => item.id !== id));
      if (conversationId === id) startNewChat();
    } catch {
      setError('Could not delete this conversation.');
    }
  };

  const formatDate = (date) => new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">AI Career Assistant</h1>
          <p className="text-sm text-brand-muted mt-1">Get personalized guidance for your next career move.</p>
        </div>
        <Button variant="primary" onClick={startNewChat} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> New chat
        </Button>
      </div>

      {error && <Alert type="error" message={error} dismissible className="mb-4" />}

      <div className="card !p-0 overflow-hidden flex flex-col md:flex-row h-[calc(100vh-11rem)] min-h-[440px] max-h-[850px]">
        <aside className={`${historyOpen ? 'flex' : 'hidden'} md:flex w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-brand-border flex-col max-h-40 md:max-h-none`}>
          <div className="px-4 py-3 border-b border-brand-border flex items-center justify-between">
            <h2 className="text-sm font-semibold text-brand-text">Recent chats</h2>
            <button type="button" onClick={() => setHistoryOpen(false)} className="md:hidden text-xs text-brand-muted">Close</button>
          </div>
          <div className="overflow-y-auto p-2 space-y-1">
            {loading ? (
              <div className="flex justify-center p-5"><LoadingSpinner size="sm" /></div>
            ) : conversations.length === 0 ? (
              <p className="text-xs text-brand-muted p-3">Your conversations will appear here.</p>
            ) : conversations.map((item) => (
              <div key={item.id} className={`group rounded-xl flex items-center ${conversationId === item.id ? 'bg-brand-orange/10' : 'hover:bg-brand-bg'}`}>
                <button type="button" onClick={() => openConversation(item.id)} className="flex-1 min-w-0 text-left px-3 py-2.5">
                  <span className="block text-sm text-brand-text truncate">{item.title}</span>
                  <span className="block text-[11px] text-brand-muted mt-0.5">{formatDate(item.updatedAt)}</span>
                </button>
                <button type="button" onClick={(event) => removeConversation(event, item.id)} aria-label="Delete conversation" className="p-2 mr-1 rounded-lg text-brand-muted hover:text-red-500 opacity-100 md:opacity-0 md:group-hover:opacity-100">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </aside>

        <section className="flex-1 min-w-0 flex flex-col">
          <div className="md:hidden px-4 py-2 border-b border-brand-border">
            <button type="button" onClick={() => setHistoryOpen((open) => !open)} className="text-xs text-brand-orange font-medium">
              <MessageSquare className="w-3.5 h-3.5 inline mr-1" /> {historyOpen ? 'Hide' : 'Show'} recent chats
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {messages.length === 0 && !sending ? (
              <div className="h-full min-h-64 flex flex-col items-center justify-center text-center max-w-lg mx-auto">
                <div className="w-14 h-14 bg-brand-orange/10 rounded-2xl flex items-center justify-center mb-4">
                  <Sparkles className="w-7 h-7 text-brand-orange" />
                </div>
                <h2 className="text-lg font-semibold text-brand-text">What would you like help with?</h2>
                <p className="text-sm text-brand-muted mt-2">Ask about interviews, career planning, job searches, or professional communication.</p>
                <div className="flex flex-wrap justify-center gap-2 mt-5">
                  {suggestions.map((suggestion) => (
                    <button key={suggestion} type="button" onClick={() => { setInput(suggestion); inputRef.current?.focus(); }} className="px-3 py-2 rounded-xl border border-brand-border text-xs text-brand-muted hover:text-brand-orange hover:border-brand-orange transition-colors">
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto space-y-5">
                {messages.map((message, index) => {
                  const isUser = message.role === 'user';
                  return (
                    <motion.div key={`${index}-${message.role}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                      {!isUser && <div className="w-8 h-8 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center shrink-0"><Bot className="w-4 h-4" /></div>}
                      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${isUser ? 'bg-brand-orange text-white rounded-br-md' : 'bg-brand-bg text-brand-text rounded-bl-md'}`}>
                        {message.content}
                      </div>
                      {isUser && <div className="w-8 h-8 rounded-xl bg-brand-border text-brand-muted flex items-center justify-center shrink-0"><User className="w-4 h-4" /></div>}
                    </motion.div>
                  );
                })}
                {sending && (
                  <div className="flex items-center gap-3 text-sm text-brand-muted">
                    <div className="w-8 h-8 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center"><Bot className="w-4 h-4" /></div>
                    <span className="flex items-center gap-2"><LoadingSpinner size="sm" /> Thinking...</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          <form onSubmit={send} className="border-t border-brand-border p-3 sm:p-4">
            <div className="max-w-3xl mx-auto flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    send(event);
                  }
                }}
                maxLength={2000}
                rows={2}
                placeholder="Ask a career question..."
                aria-label="Your message"
                className="form-input resize-none min-h-[48px] max-h-32"
                disabled={sending}
              />
              <Button type="submit" variant="primary" disabled={!input.trim() || sending} className="!p-3" aria-label="Send message" title="Send message">
                {sending ? <LoadingSpinner size="sm" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-[11px] text-brand-muted text-center mt-2">AI guidance can be imperfect. Verify important details before making decisions.</p>
          </form>
        </section>
      </div>
    </div>
  );
};

export default CareerAssistant;
