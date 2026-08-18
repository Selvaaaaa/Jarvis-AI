import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from './store/useStore';
import Navigation from './components/Navigation';
import HomeScreen from './components/HomeScreen';
import CompanionScreen from './components/CompanionScreen';
import JournalScreen from './components/JournalScreen';
import CoachScreen from './components/CoachScreen';
import NotesScreen from './components/NotesScreen';
import './App.css';

const screens: Record<string, React.ComponentType> = {
  home: HomeScreen,
  companion: CompanionScreen,
  journal: JournalScreen,
  coach: CoachScreen,
  notes: NotesScreen,
};

function App() {
  const { currentScreen } = useStore();
  const Screen = screens[currentScreen] || HomeScreen;

  return (
    <div className="app-container">
      {/* Ambient background glow */}
      <div className="ambient-bg" />

      {/* Screen content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="screen-wrapper"
        >
          <Screen />
        </motion.div>
      </AnimatePresence>

      {/* Bottom navigation */}
      <Navigation />
    </div>
  );
}

export default App;
