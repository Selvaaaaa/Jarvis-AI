import { create } from 'zustand';

export type Screen = 'home' | 'companion' | 'journal' | 'coach' | 'notes';
export type Mood = 'happy' | 'calm' | 'sad' | 'stressed' | 'tired' | 'nervous' | 'excited' | 'confident';
export type AIMode = 'friend' | 'calm' | 'wingman' | 'latenight' | 'motivation' | 'deeptalk' | 'coach';
export type AIState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface Memory {
  id: string;
  text: string;
  mood: Mood;
  timestamp: number;
  type: 'emotion' | 'milestone' | 'growth' | 'memory';
}

export interface JournalEntry {
  id: string;
  mood: Mood;
  text: string;
  reflection?: string;
  timestamp: number;
  hasVoiceNote?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
  emotion?: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  completed: boolean;
  tip?: string;
}

export interface Note {
  id: string;
  text: string;
  timestamp: number;
  isReminder?: boolean;
  reminderTime?: string;
  completed?: boolean;
}

interface JarvisStore {
  // Navigation
  currentScreen: Screen;
  setScreen: (screen: Screen) => void;

  // Mood
  currentMood: Mood | null;
  setMood: (mood: Mood) => void;

  // AI
  aiMode: AIMode;
  setAIMode: (mode: AIMode) => void;
  aiState: AIState;
  setAIState: (state: AIState) => void;

  // Chat
  chatMessages: ChatMessage[];
  addChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChat: () => void;

  // Memories
  memories: Memory[];
  addMemory: (mem: Omit<Memory, 'id' | 'timestamp'>) => void;

  // Journal
  journalEntries: JournalEntry[];
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'timestamp'>) => void;

  // Missions
  missions: Mission[];
  toggleMission: (id: string) => void;

  // Notes
  notes: Note[];
  addNote: (note: Omit<Note, 'id' | 'timestamp'>) => void;
  deleteNote: (id: string) => void;
  toggleNoteComplete: (id: string) => void;

  // Presence
  presenceMessage: string | null;
  setPresenceMessage: (msg: string | null) => void;

  // WebSocket
  isConnected: boolean;
  setConnected: (connected: boolean) => void;
}

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const defaultMissions: Mission[] = [
  {
    id: 'm1', title: 'Talk to someone new', difficulty: 'easy', category: 'Social',
    description: 'Start a casual conversation with someone you don\'t usually talk to — a colleague, a barista, or a neighbor.',
    tip: 'Start with something you both can see — the weather, the coffee, the place.', completed: false
  },
  {
    id: 'm2', title: 'Hold eye contact', difficulty: 'easy', category: 'Confidence',
    description: 'During your next conversation, practice maintaining comfortable eye contact for 3-5 seconds at a time.',
    tip: 'Look at the triangle between their eyes and nose — it feels natural.', completed: false
  },
  {
    id: 'm3', title: 'Tell a short story', difficulty: 'medium', category: 'Charisma',
    description: 'Share a short personal story or anecdote in a conversation today. Make it vivid and relatable.',
    tip: 'Use the formula: Setup → Tension → Resolution. Keep it under 60 seconds.', completed: false
  },
  {
    id: 'm4', title: 'Give a genuine compliment', difficulty: 'easy', category: 'Connection',
    description: 'Compliment someone on something specific — their work, their style, or something they said.',
    tip: 'Be specific. "That was a great point about X" beats "You\'re great."', completed: false
  },
  {
    id: 'm5', title: 'Embrace comfortable silence', difficulty: 'hard', category: 'Confidence',
    description: 'In your next conversation, resist the urge to fill every pause. Let silence breathe naturally.',
    tip: 'Silence shows confidence. A calm nod during a pause speaks volumes.', completed: false
  },
  {
    id: 'm6', title: 'Ask deeper questions', difficulty: 'medium', category: 'Connection',
    description: 'Move beyond small talk. Ask someone "What\'s something you\'re excited about lately?" or similar.',
    tip: 'People love talking about their passions. Follow up with curiosity.', completed: false
  },
];

export const useStore = create<JarvisStore>((set) => ({
  currentScreen: 'home',
  setScreen: (screen) => set({ currentScreen: screen }),

  currentMood: null,
  setMood: (mood) => set({ currentMood: mood }),

  aiMode: 'friend',
  setAIMode: (mode) => set({ aiMode: mode }),
  aiState: 'idle',
  setAIState: (state) => set({ aiState: state }),

  chatMessages: [],
  addChatMessage: (msg) => set((s) => ({
    chatMessages: [...s.chatMessages, { ...msg, id: uid(), timestamp: Date.now() }]
  })),
  clearChat: () => set({ chatMessages: [] }),

  memories: [
    { id: 'mem1', text: 'First conversation with JARVIS X — feeling curious and hopeful.', mood: 'excited', timestamp: Date.now() - 86400000, type: 'milestone' },
    { id: 'mem2', text: 'Talked about social confidence — working on speaking up more.', mood: 'nervous', timestamp: Date.now() - 43200000, type: 'growth' },
  ],
  addMemory: (mem) => set((s) => ({
    memories: [{ ...mem, id: uid(), timestamp: Date.now() }, ...s.memories]
  })),

  journalEntries: [],
  addJournalEntry: (entry) => set((s) => ({
    journalEntries: [{ ...entry, id: uid(), timestamp: Date.now() }, ...s.journalEntries]
  })),

  missions: defaultMissions,
  toggleMission: (id) => set((s) => ({
    missions: s.missions.map(m => m.id === id ? { ...m, completed: !m.completed } : m)
  })),

  notes: [],
  addNote: (note) => set((s) => ({
    notes: [{ ...note, id: uid(), timestamp: Date.now() }, ...s.notes]
  })),
  deleteNote: (id) => set((s) => ({
    notes: s.notes.filter(n => n.id !== id)
  })),
  toggleNoteComplete: (id) => set((s) => ({
    notes: s.notes.map(n => n.id === id ? { ...n, completed: !n.completed } : n)
  })),

  presenceMessage: null,
  setPresenceMessage: (msg) => set({ presenceMessage: msg }),

  isConnected: false,
  setConnected: (connected) => set({ isConnected: connected }),
}));
