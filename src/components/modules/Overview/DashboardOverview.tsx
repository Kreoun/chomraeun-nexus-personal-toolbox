import React, { useRef, useState } from 'react';
import {
  CalendarClock,
  Flame,
  WalletCards,
  Library,
  Compass,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Circle,
  BookOpen,
  Code,
  Check,
  User,
  Wrench,
  BookmarkCheck,
  Atom,
  Code2,
  Palette,
  LayoutDashboard,
  FileImage,
  Terminal,
  Briefcase,
  Bot,
  BookOpenCheck,
  Archive,
  Upload,
  ScanText,
  FileText,
  Image as ImageIcon,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Pin,
  PinOff,
  RotateCcw,
} from 'lucide-react';
import { ToolboxState, ActiveModule } from '../../../types';
import { INITIAL_PROFILE } from '../../../services/storage';
import { THEMES, BrandingConfig } from '../../../services/theme';
import { getTranslations } from '../../../services/i18n';
import {
  WorkspacePrefs,
  DEFAULT_WORKSPACE_PREFS,
  OVERVIEW_SECTION_META,
  OverviewSectionId,
} from '../../../services/workspacePrefs';
import { MediaStudioSection } from '../MediaStudio/MediaStudioModule';

interface DashboardOverviewProps {
  state: ToolboxState;
  toolsCount?: number;
  prefs: WorkspacePrefs;
  onUpdatePrefs: (next: WorkspacePrefs) => void;
  branding?: BrandingConfig;
  onNavigate: (module: ActiveModule) => void;
  onQuickDropFiles: (files: File[], section: MediaStudioSection) => void;
  onToggleHabitToday: (habitId: string) => void;
  onToggleEventComplete: (eventId: string) => void;
}

