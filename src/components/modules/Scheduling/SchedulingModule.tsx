import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Play,
  Pause,
  RotateCcw,
  Download,
  Upload,
  CheckCircle2,
  Circle,
  Trash2,
  Tag,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Flame,
  Zap,
  Target,
  Check,
  History,
  CheckCheck,
  Columns3,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ScheduleEvent, FocusSession, TaskStatus } from '../../../types';
import { storageService } from '../../../services/storage';
import { KanbanBoard } from './KanbanBoard';

interface SchedulingModuleProps {
  events: ScheduleEvent[];
  onAddEvent: (event: Omit<ScheduleEvent, 'id'>) => void;
  onToggleComplete: (id: string) => void;
  onDeleteEvent: (id: string) => void;
  onImportEvents: (events: ScheduleEvent[]) => void;
  onLogFocusSession?: (session: FocusSession, linkedEventId?: string) => void;
  onUpdateEventStatus?: (id: string, status: TaskStatus) => void;
  focusSessions?: FocusSession[];
}

export const SchedulingModule: React.FC<SchedulingModuleProps> = ({
  events,
  onAddEvent,
  onToggleComplete,
  onDeleteEvent,
  onImportEvents,
  onLogFocusSession,
  onUpdateEventStatus,
  focusSessions = [],
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // View Mode: 'kanban' or 'timeline'
  const [viewMode, setViewMode] = useState<'kanban' | 'timeline'>('kanban');

  // New Event Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newStartTime, setNewStartTime] = useState('09:00');
  const [newEndTime, setNewEndTime] = useState('10:00');
  const [newCategory, setNewCategory] = useState<ScheduleEvent['category']>('work');
  const [newPriority, setNewPriority] = useState<ScheduleEvent['priority']>('medium');
  const [newStatus, setNewStatus] = useState<TaskStatus>('todo');

  const handleOpenAddModal = (defaultStatus: TaskStatus = 'todo') => {
    setNewStatus(defaultStatus);
    setShowAddModal(true);
  };

  const handleUpdateStatus = (id: string, status: TaskStatus) => {
    if (onUpdateEventStatus) {
      onUpdateEventStatus(id, status);
    } else {
      const target = events.find((e) => e.id === id);
      if (target) {
        if ((status === 'done' && !target.isCompleted) || (status !== 'done' && target.isCompleted)) {
          onToggleComplete(id);
        }
      }
    }
  };

  // Focus Session State & Task Linking
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [customGoalTitle, setCustomGoalTitle] = useState('');
  const [pomoMode, setPomoMode] = useState<'focus' | 'deep' | 'shortBreak' | 'longBreak'>('focus');
  const [pomoSecondsLeft, setPomoSecondsLeft] = useState<number>(25 * 60);
  const [pomoTotalSeconds, setPomoTotalSeconds] = useState<number>(25 * 60);
  const [pomoIsRunning, setPomoIsRunning] = useState<boolean>(false);
  const [pomoSessionsCompleted, setPomoSessionsCompleted] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active Linked Task Event
  const linkedEvent = events.find((e) => e.id === selectedTaskId) || null;

  // Web Audio chime generator
  const playChime = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3); // A5
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.7);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.7);
    } catch {
      // AudioContext unavailable or blocked
    }
  };

  // Complete and log a Focus Session linked back to task list
  const handleCompleteFocusSession = () => {
    playChime();
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#38bdf8', '#10b981', '#f59e0b'],
      });
    } catch {
      // safe fallback
    }

    const durationMins = Math.round(pomoTotalSeconds / 60);
    const taskTitle = linkedEvent
      ? linkedEvent.title
      : customGoalTitle.trim() || 'General Focus Block';

    if (onLogFocusSession) {
      onLogFocusSession(
        {
          id: `foc-${Date.now()}`,
          eventId: linkedEvent ? linkedEvent.id : undefined,
          taskTitle,
          durationMinutes: durationMins,
          completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        linkedEvent ? linkedEvent.id : undefined
      );
    }

    setPomoSessionsCompleted((prev) => prev + 1);
    setPomoIsRunning(false);
    setToastMessage(`Focus session (${durationMins}m) linked to "${taskTitle}"!`);
    setTimeout(() => setToastMessage(null), 4000);

    // Auto transition to short break if in focus mode
    if (pomoMode === 'focus' || pomoMode === 'deep') {
      setPomoMode('shortBreak');
      setPomoSecondsLeft(5 * 60);
      setPomoTotalSeconds(5 * 60);
    } else {
      setPomoMode('focus');
      setPomoSecondsLeft(25 * 60);
      setPomoTotalSeconds(25 * 60);
    }
  };

  useEffect(() => {
    let timer: any = null;
    if (pomoIsRunning && pomoSecondsLeft > 0) {
      timer = setInterval(() => {
        setPomoSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (pomoIsRunning && pomoSecondsLeft === 0) {
      handleCompleteFocusSession();
    }
    return () => clearInterval(timer);
  }, [pomoIsRunning, pomoSecondsLeft, pomoMode, linkedEvent, customGoalTitle]);

  const switchPomoMode = (mode: 'focus' | 'deep' | 'shortBreak' | 'longBreak') => {
    setPomoMode(mode);
    setPomoIsRunning(false);
    let secs = 25 * 60;
    if (mode === 'focus') secs = 25 * 60;
    if (mode === 'deep') secs = 50 * 60;
    if (mode === 'shortBreak') secs = 5 * 60;
    if (mode === 'longBreak') secs = 15 * 60;
    setPomoSecondsLeft(secs);
    setPomoTotalSeconds(secs);
  };

  const formatPomoTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Launch focus on task directly from card
  const handleStartFocusOnTask = (event: ScheduleEvent) => {
    setSelectedTaskId(event.id);
    switchPomoMode('focus');
    setPomoIsRunning(true);
    setToastMessage(`Focus timer activated for "${event.title}"`);
    setTimeout(() => setToastMessage(null), 3000);

    const timerElem = document.getElementById('focus-session-engine');
    if (timerElem) {
      timerElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Submit new event
  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    onAddEvent({
      title: newTitle.trim(),
      description: newDescription.trim() || undefined,
      date: selectedDate,
      startTime: newStartTime,
      endTime: newEndTime,
      category: newCategory,
      priority: newPriority,
      isCompleted: newStatus === 'done',
      status: newStatus,
      completedFocusSessions: 0,
      focusMinutesLogged: 0,
    });

    setNewTitle('');
    setNewDescription('');
    setNewStatus('todo');
    setShowAddModal(false);
  };

  // Export Events (JSON & ICS)
  const handleExportJSON = () => {
    storageService.downloadJSON(events, `nexus_schedule_${selectedDate}.json`);
  };

  const handleExportICS = () => {
    storageService.downloadICS(events, `nexus_schedule_${selectedDate}.ics`);
  };

  // Import Events
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            onImportEvents(parsed);
          }
        } else {
          alert('Imported JSON format successfully.');
        }
      } catch (err: any) {
        alert('Could not parse file: ' + err.message);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Filtered Events for selected date
  const eventsForDate = events
    .filter((e) => e.date === selectedDate)
    .filter((e) => (filterCategory === 'all' ? true : e.category === filterCategory))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Today's total logged focus minutes
  const todayFocusMinutes = focusSessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  const changeDateBy = (days: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  const progressPercentage = Math.round(
    ((pomoTotalSeconds - pomoSecondsLeft) / pomoTotalSeconds) * 100
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-300 rounded-xl text-xs flex items-center justify-between shadow-lg animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-emerald-400 hover:text-emerald-200 cursor-pointer text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-sky-400" />
            Scheduling, Kanban & Focus
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Interactive drag-and-drop Kanban board, time-blocking calendar, and task-linked Pomodoro focus timer.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* View Mode Toggle: Kanban vs Timeline */}
          <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-1 text-xs">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                viewMode === 'kanban'
                  ? 'bg-sky-400 text-zinc-950 font-semibold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>Kanban Board</span>
            </button>
            <button
              onClick={() => setViewMode('timeline')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                viewMode === 'timeline'
                  ? 'bg-sky-400 text-zinc-950 font-semibold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Schedule & Focus</span>
            </button>
          </div>

          <button
            onClick={() => handleOpenAddModal('todo')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Task
          </button>

          {/* Export button */}
          <button
            onClick={handleExportICS}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Download Apple / Google Calendar .ics"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            Export (.ics)
          </button>

          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Download JSON schedule data"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            JSON
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileImport}
            accept=".json,.ics"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Import schedule events"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            Import
          </button>
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === 'kanban' && (
        <div className="space-y-4">
          {/* Mini Active Focus Session Banner if timer is running in Kanban mode */}
          {pomoIsRunning && (
            <div className="p-3 bg-zinc-900/90 border border-amber-500/40 rounded-xl flex items-center justify-between gap-3 shadow-lg flex-wrap">
              <div className="flex items-center gap-2.5">
                <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
                <div>
                  <div className="text-xs font-semibold text-zinc-100 flex items-center gap-2">
                    <span>
                      Focusing on: {linkedEvent ? linkedEvent.title : customGoalTitle || 'Focus Block'}
                    </span>
                    <span className="font-mono text-amber-400 text-xs px-2 py-0.5 rounded bg-amber-950/60 border border-amber-800/40">
                      {formatPomoTime(pomoSecondsLeft)}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-400">Pomodoro focus block active</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPomoIsRunning(!pomoIsRunning)}
                  className="px-2.5 py-1 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg cursor-pointer"
                >
                  {pomoIsRunning ? 'Pause' : 'Resume'}
                </button>
                <button
                  onClick={handleCompleteFocusSession}
                  className="px-2.5 py-1 text-xs bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-lg cursor-pointer"
                >
                  Complete Session
                </button>
                <button
                  onClick={() => setViewMode('timeline')}
                  className="text-xs text-sky-400 hover:underline cursor-pointer"
                >
                  Open Timer Engine →
                </button>
              </div>
            </div>
          )}

          <KanbanBoard
            events={events}
            onUpdateEventStatus={handleUpdateStatus}
            onDeleteEvent={onDeleteEvent}
            onOpenAddModal={handleOpenAddModal}
            onStartFocusOnTask={handleStartFocusOnTask}
            selectedDate={selectedDate}
          />
        </div>
      )}

      {/* Timeline & Focus Session Engine View */}
      {viewMode === 'timeline' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Date Picker & Daily Task / Time Blocks */}
        <div className="lg:col-span-7 space-y-4">
          {/* Date Selector Navigation Bar */}
          <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded-xl flex items-center justify-between gap-4">
            <button
              onClick={() => changeDateBy(-1)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1 text-xs text-zinc-100 font-mono focus:outline-none focus:border-sky-500"
              />
              <button
                onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
                className="text-[11px] text-sky-400 hover:underline cursor-pointer"
              >
                Today
              </button>
            </div>

            <button
              onClick={() => changeDateBy(1)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
            {['all', 'work', 'personal', 'learning', 'health', 'meeting'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1 rounded-md capitalize font-medium transition-colors cursor-pointer shrink-0 ${
                  filterCategory === cat
                    ? 'bg-zinc-800 text-zinc-100 border border-zinc-700'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Time Blocks & Tasks List */}
          <div className="space-y-2.5">
            {eventsForDate.length === 0 ? (
              <div className="p-12 text-center border border-dashed border-zinc-800 rounded-xl text-zinc-500 text-xs">
                No blocks scheduled for this date. Click "Add Time Block" to structure your day.
              </div>
            ) : (
              eventsForDate.map((event) => {
                const isSelectedForFocus = selectedTaskId === event.id;
                return (
                  <div
                    key={event.id}
                    className={`p-3.5 rounded-xl border transition-all flex items-start justify-between gap-4 ${
                      isSelectedForFocus
                        ? 'bg-zinc-900 border-sky-500/80 shadow-md ring-1 ring-sky-500/30'
                        : event.isCompleted
                        ? 'bg-zinc-950/40 border-zinc-900 opacity-60'
                        : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        onClick={() => onToggleComplete(event.id)}
                        className="mt-0.5 text-zinc-500 hover:text-emerald-400 transition-colors cursor-pointer shrink-0"
                        title={event.isCompleted ? 'Mark incomplete' : 'Mark completed'}
                      >
                        {event.isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-xs font-semibold ${
                              event.isCompleted
                                ? 'line-through text-zinc-500'
                                : 'text-zinc-100'
                            }`}
                          >
                            {event.title}
                          </span>
                          <span className="text-[10px] font-mono text-zinc-400 px-1.5 py-0.2 bg-zinc-800/80 rounded border border-zinc-700/60">
                            {event.startTime} - {event.endTime}
                          </span>
                        </div>

                        {event.description && (
                          <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                            {event.description}
                          </p>
                        )}

                        <div className="text-[11px] text-zinc-500 flex items-center gap-2 mt-2 flex-wrap">
                          <span className="capitalize">{event.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{event.priority} priority</span>

                          {/* Focus Sessions Completed Badge linked to this task */}
                          {(event.completedFocusSessions || 0) > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-400 font-mono flex items-center gap-1 bg-amber-950/40 border border-amber-800/40 px-1.5 py-0.2 rounded text-[10px]">
                                <Flame className="w-3 h-3 text-amber-400" />
                                {event.completedFocusSessions} focus {(event.completedFocusSessions || 0) === 1 ? 'block' : 'blocks'} ({event.focusMinutesLogged || (event.completedFocusSessions || 0) * 25}m)
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Quick Focus Button on Task Card */}
                      <button
                        onClick={() => handleStartFocusOnTask(event)}
                        className={`p-1.5 px-2.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                          isSelectedForFocus
                            ? 'bg-sky-400 text-zinc-950 font-semibold'
                            : 'bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700'
                        }`}
                        title="Start Focus Timer for this task"
                      >
                        <Zap className="w-3 h-3" />
                        <span>Focus</span>
                      </button>

                      <button
                        onClick={() => onDeleteEvent(event.id)}
                        className="text-zinc-600 hover:text-rose-400 p-1.5 rounded transition-colors cursor-pointer"
                        title="Delete block"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 5 Cols: Enhanced Focus Session Pomodoro Engine */}
        <div id="focus-session-engine" className="lg:col-span-5 space-y-4">
          <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl flex flex-col items-center text-center space-y-4">
            <div className="w-full flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <div className="flex items-center gap-1.5 text-xs uppercase font-semibold text-sky-400 tracking-wider">
                <Clock className="w-4 h-4" />
                Focus Session Timer
              </div>
              <span className="text-[10px] font-mono text-zinc-400">
                {todayFocusMinutes}m logged today
              </span>
            </div>

            {/* Target Task Linker Selector */}
            <div className="w-full text-left space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Target className="w-3.5 h-3.5 text-sky-400" />
                  Target Task to Link:
                </span>
                {linkedEvent && (
                  <button
                    onClick={() => onToggleComplete(linkedEvent.id)}
                    className="text-[10px] text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCheck className="w-3 h-3" />
                    {linkedEvent.isCompleted ? 'Mark incomplete' : 'Complete task'}
                  </button>
                )}
              </label>

              <select
                value={selectedTaskId || ''}
                onChange={(e) => setSelectedTaskId(e.target.value || null)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500"
              >
                <option value="">-- Unassigned / Custom Goal --</option>
                {events
                  .filter((e) => !e.isCompleted)
                  .map((e) => (
                    <option key={e.id} value={e.id}>
                      [{e.category.toUpperCase()}] {e.title} ({e.date} {e.startTime})
                    </option>
                  ))}
              </select>

              {!selectedTaskId && (
                <input
                  type="text"
                  placeholder="Or enter a custom focus goal..."
                  value={customGoalTitle}
                  onChange={(e) => setCustomGoalTitle(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 mt-1"
                />
              )}
            </div>

            {/* Active Task Link Highlight Card */}
            {linkedEvent && (
              <div className="w-full p-2.5 bg-sky-950/30 border border-sky-800/40 rounded-xl text-left flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase font-mono text-sky-400">
                    Linked Task Block:
                  </div>
                  <div className="text-xs font-semibold text-zinc-200 truncate">
                    {linkedEvent.title}
                  </div>
                </div>
                <div className="text-[10px] font-mono text-zinc-400 shrink-0">
                  {linkedEvent.completedFocusSessions || 0} sessions
                </div>
              </div>
            )}

            {/* Mode Presets */}
            <div className="grid grid-cols-4 gap-1 p-1 bg-zinc-950 border border-zinc-800 rounded-lg w-full">
              <button
                onClick={() => switchPomoMode('focus')}
                className={`py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  pomoMode === 'focus'
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                25m Focus
              </button>
              <button
                onClick={() => switchPomoMode('deep')}
                className={`py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  pomoMode === 'deep'
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                50m Deep
              </button>
              <button
                onClick={() => switchPomoMode('shortBreak')}
                className={`py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  pomoMode === 'shortBreak'
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                5m Break
              </button>
              <button
                onClick={() => switchPomoMode('longBreak')}
                className={`py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  pomoMode === 'longBreak'
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                15m Break
              </button>
            </div>

            {/* Digital Countdown Display with Progress Bar */}
            <div className="w-full py-2">
              <div className="text-5xl font-mono font-bold text-zinc-100 tracking-wider">
                {formatPomoTime(pomoSecondsLeft)}
              </div>
              <div className="w-full bg-zinc-950 h-1.5 rounded-full overflow-hidden mt-3">
                <div
                  className="bg-sky-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            <div className="text-xs text-zinc-400">
              {pomoMode === 'focus' || pomoMode === 'deep'
                ? 'Deep Work Interval'
                : 'Hydration & Recovery Break'}{' '}
              · <span className="text-sky-400 font-mono">{pomoSessionsCompleted}</span> sessions finished
            </div>

            {/* Timer Controls */}
            <div className="flex items-center gap-2 w-full justify-center">
              <button
                onClick={() => setPomoIsRunning(!pomoIsRunning)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-xs transition-colors cursor-pointer ${
                  pomoIsRunning
                    ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                    : 'bg-sky-400 hover:bg-sky-300 text-zinc-950'
                }`}
              >
                {pomoIsRunning ? (
                  <>
                    <Pause className="w-4 h-4" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" /> Start Focus
                  </>
                )}
              </button>

              <button
                onClick={handleCompleteFocusSession}
                className="py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-emerald-400 text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5"
                title="Log this session immediately to the linked task"
              >
                <Check className="w-4 h-4" />
                <span className="hidden sm:inline">Log & Finish</span>
              </button>

              <button
                onClick={() => {
                  setPomoIsRunning(false);
                  switchPomoMode(pomoMode);
                }}
                className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                title="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Recent Linked Focus Sessions Today Feed */}
          {focusSessions.length > 0 && (
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-300">
                <span className="flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-sky-400" />
                  Recent Linked Focus Sessions ({focusSessions.length})
                </span>
                <span className="font-mono text-[10px] text-zinc-500">
                  Total: {todayFocusMinutes}m
                </span>
              </div>

              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {focusSessions.slice(0, 5).map((session) => (
                  <div
                    key={session.id}
                    className="p-2 bg-zinc-900 border border-zinc-800/60 rounded-lg text-xs flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-zinc-200 truncate">
                        {session.taskTitle}
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        {session.completedAt}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-sky-400 font-semibold shrink-0">
                      +{session.durationMinutes}m
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Scheduling Tips */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 text-xs text-zinc-400 space-y-2">
            <div className="font-semibold text-zinc-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              Focus & Linking Philosophy
            </div>
            <p className="leading-relaxed">
              Linking timers directly to schedule items converts abstract time into concrete task progression. Track exactly where your cognitive hours are invested.
            </p>
          </div>
          </div>
        </div>
      )}

      {/* Add Task / Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl p-6">
            <h3 className="text-base font-semibold text-zinc-100 mb-4">
              Add Task / Schedule Time Block
            </h3>
            <form onSubmit={handleCreateEvent} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Task / Block Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Core System Refactor"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-zinc-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Description / Goals (optional)</label>
                <textarea
                  placeholder="Specific outputs expected by end of block..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  rows={2}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-zinc-100 focus:outline-none focus:border-sky-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={newStartTime}
                    onChange={(e) => setNewStartTime(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">End Time</label>
                  <input
                    type="time"
                    value={newEndTime}
                    onChange={(e) => setNewEndTime(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Column / Status</label>
                  <select
                    value={newStatus}
                    onChange={(e: any) => setNewStatus(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-sky-500"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e: any) => setNewCategory(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-sky-500"
                  >
                    <option value="work">Work</option>
                    <option value="learning">Learning</option>
                    <option value="health">Health</option>
                    <option value="personal">Personal</option>
                    <option value="meeting">Meeting</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e: any) => setNewPriority(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-sky-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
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
                  className="px-4 py-2 bg-sky-400 hover:bg-sky-300 text-zinc-950 font-semibold rounded-lg cursor-pointer"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
