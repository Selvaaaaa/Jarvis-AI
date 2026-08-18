import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Plus, TrendingUp, Calendar } from 'lucide-react';
import { useStore } from '../store/useStore';
import MoodSelector, { moods } from './MoodSelector';
import type { Mood } from '../store/useStore';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' as const } },
};

export default function JournalScreen() {
  const { journalEntries, addJournalEntry, currentMood } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [entryText, setEntryText] = useState('');
  const [entryMood, setEntryMood] = useState<Mood | null>(currentMood);

  const handleAddEntry = () => {
    if (!entryText.trim() || !entryMood) return;
    addJournalEntry({ mood: entryMood, text: entryText.trim() });
    setEntryText('');
    setEntryMood(currentMood);
    setShowAdd(false);
  };

  // Group entries by date
  const groupedEntries = journalEntries.reduce<Record<string, typeof journalEntries>>((acc, entry) => {
    const date = new Date(entry.timestamp).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    if (!acc[date]) acc[date] = [];
    acc[date].push(entry);
    return acc;
  }, {});

  // Mood distribution for mini chart
  const moodCounts = journalEntries.reduce<Record<string, number>>((acc, e) => {
    acc[e.mood] = (acc[e.mood] || 0) + 1;
    return acc;
  }, {});
  const totalEntries = journalEntries.length;

  return (
    <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <motion.div variants={item} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BookOpen size={22} style={{ color: 'var(--accent-lavender)' }} />
            Mood Journal
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Track your emotions and reflect on your journey
          </p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          style={{
            width: 40, height: 40, borderRadius: '50%',
            background: 'var(--primary)', border: 'none',
            cursor: 'pointer', color: 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px hsla(220,60%,55%,0.3)',
            transition: 'transform 200ms ease',
            transform: showAdd ? 'rotate(45deg)' : 'none',
          }}
        >
          <Plus size={20} />
        </button>
      </motion.div>

      {/* Add Entry Form */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card-static"
            style={{ padding: '20px', overflow: 'hidden' }}
          >
            <p style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>How are you feeling right now?</p>
            <MoodSelector selected={entryMood} onSelect={setEntryMood} compact />
            <textarea
              value={entryText}
              onChange={e => setEntryText(e.target.value)}
              placeholder="What's on your mind? Write freely..."
              style={{
                width: '100%', marginTop: '14px', padding: '12px 14px',
                background: 'var(--bg-surface)', border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                fontFamily: 'var(--font-body)', fontSize: '14px', lineHeight: 1.6,
                outline: 'none', resize: 'vertical', minHeight: '80px',
                transition: 'border-color 200ms ease',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'}
              onBlur={e => e.target.style.borderColor = 'var(--glass-border)'}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
              <button onClick={handleAddEntry} className="btn-primary" style={{ padding: '10px 24px' }}>
                Save Entry
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mood Overview Card */}
      {totalEntries > 0 && (
        <motion.div variants={item} className="glass-card" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <TrendingUp size={15} style={{ color: 'var(--accent-green)' }} />
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Mood Overview
            </span>
          </div>
          <div style={{ display: 'flex', gap: '3px', height: '32px', borderRadius: '8px', overflow: 'hidden' }}>
            {Object.entries(moodCounts).map(([mood, count]) => {
              const moodInfo = moods.find(m => m.key === mood);
              const pct = (count / totalEntries) * 100;
              const colorMap: Record<string, string> = {
                happy: 'hsl(45, 80%, 55%)', calm: 'hsl(190, 55%, 55%)', sad: 'hsl(220, 50%, 55%)',
                stressed: 'hsl(350, 55%, 55%)', tired: 'hsl(260, 40%, 55%)', nervous: 'hsl(30, 70%, 55%)',
                excited: 'hsl(15, 80%, 55%)', confident: 'hsl(155, 50%, 50%)',
              };
              return (
                <div
                  key={mood}
                  title={`${moodInfo?.emoji} ${moodInfo?.label}: ${count}`}
                  style={{
                    width: `${pct}%`, minWidth: '20px',
                    background: colorMap[mood] || 'var(--primary)',
                    opacity: 0.7, transition: 'width 400ms ease',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '12px',
                  }}
                >
                  {pct > 15 && moodInfo?.emoji}
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
            {Object.entries(moodCounts).map(([mood, count]) => {
              const moodInfo = moods.find(m => m.key === mood);
              return (
                <span key={mood} style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {moodInfo?.emoji} {count}
                </span>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Timeline */}
      <motion.div variants={item}>
        {Object.keys(groupedEntries).length > 0 ? (
          Object.entries(groupedEntries).map(([date, entries]) => (
            <div key={date} style={{ marginBottom: '20px' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px',
              }}>
                <Calendar size={13} style={{ color: 'var(--text-muted)' }} />
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {date}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {entries.map(entry => {
                  const moodInfo = moods.find(m => m.key === entry.mood);
                  return (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="glass-card"
                      style={{ padding: '14px 16px', display: 'flex', gap: '12px' }}
                    >
                      <div style={{
                        width: '3px', borderRadius: '2px', flexShrink: 0,
                        background: `var(--accent-${entry.mood === 'happy' ? 'amber' : entry.mood === 'sad' ? 'lavender' : entry.mood === 'stressed' ? 'rose' : entry.mood === 'confident' ? 'green' : 'cyan'})`,
                      }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {moodInfo?.emoji} {moodInfo?.label}
                          </span>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p style={{ fontSize: '13px', lineHeight: 1.55, color: 'var(--text-secondary)', margin: 0 }}>
                          {entry.text}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))
        ) : (
          <div className="glass-card" style={{ padding: '40px 24px', textAlign: 'center' }}>
            <span style={{ fontSize: '32px', display: 'block', marginBottom: '12px' }}>📝</span>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', fontWeight: 500 }}>
              Your journal is empty
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>
              Start tracking how you feel — it really helps.
            </p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
