import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, MicOff } from 'lucide-react';
import { useStore } from '../store/useStore';
import AIOrb from './AIOrb';
import type { AIMode } from '../store/useStore';

const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

const modes: { key: AIMode; label: string; emoji: string }[] = [
  { key: 'friend', label: 'Friend', emoji: '😊' },
  { key: 'calm', label: 'Calm', emoji: '🧘' },
  { key: 'wingman', label: 'Wingman', emoji: '🔥' },
  { key: 'latenight', label: 'Late Night', emoji: '🌙' },
  { key: 'motivation', label: 'Motivate', emoji: '💪' },
  { key: 'deeptalk', label: 'Deep Talk', emoji: '🌊' },
  { key: 'coach', label: 'Coach', emoji: '🎯' },
];

export default function CompanionScreen() {
  const {
    chatMessages, addChatMessage, aiState, setAIState,
    aiMode, setAIMode,
  } = useStore();

  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const recognitionRef = useRef<any>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const elevenLabsAudioRef = useRef<HTMLAudioElement | null>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // WebSocket connection
  useEffect(() => {
    let ws: WebSocket;
    let reconnect: ReturnType<typeof setTimeout>;

    const connect = () => {
      try {
        ws = new WebSocket('ws://localhost:8000/api/v1/stream');
        wsRef.current = ws;

        ws.onopen = () => useStore.getState().setConnected(true);
        ws.onclose = () => {
          useStore.getState().setConnected(false);
          wsRef.current = null;
          reconnect = setTimeout(connect, 3000);
        };
        ws.onerror = () => useStore.getState().setConnected(false);

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'BRAIN_REPLY') {
              setAIState('speaking');
              addChatMessage({ role: 'ai', text: data.text });
              speakText(data.text);
            }
          } catch (e) { console.error(e); }
        };
      } catch (e) { console.error(e); }
    };

    connect();
    return () => {
      if (ws) ws.close();
      clearTimeout(reconnect);
    };
  }, []);

  const speakText = async (text: string) => {
    if (elevenLabsAudioRef.current) {
      elevenLabsAudioRef.current.pause();
      elevenLabsAudioRef.current = null;
    }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setAIState('speaking');

    try {
      const res = await fetch('http://localhost:8000/api/v1/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, personality: aiMode.toUpperCase() }),
      });

      if (!res.ok) throw new Error('TTS error');
      const data = await res.json();

      if (data.status === 'OK' && data.audio_base64) {
        const audio = new Audio(`data:audio/mpeg;base64,${data.audio_base64}`);
        elevenLabsAudioRef.current = audio;
        audio.onended = () => { setAIState('idle'); elevenLabsAudioRef.current = null; };
        audio.onerror = () => { elevenLabsAudioRef.current = null; speakFallback(text); };
        await audio.play();
      } else throw new Error('No audio');
    } catch {
      speakFallback(text);
    }
  };

  const speakFallback = (text: string) => {
    if (!window.speechSynthesis) { setAIState('idle'); return; }
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const engVoice = voices.find(v => v.lang.includes('en-IN') || v.lang.includes('en-GB'));
    if (engVoice) utt.voice = engVoice;
    utt.pitch = 1.0;
    utt.rate = 0.95;
    utt.onend = () => { setAIState('idle'); utteranceRef.current = null; };
    utt.onerror = () => { setAIState('idle'); utteranceRef.current = null; };
    utteranceRef.current = utt;
    window.speechSynthesis.speak(utt);
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    addChatMessage({ role: 'user', text });
    setAIState('thinking');

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ event: 'QUERY', query: text, personality: aiMode.toUpperCase() }));
    } else {
      // Offline fallback
      setTimeout(() => {
        const replies = [
          "I hear you. That's a really thoughtful thing to share.",
          "Thanks for telling me that. Want to talk more about it?",
          "I appreciate you opening up. I'm right here.",
          "That makes a lot of sense. How does that make you feel?",
        ];
        const reply = replies[Math.floor(Math.random() * replies.length)];
        addChatMessage({ role: 'ai', text: reply });
        setAIState('idle');
      }, 1200);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setAIState('idle');
      return;
    }

    if (!SpeechRecognition) {
      setIsListening(true);
      setAIState('listening');
      setTimeout(() => { setIsListening(false); setAIState('idle'); }, 4000);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-IN';
    recognitionRef.current = rec;

    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
      // Auto-send
      addChatMessage({ role: 'user', text: transcript });
      setAIState('thinking');
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ event: 'QUERY', query: transcript, personality: aiMode.toUpperCase() }));
      }
    };
    rec.onend = () => setIsListening(false);
    rec.onerror = () => { setIsListening(false); setAIState('idle'); };

    setIsListening(true);
    setAIState('listening');
    rec.start();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', gap: '12px' }}>
      {/* Mode Selector */}
      <div style={{
        display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px',
        scrollbarWidth: 'none', msOverflowStyle: 'none',
      }}>
        {modes.map(m => (
          <button
            key={m.key}
            onClick={() => setAIMode(m.key)}
            style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              padding: '7px 14px', borderRadius: 'var(--radius-full)',
              background: aiMode === m.key ? 'var(--primary-dim)' : 'var(--bg-surface)',
              border: `1px solid ${aiMode === m.key ? 'hsla(220,60%,55%,0.2)' : 'var(--glass-border)'}`,
              color: aiMode === m.key ? 'var(--primary-light)' : 'var(--text-secondary)',
              fontSize: '12px', fontWeight: 600, cursor: 'pointer',
              whiteSpace: 'nowrap', transition: 'all 200ms ease',
              fontFamily: 'var(--font-body)',
            }}
          >
            <span>{m.emoji}</span>
            <span>{m.label}</span>
          </button>
        ))}
      </div>

      {/* AI Orb + Chat Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Orb (when no messages) */}
        <AnimatePresence>
          {chatMessages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', padding: '32px 0',
              }}
            >
              <AIOrb state={aiState} size={160} onClick={toggleListening} />
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                style={{
                  marginTop: '16px', color: 'var(--text-secondary)',
                  fontSize: '14px', textAlign: 'center',
                }}
              >
                {aiState === 'listening' ? 'Listening...' :
                 aiState === 'thinking' ? 'Thinking...' :
                 aiState === 'speaking' ? 'Speaking...' :
                 'Tap the orb or type below'}
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat Messages */}
        <div style={{
          flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column',
          gap: '10px', padding: '8px 0',
        }}>
          <AnimatePresence initial={false}>
            {chatMessages.map(msg => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                style={{
                  display: 'flex',
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                }}
              >
                <div style={{
                  maxWidth: '80%',
                  padding: '12px 16px',
                  borderRadius: msg.role === 'user'
                    ? '18px 18px 4px 18px'
                    : '18px 18px 18px 4px',
                  background: msg.role === 'user'
                    ? 'var(--primary)'
                    : 'var(--bg-elevated)',
                  border: msg.role === 'user'
                    ? 'none'
                    : '1px solid var(--glass-border)',
                  color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                  fontSize: '14px',
                  lineHeight: 1.55,
                  boxShadow: msg.role === 'user'
                    ? '0 4px 12px hsla(220,60%,55%,0.25)'
                    : 'var(--shadow-sm)',
                }}>
                  {msg.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          <AnimatePresence>
            {aiState === 'thinking' && chatMessages.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{ display: 'flex', gap: '5px', padding: '8px 16px' }}
              >
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    style={{
                      width: 7, height: 7, borderRadius: '50%',
                      background: 'var(--text-muted)',
                      animation: `bounce-dots 1.2s ease-in-out ${i * 0.15}s infinite`,
                    }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Input Bar */}
      <div style={{
        display: 'flex', gap: '8px', alignItems: 'center',
        padding: '4px',
        background: 'var(--bg-card)',
        backdropFilter: 'blur(20px)',
        border: '1px solid var(--glass-border)',
        borderRadius: 'var(--radius-xl)',
      }}>
        <button
          onClick={toggleListening}
          style={{
            width: 42, height: 42, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: isListening ? 'var(--accent-amber-dim)' : 'transparent',
            border: `1px solid ${isListening ? 'var(--accent-amber)' : 'transparent'}`,
            cursor: 'pointer', transition: 'all 200ms ease',
            color: isListening ? 'var(--accent-amber)' : 'var(--text-muted)',
            animation: isListening ? 'pulse-soft 1.5s ease-in-out infinite' : 'none',
          }}
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="What's on your mind?"
          style={{
            flex: 1, background: 'transparent', border: 'none',
            color: 'var(--text-primary)', fontSize: '14px',
            fontFamily: 'var(--font-body)', outline: 'none',
            padding: '10px 4px',
          }}
        />

        {input.trim() && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            onClick={handleSend}
            style={{
              width: 40, height: 40, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'var(--primary)', border: 'none',
              cursor: 'pointer', color: 'white',
              boxShadow: '0 4px 12px hsla(220,60%,55%,0.3)',
            }}
          >
            <Send size={16} />
          </motion.button>
        )}
      </div>
    </div>
  );
}
