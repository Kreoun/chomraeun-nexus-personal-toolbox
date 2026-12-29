import React from 'react';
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
  Plus,
  Play,
  TrendingUp,
  BookOpen,
  Code,
  Check,
  User,
  Wrench,
  BookmarkCheck,
  Atom,
  Code2,
  Palette,
} from 'lucide-react';
import { ToolboxState, ActiveModule } from '../../../types';
import { INITIAL_PROFILE } from '../../../services/storage';
import { THEMES } from '../../../services/theme';

interface DashboardOverviewProps {
  state: ToolboxState;
  toolsCount?: number;
  onNavigate: (module: ActiveModule) => void;
  onToggleHabitToday: (habitId: string) => void;
  onToggleEventComplete: (eventId: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  state,
  toolsCount = 5000,
  onNavigate,
  onToggleHabitToday,
  onToggleEventComplete,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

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
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const netSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  // Books statistics
  const currentlyReading = state.books.filter((b) => b.status === 'reading');
  const booksCompleted = state.books.filter((b) => b.status === 'completed').length;

  const profile = state.profile || INITIAL_PROFILE;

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
            <h2 className="text-2xl font-bold tracking-tight gradient-title">
              {profile.name}
            </h2>
            <p className="text-xs text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
              {profile.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate('tech')}
              className="btn-accent flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Wrench className="w-3.5 h-3.5" />
              {toolsCount.toLocaleString()} Tools
            </button>
            <button
              onClick={() => onNavigate('profile')}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5 text-emerald-400" />
              Profile & CV
            </button>
            <button
              onClick={() => onNavigate('appearance')}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Palette className="w-3.5 h-3.5 text-sky-400" />
              {THEMES.length} Themes
            </button>
          </div>
        </div>
      </div>

      {/* Quick Launch Strip for CS, AI, Bookmarks & Branding */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <button
          onClick={() => onNavigate('tech')}
          style={{ '--card-accent': '#10b981' } as React.CSSProperties}
          className="vault-card p-4 rounded-2xl text-left cursor-pointer group"
        >
          <div className="relative z-10 flex items-center justify-between mb-3">
            <div className="w-9 h-9 icon-emblem">
              <Wrench className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-mono tabular-nums text-zinc-400">{toolsCount.toLocaleString()}</span>
          </div>
          <div className="relative z-10 text-xs font-semibold text-zinc-100 group-hover:text-emerald-400 transition-colors">Tools Suite</div>
          <div className="relative z-10 text-[11px] text-zinc-400 truncate mt-0.5">Converters, CS, Crypto</div>
        </button>

        <button
          onClick={() => onNavigate('resources')}
          style={{ '--card-accent': '#0ea5e9' } as React.CSSProperties}
          className="vault-card p-4 rounded-2xl text-left cursor-pointer group"
        >
          <div className="relative z-10 flex items-center justify-between mb-3">
            <div className="w-9 h-9 icon-emblem">
              <BookmarkCheck className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-mono tabular-nums text-zinc-400">{state.resources.length}</span>
          </div>
          <div className="relative z-10 text-xs font-semibold text-zinc-100 group-hover:text-sky-400 transition-colors">Saved Links</div>
          <div className="relative z-10 text-[11px] text-zinc-400 truncate mt-0.5">Import, Dedupe, Organize</div>
        </button>

        <button
          onClick={() => onNavigate('discover')}
          style={{ '--card-accent': '#a855f7' } as React.CSSProperties}
          className="vault-card p-4 rounded-2xl text-left cursor-pointer group"
        >
          <div className="relative z-10 flex items-center justify-between mb-3">
            <div className="w-9 h-9 icon-emblem">
              <Atom className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-mono tabular-nums text-zinc-400">118</span>
          </div>
          <div className="relative z-10 text-xs font-semibold text-zinc-100 group-hover:text-purple-400 transition-colors">CS & Science</div>
          <div className="relative z-10 text-[11px] text-zinc-400 truncate mt-0.5">Big-O & Periodic Table</div>
        </button>

        <button
          onClick={() => onNavigate('vibecoding')}
          style={{ '--card-accent': '#f59e0b' } as React.CSSProperties}
          className="vault-card p-4 rounded-2xl text-left cursor-pointer group"
        >
          <div className="relative z-10 flex items-center justify-between mb-3">
            <div className="w-9 h-9 icon-emblem">
              <Code2 className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-mono tabular-nums text-zinc-400">AI</span>
          </div>
          <div className="relative z-10 text-xs font-semibold text-zinc-100 group-hover:text-amber-400 transition-colors">Vibe Coding</div>
          <div className="relative z-10 text-[11px] text-zinc-400 truncate mt-0.5">Prompts, Agents, Snippets</div>
        </button>

        <button
          onClick={() => onNavigate('appearance')}
          style={{ '--card-accent': '#f43f5e' } as React.CSSProperties}
          className="vault-card p-4 rounded-2xl text-left cursor-pointer group col-span-2 sm:col-span-1"
        >
          <div className="relative z-10 flex items-center justify-between mb-3">
            <div className="w-9 h-9 icon-emblem">
              <Palette className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-mono tabular-nums text-zinc-400">{THEMES.length}</span>
          </div>
          <div className="relative z-10 text-xs font-semibold text-zinc-100 group-hover:text-rose-400 transition-colors">Themes & Brand</div>
          <div className="relative z-10 text-[11px] text-zinc-400 truncate mt-0.5">Logo, BG, FG Layers</div>
        </button>
      </div>

      {/* 4 Core Vital Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Habit Card */}
        <div
          onClick={() => onNavigate('habits')}
          style={{ '--card-accent': '#f59e0b' } as React.CSSProperties}
          className="vault-card p-5 rounded-2xl cursor-pointer group flex flex-col justify-between"
        >
          <div className="relative z-10 flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-zinc-400">Habit Consistency</span>
            <div className="w-9 h-9 icon-emblem">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10">
            <div className="text-2xl font-bold text-zinc-100 font-mono tabular-nums">
              {habitCompletionRate}%
            </div>
            <div className="text-xs text-zinc-400 mt-1">
              {habitsCompletedToday} of {habitsTotal} completed today
            </div>
          </div>
          <div className="relative z-10 mt-3 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-400 group-hover:text-amber-400 transition-colors">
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
            <span className="text-xs font-medium text-zinc-400">Agenda & Blocks</span>
            <div className="w-9 h-9 icon-emblem">
              <CalendarClock className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10">
            <div className="text-2xl font-bold text-zinc-100 font-mono tabular-nums">
              {todaysEvents.length}
            </div>
            <div className="text-xs text-zinc-400 mt-1">
              Events scheduled for today
            </div>
          </div>
          <div className="relative z-10 mt-3 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-400 group-hover:text-sky-400 transition-colors">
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
            <span className="text-xs font-medium text-zinc-400">Net Cashflow</span>
            <div className="w-9 h-9 icon-emblem">
              <WalletCards className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10">
            <div className="text-2xl font-bold text-zinc-100 font-mono tabular-nums">
              ${netSavings.toLocaleString()}
            </div>
            <div className="text-xs text-zinc-400 mt-1">
              {savingsRate}% net savings rate
            </div>
          </div>
          <div className="relative z-10 mt-3 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-400 group-hover:text-emerald-400 transition-colors">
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
            <span className="text-xs font-medium text-zinc-400">Books Library</span>
            <div className="w-9 h-9 icon-emblem">
              <Library className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10">
            <div className="text-2xl font-bold text-zinc-100 font-mono tabular-nums">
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

      {/* Main Grid: Agenda & Today's Habit Loop */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Upcoming Agenda & Deep Work Blocks */}
        <div className="lg:col-span-2 space-y-6">
          {/* Upcoming Schedule Blocks */}
          <div className="p-5 rounded-xl bg-zinc-900/50 border border-zinc-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-sky-400" />
                <h3 className="text-sm font-semibold text-zinc-100">
                  Upcoming Schedule & Deadlines
                </h3>
              </div>
              <button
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

          {/* Research & Knowledge Quick Peek */}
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
                onClick={() => onNavigate('tech')}
                className="mt-4 text-xs font-medium text-purple-400 hover:text-purple-300 flex items-center gap-1 cursor-pointer"
              >
                Explore all {toolsCount.toLocaleString()} tools →
              </button>
            </div>
          </div>
        </div>

        {/* Right Col: Today's Atomic Habits Checklist */}
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-zinc-900/50 border border-zinc-800">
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
              onClick={() => onNavigate('habits')}
              className="mt-4 w-full py-2 text-center text-xs text-zinc-400 hover:text-zinc-200 border border-dashed border-zinc-800 hover:border-zinc-700 rounded-lg transition-colors cursor-pointer"
            >
              Open Habit Heatmap & Streaks →
            </button>
          </div>

          {/* Currently Reading preview */}
          {currentlyReading[0] && (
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
      </div>
    </div>
  );
};
