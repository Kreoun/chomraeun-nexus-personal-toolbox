import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Calendar,
  FileText,
  Compass,
  Code,
  Sparkles,
  Bot,
  Flame,
  DollarSign,
  Book,
  Bookmark,
  Download,
  X,
  ArrowRight,
  Plus,
  User,
  Atom,
  Code2,
  Palette,
  Wrench,
  Terminal,
  Briefcase,
  FileImage,
} from 'lucide-react';
import { ActiveModule } from '../../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (module: ActiveModule) => void;
  onExportBackup: () => void;
  onOpenQuickCapture?: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onExportBackup,
  onOpenQuickCapture,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Trigger open handled by parent
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const items = useMemo(
    () => [
      ...(onOpenQuickCapture
        ? [
            {
              id: 'quick-capture',
              title: 'Quick Capture (Note, Task, or Transaction)',
              category: 'Global Action',
              icon: Plus,
              action: () => {
                onClose();
                onOpenQuickCapture();
              },
            },
          ]
        : []),
      {
        id: 'overview',
        title: 'Executive Overview Deck',
        category: 'Navigation',
        icon: Compass,
        action: () => {
          onNavigate('overview');
          onClose();
        },
      },
      {
        id: 'profile',
        title: 'Professional Profile & CV (Chin Chomraeun)',
        category: 'Profile',
        icon: User,
        action: () => {
          onNavigate('profile');
          onClose();
        },
      },
      {
        id: 'tools-vault',
        title: 'Universal Tools Suite (5,000+ Functional Tools)',
        category: 'Science & CS',
        icon: Wrench,
        action: () => {
          onNavigate('tech');
          onClose();
        },
      },
      {
        id: 'mediastudio',
        title: 'PDF & Image Power Studio (Merge, Split, Watermark, Convert, Crop)',
        category: 'PDF & Media',
        icon: FileImage,
        action: () => {
          onNavigate('mediastudio');
          onClose();
        },
      },
      {
        id: 'discover',
        title: 'CS & Science Explorer (Big-O + Periodic Table)',
        category: 'Science & CS',
        icon: Atom,
        action: () => {
          onNavigate('discover');
          onClose();
        },
      },
      {
        id: 'sandbox',
        title: 'Interactive CS Sandboxes (Sorting, Pathfinding, JSON Diff, Live Pad)',
        category: 'Science & CS',
        icon: Terminal,
        action: () => {
          onNavigate('sandbox');
          onClose();
        },
      },
      {
        id: 'procurement',
        title: 'Asset & Procurement Toolkit (Depreciation, EOQ, Vendors)',
        category: 'Operations',
        icon: Briefcase,
        action: () => {
          onNavigate('procurement');
          onClose();
        },
      },
      {
        id: 'vibecoding',
        title: 'Vibe Coding & AI Agents Lab',
        category: 'AI & Code',
        icon: Code2,
        action: () => {
          onNavigate('vibecoding');
          onClose();
        },
      },
      {
        id: 'appearance',
        title: 'Themes & Branding Studio (20 Themes + Logo/BG/FG Upload)',
        category: 'Customize',
        icon: Palette,
        action: () => {
          onNavigate('appearance');
          onClose();
        },
      },
      {
        id: 'scheduling',
        title: 'Scheduling & Time Blocking Calendar',
        category: 'Productivity',
        icon: Calendar,
        action: () => {
          onNavigate('scheduling');
          onClose();
        },
      },
      {
        id: 'pomodoro',
        title: 'Focus Timer (Pomodoro)',
        category: 'Productivity',
        icon: Calendar,
        action: () => {
          onNavigate('scheduling');
          onClose();
        },
      },
      {
        id: 'knowledge',
        title: 'Knowledge Wiki & Notes Editor',
        category: 'Knowledge',
        icon: FileText,
        action: () => {
          onNavigate('knowledge');
          onClose();
        },
      },
      {
        id: 'research',
        title: 'Research Workspace & Hypothesis Tracker',
        category: 'Research',
        icon: Compass,
        action: () => {
          onNavigate('research');
          onClose();
        },
      },
      {
        id: 'tech',
        title: 'Developer Utilities (JSON, Regex, Base64, Hash, Cron)',
        category: 'Engineering',
        icon: Code,
        action: () => {
          onNavigate('tech');
          onClose();
        },
      },
      {
        id: 'ai',
        title: 'AI Studio Prompt Lab (Gemini 3.8 Flash)',
        category: 'Intelligence',
        icon: Sparkles,
        action: () => {
          onNavigate('ai');
          onClose();
        },
      },
      {
        id: 'agent',
        title: 'Autonomous AI Agents (Research, Architect, Habit)',
        category: 'Intelligence',
        icon: Bot,
        action: () => {
          onNavigate('agent');
          onClose();
        },
      },
      {
        id: 'habits',
        title: 'Habit Tracker & Activity Heatmap',
        category: 'Life',
        icon: Flame,
        action: () => {
          onNavigate('habits');
          onClose();
        },
      },
      {
        id: 'finance',
        title: 'Financial Record & Cashflow Ledger',
        category: 'Finance',
        icon: DollarSign,
        action: () => {
          onNavigate('finance');
          onClose();
        },
      },
      {
        id: 'books',
        title: 'Books Library & Reading Shelf',
        category: 'Learning',
        icon: Book,
        action: () => {
          onNavigate('books');
          onClose();
        },
      },
      {
        id: 'resources',
        title: 'Likes & Curated Resources Hub',
        category: 'Curator',
        icon: Bookmark,
        action: () => {
          onNavigate('resources');
          onClose();
        },
      },
      {
        id: 'backup',
        title: 'Download Full Vault Backup (JSON)',
        category: 'Data Actions',
        icon: Download,
        action: () => {
          onExportBackup();
          onClose();
        },
      },
    ],
    [onNavigate, onClose, onExportBackup]
  );

  const filteredItems = useMemo(() => {
    if (!query.trim()) return items;
    const lower = query.toLowerCase();
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(lower) ||
        item.category.toLowerCase().includes(lower)
    );
  }, [items, query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Search Input */}
        <div className="p-3 border-b border-zinc-800 flex items-center gap-3">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all tools, actions, or modules..."
            autoFocus
            className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-300 p-1 rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-zinc-900">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">
              No matching tools or commands found.
            </div>
          ) : (
            filteredItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={item.action}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg text-left hover:bg-zinc-900 group cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 h-7 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-emerald-400 group-hover:border-emerald-800/60 transition-colors">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-zinc-200 group-hover:text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        {item.category}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-300 group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 bg-zinc-900/60 border-t border-zinc-800/80 text-[11px] text-zinc-500 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>Navigation</span>
            <span>·</span>
            <span>Press Esc to close</span>
          </div>
          <span className="font-mono text-[10px]">Nexus Palette</span>
        </div>
      </div>
    </div>
  );
};
