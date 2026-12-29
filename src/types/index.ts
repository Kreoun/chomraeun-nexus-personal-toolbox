export type ActiveModule =
  | 'overview'
  | 'profile'
  | 'discover'
  | 'vibecoding'
  | 'sandbox'
  | 'procurement'
  | 'scheduling'
  | 'knowledge'
  | 'research'
  | 'tech'
  | 'ai'
  | 'agent'
  | 'habits'
  | 'finance'
  | 'books'
  | 'resources'
  | 'mediastudio'
  | 'appearance'
  | 'backup';

// --- Scheduling Types ---
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface ScheduleEvent {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: 'work' | 'personal' | 'learning' | 'health' | 'meeting';
  priority: 'low' | 'medium' | 'high';
  isCompleted?: boolean;
  status?: TaskStatus;
  completedFocusSessions?: number;
  focusMinutesLogged?: number;
}

export interface FocusSession {
  id: string;
  eventId?: string; // Linked task / event ID
  taskTitle: string;
  durationMinutes: number;
  completedAt: string;
}

// --- Knowledge Types ---
export interface Note {
  id: string;
  title: string;
  content: string; // Markdown
  category: string;
  folder: string;
  tags: string[];
  pinned?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CheatSheet {
  id: string;
  title: string;
  category: string;
  items: { label: string; command: string; explanation?: string }[];
}

// --- Research Types ---
export interface ResearchProject {
  id: string;
  title: string;
  hypothesis: string;
  status: 'ideation' | 'in-progress' | 'synthesizing' | 'published';
  tags: string[];
  sources: ResearchSource[];
  findings: string[];
  summaryReport?: string;
  updatedAt: string;
}

export interface ResearchSource {
  id: string;
  title: string;
  url?: string;
  author?: string;
  year?: string;
  citationType: 'paper' | 'article' | 'book' | 'repository' | 'video';
  keyNotes: string;
}

// --- Habit Types ---
export interface Habit {
  id: string;
  name: string;
  category: 'health' | 'mind' | 'code' | 'finance' | 'lifestyle';
  frequency: 'daily' | 'weekdays' | 'weekends';
  targetDaysPerWeek: number;
  completedDates: string[]; // ['2026-10-09', '2026-10-10']
  currentStreak: number;
  bestStreak: number;
  icon?: string;
  color?: string;
  createdAt: string;
}

// --- Finance Types ---
export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  currency: string;
  date: string; // YYYY-MM-DD
  description: string;
  account?: string;
}

export interface BudgetLimit {
  category: string;
  monthlyLimit: number;
}

// --- Books Library Types ---
export interface Book {
  id: string;
  title: string;
  author: string;
  status: 'want-to-read' | 'reading' | 'completed' | 'on-hold';
  rating: number; // 1-5
  currentPage: number;
  totalPages: number;
  genre: string;
  coverColor?: string;
  keyTakeaways: string[];
  quotes: string[];
  finishedDate?: string;
}

// --- Resources / Bookmarks Types ---
export interface ResourceBookmark {
  id: string;
  title: string;
  url: string;
  category:
    | 'tools'
    | 'articles'
    | 'design'
    | 'dev'
    | 'reading'
    | 'ai'
    | 'agents'
    | 'vibecoding'
    | 'science'
    | 'cs';
  folder?: string;
  status?: 'saved' | 'testing' | 'daily' | 'dropped' | 'archived';
  pricing?: 'free' | 'freemium' | 'paid' | 'opensource';
  rating?: number; // 1-5
  lastTested?: string; // YYYY-MM-DD
  pros?: string;
  cons?: string;
  tags: string[];
  notes?: string;
  isFavorite: boolean;
  addedAt: string;
}

// --- AI & Agent Types ---
export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface AgentStep {
  stepNumber: number;
  thought: string;
  action: string;
  result: string;
  timestamp: string;
  isComplete: boolean;
}

export interface AgentRun {
  id: string;
  agentType: string;
  task: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  steps: AgentStep[];
  startedAt: string;
  finishedAt?: string;
}

// --- User Profile & CV Types ---
export interface ProfileExperience {
  id: string;
  role: string;
  company: string;
  period: string;
  highlights: string[];
}

export interface ProfileEducation {
  id: string;
  degree: string;
  institution: string;
  period: string;
}

export interface ProfileSkillGroup {
  category: string;
  items: string[];
}

export interface ProfileLanguage {
  name: string;
  proficiency: string;
}

export interface UserProfile {
  name: string;
  title: string;
  location: string;
  phone: string;
  email: string;
  summary: string;
  avatarDataUrl?: string | null;
  experience: ProfileExperience[];
  education: ProfileEducation[];
  skills: ProfileSkillGroup[];
  languages: ProfileLanguage[];
  interests: string;
}

// --- Complete Toolbox Backup Schema ---
export interface ToolboxState {
  version: string;
  exportedAt: string;
  profile?: UserProfile;
  events: ScheduleEvent[];
  notes: Note[];
  researchProjects: ResearchProject[];
  habits: Habit[];
  transactions: Transaction[];
  budgets: BudgetLimit[];
  books: Book[];
  resources: ResourceBookmark[];
  agentHistory: AgentRun[];
  focusSessions?: FocusSession[];
}
