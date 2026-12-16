'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  MapPin,
  Compass,
  ArrowLeft,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Globe,
  Sliders,
} from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';

interface Message {
  id: string;
  sender: 'user' | 'copilot';
  text: string;
  trade?: string;
  matchedCount?: number;
  matchedWorkers?: any[];
  timestamp: string;
}

export default function WorkerCopilotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'copilot',
      text: 'Namaste! I am your AI Rozgar Copilot. Tap the microphone or type below to find high-paying jobs near your location, check wage rates, or get help with your Skill Passport.',
      timestamp: '',
    },
  ]);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === 'welcome' && !m.timestamp
          ? { ...m, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
          : m
      )
    );
  }, []);
  const [inputText, setInputText] = useState('');
  const [language, setLanguage] = useState<'en' | 'hi' | 'kn'>('en');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lng: number; city: string } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string>('GPS Ready (Bengaluru)');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const requestGpsLocation = () => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      setGpsStatus('Requesting GPS coordinate...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            city: 'Bengaluru (Live GPS)',
          });
          setGpsStatus(`Lat: ${pos.coords.latitude.toFixed(4)}, Lng: ${pos.coords.longitude.toFixed(4)}`);
        },
        (err) => {
          setGpsStatus('GPS Permission Denied. Defaulting to Bengaluru Cluster.');
        },
        { timeout: 8000 }
      );
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/v1/copilot/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language,
          role: 'WORKER',
          coordinates: gpsLocation,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const copilotMsg: Message = {
          id: `bot-${Date.now()}`,
          sender: 'copilot',
          text: data.reply || 'Opportunity search completed.',
          trade: data.detectedTrade,
          matchedCount: data.matchedCount,
          matchedWorkers: data.matchedWorkers,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, copilotMsg]);
      } else {
        throw new Error('Inference failure');
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'copilot',
          text: 'Rozgar AI Assistant is currently unreachable or not configured for generative inference. Please browse live jobs in the Available Jobs tab or try again shortly.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVoiceRecording = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      try {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = language === 'hi' ? 'hi-IN' : (language === 'kn' ? 'kn-IN' : 'en-IN');
        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputText(transcript);
          setIsListening(false);
          handleSendMessage(transcript);
        };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);
        recognition.start();
      } catch {
        setIsListening(false);
      }
    } else {
      // Fallback simulation for unsupported browsers
      setIsListening(true);
      setTimeout(() => {
        setIsListening(false);
        const sampleQuery = language === 'hi' ? 'मेरे पास इलेक्ट्रीशियन का काम चाहिए' : 'Find carpentry work near me';
        setInputText(sampleQuery);
        handleSendMessage(sampleQuery);
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-3 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/worker/dashboard"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" /> AI Rozgar Copilot
              </h1>
              <Badge variant="emerald" size="sm">Active V2</Badge>
            </div>
            <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-slate-400" /> {gpsStatus}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-bold text-slate-600">
            <button
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 rounded-md transition-colors ${language === 'en' ? 'bg-white text-emerald-800 shadow-xs' : ''}`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('hi')}
              className={`px-2 py-1 rounded-md transition-colors ${language === 'hi' ? 'bg-white text-emerald-800 shadow-xs' : ''}`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => setLanguage('kn')}
              className={`px-2 py-1 rounded-md transition-colors ${language === 'kn' ? 'bg-white text-emerald-800 shadow-xs' : ''}`}
            >
              ಕನ್ನಡ
            </button>
          </div>

          <button
            onClick={requestGpsLocation}
            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
            title="Update Live GPS"
          >
            <Compass className="w-4 h-4 text-emerald-600" />
          </button>
        </div>
      </header>

      {/* Chat Messages Scroll Area */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-4 space-y-4 overflow-y-auto">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] sm:max-w-md rounded-2xl p-4 text-xs leading-relaxed shadow-xs ${
                m.sender === 'user'
                  ? 'bg-emerald-800 text-white rounded-br-xs'
                  : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
              }`}
            >
              <p>{m.text}</p>
              {m.trade && (
                <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="font-bold text-[10px] text-emerald-700">Trade: {m.trade}</span>
                  <Link
                    href="/find-workers"
                    className="text-[10px] font-bold text-blue-700 hover:underline flex items-center gap-0.5"
                  >
                    View Directory &rarr;
                  </Link>
                </div>
              )}
              <div className="mt-1 text-[9px] text-right opacity-60">
                {m.timestamp}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl p-3 text-xs text-slate-500 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
              <span>Analyzing hyperlocal availability...</span>
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </main>

      {/* Suggestion Chips */}
      <div className="max-w-3xl w-full mx-auto px-4 pb-2 flex gap-1.5 overflow-x-auto text-[11px]">
        <button
          onClick={() => handleSendMessage(language === 'hi' ? 'पास के काम खोजें' : 'Find work near me')}
          className="px-2.5 py-1 bg-white border border-slate-200 rounded-full text-slate-700 hover:bg-slate-100 shrink-0 shadow-2xs font-medium"
        >
          📍 {language === 'hi' ? 'पास के काम' : 'Work near me'}
        </button>
        <button
          onClick={() => handleSendMessage(language === 'hi' ? 'इलेक्ट्रीशियन काम' : 'Electrician jobs')}
          className="px-2.5 py-1 bg-white border border-slate-200 rounded-full text-slate-700 hover:bg-slate-100 shrink-0 shadow-2xs font-medium"
        >
          ⚡ {language === 'hi' ? 'इलेक्ट्रीशियन' : 'Electrician'}
        </button>
        <button
          onClick={() => handleSendMessage(language === 'hi' ? 'मेरी कमाई बताएं' : 'Explain my earnings')}
          className="px-2.5 py-1 bg-white border border-slate-200 rounded-full text-slate-700 hover:bg-slate-100 shrink-0 shadow-2xs font-medium"
        >
          💰 {language === 'hi' ? 'मेरी कमाई' : 'My Earnings'}
        </button>
        <button
          onClick={() => handleSendMessage(language === 'hi' ? 'स्किल पासपोर्ट कैसे सुधारें' : 'How to improve Skill Passport')}
          className="px-2.5 py-1 bg-white border border-slate-200 rounded-full text-slate-700 hover:bg-slate-100 shrink-0 shadow-2xs font-medium"
        >
          🛡️ {language === 'hi' ? 'स्किल पासपोर्ट' : 'Skill Passport'}
        </button>
      </div>

      {/* Input Tray */}
      <footer className="bg-white border-t border-slate-200 p-3 sticky bottom-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="max-w-3xl w-full mx-auto flex items-center gap-2"
        >
          <button
            type="button"
            onClick={toggleVoiceRecording}
            className={`p-2.5 rounded-xl transition-colors ${
              isListening ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
            title="Voice Input (Hindi/Kannada/English)"
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'माइक दबाकर बोलें या यहाँ लिखें...'
                : language === 'kn'
                ? 'ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ ಅಥವಾ ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...'
                : 'Speak or type your requirement...'
            }
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="p-2.5 bg-emerald-800 text-white rounded-xl hover:bg-emerald-900 transition-colors disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </footer>
    </div>
  );
}
