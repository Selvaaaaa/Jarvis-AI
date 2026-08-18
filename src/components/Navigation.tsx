import { Home, MessageCircle, BookOpen, Target, StickyNote } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { Screen } from '../store/useStore';
import { motion } from 'framer-motion';

const tabs: { key: Screen; label: string; icon: typeof Home }[] = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'companion', label: 'Chat', icon: MessageCircle },
  { key: 'journal', label: 'Journal', icon: BookOpen },
  { key: 'coach', label: 'Coach', icon: Target },
  { key: 'notes', label: 'Notes', icon: StickyNote },
];

export default function Navigation() {
  const { currentScreen, setScreen } = useStore();

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      display: 'flex',
      justifyContent: 'center',
      padding: '0 16px 12px',
      pointerEvents: 'none',
    }}>
      <div style={{
        display: 'flex',
        gap: '4px',
        padding: '8px 12px',
        background: 'rgba(15, 17, 23, 0.85)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '20px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        pointerEvents: 'auto',
        maxWidth: '420px',
        width: '100%',
      }}>
        {tabs.map(tab => {
          const isActive = currentScreen === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setScreen(tab.key)}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '3px',
                padding: '8px 4px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                borderRadius: '14px',
                position: 'relative',
                transition: 'all 200ms ease',
              }}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-pill"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'var(--primary-dim)',
                    borderRadius: '14px',
                    border: '1px solid hsla(220, 60%, 55%, 0.15)',
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Icon
                size={20}
                style={{
                  position: 'relative',
                  zIndex: 1,
                  color: isActive ? 'var(--primary-light)' : 'var(--text-muted)',
                  transition: 'color 200ms ease',
                }}
              />
              <span style={{
                fontSize: '10px',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--primary-light)' : 'var(--text-muted)',
                position: 'relative',
                zIndex: 1,
                transition: 'color 200ms ease',
                letterSpacing: '0.3px',
              }}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
