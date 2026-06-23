'use client';

import React, { useState, useRef, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { api } from '@/utils/api';
import { 
  Cpu, Send, Terminal, ShieldAlert, Sparkles, HelpCircle, ArrowRight
} from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function Copilot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: (
        "Hello! I am your LifeOS AI Copilot. I analyze your academic, career, and financial logs " +
        "to answer specific path queries. Ask me: *'What is my backlog risk?'*, *'How can I optimize my budget?'*, " +
        "or *'Am I placement ready?'*"
      ),
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    "What is my backlog risk?",
    "How can I optimize my budget?",
    "Am I ready for placement?",
    "Audit my daily habits"
  ];

  const handleSend = async (messageText: string) => {
    if (!messageText.trim()) return;
    
    // Add user message
    const userMsg: Message = {
      role: 'user',
      content: messageText,
      timestamp: new Date()
    };
    setMessages((prev: Message[]) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.chatCopilot(messageText);
      const assistantMsg: Message = {
        role: 'assistant',
        content: response.reply,
        timestamp: new Date()
      };
      setMessages((prev: Message[]) => [...prev, assistantMsg]);
    } catch (err: any) {
      const errMsg: Message = {
        role: 'assistant',
        content: "⚠️ Connection failure. Please make sure you have loaded profile parameters in the Dashboard first so the Copilot can analyze your state.",
        timestamp: new Date()
      };
      setMessages((prev: Message[]) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Robust parsing to render standard markdown headers/lists cleanly
  const renderMessageContent = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith('### ')) {
        return <h4 key={idx} className="text-md font-bold text-accentCyan mt-3 mb-2">{line.replace('### ', '')}</h4>;
      }
      if (line.startsWith('## ')) {
        return <h3 key={idx} className="text-lg font-bold text-accentViolet mt-4 mb-2">{line.replace('## ', '')}</h3>;
      }
      // List items
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return <li key={idx} className="ml-4 list-disc text-xs text-slate-300 mb-1">{line.substring(2)}</li>;
      }
      if (/^\d+\.\s/.test(line)) {
        return <li key={idx} className="ml-4 list-decimal text-xs text-slate-300 mb-1">{line.replace(/^\d+\.\s/, '')}</li>;
      }
      // Bullet items
      if (line.trim() === '') {
        return <div key={idx} className="h-2" />;
      }
      
      // Bold syntax parser (**text**)
      const boldRegex = /\*\*(.*?)\*\*/g;
      if (boldRegex.test(line)) {
        const parts = line.split(boldRegex);
        return (
          <p key={idx} className="text-xs text-slate-300 leading-relaxed mb-1">
            {parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-white font-bold">{part}</strong> : part)}
          </p>
        );
      }

      return <p key={idx} className="text-xs text-slate-300 leading-relaxed mb-1">{line}</p>;
    });
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col h-[82vh] pb-10">
        
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-3xl font-extrabold tracking-tight">Life Copilot AI</h1>
          <p className="text-sm text-slate-400">Context-aware cognitive consultant for decision mapping</p>
        </div>

        {/* Chat Terminal Frame */}
        <div className="flex-1 glass-panel rounded-3xl border-glassBorder flex flex-col justify-between overflow-hidden shadow-glass relative">
          <div className="absolute top-0 left-0 right-0 h-12 bg-slate-900/40 border-b border-glassBorder/10 px-6 flex items-center justify-between text-xs text-slate-500 font-mono">
            <span className="flex items-center gap-1.5"><Terminal className="w-3.5 h-3.5 text-accentCyan" /> copilot_secure_stream.sh</span>
            <span>RAG Active</span>
          </div>

          {/* Messages Logs */}
          <div className="flex-1 overflow-y-auto px-6 pt-16 pb-4 flex flex-col gap-4">
            {messages.map((msg: any, idx: number) => {
              const isAssistant = msg.role === 'assistant';
              return (
                <div 
                  key={idx} 
                  className={`flex ${isAssistant ? 'justify-start' : 'justify-end'} animate-fade-in`}
                >
                  <div className={`max-w-[75%] rounded-2xl p-4 border text-xs ${
                    isAssistant 
                      ? 'bg-slate-900/60 border-glassBorder text-slate-200 shadow-glass-inset' 
                      : 'bg-accentViolet/10 border-accentViolet/30 text-white shadow-accent-glow-violet'
                  }`}>
                    {isAssistant ? renderMessageContent(msg.content) : <p>{msg.content}</p>}
                    <span className="text-[9px] text-slate-500 font-mono block text-right mt-2">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}
            
            {loading && (
              <div className="flex justify-start">
                <div className="glass-panel rounded-2xl p-4 border-glassBorder text-xs text-slate-400 font-mono flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-accentCyan animate-ping" />
                  <span>Synthesizing recommendation tokens...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Suggestions & Input Actions */}
          <div className="p-4 border-t border-glassBorder/10 bg-slate-900/20 flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((p) => (
                <button
                  key={p}
                  onClick={() => handleSend(p)}
                  className="px-3 py-1.5 rounded-lg border border-glassBorder text-[10px] font-mono text-slate-400 hover:text-white hover:border-slate-400 hover:bg-white/5 transition-all"
                >
                  {p}
                </button>
              ))}
            </div>

            <form 
              onSubmit={(e: any) => { e.preventDefault(); handleSend(input); }}
              className="flex gap-2 relative"
            >
              <input 
                type="text" value={input} onChange={(e: any) => setInput(e.target.value)}
                placeholder="Ask Copilot about risk indices or next career roadmap steps..."
                className="flex-1 bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-2xl pl-4 pr-12 py-3 text-xs focus:outline-none transition-colors"
              />
              <button 
                type="submit"
                className="absolute right-2 top-2 p-1.5 rounded-xl bg-accentCyan/10 border border-accentCyan/30 text-accentCyan hover:bg-accentCyan/20 transition-all"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </form>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}
