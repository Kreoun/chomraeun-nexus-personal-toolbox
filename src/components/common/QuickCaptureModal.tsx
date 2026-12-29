import React, { useState, useEffect } from 'react';
import {
  X,
  FileText,
  CalendarClock,
  WalletCards,
  Check,
  Plus,
  ArrowRight,
  Pin,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { Note, ScheduleEvent, Transaction } from '../../types';

interface QuickCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onAddEvent: (event: Omit<ScheduleEvent, 'id'>) => void;
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
}

type CaptureTab = 'note' | 'task' | 'transaction';

export const QuickCaptureModal: React.FC<QuickCaptureModalProps> = ({
  isOpen,
  onClose,
  onAddNote,
  onAddEvent,
  onAddTransaction,
}) => {
  const [activeTab, setActiveTab] = useState<CaptureTab>('note');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  // Note form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState('Ideas');
  const [noteFolder, setNoteFolder] = useState('Inbox');
  const [noteTags, setNoteTags] = useState('quick-capture');
  const [noteContent, setNoteContent] = useState('');
  const [notePinned, setNotePinned] = useState(false);

  // Task / Event form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDate, setTaskDate] = useState(todayStr);
  const [taskStartTime, setTaskStartTime] = useState('10:00');
  const [taskEndTime, setTaskEndTime] = useState('11:00');
  const [taskCategory, setTaskCategory] = useState<ScheduleEvent['category']>('work');
  const [taskPriority, setTaskPriority] = useState<ScheduleEvent['priority']>('medium');
  const [taskDescription, setTaskDescription] = useState('');

  // Transaction form state
  const [txType, setTxType] = useState<'expense' | 'income'>('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('Housing & Utilities');
  const [txDate, setTxDate] = useState(todayStr);
  const [txDescription, setTxDescription] = useState('');
  const [txAccount, setTxAccount] = useState('Checking');

  // Handle escape & shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const showNotification = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => {
      setSuccessToast(null);
      onClose();
    }, 700);
  };

  // Submit Note
  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;

    onAddNote({
      title: noteTitle.trim(),
      category: noteCategory.trim() || 'General',
      folder: noteFolder.trim() || 'Inbox',
      tags: noteTags.split(',').map((t) => t.trim()).filter(Boolean),
      content: noteContent.trim() ? `# ${noteTitle.trim()}\n\n${noteContent.trim()}` : `# ${noteTitle.trim()}`,
      pinned: notePinned,
    });

    setNoteTitle('');
    setNoteContent('');
    showNotification('Note captured to Knowledge Wiki!');
  };

  // Submit Task / Schedule
  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    onAddEvent({
      title: taskTitle.trim(),
      description: taskDescription.trim() || undefined,
      date: taskDate,
      startTime: taskStartTime,
      endTime: taskEndTime,
      category: taskCategory,
      priority: taskPriority,
      isCompleted: false,
      status: 'todo',
    });

    setTaskTitle('');
    setTaskDescription('');
    showNotification('Task added to Kanban & Timeline!');
  };

  // Submit Transaction
  const handleSubmitTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(txAmount);
    if (isNaN(amountNum) || amountNum <= 0) return;

    onAddTransaction({
      type: txType,
      category: txCategory,
      amount: amountNum,
      currency: 'USD',
      date: txDate,
      description: txDescription.trim() || 'Quick Record',
      account: txAccount,
    });

    setTxAmount('');
    setTxDescription('');
    showNotification('Transaction logged in Ledger!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Modal Top Bar */}
        <div className="px-5 py-4 border-b border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-800/60 flex items-center justify-center text-emerald-400">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">
                Quick Capture
              </h3>
              <p className="text-[11px] text-zinc-400">
                Log a note, task block, or financial transaction instantly
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-200 p-1 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="p-3 bg-zinc-900/60 border-b border-zinc-800/80">
          <div className="grid grid-cols-3 gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            <button
              onClick={() => setActiveTab('note')}
              className={`flex items-center justify-center gap-2 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'note'
                  ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span>Note</span>
            </button>

            <button
              onClick={() => setActiveTab('task')}
              className={`flex items-center justify-center gap-2 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'task'
                  ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5 text-sky-400" />
              <span>Task / Event</span>
            </button>

            <button
              onClick={() => setActiveTab('transaction')}
              className={`flex items-center justify-center gap-2 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'transaction'
                  ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <WalletCards className="w-3.5 h-3.5 text-purple-400" />
              <span>Transaction</span>
            </button>
          </div>
        </div>

        {/* Success toast alert */}
        {successToast && (
          <div className="mx-5 mt-4 p-3 bg-emerald-950/70 border border-emerald-800 rounded-xl flex items-center gap-2 text-xs text-emerald-300">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Tab 1: NOTE FORM */}
        {activeTab === 'note' && (
          <form onSubmit={handleSubmitNote} className="p-5 space-y-4 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1">Note Title</label>
              <input
                type="text"
                required
                autoFocus
                placeholder="e.g. Distributed caching invariants"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-zinc-400 mb-1">Folder</label>
                <input
                  type="text"
                  list="quick-capture-folders"
                  placeholder="Inbox"
                  value={noteFolder}
                  onChange={(e) => setNoteFolder(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
                <datalist id="quick-capture-folders">
                  <option value="Inbox" />
                  <option value="Engineering" />
                  <option value="Knowledge Systems" />
                  <option value="Projects" />
                  <option value="Personal" />
                </datalist>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Category</label>
                <select
                  value={noteCategory}
                  onChange={(e) => setNoteCategory(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-emerald-500"
                >
                  <option value="Ideas">Ideas & Thinking</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Productivity">Productivity</option>
                  <option value="Research">Research Notes</option>
                  <option value="Architecture">Architecture</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. dev, pkm, draft"
                  value={noteTags}
                  onChange={(e) => setNoteTags(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Content (Markdown)</label>
              <textarea
                rows={4}
                placeholder="Core concept, markdown points, or scratchpad notes..."
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-zinc-100 focus:outline-none focus:border-emerald-500 resize-none font-sans"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-zinc-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notePinned}
                  onChange={(e) => setNotePinned(e.target.checked)}
                  className="rounded bg-zinc-900 border-zinc-700 text-emerald-500 focus:ring-0"
                />
                <span className="flex items-center gap-1">
                  <Pin className="w-3 h-3 text-amber-400" />
                  Pin to top of Wiki
                </span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-1.5 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-zinc-950 font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span>Capture Note</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Tab 2: TASK / EVENT FORM */}
        {activeTab === 'task' && (
          <form onSubmit={handleSubmitTask} className="p-5 space-y-4 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1">Task / Event Title</label>
              <input
                type="text"
                required
                autoFocus
                placeholder="e.g. Complete high-concurrency stress test"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-zinc-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-zinc-400 mb-1">Date</label>
                <input
                  type="date"
                  value={taskDate}
                  onChange={(e) => setTaskDate(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 font-mono focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">Start Time</label>
                <input
                  type="time"
                  value={taskStartTime}
                  onChange={(e) => setTaskStartTime(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 font-mono focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">End Time</label>
                <input
                  type="time"
                  value={taskEndTime}
                  onChange={(e) => setTaskEndTime(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-zinc-400 mb-1">Category</label>
                <select
                  value={taskCategory}
                  onChange={(e: any) => setTaskCategory(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none"
                >
                  <option value="work">Work & Deep Focus</option>
                  <option value="learning">Learning & Research</option>
                  <option value="health">Health & Fitness</option>
                  <option value="personal">Personal Routine</option>
                  <option value="meeting">Meeting / Call</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Priority</label>
                <select
                  value={taskPriority}
                  onChange={(e: any) => setTaskPriority(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority 🔥</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Description / Goals (optional)</label>
              <textarea
                rows={2}
                placeholder="Key deliverables or outcomes expected..."
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-sky-400 hover:bg-sky-300 text-zinc-950 font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
              >
                <span>Schedule Task</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: TRANSACTION FORM */}
        {activeTab === 'transaction' && (
          <form onSubmit={handleSubmitTransaction} className="p-5 space-y-4 text-xs">
            {/* Expense vs Income Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-900 rounded-lg">
              <button
                type="button"
                onClick={() => setTxType('expense')}
                className={`py-1.5 rounded-md font-medium cursor-pointer flex items-center justify-center gap-1.5 ${
                  txType === 'expense'
                    ? 'bg-zinc-800 text-rose-400 shadow-sm'
                    : 'text-zinc-400'
                }`}
              >
                <TrendingDown className="w-3.5 h-3.5" />
                <span>Expense Outflow</span>
              </button>

              <button
                type="button"
                onClick={() => setTxType('income')}
                className={`py-1.5 rounded-md font-medium cursor-pointer flex items-center justify-center gap-1.5 ${
                  txType === 'income'
                    ? 'bg-zinc-800 text-emerald-400 shadow-sm'
                    : 'text-zinc-400'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Income Inflow</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-zinc-400 mb-1">Amount ($ USD)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  autoFocus
                  placeholder="e.g. 85.50"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 font-mono focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Date</label>
                <input
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 font-mono focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Description</label>
              <input
                type="text"
                required
                placeholder="e.g. Hosting subscription, Books, Client retainer"
                value={txDescription}
                onChange={(e) => setTxDescription(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-zinc-400 mb-1">Category</label>
                <select
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none"
                >
                  <option value="Consulting & Engineering">Consulting & Engineering</option>
                  <option value="Royalties & Digital Products">Royalties & Digital Products</option>
                  <option value="Housing & Utilities">Housing & Utilities</option>
                  <option value="Cloud & Tech Infrastructure">Cloud & Tech Infrastructure</option>
                  <option value="Health & Nutrition">Health & Nutrition</option>
                  <option value="Learning & Books">Learning & Books</option>
                  <option value="Transport & Travel">Transport & Travel</option>
                  <option value="General & Discretionary">General & Discretionary</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Account</label>
                <select
                  value={txAccount}
                  onChange={(e) => setTxAccount(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none"
                >
                  <option value="Checking">Checking</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Savings">Savings</option>
                  <option value="Stripe">Stripe</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-400 hover:bg-purple-300 text-zinc-950 font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
              >
                <span>Record Transaction</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
