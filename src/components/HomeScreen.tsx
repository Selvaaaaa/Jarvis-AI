import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Sparkles, TrendingUp, Clock } from 'lucide-react';
import { useStore } from '../store/useStore';
import MoodSelector from './MoodSelector';
import { moods } from './MoodSelector';
import type { Mood } from '../store/useStore';



function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return 'Still up?';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Hey, night owl';
}

function getTimeEmoji(): string {
  const hour = new Date().getHours();
  if (hour < 6) return '🌙';
  if (hour < 12) return '☀️';
  if (hour < 18) return '🌤️';
  if (hour < 21) return '🌅';
  return '🌙';
}

const presenceMessages = [
  "How's your energy today?",
  "Ready for something interesting?",
  "I'm here whenever you need to talk.",
  "Noticed you've been quiet — everything okay?",
  "Let's check in. How are you feeling?",
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

export default function HomeScreen() {
  const { setScreen, currentMood, setMood, memories, presenceMessage, setPresenceMessage } = useStore();
  const [showMoodPicker, setShowMoodPicker] = useState(false);

  useEffect(() => {
    if (!presenceMessage) {
      const msg = presenceMessages[Math.floor(Math.random() * presenceMessages.length)];
      setPresenceMessage(msg);
    }
  }, []);

  const moodInfo = currentMood ? moods.find(m => m.key === currentMood) : null;

  return (
    <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Greeting */}
      <motion.div variants={item}>
        <div style={{ marginBottom: '4px' }}>
          <span style={{ fontSize: '32px', marginRight: '8px' }}>{getTimeEmoji()}</span>
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '4px' }}>
          {getGreeting()}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
          {presenceMessage || "I'm here whenever you need me."}
        </p>
      </motion.div>

      {/* Emotional Status Card */}
      <motion.div variants={item} className="glass-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} style={{ color: 'var(--accent-amber)' }} />
            <span style={{ fontWeight: 600, fontSize: '14px' }}>How are you feeling?</span>
          </div>
          {moodInfo && (
            <span style={{
              fontSize: '13px',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}>
              {moodInfo.emoji} {moodInfo.label}
            </span>
          )}
        </div>

        {showMoodPicker ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.3 }}
          >
            <MoodSelector
              selected={currentMood}
              onSelect={(mood: Mood) => {
                setMood(mood);
                setShowMoodPicker(false);
              }}
            />
          </motion.div>
        ) : (
          <button
            onClick={() => setShowMoodPicker(true)}
            className="btn-ghost"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {currentMood ? 'Change mood' : 'Tap to check in'}
          </button>
        )}
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={item} style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={() => setScreen('companion')}
          className="btn-primary"
          style={{ flex: 1, padding: '16px', fontSize: '15px', borderRadius: 'var(--radius-lg)' }}
        >
          <MessageCircle size={18} />
          Talk to JARVIS X
        </button>
        <button
          onClick={() => setScreen('coach')}
          className="btn-ghost"
          style={{ padding: '16px', borderRadius: 'var(--radius-lg)' }}
        >
          <TrendingUp size={18} />
        </button>
      </motion.div>

      {/* Recent Memories */}
      <motion.div variants={item}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Clock size={15} style={{ color: 'var(--text-muted)' }} />
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
            Recent memories
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {memories.slice(0, 4).map((mem) => {
            const memMood = moods.find(m => m.key === mem.mood);
            return (
              <motion.div
                key={mem.id}
                variants={item}
                className="glass-card"
                style={{
                  padding: '14px 16px',
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'flex-start',
                }}
              >
                <span style={{ fontSize: '18px', flexShrink: 0, marginTop: '1px' }}>
                  {memMood?.emoji || '💭'}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '13px', lineHeight: 1.5, color: 'var(--text-primary)', margin: 0 }}>
                    {mem.text}
                  </p>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                    {formatTimeAgo(mem.timestamp)}
                  </span>
                </div>
              </motion.div>
            );
          })}

          {memories.length === 0 && (
            <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                Your memories will appear here as we talk ✨
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function formatTimeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
