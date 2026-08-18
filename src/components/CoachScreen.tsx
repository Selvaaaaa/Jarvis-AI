import { motion } from 'framer-motion';
import { Target, CheckCircle2, Circle, Lightbulb, MessageSquare, Users, Smile, Eye, Volume2, HandMetal } from 'lucide-react';
import { useStore } from '../store/useStore';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' as const } },
};

const lessons = [
  {
    title: 'Conversational Flow',
    desc: 'Learn to keep conversations going naturally without awkward silences.',
    icon: MessageSquare, color: 'var(--primary-light)',
  },
  {
    title: 'Active Listening',
    desc: 'Truly hear people — and make them feel understood.',
    icon: Volume2, color: 'var(--accent-cyan)',
  },
  {
    title: 'Storytelling',
    desc: 'Share experiences that captivate and connect with people.',
    icon: Lightbulb, color: 'var(--accent-amber)',
  },
  {
    title: 'Body Language',
    desc: 'Understand and project confident, open body language.',
    icon: Eye, color: 'var(--accent-lavender)',
  },
  {
    title: 'Humor & Timing',
    desc: 'Add lightness to conversations with natural, well-timed humor.',
    icon: Smile, color: 'var(--accent-green)',
  },
  {
    title: 'Making Friends',
    desc: 'Turn acquaintances into genuine friends through authentic connection.',
    icon: Users, color: 'var(--accent-rose)',
  },
];

const wingmanTips = [
  { emoji: '🧘', text: 'Take 3 deep breaths before entering any social situation.' },
  { emoji: '💭', text: 'Prepare 2-3 conversation starters based on the context.' },
  { emoji: '😊', text: 'Smile genuinely — it makes you approachable and calms your nerves.' },
  { emoji: '👂', text: 'Focus on listening first, speaking second.' },
  { emoji: '🎯', text: 'Set one small goal: "I\'ll talk to at least one new person."' },
];

const difficultyColors: Record<string, string> = {
  easy: 'var(--accent-green)',
  medium: 'var(--accent-amber)',
  hard: 'var(--accent-rose)',
};

export default function CoachScreen() {
  const { missions, toggleMission } = useStore();
  const completed = missions.filter(m => m.completed).length;
  const total = missions.length;
  const progressPct = total > 0 ? (completed / total) * 100 : 0;

  return (
    <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <motion.div variants={item}>
        <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Target size={22} style={{ color: 'var(--accent-amber)' }} />
          Social Coach
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Build confidence, one step at a time
        </p>
      </motion.div>

      {/* Progress Card */}
      <motion.div variants={item} className="glass-card-static" style={{
        padding: '20px',
        background: 'linear-gradient(135deg, hsla(220, 60%, 55%, 0.08), hsla(260, 45%, 60%, 0.06))',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '14px', fontWeight: 600 }}>Your Progress</span>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            {completed}/{total} missions
          </span>
        </div>
        <div style={{ height: '6px', background: 'var(--bg-surface)', borderRadius: '3px', overflow: 'hidden' }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' as const }}
            style={{
              height: '100%', borderRadius: '3px',
              background: 'linear-gradient(90deg, var(--primary), var(--accent-lavender))',
            }}
          />
        </div>
        {completed > 0 && (
          <p style={{ fontSize: '12px', color: 'var(--accent-green)', marginTop: '8px' }}>
            🎉 {completed === total ? 'All missions complete! You\'re crushing it.' : `${completed} done — keep going!`}
          </p>
        )}
      </motion.div>

      {/* Daily Missions */}
      <motion.div variants={item}>
        <h2 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Today's Missions
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {missions.map(mission => (
            <motion.div
              key={mission.id}
              whileTap={{ scale: 0.98 }}
              className="glass-card"
              onClick={() => toggleMission(mission.id)}
              style={{
                padding: '16px', cursor: 'pointer',
                opacity: mission.completed ? 0.6 : 1,
                transition: 'opacity 300ms ease',
              }}
            >
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div style={{ marginTop: '2px', flexShrink: 0 }}>
                  {mission.completed ? (
                    <CheckCircle2 size={20} style={{ color: 'var(--accent-green)' }} />
                  ) : (
                    <Circle size={20} style={{ color: 'var(--text-muted)' }} />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{
                      fontSize: '14px', fontWeight: 600,
                      textDecoration: mission.completed ? 'line-through' : 'none',
                      color: mission.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                    }}>
                      {mission.title}
                    </span>
                    <span style={{
                      fontSize: '10px', fontWeight: 600, padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      background: `${difficultyColors[mission.difficulty]}15`,
                      color: difficultyColors[mission.difficulty],
                      textTransform: 'uppercase', letterSpacing: '0.5px',
                    }}>
                      {mission.difficulty}
                    </span>
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
                    {mission.description}
                  </p>
                  {mission.tip && !mission.completed && (
                    <p style={{
                      fontSize: '11px', color: 'var(--accent-amber)',
                      marginTop: '8px', padding: '6px 10px',
                      background: 'var(--accent-amber-dim)',
                      borderRadius: 'var(--radius-sm)', lineHeight: 1.4,
                    }}>
                      💡 {mission.tip}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Wingman Prep */}
      <motion.div variants={item} className="glass-card-static" style={{ padding: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <HandMetal size={16} style={{ color: 'var(--accent-amber)' }} />
          <span style={{ fontSize: '14px', fontWeight: 700 }}>Wingman Quick Prep</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {wingmanTips.map((tip, i) => (
            <div key={i} style={{
              display: 'flex', gap: '10px', alignItems: 'center',
              padding: '8px 0',
              borderBottom: i < wingmanTips.length - 1 ? '1px solid var(--glass-border)' : 'none',
            }}>
              <span style={{ fontSize: '16px' }}>{tip.emoji}</span>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {tip.text}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Communication Lessons */}
      <motion.div variants={item}>
        <h2 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Communication Skills
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '10px' }}>
          {lessons.map((lesson, i) => {
            const Icon = lesson.icon;
            return (
              <motion.div
                key={i}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="glass-card"
                style={{ padding: '16px', cursor: 'pointer' }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: 'var(--radius-sm)',
                  background: `${lesson.color}15`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '10px',
                }}>
                  <Icon size={18} style={{ color: lesson.color }} />
                </div>
                <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '4px' }}>{lesson.title}</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>{lesson.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
