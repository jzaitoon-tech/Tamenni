import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquareHeart, 
  Send, 
  Sparkles, 
  Heart, 
  HelpCircle, 
  RotateCcw,
  Bot,
  User
} from 'lucide-react';
import { Language, ChatMessage } from '../types';
import { translations } from '../translations';

interface HealthChatProps {
  language: Language;
}

export const HealthChat: React.FC<HealthChatProps> = ({ language }) => {
  const t = translations[language];
  const isAr = language === 'ar';

  const defaultGreeting: ChatMessage = {
    id: 'g-1',
    role: 'assistant',
    content: isAr
      ? 'أهلاً بك في منصة طَمِّنِّي. أنا مساعدك الصحي الذكي، هنا لأشرح لك أي استفسار طبي بلغة مبسطة ومطمئنة وواضحة. بماذا تشعر أو ما الذي تود الاستفسار عنه اليوم؟'
      : 'Hello and welcome to Tamenni. I am your compassionate AI health companion. I am here to help demystify symptoms, lab tests, and wellness topics with clarity and care. How can I help or reassure you today?',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    suggestions: [t.q1, t.q2, t.q3, t.q4],
  };

  const [messages, setMessages] = useState<ChatMessage[]>([defaultGreeting]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || inputText;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend.trim(),
          history: newHistory.map(m => ({ role: m.role, content: m.content })),
          language,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get chat response');
      }

      const data = await response.json();
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.reply || (isAr ? 'أنا هنا لمساعدتك دائماً.' : 'I am here to support and assist you always.'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: isAr 
          ? 'نعتذر، حدث خطأ مؤقت في الاتصال. يرجى المحاولة مرة أخرى أو مراجعة طبيبك عند الضرورة.'
          : 'I apologize, a temporary connection error occurred. Please try asking again or consult your doctor if needed.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([defaultGreeting]);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-linear-to-r from-teal-900 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-semibold mb-3 border border-teal-400/30">
              <MessageSquareHeart className="w-3.5 h-3.5" />
              <span>{isAr ? 'مساعد صحي ذكي متعاطف' : 'Empathetic Health AI Assistant'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
              {t.chatHeaderTitle}
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {t.chatHeaderSubtitle}
            </p>
          </div>
          <button
            onClick={handleClearChat}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
            title={t.resetButton}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'محادثة جديدة' : 'New Chat'}</span>
          </button>
        </div>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-[560px]">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isUser ? 'bg-teal-600 text-white' : 'bg-teal-100 text-teal-700'
                }`}>
                  {isUser ? <User className="w-4 h-4" /> : <Heart className="w-4 h-4" />}
                </div>

                <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 space-y-2 ${
                  isUser
                    ? 'bg-teal-600 text-white rounded-br-xs'
                    : 'bg-slate-100/90 text-slate-800 rounded-bl-xs border border-slate-200/60'
                }`}>
                  <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </div>
                  <div className={`text-[10px] ${isUser ? 'text-teal-100 text-right' : 'text-slate-400 text-left'}`}>
                    {msg.timestamp}
                  </div>

                  {/* Suggestion buttons if attached to first greeting */}
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/60 space-y-1.5 mt-2">
                      <div className="text-[11px] font-bold text-teal-800">
                        {t.quickQuestions}:
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {msg.suggestions.map((q, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSend(q)}
                            className="text-start px-2.5 py-1.5 rounded-lg bg-white hover:bg-teal-50 border border-slate-200 text-xs font-medium text-slate-700 hover:text-teal-800 transition-colors"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                <Heart className="w-4 h-4 animate-pulse" />
              </div>
              <div className="bg-slate-100 rounded-2xl rounded-bl-xs p-4 border border-slate-200/60 flex items-center gap-1.5 text-slate-500 text-xs">
                <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.4s]" />
                <span className="ml-2 mr-2">{isAr ? 'طمني يكتب الإجابة...' : 'Tamenni is thinking...'}</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t.chatPlaceholder}
              disabled={isLoading}
              className="flex-1 px-4 py-3 bg-white rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="p-3 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 disabled:opacity-50 text-white rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
              title={t.sendChat}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="text-[11px] text-center text-slate-400 mt-2">
            {t.disclaimerBar}
          </div>
        </div>
      </div>
    </div>
  );
};
