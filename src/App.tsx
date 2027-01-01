import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ToolboxState,
  ActiveModule,
  ScheduleEvent,
  Note,
  ResearchProject,
  Habit,
  Transaction,
  Book,
  ResourceBookmark,
  AgentRun,
  FocusSession,
  TaskStatus,
  UserProfile,
} from './types';
import { storageService, INITIAL_PROFILE } from './services/storage';
import { themeService, BrandingConfig, THEMES, CardStyleId, TabStyleId, CornerRadiusId } from './services/theme';
import {
  AVATAR_PRESETS,
  LOGO_PRESETS,
  BACKGROUND_PRESETS,
  FOREGROUND_PRESETS,
  pickRandomPreset,
} from './data/visualPresets';
import { SurpriseEffects, SurpriseToastData } from './components/common/SurpriseEffects';
import { getToolsCatalog } from './data/toolsCatalog';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { CommandPalette } from './components/common/CommandPalette';
import { UniversalBackupModal } from './components/common/UniversalBackupModal';
import { QuickCaptureModal } from './components/common/QuickCaptureModal';
import { DashboardOverview } from './components/modules/Overview/DashboardOverview';
import { ProfileModule } from './components/modules/Profile/ProfileModule';
import { SchedulingModule } from './components/modules/Scheduling/SchedulingModule';
import { KnowledgeModule } from './components/modules/Knowledge/KnowledgeModule';
import { ResearchModule } from './components/modules/Research/ResearchModule';
import { ToolsVaultModule } from './components/modules/Tools/ToolsVaultModule';
import { DiscoverModule } from './components/modules/Discover/DiscoverModule';
import { VibeCodingModule } from './components/modules/VibeCoding/VibeCodingModule';
import { SandboxModule } from './components/modules/Sandbox/SandboxModule';
import { ProcurementModule } from './components/modules/Procurement/ProcurementModule';
import { AppearanceModule } from './components/modules/Appearance/AppearanceModule';
import { AIModule } from './components/modules/AI/AIModule';
import { AIAgentModule } from './components/modules/AIAgent/AIAgentModule';
import { HabitModule } from './components/modules/Habits/HabitModule';
import { FinanceModule } from './components/modules/Finance/FinanceModule';
import { BooksModule } from './components/modules/Books/BooksModule';
import { ResourcesModule } from './components/modules/Resources/ResourcesModule';
import { MediaStudioModule, MediaStudioSection } from './components/modules/MediaStudio/MediaStudioModule';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { CloudSyncControl } from './components/common/CloudSyncControl';
import { SyncPullResult } from './services/cloudSync';
import { workspacePrefsService, WorkspacePrefs } from './services/workspacePrefs';

