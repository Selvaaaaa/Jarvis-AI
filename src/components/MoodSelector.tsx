import type { Mood } from '../store/useStore';

interface MoodSelectorProps {
  selected: Mood | null;
  onSelect: (mood: Mood) => void;
  compact?: boolean;
}

const moods: { key: Mood; emoji: string; label: string }[] = [
  { key: 'happy', emoji: '😊', label: 'Happy' },
  { key: 'calm', emoji: '😌', label: 'Calm' },
  { key: 'sad', emoji: '😔', label: 'Sad' },
  { key: 'stressed', emoji: '😰', label: 'Stressed' },
  { key: 'tired', emoji: '🥱', label: 'Tired' },
  { key: 'nervous', emoji: '😬', label: 'Nervous' },
  { key: 'excited', emoji: '🔥', label: 'Excited' },
  { key: 'confident', emoji: '💪', label: 'Confident' },
];

export default function MoodSelector({ selected, onSelect, compact }: MoodSelectorProps) {
  return (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: compact ? '6px' : '8px',
      justifyContent: 'center',
    }}>
      {moods.map(m => (
        <button
          key={m.key}
          onClick={() => onSelect(m.key)}
          className={`mood-chip mood-${m.key} ${selected === m.key ? 'active' : ''}`}
          style={{
            background: selected === m.key ? undefined : 'var(--bg-surface)',
            borderColor: selected === m.key ? undefined : 'var(--glass-border)',
            color: selected === m.key ? undefined : 'var(--text-secondary)',
            fontSize: compact ? '12px' : '13px',
            padding: compact ? '5px 10px' : '6px 14px',
          }}
        >
          <span>{m.emoji}</span>
          <span>{m.label}</span>
        </button>
      ))}
    </div>
  );
}

export { moods };
