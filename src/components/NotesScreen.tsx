import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StickyNote, Plus, Trash2, CheckSquare, Square, Clock, X } from 'lucide-react';
import { useStore } from '../store/useStore';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' as const } },
};

export default function NotesScreen() {
  const { notes, addNote, deleteNote, toggleNoteComplete } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [isReminder, setIsReminder] = useState(false);
  const [reminderTime, setReminderTime] = useState('');

  const handleAdd = () => {
    if (!noteText.trim()) return;
    addNote({
      text: noteText.trim(),
      isReminder,
      reminderTime: isReminder ? reminderTime : undefined,
      completed: false,
    });
    setNoteText('');
    setIsReminder(false);
    setReminderTime('');
    setShowAdd(false);
  };

  const reminders = notes.filter(n => n.isReminder);
  const quickNotes = notes.filter(n => !n.isReminder);

  return (
    <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <motion.div variants={item} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <StickyNote size={22} style={{ color: 'var(--accent-cyan)' }} />
            Notes & Reminders
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Quick thoughts and gentle reminders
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

      {/* Add Note Form */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card-static"
            style={{ padding: '20px', overflow: 'hidden' }}
          >
            <textarea
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              placeholder="What do you want to remember?"
              autoFocus
              style={{
                width: '100%', padding: '12px 14px',
                background: 'var(--bg-surface)', border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                fontFamily: 'var(--font-body)', fontSize: '14px', lineHeight: 1.6,
                outline: 'none', resize: 'vertical', minHeight: '70px',
                transition: 'border-color 200ms ease',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'}
              onBlur={e => e.target.style.borderColor = 'var(--glass-border)'}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setIsReminder(!isReminder)}
                className="btn-ghost"
                style={{
                  padding: '7px 14px', fontSize: '12px',
                  background: isReminder ? 'var(--accent-amber-dim)' : undefined,
                  borderColor: isReminder ? 'var(--accent-amber)' : undefined,
                  color: isReminder ? 'var(--accent-amber)' : undefined,
                }}
              >
                <Clock size={14} />
                {isReminder ? 'Reminder On' : 'Add Reminder'}
              </button>

              {isReminder && (
                <input
                  type="datetime-local"
                  value={reminderTime}
                  onChange={e => setReminderTime(e.target.value)}
                  style={{
                    padding: '6px 10px', background: 'var(--bg-surface)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
                    fontSize: '12px', fontFamily: 'var(--font-body)', outline: 'none',
                  }}
                />
              )}

              <div style={{ flex: 1 }} />
              <button onClick={handleAdd} className="btn-primary" style={{ padding: '9px 20px', fontSize: '13px' }}>
                Save
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reminders */}
      {reminders.length > 0 && (
        <motion.div variants={item}>
          <h2 style={{
            fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)',
            textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px',
            display: 'flex', alignItems: 'center', gap: '6px',
          }}>
            <Clock size={13} /> Reminders
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {reminders.map(note => (
              <motion.div
                key={note.id}
                layout
                className="glass-card"
                style={{
                  padding: '14px 16px', display: 'flex', gap: '12px', alignItems: 'flex-start',
                  opacity: note.completed ? 0.5 : 1,
                }}
              >
                <button
                  onClick={() => toggleNoteComplete(note.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginTop: '1px', flexShrink: 0 }}
                >
                  {note.completed ? (
                    <CheckSquare size={18} style={{ color: 'var(--accent-green)' }} />
                  ) : (
                    <Square size={18} style={{ color: 'var(--text-muted)' }} />
                  )}
                </button>
                <div style={{ flex: 1 }}>
                  <p style={{
                    fontSize: '14px', margin: 0, lineHeight: 1.5,
                    textDecoration: note.completed ? 'line-through' : 'none',
                    color: note.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                  }}>
                    {note.text}
                  </p>
                  {note.reminderTime && (
                    <span style={{ fontSize: '11px', color: 'var(--accent-amber)', marginTop: '4px', display: 'block' }}>
                      ⏰ {new Date(note.reminderTime).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => deleteNote(note.id)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer', padding: '4px',
                    color: 'var(--text-muted)', opacity: 0.5, transition: 'opacity 200ms',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                  onMouseLeave={e => (e.currentTarget.style.opacity = '0.5')}
                >
                  <X size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Quick Notes */}
      <motion.div variants={item}>
        <h2 style={{
          fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)',
          textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px',
          display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          <StickyNote size={13} /> Notes
        </h2>

        {quickNotes.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '10px' }}>
            <AnimatePresence>
              {quickNotes.map(note => (
                <motion.div
                  key={note.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="glass-card"
                  style={{ padding: '16px', position: 'relative' }}
                >
                  <p style={{ fontSize: '13px', lineHeight: 1.6, color: 'var(--text-primary)', margin: 0, marginBottom: '8px' }}>
                    {note.text}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                      {formatDate(note.timestamp)}
                    </span>
                    <button
                      onClick={() => deleteNote(note.id)}
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer', padding: '4px',
                        color: 'var(--text-muted)', opacity: 0.4, transition: 'opacity 200ms',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                      onMouseLeave={e => (e.currentTarget.style.opacity = '0.4')}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="glass-card" style={{ padding: '40px 24px', textAlign: 'center' }}>
            <span style={{ fontSize: '32px', display: 'block', marginBottom: '12px' }}>💭</span>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', fontWeight: 500 }}>
              No notes yet
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>
              Capture thoughts, ideas, or things you want to remember.
            </p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' · ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