type DropTargetMode = 'auto' | MediaStudioSection;

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  state,
  toolsCount = 5000,
  prefs,
  onUpdatePrefs,
  branding,
  onNavigate,
  onQuickDropFiles,
  onToggleHabitToday,
  onToggleEventComplete,
}) => {
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dropMode, setDropMode] = useState<DropTargetMode>('auto');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = getTranslations(branding?.language || 'en');
  const todayStr = new Date().toISOString().split('T')[0];
  const sec = prefs.overviewSections;

  // Habits statistics
  const habitsCompletedToday = state.habits.filter((h) =>
    h.completedDates.includes(todayStr)
  ).length;
  const habitsTotal = state.habits.length;
  const habitCompletionRate = habitsTotal > 0 ? Math.round((habitsCompletedToday / habitsTotal) * 100) : 0;

  // Events statistics
  const todaysEvents = state.events.filter((e) => e.date === todayStr);
  const upcomingEvents = state.events
    .filter((e) => e.date >= todayStr && !e.isCompleted)
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
    .slice(0, 4);

  // Financial statistics
  const totalIncome = state.transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalExpenses = state.transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const netSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  // Books statistics
  const currentlyReading = state.books.filter((b) => b.status === 'reading');
  const booksCompleted = state.books.filter((b) => b.status === 'completed').length;

  const profile = state.profile || INITIAL_PROFILE;

  const moduleMeta: Record<
    ActiveModule,
    { label: string; desc: string; icon: React.ComponentType<{ className?: string }>; accent: string }
  > = {
    overview: { label: t.navOverview, desc: 'Dashboard home', icon: LayoutDashboard, accent: '#10b981' },
    profile: { label: t.navProfile, desc: 'Bio & CV Builder', icon: User, accent: '#0ea5e9' },
    tech: { label: t.navTools, desc: `${toolsCount.toLocaleString()} utilities`, icon: Wrench, accent: '#10b981' },
    mediastudio: { label: t.navMediaStudio, desc: 'PDF, Image & OCR', icon: FileImage, accent: '#22d3ee' },
    resources: { label: t.navResources, desc: `${state.resources.length} saved links`, icon: BookmarkCheck, accent: '#0ea5e9' },
    discover: { label: t.navDiscover, desc: 'CS & Science live', icon: Atom, accent: '#a855f7' },
    sandbox: { label: t.navSandbox, desc: 'Code playground', icon: Terminal, accent: '#14b8a6' },
    vibecoding: { label: t.navVibeCoding, desc: 'Prompts & snippets', icon: Code2, accent: '#f59e0b' },
    procurement: { label: t.navProcurement, desc: 'Hardware & quotes', icon: Briefcase, accent: '#6366f1' },
    ai: { label: t.navAI, desc: 'AI workspace', icon: Sparkles, accent: '#f43f5e' },
    agent: { label: t.navAgent, desc: 'Autonomous tasks', icon: Bot, accent: '#ec4899' },
    knowledge: { label: t.navKnowledge, desc: `${state.notes.length} notes`, icon: BookOpenCheck, accent: '#10b981' },
    research: { label: t.navResearch, desc: `${state.researchProjects.length} projects`, icon: Compass, accent: '#6366f1' },
    books: { label: t.navBooks, desc: `${currentlyReading.length} reading`, icon: Library, accent: '#a855f7' },
    scheduling: { label: t.navScheduling, desc: `${todaysEvents.length} today`, icon: CalendarClock, accent: '#0ea5e9' },
    habits: { label: t.navHabits, desc: `${habitCompletionRate}% today`, icon: Flame, accent: '#f59e0b' },
    finance: { label: t.navFinance, desc: `$${netSavings.toLocaleString()} net`, icon: WalletCards, accent: '#10b981' },
    appearance: { label: t.navAppearance, desc: `${THEMES.length} themes & art`, icon: Palette, accent: '#f43f5e' },
    backup: { label: t.navBackup, desc: 'Import & export', icon: Archive, accent: '#94a3b8' },
  };

  const toggleOverviewSection = (id: OverviewSectionId) => {
    onUpdatePrefs({
      ...prefs,
      overviewSections: {
        ...prefs.overviewSections,
        [id]: !prefs.overviewSections[id],
      },
    });
  };

  const showAllOverviewSections = () => {
    onUpdatePrefs({
      ...prefs,
      overviewSections: { ...DEFAULT_WORKSPACE_PREFS.overviewSections },
    });
  };

  const handleUnpin = (id: ActiveModule) => {
    onUpdatePrefs({
      ...prefs,
      pinnedModules: prefs.pinnedModules.filter((m) => m !== id),
    });
  };

  const routeDroppedFiles = (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf') || f.type.startsWith('image/')
    );
    if (files.length === 0) return;

    let section: MediaStudioSection;
    if (dropMode !== 'auto') {
      section = dropMode;
    } else {
      const hasPdf = files.some(
        (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
      );
      section = hasPdf ? 'ocr' : 'image';
    }
    onQuickDropFiles(files, section);
  };

  const visibleCount = OVERVIEW_SECTION_META.filter((m) => sec[m.id]).length;
  const pinnedModules = prefs.pinnedModules.filter((id) => Boolean(moduleMeta[id]));
  const showLeftCol = sec.agenda || sec.researchTools;
  const showRightCol = sec.habits || (sec.reading && Boolean(currentlyReading[0]));

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Welcome Banner & Profile Identity */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-emerald-400 mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{profile.title}</span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span className="text-zinc-400 font-normal">{profile.location}</span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span className="text-zinc-400 font-normal font-mono">
                {profile.phone || '(add your phone)'}
              </span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span className="text-zinc-400 font-normal">
                {profile.email || '(add your email)'}
              </span>
            </div>
            <h2 className="!text-3xl md:!text-4xl font-extrabold tracking-tight gradient-title leading-tight">
              {profile.name}
            </h2>
            <p className="text-xs text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
              {profile.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('tech')}
              className="btn-accent flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Wrench className="w-3.5 h-3.5" />
              {toolsCount.toLocaleString()} Tools
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5 text-emerald-400" />
              Profile & CV
            </button>
            <button
              type="button"
              onClick={() => onNavigate('appearance')}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Palette className="w-3.5 h-3.5 text-sky-400" />
              {THEMES.length} Themes
            </button>
            <button
              type="button"
              onClick={() => setIsCustomizeOpen((prev) => !prev)}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                isCustomizeOpen
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'text-zinc-200 bg-zinc-800/80 hover:bg-zinc-700 border-zinc-700'
              }`}
              title="Toggle which Overview sections are shown"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Customize Overview
            </button>
          </div>
        </div>

        {/* Inline Customize Overview Panel */}
        {isCustomizeOpen && (
          <div className="relative z-10 mt-5 pt-5 border-t border-zinc-800/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-zinc-200">
                Visible Overview Sections{' '}
                <span className="font-mono text-zinc-500 font-normal">
                  ({visibleCount}/{OVERVIEW_SECTION_META.length})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={showAllOverviewSections}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 cursor-pointer transition-colors"
                >
                  <Eye className="w-3 h-3 text-emerald-400" />
                  Show All
                </button>
                <button
                  type="button"
                  onClick={showAllOverviewSections}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-400 hover:text-zinc-200 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {OVERVIEW_SECTION_META.map((item) => {
                const enabled = sec[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleOverviewSection(item.id)}
                    className={`p-3 rounded-xl border text-left flex items-start justify-between gap-2.5 transition-colors cursor-pointer ${
                      enabled
                        ? 'bg-emerald-500/10 border-emerald-500/35 text-zinc-100 hover:border-emerald-500/50'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{item.label}</div>
                      <div className="text-[11px] opacity-75 line-clamp-1 mt-0.5">{item.desc}</div>
                    </div>
                    {enabled ? (
                      <Eye className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-zinc-600 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Empty State if User Hid Every Section */}
      {visibleCount === 0 && (
        <div className="p-10 rounded-2xl bg-zinc-900/50 border border-dashed border-zinc-800 text-center space-y-3">
          <EyeOff className="w-6 h-6 text-zinc-600 mx-auto" />
          <div className="text-sm font-semibold text-zinc-200">All Overview sections are hidden</div>
          <p className="text-xs text-zinc-400">
            Turn sections back on using Customize Overview, or restore them all below.
          </p>
          <button
            type="button"
            onClick={showAllOverviewSections}
            className="btn-accent inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            Show All Sections
          </button>
        </div>
      )}

      {/* Quick PDF & Image Drop Shortcut Card */}
      {sec.quickDrop && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) {
              routeDroppedFiles(e.dataTransfer.files);
            }
          }}
          style={{ '--card-accent': '#22d3ee' } as React.CSSProperties}
          className={`vault-card p-5 rounded-2xl transition-colors ${
            isDragging ? 'border-cyan-400 bg-cyan-950/20' : ''
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="application/pdf,image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) {
                routeDroppedFiles(e.target.files);
              }
              e.target.value = '';
            }}
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 icon-emblem shrink-0">
                <Upload className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-zinc-100 title-3d">
                  Quick PDF & Image Drop
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                  {isDragging
                    ? 'Release to open your file straight in Media Studio…'
                    : 'Drop a PDF or image(s) here to launch OCR (EN + ខ្មែរ), Batch Resize, or PDF Tools immediately.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="tab-strip">
                <button
                  type="button"
                  data-active={dropMode === 'auto'}
                  onClick={() => setDropMode('auto')}
                  className="tab-btn"
                  title="PDF opens OCR Extractor · Images open Batch Image Studio"
                >
                  <span>Auto</span>
                </button>
                <button
                  type="button"
                  data-active={dropMode === 'pdf'}
                  onClick={() => setDropMode('pdf')}
                  className="tab-btn"
                >
                  <FileText className="w-3 h-3" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  data-active={dropMode === 'image'}
                  onClick={() => setDropMode('image')}
                  className="tab-btn"
                >
                  <ImageIcon className="w-3 h-3" />
                  <span>Images</span>
                </button>
                <button
                  type="button"
                  data-active={dropMode === 'ocr'}
                  onClick={() => setDropMode('ocr')}
                  className="tab-btn"
                >
                  <ScanText className="w-3 h-3" />
                  <span>OCR</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-accent inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                Browse Files
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pinned Favorite Modules & Tools Strip */}
      {sec.pinnedStrip && pinnedModules.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
              <Pin className="w-3.5 h-3.5 text-emerald-400" />
              <span>Pinned Favorites</span>
              <span className="text-[11px] font-mono text-zinc-500 font-normal">
                ({pinnedModules.length})
              </span>
            </div>
            <span className="text-[11px] text-zinc-500">
              Synced with your sidebar pins
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {pinnedModules.map((modId) => {
              const meta = moduleMeta[modId];
              const Icon = meta.icon;
              return (
                <div
                  key={modId}
                  style={{ '--card-accent': meta.accent } as React.CSSProperties}
                  className="vault-card group relative rounded-2xl p-3.5 flex items-center gap-3 cursor-pointer"
                  onClick={() => onNavigate(modId)}
                >
                  <div className="relative z-10 w-9 h-9 icon-emblem shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="relative z-10 min-w-0 flex-1 pr-4">
                    <div className="text-[13.5px] font-extrabold text-zinc-100 tool-name-3d truncate">
                      {meta.label}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                      {meta.desc}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUnpin(modId);
                    }}
                    title={`Unpin ${meta.label}`}
                    className="relative z-10 p-1 rounded-md text-zinc-500 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-zinc-100 hover:bg-zinc-800/90 transition-all cursor-pointer shrink-0"
                  >
                    <PinOff className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Launch Strip for CS, AI, Bookmarks & Branding */}
      {sec.quickLaunch && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('tech')}
            style={{ '--card-accent': '#10b981' } as React.CSSProperties}
            className="vault-card p-4 rounded-2xl text-left cursor-pointer group"
          >
            <div className="relative z-10 flex items-center justify-between mb-3">
              <div className="w-10 h-10 icon-emblem">
                <Wrench className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold font-mono tabular-nums text-zinc-300">{toolsCount.toLocaleString()}</span>
            </div>
            <div className="relative z-10 text-sm font-extrabold text-zinc-100 tool-name-3d group-hover:text-emerald-400 transition-colors">Tools Suite</div>
            <div className="relative z-10 text-[11px] text-zinc-400 truncate mt-0.5">Converters, CS, Crypto</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('resources')}
            style={{ '--card-accent': '#0ea5e9' } as React.CSSProperties}
            className="vault-card p-4 rounded-2xl text-left cursor-pointer group"
          >
            <div className="relative z-10 flex items-center justify-between mb-3">
              <div className="w-10 h-10 icon-emblem">
                <BookmarkCheck className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold font-mono tabular-nums text-zinc-300">{state.resources.length}</span>
            </div>
            <div className="relative z-10 text-sm font-extrabold text-zinc-100 tool-name-3d group-hover:text-sky-400 transition-colors">Saved Links</div>
            <div className="relative z-10 text-[11px] text-zinc-400 truncate mt-0.5">Import, Dedupe, Organize</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('discover')}
            style={{ '--card-accent': '#a855f7' } as React.CSSProperties}
            className="vault-card p-4 rounded-2xl text-left cursor-pointer group"
          >
            <div className="relative z-10 flex items-center justify-between mb-3">
              <div className="w-10 h-10 icon-emblem">
                <Atom className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold font-mono tabular-nums text-zinc-300">118</span>
            </div>
            <div className="relative z-10 text-sm font-extrabold text-zinc-100 tool-name-3d group-hover:text-purple-400 transition-colors">CS & Science</div>
            <div className="relative z-10 text-[11px] text-zinc-400 truncate mt-0.5">Big-O & Periodic Table</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('vibecoding')}
            style={{ '--card-accent': '#f59e0b' } as React.CSSProperties}
            className="vault-card p-4 rounded-2xl text-left cursor-pointer group"
          >
            <div className="relative z-10 flex items-center justify-between mb-3">
              <div className="w-10 h-10 icon-emblem">
                <Code2 className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold font-mono tabular-nums text-zinc-300">AI</span>
            </div>
            <div className="relative z-10 text-sm font-extrabold text-zinc-100 tool-name-3d group-hover:text-amber-400 transition-colors">Vibe Coding</div>
            <div className="relative z-10 text-[11px] text-zinc-400 truncate mt-0.5">Prompts, Agents, Snippets</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('appearance')}
            style={{ '--card-accent': '#f43f5e' } as React.CSSProperties}
            className="vault-card p-4 rounded-2xl text-left cursor-pointer group col-span-2 sm:col-span-1"
          >
            <div className="relative z-10 flex items-center justify-between mb-3">
              <div className="w-10 h-10 icon-emblem">
                <Palette className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold font-mono tabular-nums text-zinc-300">{THEMES.length}</span>
            </div>
            <div className="relative z-10 text-sm font-extrabold text-zinc-100 tool-name-3d group-hover:text-rose-400 transition-colors">Themes & Brand</div>
            <div className="relative z-10 text-[11px] text-zinc-400 truncate mt-0.5">Logo, BG, FG Layers</div>
          </button>
        </div>
      )}

      {/* 4 Core Vital Cards */}
      {sec.vitalCards && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Habit Card */}
          <div
            onClick={() => onNavigate('habits')}
            style={{ '--card-accent': '#f59e0b' } as React.CSSProperties}
            className="vault-card p-5 rounded-2xl cursor-pointer group flex flex-col justify-between"
          >
            <div className="relative z-10 flex items-center justify-between mb-3">
              <span className="text-[13px] font-bold text-zinc-300 tool-name-3d">Habit Consistency</span>
              <div className="w-10 h-10 icon-emblem">
                <Flame className="w-5 h-5" />
              </div>
            </div>
            <div className="relative z-10">
              <div className="text-3xl font-extrabold text-zinc-100 font-mono tabular-nums title-3d">
                {habitCompletionRate}%
              </div>
              <div className="text-xs text-zinc-400 mt-1">
                {habitsCompletedToday} of {habitsTotal} completed today
              </div>
            </div>
            <div className="relative z-10 mt-3 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] font-semibold text-zinc-400 group-hover:text-amber-400 transition-colors">
              <span>Manage streak loop</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Schedule Card */}
          <div
            onClick={() => onNavigate('scheduling')}
            style={{ '--card-accent': '#0ea5e9' } as React.CSSProperties}
            className="vault-card p-5 rounded-2xl cursor-pointer group flex flex-col justify-between"
          >
            <div className="relative z-10 flex items-center justify-between mb-3">
              <span className="text-[13px] font-bold text-zinc-300 tool-name-3d">Agenda & Blocks</span>
              <div className="w-10 h-10 icon-emblem">
                <CalendarClock className="w-5 h-5" />
              </div>
            </div>
            <div className="relative z-10">
              <div className="text-3xl font-extrabold text-zinc-100 font-mono tabular-nums title-3d">
                {todaysEvents.length}
              </div>
              <div className="text-xs text-zinc-400 mt-1">
                Events scheduled for today
              </div>
            </div>
            <div className="relative z-10 mt-3 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] font-semibold text-zinc-400 group-hover:text-sky-400 transition-colors">
              <span>View timeline calendar</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Financial Net Savings */}
          <div
            onClick={() => onNavigate('finance')}
            style={{ '--card-accent': '#10b981' } as React.CSSProperties}
            className="vault-card p-5 rounded-2xl cursor-pointer group flex flex-col justify-between"
          >
            <div className="relative z-10 flex items-center justify-between mb-3">
              <span className="text-[13px] font-bold text-zinc-300 tool-name-3d">Net Cashflow</span>
              <div className="w-10 h-10 icon-emblem">
                <WalletCards className="w-5 h-5" />
              </div>
            </div>
            <div className="relative z-10">
              <div className="text-3xl font-extrabold text-zinc-100 font-mono tabular-nums title-3d">
                ${netSavings.toLocaleString()}
              </div>
              <div className="text-xs text-zinc-400 mt-1">
                {savingsRate}% net savings rate
              </div>
            </div>
            <div className="relative z-10 mt-3 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] font-semibold text-zinc-400 group-hover:text-emerald-400 transition-colors">
              <span>Inspect transactions</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Reading Progress */}
          <div
            onClick={() => onNavigate('books')}
            style={{ '--card-accent': '#a855f7' } as React.CSSProperties}
            className="vault-card p-5 rounded-2xl cursor-pointer group flex flex-col justify-between"
          >
            <div className="relative z-10 flex items-center justify-between mb-3">
              <span className="text-[13px] font-bold text-zinc-300 tool-name-3d">Books Library</span>
              <div className="w-10 h-10 icon-emblem">
                <Library className="w-5 h-5" />
              </div>
            </div>
            <div className="relative z-10">
              <div className="text-3xl font-extrabold text-zinc-100 font-mono tabular-nums title-3d">
                {currentlyReading.length}
              </div>
              <div className="text-xs text-zinc-400 mt-1">
                Active reading · {booksCompleted} finished
              </div>
            </div>
            <div className="relative z-10 mt-3 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-400 group-hover:text-purple-400 transition-colors">
              <span>Explore shelf & quotes</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Agenda & Today's Habit Loop */}
      {(showLeftCol || showRightCol) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols (or full width if right col hidden): Upcoming Agenda & Research/Tools */}
          {showLeftCol && (
            <div className={`${showRightCol ? 'lg:col-span-2' : 'lg:col-span-3'} space-y-6`}>
              {/* Upcoming Schedule Blocks */}
              {sec.agenda && (
                <div className="p-5 rounded-xl bg-zinc-900/50 border border-zinc-800">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <CalendarClock className="w-4 h-4 text-sky-400" />
                      <h3 className="text-sm font-semibold text-zinc-100">
                        Upcoming Schedule & Deadlines
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('scheduling')}
                      className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                    >
                      View full calendar →
                    </button>
                  </div>

                  {upcomingEvents.length === 0 ? (
                    <div className="p-8 text-center text-xs text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
                      No upcoming events scheduled. Click "Open Schedule" to add time blocks.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {upcomingEvents.map((event) => (
                        <div
                          key={event.id}
                          className="p-3 rounded-lg bg-zinc-900 border border-zinc-800/80 hover:border-zinc-700/80 flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() => onToggleEventComplete(event.id)}
                              className="text-zinc-500 hover:text-emerald-400 cursor-pointer shrink-0"
                              title={event.isCompleted ? 'Mark incomplete' : 'Mark completed'}
                            >
                              {event.isCompleted ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <Circle className="w-4 h-4" />
                              )}
                            </button>
                            <div className="min-w-0">
                              <div
                                className={`text-xs font-medium truncate ${
                                  event.isCompleted
                                    ? 'line-through text-zinc-500'
                                    : 'text-zinc-200'
                                }`}
                              >
                                {event.title}
                              </div>
                              <div className="text-[11px] text-zinc-500 flex items-center gap-2 mt-0.5">
                                <span>{event.date}</span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {event.startTime} - {event.endTime}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="capitalize">{event.category}</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-[10px] font-mono px-2 py-0.5 rounded border border-zinc-800 text-zinc-400 capitalize shrink-0">
                            {event.priority}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Research & Knowledge Quick Peek */}
              {sec.researchTools && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Active Research Project */}
                  <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold text-zinc-300 mb-2">
                        <span className="flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5 text-indigo-400" />
                          Active Research Project
                        </span>
                        <span className="text-[10px] text-zinc-500 uppercase">
                          {state.researchProjects[0]?.status || 'Idle'}
                        </span>
                      </div>
                      {state.researchProjects[0] ? (
                        <div>
                          <h4 className="text-xs font-medium text-zinc-100 line-clamp-1">
                            {state.researchProjects[0].title}
                          </h4>
                          <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2">
                            {state.researchProjects[0].hypothesis}
                          </p>
                          <div className="text-[10px] text-zinc-500 mt-2">
                            {state.researchProjects[0].sources.length} cited sources ·{' '}
                            {state.researchProjects[0].findings.length} findings
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-500">No active research project</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('research')}
                      className="mt-4 text-xs font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                    >
                      Open Research Hub →
                    </button>
                  </div>

                  {/* Quick Universal Tools Suite */}
                  <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold text-zinc-300 mb-2">
                        <span className="flex items-center gap-1.5">
                          <Code className="w-3.5 h-3.5 text-purple-400" />
                          Universal Tools Suite
                        </span>
                        <span className="text-[10px] font-mono tabular-nums text-emerald-400">
                          {toolsCount.toLocaleString()} Tools
                        </span>
                      </div>
                      <div className="space-y-1.5 mt-2">
                        <div className="text-xs text-zinc-300 flex items-center justify-between">
                          <span>Unit, Base & Timezone Matrix</span>
                          <span className="text-[10px] text-zinc-500">Live</span>
                        </div>
                        <div className="text-xs text-zinc-300 flex items-center justify-between">
                          <span>JSON, Regex, JWT & Web Crypto</span>
                          <span className="text-[10px] text-zinc-500">Client</span>
                        </div>
                        <div className="text-xs text-zinc-300 flex items-center justify-between">
                          <span>118 Elements, Formulas & Audio</span>
                          <span className="text-[10px] text-zinc-500">Offline</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('tech')}
                      className="mt-4 text-xs font-medium text-purple-400 hover:text-purple-300 flex items-center gap-1 cursor-pointer"
                    >
                      Explore all {toolsCount.toLocaleString()} tools →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Right Col: Today's Atomic Habits Checklist & Currently Reading */}
          {showRightCol && (
            <div className={`${showLeftCol ? '' : 'lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6'} space-y-6`}>
              {sec.habits && (
                <div className={`p-5 rounded-xl bg-zinc-900/50 border border-zinc-800 ${!showLeftCol ? 'mb-0' : ''}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Flame className="w-4 h-4 text-amber-400" />
                      <h3 className="text-sm font-semibold text-zinc-100">
                        Today's Habit Checklist
                      </h3>
                    </div>
                    <span className="text-xs font-mono text-amber-400">
                      {habitsCompletedToday}/{habitsTotal}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {state.habits.map((habit) => {
                      const isDone = habit.completedDates.includes(todayStr);
                      return (
                        <button
                          key={habit.id}
                          type="button"
                          onClick={() => onToggleHabitToday(habit.id)}
                          className={`w-full p-2.5 rounded-lg border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                            isDone
                              ? 'bg-amber-950/20 border-amber-800/40 text-zinc-200'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
                                isDone
                                  ? 'bg-amber-500 text-zinc-950'
                                  : 'border border-zinc-700 text-transparent'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </div>
                            <span
                              className={`text-xs truncate ${
                                isDone ? 'line-through text-zinc-400' : 'text-zinc-200'
                              }`}
                            >
                              {habit.name}
                            </span>
                          </div>

                          <div className="text-[11px] font-mono text-zinc-500 shrink-0">
                            {habit.currentStreak}d 🔥
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('habits')}
                    className="mt-4 w-full py-2 text-center text-xs text-zinc-400 hover:text-zinc-200 border border-dashed border-zinc-800 hover:border-zinc-700 rounded-lg transition-colors cursor-pointer"
                  >
                    Open Habit Heatmap & Streaks →
                  </button>
                </div>
              )}

              {/* Currently Reading preview */}
              {sec.reading && currentlyReading[0] && (
                <div className="p-5 rounded-xl bg-zinc-900/50 border border-zinc-800">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                      Currently Reading
                    </span>
                    <span className="text-xs font-mono text-purple-400">
                      {Math.round(
                        (currentlyReading[0].currentPage /
                          currentlyReading[0].totalPages) *
                          100
                      )}
                      %
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-zinc-100 truncate">
                    {currentlyReading[0].title}
                  </h4>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    by {currentlyReading[0].author}
                  </p>

                  <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden mt-3">
                    <div
                      className="bg-purple-500 h-full rounded-full transition-all"
                      style={{
                        width: `${
                          (currentlyReading[0].currentPage /
                            currentlyReading[0].totalPages) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-1 flex justify-between">
                    <span>Page {currentlyReading[0].currentPage}</span>
                    <span>{currentlyReading[0].totalPages} total</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
