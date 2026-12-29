import React, { useState } from 'react';
import {
  ListTodo,
  Clock,
  CheckCircle2,
  Plus,
  Play,
  Flame,
  Tag,
  Calendar,
  Trash2,
  GripVertical,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  Layers,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ScheduleEvent, TaskStatus } from '../../../types';

interface KanbanBoardProps {
  events: ScheduleEvent[];
  onUpdateEventStatus: (id: string, status: TaskStatus) => void;
  onDeleteEvent: (id: string) => void;
  onOpenAddModal: (defaultStatus?: TaskStatus) => void;
  onStartFocusOnTask: (task: ScheduleEvent) => void;
  selectedDate: string;
}

interface ColumnDef {
  id: TaskStatus;
  title: string;
  description: string;
  icon: React.ReactNode;
  headerColor: string;
  badgeBg: string;
  badgeText?: string;
  borderColor: string;
  dropBorderColor: string;
}

const COLUMNS: ColumnDef[] = [
  {
    id: 'todo',
    title: 'To Do',
    description: 'Backlog & scheduled tasks',
    icon: <ListTodo className="w-4 h-4 text-sky-400" />,
    headerColor: 'text-sky-400',
    badgeBg: 'bg-sky-500/10 border-sky-500/20 text-sky-300',
    borderColor: 'border-zinc-800',
    dropBorderColor: 'border-sky-500/70 bg-sky-950/20 shadow-sky-950/30 shadow-lg',
  },
  {
    id: 'in_progress',
    title: 'In Progress',
    description: 'Active deep work & current focus',
    icon: <Clock className="w-4 h-4 text-amber-400 animate-pulse" />,
    headerColor: 'text-amber-400',
    badgeBg: 'bg-amber-500/10 border-amber-500/20 text-amber-300',
    borderColor: 'border-zinc-800',
    dropBorderColor: 'border-amber-500/70 bg-amber-950/20 shadow-amber-950/30 shadow-lg',
  },
  {
    id: 'done',
    title: 'Done',
    description: 'Finished & verified tasks',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
    headerColor: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300',
    borderColor: 'border-zinc-800',
    dropBorderColor: 'border-emerald-500/70 bg-emerald-950/20 shadow-emerald-950/30 shadow-lg',
  },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  events,
  onUpdateEventStatus,
  onDeleteEvent,
  onOpenAddModal,
  onStartFocusOnTask,
  selectedDate,
}) => {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);
  const [dateFilter, setDateFilter] = useState<'all' | 'selected' | 'today'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  // Map task to its effective status
  const getTaskStatus = (task: ScheduleEvent): TaskStatus => {
    if (task.status) return task.status;
    return task.isCompleted ? 'done' : 'todo';
  };

  // Filter tasks
  const filteredEvents = events.filter((e) => {
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = e.title.toLowerCase().includes(q);
      const matchDesc = e.description?.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }

    // Category filter
    if (categoryFilter !== 'all' && e.category !== categoryFilter) {
      return false;
    }

    // Date filter
    if (dateFilter === 'selected' && e.date !== selectedDate) {
      return false;
    }
    if (dateFilter === 'today' && e.date !== todayStr) {
      return false;
    }

    return true;
  });

  // Category badge colors
  const getCategoryColor = (cat: ScheduleEvent['category']) => {
    switch (cat) {
      case 'work':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'personal':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'learning':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'health':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'meeting':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default:
        return 'bg-zinc-800 text-zinc-300 border-zinc-700';
    }
  };

  // Priority indicator
  const getPriorityBadge = (priority: ScheduleEvent['priority']) => {
    switch (priority) {
      case 'high':
        return (
          <span className="text-[10px] font-semibold text-rose-400 bg-rose-950/60 border border-rose-800/40 px-1.5 py-0.5 rounded">
            High
          </span>
        );
      case 'medium':
        return (
          <span className="text-[10px] font-semibold text-amber-400 bg-amber-950/60 border border-amber-800/40 px-1.5 py-0.5 rounded">
            Med
          </span>
        );
      case 'low':
      default:
        return (
          <span className="text-[10px] font-semibold text-zinc-400 bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded">
            Low
          </span>
        );
    }
  };

  // Next / Previous column transitions
  const getNextStatus = (current: TaskStatus): TaskStatus | null => {
    if (current === 'todo') return 'in_progress';
    if (current === 'in_progress') return 'done';
    return null;
  };

  const getPrevStatus = (current: TaskStatus): TaskStatus | null => {
    if (current === 'done') return 'in_progress';
    if (current === 'in_progress') return 'todo';
    return null;
  };

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, columnId: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== columnId) {
      setDragOverColumn(columnId);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>, columnId: TaskStatus) => {
    // Only reset if actually leaving this column target
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    if (dragOverColumn === columnId) {
      setDragOverColumn(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    setDragOverColumn(null);
    setDraggedTaskId(null);

    if (!taskId) return;

    const task = events.find((t) => t.id === taskId);
    if (!task) return;

    const currentStatus = getTaskStatus(task);
    if (currentStatus !== targetStatus) {
      onUpdateEventStatus(taskId, targetStatus);

      // Micro-confetti on moving to Done column
      if (targetStatus === 'done') {
        try {
          confetti({
            particleCount: 40,
            spread: 55,
            origin: { y: 0.6 },
            colors: ['#10b981', '#34d399', '#6ee7b7'],
          });
        } catch {
          // safe fallback
        }
      }
    }
  };

  // Stats calculation
  const totalCount = filteredEvents.length;
  const doneCount = filteredEvents.filter((e) => getTaskStatus(e) === 'done').length;
  const inProgressCount = filteredEvents.filter((e) => getTaskStatus(e) === 'in_progress').length;
  const todoCount = filteredEvents.filter((e) => getTaskStatus(e) === 'todo').length;
  const completionRate = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Board Controls & Filter Bar */}
      <div className="p-4 bg-zinc-900/50 border border-zinc-800/80 rounded-xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search & Category Filter */}
        <div className="flex items-center gap-3 flex-1 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Filter tasks on board..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 transition-colors"
            />
          </div>

          {/* Date Scope Filter */}
          <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-lg p-0.5 text-xs">
            <button
              onClick={() => setDateFilter('all')}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                dateFilter === 'all'
                  ? 'bg-zinc-800 text-zinc-100 font-semibold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              All Tasks ({events.length})
            </button>
            <button
              onClick={() => setDateFilter('today')}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                dateFilter === 'today'
                  ? 'bg-zinc-800 text-zinc-100 font-semibold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setDateFilter('selected')}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                dateFilter === 'selected'
                  ? 'bg-zinc-800 text-zinc-100 font-semibold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Selected Date ({selectedDate})
            </button>
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="work">Work</option>
            <option value="learning">Learning</option>
            <option value="personal">Personal</option>
            <option value="health">Health</option>
            <option value="meeting">Meeting</option>
          </select>
        </div>

        {/* Board Overview & Progress */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Board Progress:</span>
            <div className="w-28 bg-zinc-950 rounded-full h-2 border border-zinc-800 overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <span className="text-xs font-mono font-semibold text-emerald-400">
              {completionRate}%
            </span>
          </div>

          <button
            onClick={() => onOpenAddModal('todo')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Card</span>
          </button>
        </div>
      </div>

      {/* 3-Column Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
        {COLUMNS.map((column) => {
          const columnTasks = filteredEvents.filter((e) => getTaskStatus(e) === column.id);
          const isOver = dragOverColumn === column.id;

          return (
            <div
              key={column.id}
              onDragOver={(e) => handleDragOver(e, column.id)}
              onDragLeave={(e) => handleDragLeave(e, column.id)}
              onDrop={(e) => handleDrop(e, column.id)}
              className={`rounded-2xl border transition-all duration-200 flex flex-col min-h-[520px] bg-zinc-900/40 backdrop-blur-xs ${
                isOver ? column.dropBorderColor : column.borderColor
              }`}
            >
              {/* Column Header */}
              <div className="p-4 border-b border-zinc-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-zinc-950/70 border border-zinc-800/80">
                    {column.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className={`text-sm font-semibold tracking-tight ${column.headerColor}`}>
                        {column.title}
                      </h3>
                      <span
                        className={`text-xs font-mono px-2 py-0.5 rounded-full border ${column.badgeBg}`}
                      >
                        {columnTasks.length}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">{column.description}</p>
                  </div>
                </div>

                <button
                  onClick={() => onOpenAddModal(column.id)}
                  title={`Add task to ${column.title}`}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Drop Target Indicator when dragging over */}
              {isOver && (
                <div className="mx-3 mt-3 p-3 border-2 border-dashed border-sky-400/60 bg-sky-500/10 rounded-xl text-center text-xs font-medium text-sky-300 animate-pulse">
                  Drop to move to {column.title}
                </div>
              )}

              {/* Tasks List */}
              <div className="p-3 space-y-2.5 flex-1 overflow-y-auto max-h-[620px]">
                {columnTasks.length === 0 ? (
                  <div className="h-44 flex flex-col items-center justify-center text-center p-4 border border-dashed border-zinc-800 rounded-xl text-zinc-400">
                    <p className="text-xs">No tasks in {column.title}</p>
                    <p className="text-[11px] text-zinc-400 mt-1">
                      Drag cards here or click + to add
                    </p>
                    <button
                      onClick={() => onOpenAddModal(column.id)}
                      className="mt-3 text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add task
                    </button>
                  </div>
                ) : (
                  columnTasks.map((task) => {
                    const isTaskBeingDragged = draggedTaskId === task.id;
                    const nextCol = getNextStatus(column.id);
                    const prevCol = getPrevStatus(column.id);

                    return (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onDragEnd={handleDragEnd}
                        className={`group p-3.5 rounded-xl border border-zinc-800/90 bg-zinc-950/80 hover:bg-zinc-950 hover:border-zinc-700/80 transition-all shadow-xs cursor-grab active:cursor-grabbing relative select-none ${
                          isTaskBeingDragged ? 'opacity-40 scale-95 border-sky-500/50' : 'opacity-100'
                        }`}
                      >
                        {/* Drag Handle & Badges Header */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-[10px] font-medium px-2 py-0.5 rounded-md border capitalize ${getCategoryColor(
                                task.category
                              )}`}
                            >
                              {task.category}
                            </span>
                            {getPriorityBadge(task.priority)}

                            {/* Completed Focus Session Badge */}
                            {(task.completedFocusSessions || 0) > 0 && (
                              <span
                                className="text-[10px] font-mono text-amber-400 bg-amber-950/60 border border-amber-800/50 px-1.5 py-0.5 rounded flex items-center gap-1"
                                title={`${task.completedFocusSessions} Pomodoro sessions logged (${
                                  task.focusMinutesLogged || 0
                                } mins)`}
                              >
                                <Flame className="w-2.5 h-2.5 text-amber-400" />
                                {task.completedFocusSessions}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 text-zinc-500 group-hover:text-zinc-400">
                            <GripVertical className="w-3.5 h-3.5" />
                          </div>
                        </div>

                        {/* Title & Description */}
                        <h4
                          className={`text-xs font-semibold tracking-tight text-zinc-200 line-clamp-2 ${
                            column.id === 'done' ? 'line-through text-zinc-400' : ''
                          }`}
                        >
                          {task.title}
                        </h4>

                        {task.description && (
                          <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                            {task.description}
                          </p>
                        )}

                        {/* Footer: Date / Time + Quick Action Buttons */}
                        <div className="mt-3 pt-2.5 border-t border-zinc-900 flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                          <div className="flex items-center gap-1.5 font-mono text-[10px]">
                            <Calendar className="w-3 h-3 text-zinc-400" />
                            <span>
                              {task.date === todayStr ? 'Today' : task.date} · {task.startTime}
                            </span>
                          </div>

                          {/* Quick Actions */}
                          <div className="flex items-center gap-1">
                            {/* Start Focus Session Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onStartFocusOnTask(task);
                              }}
                              title="Start Focus Session on this task"
                              className="p-1 rounded text-zinc-400 hover:text-amber-400 hover:bg-zinc-800/80 transition-colors cursor-pointer"
                            >
                              <Play className="w-3 h-3 fill-current" />
                            </button>

                            {/* Move Left */}
                            {prevCol && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onUpdateEventStatus(task.id, prevCol);
                                }}
                                title={`Move to ${prevCol}`}
                                className="p-1 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80 transition-colors cursor-pointer"
                              >
                                <ChevronLeft className="w-3 h-3" />
                              </button>
                            )}

                            {/* Move Right */}
                            {nextCol && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onUpdateEventStatus(task.id, nextCol);
                                  if (nextCol === 'done') {
                                    try {
                                      confetti({
                                        particleCount: 30,
                                        spread: 50,
                                        origin: { y: 0.6 },
                                      });
                                    } catch {
                                      // ignore
                                    }
                                  }
                                }}
                                title={`Move to ${nextCol}`}
                                className="p-1 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80 transition-colors cursor-pointer"
                              >
                                <ChevronRight className="w-3 h-3" />
                              </button>
                            )}

                            {/* Delete Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteEvent(task.id);
                              }}
                              title="Delete task"
                              className="p-1 rounded text-zinc-400 hover:text-rose-400 hover:bg-zinc-800/80 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Column Footer: Quick Add Card */}
              <div className="p-2.5 border-t border-zinc-800/60">
                <button
                  onClick={() => onOpenAddModal(column.id)}
                  className="w-full py-1.5 px-3 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-transparent hover:border-zinc-700/60 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to {column.title}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
