import React, { useState, useMemo, useRef } from 'react';
import {
  Flame,
  Plus,
  Check,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  TrendingUp,
  Award,
  Calendar,
  Activity,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import confetti from 'canvas-confetti';
import { Habit } from '../../../types';
import { storageService } from '../../../services/storage';

interface HabitModuleProps {
  habits: Habit[];
  onToggleHabitDate: (habitId: string, dateStr: string) => void;
  onAddHabit: (habit: Omit<Habit, 'id' | 'completedDates' | 'currentStreak' | 'bestStreak' | 'createdAt'>) => void;
  onDeleteHabit: (id: string) => void;
  onImportHabits: (habits: Habit[]) => void;
}

export const HabitModule: React.FC<HabitModuleProps> = ({
  habits,
  onToggleHabitDate,
  onAddHabit,
  onDeleteHabit,
  onImportHabits,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New Habit State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Habit['category']>('code');
  const [frequency, setFrequency] = useState<Habit['frequency']>('daily');
  const [targetDays, setTargetDays] = useState(7);

  const todayStr = new Date().toISOString().split('T')[0];

  // Confetti trigger
  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#f59e0b', '#10b981', '#0ea5e9'],
      });
    } catch {
      // safe fallback
    }
  };

  const handleToggleToday = (habitId: string, alreadyDone: boolean) => {
    if (!alreadyDone) {
      triggerConfetti();
    }
    onToggleHabitDate(habitId, todayStr);
  };

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddHabit({
      name: name.trim(),
      category,
      frequency,
      targetDaysPerWeek: targetDays,
    });

    setName('');
    setShowAddModal(false);
  };

  // Generate last 28 days for heatmap grid
  const past28Days = useMemo(() => {
    const days: string[] = [];
    const base = new Date();
    for (let i = 27; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      days.push(d.toISOString().split('T')[0]);
    }
    return days;
  }, []);

  // Export functions
  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Category', 'Frequency', 'CurrentStreak', 'BestStreak', 'CompletedCount'];
    const rows = habits.map((h) => [
      h.id,
      h.name,
      h.category,
      h.frequency,
      h.currentStreak,
      h.bestStreak,
      h.completedDates.length,
    ]);
    storageService.downloadCSV(headers, rows, `nexus_habits_${todayStr}.csv`);
  };

  const handleExportJSON = () => {
    storageService.downloadJSON(habits, `nexus_habits_${todayStr}.json`);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          onImportHabits(parsed);
        }
      } catch (err: any) {
        alert('Could not parse habits file: ' + err.message);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const filteredHabits = habits.filter(
    (h) => selectedCategory === 'all' || h.category === selectedCategory
  );

  // Compute Weekly Trend Data across the past 4 weeks (last month)
  const weeklyTrendData = useMemo(() => {
    const weeks: {
      weekLabel: string;
      dateRange: string;
      completions: number;
      rate: number;
    }[] = [];

    const base = new Date();

    for (let w = 3; w >= 0; w--) {
      const endOffset = w * 7;
      const startOffset = endOffset + 6;

      const startDate = new Date(base);
      startDate.setDate(base.getDate() - startOffset);
      const endDate = new Date(base);
      endDate.setDate(base.getDate() - endOffset);

      const startStr = startDate.toISOString().split('T')[0];
      const endStr = endDate.toISOString().split('T')[0];

      const formatMD = (d: Date) =>
        d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const dateRange = `${formatMD(startDate)} - ${formatMD(endDate)}`;
      const weekLabel = w === 0 ? 'This Week' : w === 1 ? 'Last Week' : `Week ${4 - w}`;

      let completions = 0;
      filteredHabits.forEach((h) => {
        h.completedDates.forEach((cd) => {
          if (cd >= startStr && cd <= endStr) {
            completions++;
          }
        });
      });

      const maxPossible = Math.max(1, filteredHabits.length * 7);
      const rate = Math.round((completions / maxPossible) * 100);

      weeks.push({
        weekLabel,
        dateRange,
        completions,
        rate,
      });
    }

    return weeks;
  }, [filteredHabits]);

  // Overall monthly stats
  const totalMonthlyCompletions = useMemo(() => {
    return weeklyTrendData.reduce((acc, curr) => acc + curr.completions, 0);
  }, [weeklyTrendData]);

  const bestWeeklyCompletions = useMemo(() => {
    return Math.max(0, ...weeklyTrendData.map((w) => w.completions));
  }, [weeklyTrendData]);

  const CustomWeeklyTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-zinc-950 border border-zinc-800 p-2.5 rounded-lg shadow-xl text-xs space-y-1">
          <div className="font-semibold text-zinc-200 flex items-center justify-between gap-3">
            <span>{data.weekLabel}</span>
            <span className="text-[10px] text-zinc-500 font-mono">{data.dateRange}</span>
          </div>
          <div className="text-amber-400 font-mono font-bold text-sm">
            {data.completions} habits completed
          </div>
          <div className="text-[11px] text-zinc-400">
            Completion consistency: <span className="text-zinc-200 font-mono">{data.rate}%</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            Habit Tracker & Consistency Heatmap
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Atomic habit loops, streak preservation, and multi-week visual activity matrix.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Habit
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            Export (CSV)
          </button>

          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Download JSON"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            JSON
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImport}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Import Habits JSON"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            Import
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1 text-xs">
        {['all', 'health', 'mind', 'code', 'finance', 'lifestyle'].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1 rounded-md capitalize font-medium transition-colors cursor-pointer ${
              selectedCategory === cat
                ? 'bg-zinc-800 text-zinc-100 border border-zinc-700'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Weekly Habit Completion Trend Chart using Recharts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Trend Area Chart (8 cols) */}
        <div className="lg:col-span-8 p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold uppercase text-zinc-400 tracking-wider flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-amber-400" />
                Weekly Habits Completed (Last Month)
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-amber-400 bg-amber-950/40 border border-amber-800/40 px-2 py-0.5 rounded">
                  {totalMonthlyCompletions} Total Completions
                </span>
              </div>
            </div>
            <p className="text-[11px] text-zinc-400 mb-4">
              Weekly aggregated habit repetitions over the last 4 rolling weeks (28 days).
            </p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={weeklyTrendData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="habitAmberGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="weekLabel"
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#3f3f46' }}
                  />
                  <YAxis
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#3f3f46' }}
                    allowDecimals={false}
                  />
                  <Tooltip content={<CustomWeeklyTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="completions"
                    name="Completions"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#habitAmberGradient)"
                    dot={{ r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: '#18181b' }}
                    activeDot={{ r: 6 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
            <span>4-week consistency trend</span>
            <span className="font-mono text-zinc-300">Peak: {bestWeeklyCompletions} / week</span>
          </div>
        </div>

        {/* 4-Week Performance Summary Cards (4 cols) */}
        <div className="lg:col-span-4 p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase text-zinc-400 tracking-wider flex items-center gap-1.5 mb-3">
              <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
              Monthly Consistency Vitals
            </h3>

            <div className="space-y-2.5">
              <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase font-mono">Monthly Total</div>
                  <div className="text-lg font-bold font-mono text-zinc-100">{totalMonthlyCompletions}</div>
                </div>
                <div className="w-8 h-8 rounded-lg bg-amber-950/50 border border-amber-800/40 flex items-center justify-center text-amber-400">
                  <Flame className="w-4 h-4" />
                </div>
              </div>

              <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase font-mono">Weekly Average</div>
                  <div className="text-lg font-bold font-mono text-zinc-100">
                    {Math.round(totalMonthlyCompletions / 4)} / wk
                  </div>
                </div>
                <div className="w-8 h-8 rounded-lg bg-sky-950/50 border border-sky-800/40 flex items-center justify-center text-sky-400">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>

              <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase font-mono">Active Tracked Habits</div>
                  <div className="text-lg font-bold font-mono text-zinc-100">
                    {filteredHabits.length}
                  </div>
                </div>
                <div className="w-8 h-8 rounded-lg bg-emerald-950/50 border border-emerald-800/40 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-zinc-500 pt-2 border-t border-zinc-800/80">
            Streaks compound non-linearly. Protect daily momentum and recover quickly from disruptions.
          </div>
        </div>
      </div>

      {/* 28-Day Punchcard Heatmap View */}
      <div className="p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-4 overflow-x-auto">
        <div className="flex items-center justify-between text-xs font-semibold text-zinc-300">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-amber-400" />
            28-Day Consistency Matrix
          </span>
          <span className="text-[11px] text-zinc-500 font-normal">
            Last 4 weeks daily completion
          </span>
        </div>

        <div className="min-w-[650px] space-y-2">
          {filteredHabits.map((h) => (
            <div key={h.id} className="flex items-center gap-3">
              <div className="w-44 truncate text-xs font-medium text-zinc-200">
                {h.name}
              </div>
              <div className="flex items-center gap-1.5 flex-1">
                {past28Days.map((d) => {
                  const done = h.completedDates.includes(d);
                  const isToday = d === todayStr;
                  return (
                    <button
                      key={d}
                      onClick={() => handleToggleToday(h.id, done)}
                      title={`${h.name} on ${d}: ${done ? 'Completed' : 'Missed'}`}
                      className={`w-3.5 h-3.5 rounded-sm transition-all cursor-pointer ${
                        done
                          ? 'bg-amber-400 hover:bg-amber-300'
                          : 'bg-zinc-800 hover:bg-zinc-700'
                      } ${isToday ? 'ring-1 ring-sky-400' : ''}`}
                    />
                  );
                })}
              </div>
              <div className="w-16 text-right font-mono text-[11px] text-amber-400">
                {h.currentStreak}d 🔥
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Individual Habit Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredHabits.map((habit) => {
          const isDoneToday = habit.completedDates.includes(todayStr);
          return (
            <div
              key={habit.id}
              className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                isDoneToday
                  ? 'bg-zinc-900/80 border-amber-800/40'
                  : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <span className="text-xs font-semibold text-zinc-100 line-clamp-1">
                      {habit.name}
                    </span>
                    <div className="text-[10px] text-zinc-500 capitalize mt-0.5">
                      {habit.category} · {habit.frequency}
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteHabit(habit.id)}
                    className="text-zinc-600 hover:text-rose-400 p-1 cursor-pointer transition-colors"
                    title="Delete habit"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-4 my-3 text-xs font-mono">
                  <div className="flex items-center gap-1 text-amber-400">
                    <Flame className="w-3.5 h-3.5" />
                    <span>{habit.currentStreak} streak</span>
                  </div>
                  <div className="flex items-center gap-1 text-zinc-400">
                    <Award className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{habit.bestStreak} best</span>
                  </div>
                </div>
              </div>

              {/* Today's Toggle Button */}
              <button
                onClick={() => handleToggleToday(habit.id, isDoneToday)}
                className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isDoneToday
                    ? 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                    : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                <Check className={`w-3.5 h-3.5 ${isDoneToday ? 'stroke-[3]' : ''}`} />
                <span>{isDoneToday ? 'Completed Today' : 'Mark as Done Today'}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Add Habit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl p-6">
            <h3 className="text-base font-semibold text-zinc-100 mb-4">
              Create New Atomic Habit
            </h3>
            <form onSubmit={handleCreateHabit} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Habit Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Read 30 pages of non-fiction"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e: any) => setCategory(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none"
                  >
                    <option value="code">Code & Engineering</option>
                    <option value="mind">Mind & Learning</option>
                    <option value="health">Health & Fitness</option>
                    <option value="finance">Finance</option>
                    <option value="lifestyle">Lifestyle</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Frequency</label>
                  <select
                    value={frequency}
                    onChange={(e: any) => setFrequency(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekdays">Weekdays</option>
                    <option value="weekends">Weekends</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold rounded-lg cursor-pointer"
                >
                  Create Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
