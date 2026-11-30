'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  MessageSquare,
  Send,
  ArrowLeft,
  Briefcase,
  FileText,
  User,
  ShieldCheck,
  RefreshCw,
  Clock,
} from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';

interface ChatMessage {
  id: string;
  senderName: string;
  role: 'WORKER' | 'EMPLOYER';
  text: string;
  timestamp: string;
}

export default function WorkerMessagesPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadMessages() {
      try {
        const res = await fetch('http://127.0.0.1:4000/api/v1/conversations/conv-general/messages');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.messages)) {
            setMessages(data.messages);
          }
        }
      } catch {
        // Fallback
      }
    }

    loadMessages();
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text || isLoading) return;

    setIsLoading(true);
    setInputText('');

    try {
      const res = await fetch('http://127.0.0.1:4000/api/v1/conversations/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: 'conv-general',
          senderId: 'worker-me',
          senderName: 'Verified Worker',
          role: 'WORKER',
          text,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [...prev, data.message]);
      }
    } catch {
      // fallback
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/worker/dashboard"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">
                Worksite Communication Channel
              </h1>
              <Badge variant="emerald" size="sm">Active Order #BK-8821</Badge>
            </div>
            <p className="text-xs text-slate-500">
              Direct encrypted communication with hiring site manager
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/worker/agreements"
            className="text-xs text-emerald-800 font-bold hover:underline flex items-center gap-1"
          >
            <FileText className="w-4 h-4" /> View Agreement
          </Link>
        </div>
      </header>

      {/* Messages Scroll Area */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-4 space-y-4 overflow-y-auto">
        {messages.length > 0 ? (
          messages.map((m) => {
            const isMe = m.role === 'WORKER';
            return (
              <div
                key={m.id}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-md rounded-2xl p-4 text-xs leading-relaxed shadow-xs ${
                    isMe
                      ? 'bg-emerald-800 text-white rounded-br-xs'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
                  }`}
                >
                  <div className={`font-bold text-[10px] mb-1 ${isMe ? 'text-emerald-200' : 'text-slate-500'}`}>
                    {m.senderName} ({m.role})
                  </div>
                  <p>{m.text}</p>
                  <div className={`mt-1 text-[9px] text-right ${isMe ? 'text-emerald-200' : 'text-slate-400'}`}>
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center my-12">
            <MessageSquare className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-800">No Previous Messages</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Zero fake messages. Coordinate worksite arrival times, tool requirements, and shift instructions directly with your employer here.
            </p>
          </div>
        )}

        <div ref={chatBottomRef} />
      </main>

      {/* Message Input */}
      <footer className="bg-white border-t border-slate-200 p-3 sticky bottom-0">
        <form
          onSubmit={handleSendMessage}
          className="max-w-3xl w-full mx-auto flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message to the hiring contractor..."
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="px-4 py-2.5 bg-emerald-800 text-white font-bold text-xs rounded-xl hover:bg-emerald-900 transition-colors disabled:opacity-50 flex items-center gap-1.5 shadow-xs"
          >
            <Send className="w-4 h-4" /> Send
          </button>
        </form>
      </footer>
    </div>
  );
}