export default function App() {
  const [state, setState] = useState<ToolboxState>(() => storageService.load());
  const [branding, setBranding] = useState<BrandingConfig>(() => themeService.load());
  const [activeModule, setActiveModule] = useState<ActiveModule>('overview');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isQuickCaptureOpen, setIsQuickCaptureOpen] = useState(false);
  const [aiPrefillPrompt, setAiPrefillPrompt] = useState<string>('');
  const [workspacePrefs, setWorkspacePrefs] = useState<WorkspacePrefs>(() =>
    workspacePrefsService.load()
  );
  const [pendingMediaDrop, setPendingMediaDrop] = useState<{
    files: File[];
    section: MediaStudioSection;
  } | null>(null);
  const [surpriseToast, setSurpriseToast] = useState<SurpriseToastData | null>(null);
  const [surpriseSnapshot, setSurpriseSnapshot] = useState<{
    branding: BrandingConfig;
    avatarDataUrl: string | null | undefined;
  } | null>(null);

  const toolsCount = useMemo(() => getToolsCatalog().length, []);

  // Apply and persist theme / branding changes immediately
  useEffect(() => {
    themeService.apply(branding);
    themeService.save(branding);
  }, [branding]);

  // Persist sidebar and overview workspace preferences
  useEffect(() => {
    workspacePrefsService.save(workspacePrefs);
  }, [workspacePrefs]);

  // Global shortcut to open Quick Capture (Alt+C) & Surprise Me! (Alt+S)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.altKey && (e.key === 'c' || e.key === 'C')) ||
        ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === 'c' || e.key === 'C'))
      ) {
        e.preventDefault();
        setIsQuickCaptureOpen(true);
      } else if (e.altKey && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        handleSurpriseMe();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // Real-time GPU 3D perspective tilt + specular cursor spotlight on .vault-card
  useEffect(() => {
    if (branding.animationMode === 'off') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let activeCard: HTMLElement | null = null;

    const resetCard = (card: HTMLElement | null) => {
      if (!card) return;
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    };

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = (e.target as HTMLElement | null)?.closest?.('.vault-card') as HTMLElement | null;
      if (target !== activeCard) {
        resetCard(activeCard);
        activeCard = target;
      }
      if (!activeCard) return;

      const card = activeCard;
      const { clientX, clientY } = e;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const px = clientX - rect.left;
        const py = clientY - rect.top;
        const nx = (px / rect.width) - 0.5;
        const ny = (py / rect.height) - 0.5;
        const ry = (nx * 7.5).toFixed(2);
        const rx = (-ny * 6.5).toFixed(2);
        card.style.setProperty('--mx', `${px.toFixed(1)}px`);
        card.style.setProperty('--my', `${py.toFixed(1)}px`);
        card.style.setProperty('--rx', `${rx}deg`);
        card.style.setProperty('--ry', `${ry}deg`);
      });
    };

    const handleLeave = () => {
      resetCard(activeCard);
      activeCard = null;
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerleave', handleLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      resetCard(activeCard);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, [branding.animationMode]);

  // Sync to local storage on state change
  useEffect(() => {
    storageService.save(state);
  }, [state]);

  // Bookmarklet quick-capture via ?save_url=...&save_title=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const saveUrl = params.get('save_url');
    if (saveUrl && /^https?:\/\//i.test(saveUrl)) {
      const saveTitle = (params.get('save_title') || saveUrl).trim().slice(0, 140);
      const today = new Date().toISOString().split('T')[0];
      setState((prev) => {
        const exists = prev.resources.some(
          (r) => r.url.trim().toLowerCase() === saveUrl.trim().toLowerCase()
        );
        if (exists) return prev;
        return {
          ...prev,
          resources: [
            {
              id: `res-bm-${Date.now()}`,
              title: saveTitle,
              url: saveUrl.trim(),
              category: 'tools',
              folder: 'Inbox',
              status: 'saved',
              tags: ['bookmarklet'],
              notes: 'Captured via Quick Save Bookmarklet.',
              isFavorite: false,
              addedAt: today,
            },
            ...prev.resources,
          ],
        };
      });
      setActiveModule('resources');
      params.delete('save_url');
      params.delete('save_title');
      const cleaned = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${cleaned ? `?${cleaned}` : ''}`);
    }
  }, []);

  const handleSendPromptToAI = (prompt: string) => {
    setAiPrefillPrompt(prompt);
    setActiveModule('ai');
  };

  const handleSendToResearch = (item: {
    title: string;
    url: string;
    summary: string;
    type: 'paper' | 'article' | 'repository';
  }) => {
    if (!/^https?:\/\//i.test(item.url)) return;
    const today = new Date().toISOString().split('T')[0];
    const newSource = {
      id: `src-${Date.now()}`,
      title: item.title,
      url: item.url,
      citationType: item.type,
      keyNotes: item.summary,
    };
    setState((prev) => {
      if (prev.researchProjects.length === 0) {
        return {
          ...prev,
          researchProjects: [
            {
              id: `res-${Date.now()}`,
              title: 'Live Tech & Paper Reading Queue',
              hypothesis: 'Track promising papers, tools, and engineering findings from live feeds.',
              status: 'in-progress',
              tags: ['radar'],
              sources: [newSource],
              findings: [],
              updatedAt: today,
            },
          ],
        };
      }
      const [first, ...rest] = prev.researchProjects;
      return {
        ...prev,
        researchProjects: [
          { ...first, sources: [newSource, ...first.sources], updatedAt: today },
          ...rest,
        ],
      };
    });
  };

  // Today string YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];

  // Global counts for badges
  const habitsPendingCount = state.habits.filter(
    (h) => !h.completedDates.includes(todayStr)
  ).length;

  const activeEventsCount = state.events.filter(
    (e) => e.date === todayStr && !e.isCompleted
  ).length;

  const booksReadingCount = state.books.filter(
    (b) => b.status === 'reading'
  ).length;

  // --- Scheduling Handlers ---
  const handleAddEvent = (eventData: Omit<ScheduleEvent, 'id'>) => {
    const newEvent: ScheduleEvent = {
      ...eventData,
      id: `evt-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      events: [...prev.events, newEvent],
    }));
  };

  const handleToggleEventComplete = (id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === id
          ? {
              ...e,
              isCompleted: !e.isCompleted,
              status: !e.isCompleted ? 'done' : 'todo',
            }
          : e
      ),
    }));
  };

  const handleUpdateEventStatus = (id: string, status: TaskStatus) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === id
          ? {
              ...e,
              status,
              isCompleted: status === 'done',
            }
          : e
      ),
    }));
  };

  const handleDeleteEvent = (id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== id),
    }));
  };

  const handleImportEvents = (newEvents: ScheduleEvent[]) => {
    setState((prev) => ({
      ...prev,
      events: [...newEvents, ...prev.events],
    }));
  };

  const handleLogFocusSession = (session: FocusSession, linkedEventId?: string) => {
    setState((prev) => {
      const updatedEvents = linkedEventId
        ? prev.events.map((e) =>
            e.id === linkedEventId
              ? {
                  ...e,
                  completedFocusSessions: (e.completedFocusSessions || 0) + 1,
                  focusMinutesLogged: (e.focusMinutesLogged || 0) + session.durationMinutes,
                }
              : e
          )
        : prev.events;

      const sessions = prev.focusSessions || [];
      return {
        ...prev,
        events: updatedEvents,
        focusSessions: [session, ...sessions],
      };
    });
  };

  // --- Knowledge Handlers ---
  const handleAddNote = (
    noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString().split('T')[0];
    const newNote: Note = {
      ...noteData,
      folder: noteData.folder?.trim() || 'Inbox',
      tags: Array.isArray(noteData.tags) ? noteData.tags : [],
      id: `note-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
  };

  const handleUpdateNote = (updatedNote: Note) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === updatedNote.id ? updatedNote : n)),
    }));
  };

  const handleDeleteNote = (id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const handleImportNotes = (newNotes: Note[]) => {
    setState((prev) => ({
      ...prev,
      notes: [...newNotes, ...prev.notes],
    }));
  };

  // --- Research Handlers ---
  const handleAddProject = (
    projData: Omit<ResearchProject, 'id' | 'updatedAt'>
  ) => {
    const newProj: ResearchProject = {
      ...projData,
      id: `res-${Date.now()}`,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({
      ...prev,
      researchProjects: [newProj, ...prev.researchProjects],
    }));
  };

  const handleUpdateProject = (updatedProj: ResearchProject) => {
    setState((prev) => ({
      ...prev,
      researchProjects: prev.researchProjects.map((p) =>
        p.id === updatedProj.id ? updatedProj : p
      ),
    }));
  };

  const handleDeleteProject = (id: string) => {
    setState((prev) => ({
      ...prev,
      researchProjects: prev.researchProjects.filter((p) => p.id !== id),
    }));
  };

  const handleImportProjects = (newProjects: ResearchProject[]) => {
    setState((prev) => ({
      ...prev,
      researchProjects: [...newProjects, ...prev.researchProjects],
    }));
  };

  // --- Habits Handlers ---
  const handleToggleHabitDate = (habitId: string, dateStr: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateStr);
        const updatedDates = exists
          ? h.completedDates.filter((d) => d !== dateStr)
          : [...h.completedDates, dateStr];

        // compute streak
        const sorted = Array.from(new Set(updatedDates)).sort().reverse();
        let streak = 0;
        let cur = new Date();
        const curDateStr = cur.toISOString().split('T')[0];
        const yest = new Date(Date.now() - 86400000).toISOString().split('T')[0];

        if (sorted[0] === curDateStr || sorted[0] === yest) {
          let testDate = new Date(sorted[0]);
          for (const d of sorted) {
            if (d === testDate.toISOString().split('T')[0]) {
              streak++;
              testDate.setDate(testDate.getDate() - 1);
            } else {
              break;
            }
          }
        }

        return {
          ...h,
          completedDates: updatedDates,
          currentStreak: streak,
          bestStreak: Math.max(h.bestStreak, streak),
        };
      }),
    }));
  };

  const handleAddHabit = (
    habitData: Omit<
      Habit,
      'id' | 'completedDates' | 'currentStreak' | 'bestStreak' | 'createdAt'
    >
  ) => {
    const newHabit: Habit = {
      ...habitData,
      id: `hab-${Date.now()}`,
      completedDates: [],
      currentStreak: 0,
      bestStreak: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({
      ...prev,
      habits: [...prev.habits, newHabit],
    }));
  };

  const handleDeleteHabit = (id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  };

  const handleImportHabits = (newHabits: Habit[]) => {
    setState((prev) => ({
      ...prev,
      habits: [...newHabits, ...prev.habits],
    }));
  };

  // --- Financial Handlers ---
  const handleAddTransaction = (txData: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = {
      ...txData,
      id: `tx-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
    }));
  };

  const handleDeleteTransaction = (id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
  };

  const handleImportTransactions = (newTxs: Transaction[]) => {
    setState((prev) => ({
      ...prev,
      transactions: [...newTxs, ...prev.transactions],
    }));
  };

  // --- Books Handlers ---
  const handleAddBook = (bookData: Omit<Book, 'id'>) => {
    const newBook: Book = {
      ...bookData,
      id: `bk-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      books: [newBook, ...prev.books],
    }));
  };

  const handleUpdateBook = (updatedBook: Book) => {
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) => (b.id === updatedBook.id ? updatedBook : b)),
    }));
  };

  const handleDeleteBook = (id: string) => {
    setState((prev) => ({
      ...prev,
      books: prev.books.filter((b) => b.id !== id),
    }));
  };

  const handleImportBooks = (newBooks: Book[]) => {
    setState((prev) => ({
      ...prev,
      books: [...newBooks, ...prev.books],
    }));
  };

  // --- Resources Handlers ---
  const handleAddResource = (
    resData: Omit<ResourceBookmark, 'id' | 'addedAt'>
  ) => {
    const newRes: ResourceBookmark = {
      ...resData,
      id: `res-b${Date.now()}`,
      addedAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({
      ...prev,
      resources: [newRes, ...prev.resources],
    }));
  };

  const handleToggleFavoriteResource = (id: string) => {
    setState((prev) => ({
      ...prev,
      resources: prev.resources.map((r) =>
        r.id === id ? { ...r, isFavorite: !r.isFavorite } : r
      ),
    }));
  };

  const handleDeleteResource = (id: string) => {
    setState((prev) => ({
      ...prev,
      resources: prev.resources.filter((r) => r.id !== id),
    }));
  };

  const handleImportResources = (newResources: ResourceBookmark[]) => {
    setState((prev) => ({
      ...prev,
      resources: [...newResources, ...prev.resources],
    }));
  };

  const handleReplaceResources = (nextResources: ResourceBookmark[]) => {
    setState((prev) => ({
      ...prev,
      resources: nextResources,
    }));
  };

  // --- AI Agent Handlers ---
  const handleSaveAgentRun = (run: AgentRun) => {
    setState((prev) => {
      const existing = prev.agentHistory.findIndex((r) => r.id === run.id);
      if (existing >= 0) {
        const updated = [...prev.agentHistory];
        updated[existing] = run;
        return { ...prev, agentHistory: updated };
      }
      return { ...prev, agentHistory: [run, ...prev.agentHistory] };
    });
  };

  const handleClearAgentHistory = () => {
    setState((prev) => ({ ...prev, agentHistory: [] }));
  };

  // --- Profile Handlers ---
  const currentProfile = state.profile || INITIAL_PROFILE;

  const handleUpdateProfile = (updatedProfile: UserProfile) => {
    setState((prev) => ({
      ...prev,
      profile: updatedProfile,
    }));
  };

  const handleResetProfile = () => {
    setState((prev) => ({
      ...prev,
      profile: INITIAL_PROFILE,
    }));
  };

  const bgSizeStyle =
    branding.backgroundFit === 'cover'
      ? 'cover'
      : branding.backgroundFit === 'contain'
        ? 'contain'
        : 'auto';

  const bgRepeatStyle = branding.backgroundFit === 'repeat' ? 'repeat' : 'no-repeat';

  const handleApplyCloudPull = (data: SyncPullResult) => {
    setState((prev) => {
      const bmMap = new Map<string, ResourceBookmark>();
      prev.resources.forEach((r) => bmMap.set(r.url.toLowerCase(), r));
      data.resources.forEach((r) => bmMap.set(r.url.toLowerCase(), r));

      const noteMap = new Map<string, Note>();
      prev.notes.forEach((n) => noteMap.set(n.id, n));
      data.notes.forEach((n) => noteMap.set(n.id, n));

      const eventMap = new Map<string, ScheduleEvent>();
      prev.events.forEach((e) => eventMap.set(e.id, e));
      data.events.forEach((e) => {
        const existing = eventMap.get(e.id);
        eventMap.set(
          e.id,
          existing
            ? {
                ...existing,
                ...e,
                completedFocusSessions: existing.completedFocusSessions,
                focusMinutesLogged: existing.focusMinutesLogged,
              }
            : e
        );
      });

      const habitMap = new Map<string, Habit>();
      prev.habits.forEach((h) => habitMap.set(h.id, h));
      data.habits.forEach((h) => {
        const existing = habitMap.get(h.id);
        habitMap.set(
          h.id,
          existing
            ? {
                ...existing,
                ...h,
                icon: existing.icon,
                color: existing.color,
                createdAt: existing.createdAt,
              }
            : h
        );
      });

      const txMap = new Map<string, Transaction>();
      prev.transactions.forEach((t) => txMap.set(t.id, t));
      data.transactions.forEach((t) => txMap.set(t.id, t));

      const bookMap = new Map<string, Book>();
      prev.books.forEach((b) => bookMap.set(b.id, b));
      data.books.forEach((b) => {
        const existing = bookMap.get(b.id);
        bookMap.set(
          b.id,
          existing
            ? {
                ...existing,
                ...b,
                keyTakeaways: existing.keyTakeaways,
                quotes: existing.quotes,
                coverColor: existing.coverColor,
                finishedDate: existing.finishedDate,
              }
            : b
        );
      });

      const nextProfile = data.profilePatch
        ? { ...(prev.profile || INITIAL_PROFILE), ...data.profilePatch }
        : prev.profile;

      return {
        ...prev,
        resources: Array.from(bmMap.values()),
        notes: Array.from(noteMap.values()),
        events: Array.from(eventMap.values()),
        habits: Array.from(habitMap.values()),
        transactions: Array.from(txMap.values()),
        books: Array.from(bookMap.values()),
        profile: nextProfile,
      };
    });

    if (data.brandingPatch) {
      setBranding((prev) => ({ ...prev, ...data.brandingPatch }));
    }
  };

  const isTopnav = branding.layoutMode === 'topnav';
  const isRightSidebar = branding.layoutMode === 'right';
  const khmerFontIds = new Set([
    'kantumruy-pro',
    'noto-khmer',
    'battambang',
    'suwannaphum',
    'koh-santepheap',
  ]);
  const handleToggleLanguage = () =>
    setBranding((prev) => {
      const nextLang = prev.language === 'km' ? 'en' : 'km';
      return {
        ...prev,
        language: nextLang,
        fontFamily:
          nextLang === 'km' && !khmerFontIds.has(prev.fontFamily)
            ? 'kantumruy-pro'
            : prev.fontFamily,
      };
    });

  const handleSurpriseMe = () => {
    if (!surpriseSnapshot) {
      setSurpriseSnapshot({
        branding,
        avatarDataUrl: currentProfile.avatarDataUrl,
      });
    }

    const themePool = THEMES.filter((tItem) => tItem.id !== branding.themeId);
    const nextTheme = themePool[Math.floor(Math.random() * themePool.length)] || THEMES[0];
    const nextBg = pickRandomPreset(BACKGROUND_PRESETS);
    const nextLogo = pickRandomPreset(LOGO_PRESETS);
    const nextAvatar = pickRandomPreset(AVATAR_PRESETS);
    const nextFg = pickRandomPreset(FOREGROUND_PRESETS);
    const cardChoices: CardStyleId[] = ['glass', 'gradient', 'elevated'];
    const tabChoices: TabStyleId[] = ['pill', 'soft', 'boxed'];
    const radiusChoices: CornerRadiusId[] = ['rounded', 'soft', 'pill'];

    setBranding((prev) => ({
      ...prev,
      themeId: nextTheme.id,
      customAccent: null,
      logoDataUrl: nextLogo.src,
      backgroundDataUrl: nextBg.src,
      backgroundOpacity: nextBg.recommendedOpacity ?? 0.25,
      backgroundBlur: nextBg.recommendedBlur ?? 2,
      backgroundFit: nextBg.recommendedFit ?? 'cover',
      foregroundDataUrl: nextFg.src,
      foregroundOpacity: nextFg.recommendedOpacity ?? 0.14,
      foregroundBlend: nextFg.recommendedBlend ?? 'screen',
      cardStyle: cardChoices[Math.floor(Math.random() * cardChoices.length)],
      tabStyle: tabChoices[Math.floor(Math.random() * tabChoices.length)],
      cornerRadius: radiusChoices[Math.floor(Math.random() * radiusChoices.length)],
    }));

    handleUpdateProfile({ ...currentProfile, avatarDataUrl: nextAvatar.src });

    setSurpriseToast({
      id: Date.now(),
      themeName: nextTheme.name,
      bgName: nextBg.name,
      logoName: nextLogo.name,
      colors: nextTheme.swatches.slice(0, 4),
    });
  };

  const handleUndoSurprise = () => {
    if (!surpriseSnapshot) return;
    setBranding(surpriseSnapshot.branding);
    handleUpdateProfile({ ...currentProfile, avatarDataUrl: surpriseSnapshot.avatarDataUrl });
    setSurpriseSnapshot(null);
    setSurpriseToast(null);
  };

  return (
    <div
      className="relative flex h-screen w-screen overflow-hidden selection:bg-emerald-500 selection:text-zinc-950"
      style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}
    >
      {/* Ambient Colorful Aurora Mesh Layer */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <div
          className="aurora-blob aurora-blob-a w-[46vw] h-[46vw] -top-[14vw] -left-[10vw]"
          style={{ backgroundColor: 'var(--aurora-1)' }}
        />
        <div
          className="aurora-blob aurora-blob-b w-[42vw] h-[42vw] -bottom-[12vw] -right-[8vw]"
          style={{ backgroundColor: 'var(--aurora-2)' }}
        />
        <div
          className="aurora-blob aurora-blob-c w-[34vw] h-[34vw] top-[28vh] left-[38vw]"
          style={{ backgroundColor: 'var(--aurora-3)' }}
        />

        {branding.backgroundDataUrl && (
          <div
            className="absolute inset-0 transition-opacity duration-300"
            style={{
              backgroundImage: `url("${branding.backgroundDataUrl}")`,
              backgroundSize: bgSizeStyle,
              backgroundRepeat: bgRepeatStyle,
              backgroundPosition: 'center',
              opacity: branding.backgroundOpacity,
              filter: `blur(${branding.backgroundBlur}px)`,
              transform: branding.backgroundBlur > 0 ? 'scale(1.04)' : undefined,
            }}
          />
        )}
      </div>

      {/* Main Application Shell */}
      <div
        className={`relative z-10 flex h-full w-full overflow-hidden ${
          isTopnav ? 'flex-col' : isRightSidebar ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        {/* Sidebar Navigation (or horizontal top bar when layoutMode === 'topnav') */}
        {!isTopnav && (
          <Sidebar
            activeModule={activeModule}
            onNavigate={(mod) => {
              if (mod === 'backup') {
                setIsBackupModalOpen(true);
              } else {
                setActiveModule(mod);
              }
            }}
            habitsPendingCount={habitsPendingCount}
            activeEventsCount={activeEventsCount}
            booksReadingCount={booksReadingCount}
            toolsCount={toolsCount}
            resourcesCount={state.resources.length}
            profile={currentProfile}
            branding={branding}
            prefs={workspacePrefs}
            onUpdatePrefs={setWorkspacePrefs}
          />
        )}

        {/* Main Content Viewport */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Global Top Bar */}
          <Header
            activeModule={activeModule}
            onNavigate={(mod) => {
              if (mod === 'backup') {
                setIsBackupModalOpen(true);
              } else {
                setActiveModule(mod);
              }
            }}
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
            onOpenBackupModal={() => setIsBackupModalOpen(true)}
            onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
            habitsTodayPending={habitsPendingCount}
            upcomingEventsCount={activeEventsCount}
            profile={currentProfile}
            branding={branding}
            onSelectTheme={(themeId) =>
              setBranding((prev) => ({ ...prev, themeId, customAccent: null }))
            }
            onToggleLanguage={handleToggleLanguage}
            onSurpriseMe={handleSurpriseMe}
            cloudSyncSlot={
              <CloudSyncControl
                resources={state.resources}
                notes={state.notes}
                events={state.events}
                habits={state.habits}
                transactions={state.transactions}
                books={state.books}
                branding={branding}
                profile={currentProfile}
                onApplyCloudPull={handleApplyCloudPull}
              />
            }
          />

          {isTopnav && (
            <Sidebar
              activeModule={activeModule}
              onNavigate={(mod) => {
                if (mod === 'backup') {
                  setIsBackupModalOpen(true);
                } else {
                  setActiveModule(mod);
                }
              }}
              habitsPendingCount={habitsPendingCount}
              activeEventsCount={activeEventsCount}
              booksReadingCount={booksReadingCount}
              toolsCount={toolsCount}
              resourcesCount={state.resources.length}
              profile={currentProfile}
              branding={branding}
              prefs={workspacePrefs}
              onUpdatePrefs={setWorkspacePrefs}
            />
          )}

          {/* Scrollable Module Workspace */}
          <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeModule}
                initial={branding.animationMode === 'off' ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={branding.animationMode === 'off' ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: branding.animationMode === 'off' ? 0 : 0.18, ease: 'easeOut' }}
              >
                {activeModule === 'overview' && (
                  <DashboardOverview
                    state={state}
                    toolsCount={toolsCount}
                    prefs={workspacePrefs}
                    onUpdatePrefs={setWorkspacePrefs}
                    branding={branding}
                    onNavigate={(mod) => {
                      if (mod === 'backup') {
                        setIsBackupModalOpen(true);
                      } else {
                        setActiveModule(mod);
                      }
                    }}
                    onQuickDropFiles={(files, section) => {
                      setPendingMediaDrop({ files, section });
                      setActiveModule('mediastudio');
                    }}
                    onToggleHabitToday={(id) => handleToggleHabitDate(id, todayStr)}
                    onToggleEventComplete={handleToggleEventComplete}
                  />
                )}

                {activeModule === 'profile' && (
                  <ProfileModule
                    profile={currentProfile}
                    onUpdateProfile={handleUpdateProfile}
                    onResetProfile={handleResetProfile}
                    branding={branding}
                    onUpdateBranding={setBranding}
                    vaultState={state}
                  />
                )}

                {activeModule === 'discover' && (
                  <DiscoverModule
                    onSaveResource={handleAddResource}
                    onSendToResearch={handleSendToResearch}
                  />
                )}

                {activeModule === 'sandbox' && <SandboxModule />}

                {activeModule === 'procurement' && <ProcurementModule />}

                {activeModule === 'vibecoding' && (
                  <VibeCodingModule
                    onSaveResource={handleAddResource}
                    onSendToAI={handleSendPromptToAI}
                  />
                )}

                {activeModule === 'tech' && (
                  <ToolsVaultModule
                    onSendPromptToAI={handleSendPromptToAI}
                    language={branding.language}
                  />
                )}

                {activeModule === 'mediastudio' && (
                  <MediaStudioModule
                    onUseAsAppLogo={(dataUrl) => setBranding((prev) => ({ ...prev, logoDataUrl: dataUrl }))}
                    onUseAsProfilePhoto={(dataUrl) => handleUpdateProfile({ ...currentProfile, avatarDataUrl: dataUrl })}
                    onSaveToNotes={handleAddNote}
                    initialSection={pendingMediaDrop?.section}
                    initialFiles={pendingMediaDrop?.files}
                    onClearInitialFiles={() => setPendingMediaDrop(null)}
                  />
                )}

                {activeModule === 'appearance' && (
                  <AppearanceModule
                    branding={branding}
                    onUpdateBranding={setBranding}
                    profile={currentProfile}
                    onUpdateProfile={handleUpdateProfile}
                  />
                )}

                {activeModule === 'scheduling' && (
                  <SchedulingModule
                    events={state.events}
                    onAddEvent={handleAddEvent}
                    onToggleComplete={handleToggleEventComplete}
                    onDeleteEvent={handleDeleteEvent}
                    onImportEvents={handleImportEvents}
                    onLogFocusSession={handleLogFocusSession}
                    onUpdateEventStatus={handleUpdateEventStatus}
                    focusSessions={state.focusSessions || []}
                  />
                )}

                {activeModule === 'knowledge' && (
                  <KnowledgeModule
                    notes={state.notes}
                    onAddNote={handleAddNote}
                    onUpdateNote={handleUpdateNote}
                    onDeleteNote={handleDeleteNote}
                    onImportNotes={handleImportNotes}
                  />
                )}

                {activeModule === 'research' && (
                  <ResearchModule
                    projects={state.researchProjects}
                    onAddProject={handleAddProject}
                    onUpdateProject={handleUpdateProject}
                    onDeleteProject={handleDeleteProject}
                    onImportProjects={handleImportProjects}
                  />
                )}

                {activeModule === 'ai' && (
                  <AIModule
                    onSaveToNotes={handleAddNote}
                    initialPrompt={aiPrefillPrompt}
                  />
                )}

                {activeModule === 'agent' && (
                  <AIAgentModule
                    agentHistory={state.agentHistory}
                    onSaveAgentRun={handleSaveAgentRun}
                    onClearHistory={handleClearAgentHistory}
                  />
                )}

                {activeModule === 'habits' && (
                  <HabitModule
                    habits={state.habits}
                    onToggleHabitDate={handleToggleHabitDate}
                    onAddHabit={handleAddHabit}
                    onDeleteHabit={handleDeleteHabit}
                    onImportHabits={handleImportHabits}
                  />
                )}

                {activeModule === 'finance' && (
                  <FinanceModule
                    transactions={state.transactions}
                    budgets={state.budgets}
                    onAddTransaction={handleAddTransaction}
                    onDeleteTransaction={handleDeleteTransaction}
                    onImportTransactions={handleImportTransactions}
                  />
                )}

                {activeModule === 'books' && (
                  <BooksModule
                    books={state.books}
                    onAddBook={handleAddBook}
                    onUpdateBook={handleUpdateBook}
                    onDeleteBook={handleDeleteBook}
                    onImportBooks={handleImportBooks}
                  />
                )}

                {activeModule === 'resources' && (
                  <ResourcesModule
                    resources={state.resources}
                    onAddResource={handleAddResource}
                    onToggleFavorite={handleToggleFavoriteResource}
                    onDeleteResource={handleDeleteResource}
                    onImportResources={handleImportResources}
                    onReplaceResources={handleReplaceResources}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Optional Uploadable Foreground Overlay Layer */}
      {branding.foregroundDataUrl && (
        <div
          className="pointer-events-none fixed inset-0 z-40"
          aria-hidden="true"
          style={{
            backgroundImage: `url("${branding.foregroundDataUrl}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: branding.foregroundOpacity,
            mixBlendMode: branding.foregroundBlend,
          }}
        />
      )}

      {/* Global Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={setActiveModule}
        onExportBackup={() => {
          const timestamp = new Date().toISOString().split('T')[0];
          storageService.downloadJSON(state, `nexus_vault_backup_${timestamp}.json`);
        }}
        onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
      />

      {/* Universal Hub: Upload & Download Backup Modal */}
      <UniversalBackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        state={state}
        onStateUpdate={setState}
      />

      {/* Global Quick Capture Modal */}
      <QuickCaptureModal
        isOpen={isQuickCaptureOpen}
        onClose={() => setIsQuickCaptureOpen(false)}
        onAddNote={handleAddNote}
        onAddEvent={handleAddEvent}
        onAddTransaction={handleAddTransaction}
      />

      {/* Offline Connectivity Banner */}
      <OfflineIndicator />

      {/* Surprise Me! Confetti Burst & Undo Toast */}
      <SurpriseEffects
        toast={surpriseToast}
        confettiEnabled={branding.animationMode !== 'off'}
        onUndo={handleUndoSurprise}
        onRemixAgain={handleSurpriseMe}
        onDismiss={() => {
          setSurpriseToast(null);
          setSurpriseSnapshot(null);
        }}
      />
    </div>
  );
}
