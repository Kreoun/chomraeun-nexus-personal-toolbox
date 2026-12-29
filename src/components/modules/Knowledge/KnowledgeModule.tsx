import React, { useState, useRef, useEffect } from 'react';
import {
  BookOpenCheck,
  Search,
  Plus,
  Pin,
  Trash2,
  Download,
  Upload,
  Copy,
  Check,
  Terminal,
  Tag,
  Eye,
  Edit3,
  X,
  Columns2,
  FileText,
  Clock,
  Folder,
  FolderOpen,
  FolderPlus,
  PanelLeftClose,
  PanelLeftOpen,
  Layers,
} from 'lucide-react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Note, CheatSheet } from '../../../types';
import { storageService } from '../../../services/storage';

interface KnowledgeModuleProps {
  notes: Note[];
  onAddNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateNote: (note: Note) => void;
  onDeleteNote: (id: string) => void;
  onImportNotes: (notes: Note[]) => void;
}

const BUILT_IN_CHEATSHEETS: CheatSheet[] = [
  {
    id: 'cs-git',
    title: 'Git High-Leverage Commands',
    category: 'VCS',
    items: [
      { label: 'Interactive rebase last N commits', command: 'git rebase -i HEAD~3', explanation: 'Clean up local commit messages before PR' },
      { label: 'Discard unstaged changes', command: 'git restore .', explanation: 'Reset working directory to index' },
      { label: 'Stash with descriptive label', command: 'git stash push -m "wip refactor"', explanation: 'Keep stashes identifiable' },
      { label: 'Pretty commit log graph', command: 'git log --oneline --graph --decorate --all', explanation: 'Visual branch topology' },
      { label: 'Find commit that introduced bug', command: 'git bisect start && git bisect bad && git bisect good <commit>', explanation: 'Binary search debugging' },
    ],
  },
  {
    id: 'cs-docker',
    title: 'Docker & Containerization',
    category: 'DevOps',
    items: [
      { label: 'Remove all stopped containers & unused images', command: 'docker system prune -a --volumes', explanation: 'Reclaim local disk space' },
      { label: 'Run ephemeral container with shell', command: 'docker run --rm -it alpine sh', explanation: 'Quick environment inspection' },
      { label: 'Inspect container resource usage live', command: 'docker stats', explanation: 'CPU and memory stream' },
      { label: 'View container logs with follow', command: 'docker logs -f --tail 100 <container_id>', explanation: 'Stream recent log output' },
    ],
  },
  {
    id: 'cs-linux',
    title: 'Linux Systems & Shell Productivity',
    category: 'CLI',
    items: [
      { label: 'Find port occupying process', command: 'lsof -i :3000', explanation: 'Identify conflicting dev servers' },
      { label: 'Kill process on port', command: 'kill -9 $(lsof -t -i:3000)', explanation: 'Force release hung port' },
      { label: 'Disk space by human-readable directory', command: 'du -sh * | sort -h', explanation: 'Spot heavy cache folders' },
      { label: 'Search string recursively in files', command: 'grep -rnw . -e "pattern" --exclude-dir=node_modules', explanation: 'Fast local text search' },
    ],
  },
  {
    id: 'cs-http',
    title: 'HTTP Status Codes Reference',
    category: 'Web',
    items: [
      { label: '200 OK', command: '200', explanation: 'Standard successful response' },
      { label: '201 Created', command: '201', explanation: 'Resource successfully minted' },
      { label: '304 Not Modified', command: '304', explanation: 'Client cache is still valid' },
      { label: '400 Bad Request', command: '400', explanation: 'Malformed payload or invalid parameters' },
      { label: '401 Unauthorized', command: '401', explanation: 'Missing or expired bearer token' },
      { label: '403 Forbidden', command: '403', explanation: 'Authenticated but insufficient RBAC role' },
      { label: '429 Too Many Requests', command: '429', explanation: 'Rate limit tripped; check Retry-After header' },
    ],
  },
];

const FOLDERS_STORAGE_KEY = 'nexus_knowledge_folders_v1';

export const KnowledgeModule: React.FC<KnowledgeModuleProps> = ({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onImportNotes,
}) => {
  const [activeTab, setActiveTab] = useState<'notes' | 'cheatsheets'>('notes');
  const [selectedNoteId, setSelectedNoteId] = useState<string>(notes[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTag, setSelectedTag] = useState('all');
  const [newTagInput, setNewTagInput] = useState('');
  const [showFolderSidebar, setShowFolderSidebar] = useState(true);
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [dragOverFolder, setDragOverFolder] = useState<string | null>(null);
  const [customFolders, setCustomFolders] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FOLDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return ['Inbox', 'Engineering', 'Knowledge Systems'];
  });
  const [paneMode, setPaneMode] = useState<'preview' | 'split' | 'edit'>('preview');
  const [splitPercent, setSplitPercent] = useState<number>(36);
  const [isResizing, setIsResizing] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [copiedNote, setCopiedNote] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingSelectNewestRef = useRef(false);
  const splitContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(customFolders));
    } catch {
      // ignore storage errors
    }
  }, [customFolders]);

  useEffect(() => {
    if (pendingSelectNewestRef.current && notes[0]) {
      setSelectedNoteId(notes[0].id);
      setPaneMode('edit');
      pendingSelectNewestRef.current = false;
    }
  }, [notes]);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const nextPercent = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.min(54, Math.max(24, nextPercent)));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const selectedNote = notes.find((n) => n.id === selectedNoteId) || notes[0];
  const selectedNoteTags = selectedNote?.tags || [];

  // Folders, Categories & Tags lists
  const folderCounts = notes.reduce<Record<string, number>>((acc, note) => {
    const folder = note.folder || 'Inbox';
    acc[folder] = (acc[folder] || 0) + 1;
    return acc;
  }, {});

  const allFolders = Array.from(
    new Set(['Inbox', ...customFolders, ...notes.map((n) => n.folder || 'Inbox')])
  ).sort((a, b) => {
    if (a === 'Inbox') return -1;
    if (b === 'Inbox') return 1;
    return a.localeCompare(b);
  });

  const pinnedCount = notes.filter((n) => n.pinned).length;

  const categories = ['all', ...Array.from(new Set(notes.map((n) => n.category)))];

  const tagCounts = notes.reduce<Record<string, number>>((acc, note) => {
    (note.tags || []).forEach((tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
    });
    return acc;
  }, {});

  const allTags = Object.keys(tagCounts).sort((a, b) => a.localeCompare(b));

  // Reset selectedTag if the tag no longer exists across notes
  useEffect(() => {
    if (selectedTag !== 'all' && !tagCounts[selectedTag]) {
      setSelectedTag('all');
    }
  }, [selectedTag, notes]);

  // Suggested existing tags not yet on the selected note
  const suggestedTags = allTags.filter((t) => !selectedNoteTags.includes(t)).slice(0, 6);

  // Filtered notes
  const filteredNotes = notes
    .filter((n) => {
      if (selectedFolder === 'all') return true;
      if (selectedFolder === 'pinned') return Boolean(n.pinned);
      return (n.folder || 'Inbox') === selectedFolder;
    })
    .filter((n) => (selectedCategory === 'all' ? true : n.category === selectedCategory))
    .filter((n) => (selectedTag === 'all' ? true : (n.tags || []).includes(selectedTag)))
    .filter(
      (n) =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (n.folder || 'Inbox').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (n.tags || []).some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  const handleSelectNote = (noteId: string) => {
    setSelectedNoteId(noteId);
    if (paneMode === 'edit') {
      setPaneMode('preview');
    }
  };

  // Word count & read time helper
  const wordCount = selectedNote?.content ? selectedNote.content.trim().split(/\s+/).filter(Boolean).length : 0;
  const readTimeMins = Math.max(1, Math.ceil(wordCount / 200));

  // Handle Note Field Changes
  const handleContentChange = (content: string) => {
    if (!selectedNote) return;
    onUpdateNote({
      ...selectedNote,
      content,
      updatedAt: new Date().toISOString().split('T')[0],
    });
  };

  const handleTitleChange = (title: string) => {
    if (!selectedNote) return;
    onUpdateNote({
      ...selectedNote,
      title,
      updatedAt: new Date().toISOString().split('T')[0],
    });
  };

  const handleAddTags = (rawInput: string) => {
    if (!selectedNote) return;
    const parsedTags = rawInput
      .split(',')
      .map((t) => t.trim().replace(/^#+/, '').toLowerCase())
      .filter(Boolean);

    if (parsedTags.length === 0) return;

    const mergedTags = Array.from(new Set([...(selectedNote.tags || []), ...parsedTags]));
    onUpdateNote({
      ...selectedNote,
      tags: mergedTags,
      updatedAt: new Date().toISOString().split('T')[0],
    });
    setNewTagInput('');
  };

  const handleTagFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAddTags(newTagInput);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!selectedNote) return;
    onUpdateNote({
      ...selectedNote,
      tags: (selectedNote.tags || []).filter((t) => t !== tagToRemove),
      updatedAt: new Date().toISOString().split('T')[0],
    });
  };

  const handleNoteFolderChange = (note: Note, folder: string) => {
    const cleanFolder = folder.trim() || 'Inbox';
    if (!customFolders.includes(cleanFolder)) {
      setCustomFolders((prev) => [...prev, cleanFolder]);
    }
    onUpdateNote({
      ...note,
      folder: cleanFolder,
      updatedAt: new Date().toISOString().split('T')[0],
    });
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newFolderName.trim();
    if (!cleanName) return;
    if (!allFolders.includes(cleanName)) {
      setCustomFolders((prev) => [...prev, cleanName]);
    }
    setSelectedFolder(cleanName);
    setNewFolderName('');
    setShowNewFolderInput(false);
  };

  const handleNoteDragStart = (e: React.DragEvent, noteId: string) => {
    e.dataTransfer.setData('text/plain', noteId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleFolderDrop = (e: React.DragEvent, targetFolder: string) => {
    e.preventDefault();
    setDragOverFolder(null);
    const noteId = e.dataTransfer.getData('text/plain');
    const targetNote = notes.find((n) => n.id === noteId);
    if (targetNote && (targetNote.folder || 'Inbox') !== targetFolder) {
      handleNoteFolderChange(targetNote, targetFolder);
    }
  };

  const handleTogglePin = (note: Note) => {
    onUpdateNote({
      ...note,
      pinned: !note.pinned,
    });
  };

  const handleCreateNewNote = () => {
    pendingSelectNewestRef.current = true;
    const defaultFolder =
      selectedFolder !== 'all' && selectedFolder !== 'pinned' ? selectedFolder : 'Inbox';
    onAddNote({
      title: 'Untitled Note',
      category: selectedCategory !== 'all' ? selectedCategory : 'General',
      folder: defaultFolder,
      tags: selectedTag !== 'all' ? [selectedTag] : ['draft'],
      content: `# Untitled Note\n\nStart capturing mental models, architectural notes, or reference docs here...`,
      pinned: false,
    });
  };

  // Export current note
  const handleExportCurrentNote = () => {
    if (!selectedNote) return;
    storageService.downloadText(
      selectedNote.content,
      `${selectedNote.title.toLowerCase().replace(/\s+/g, '_')}.md`,
      'text/markdown'
    );
  };

  // Export all notes JSON
  const handleExportAllNotes = () => {
    storageService.downloadJSON(notes, `nexus_knowledge_vault_${new Date().toISOString().split('T')[0]}.json`);
  };

  // Import Notes
  const handleImportNotes = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (file.name.endsWith('.md')) {
          onAddNote({
            title: file.name.replace(/\.md$/, ''),
            category: 'Imported',
            folder:
              selectedFolder !== 'all' && selectedFolder !== 'pinned' ? selectedFolder : 'Inbox',
            tags: ['markdown'],
            content: text,
            pinned: false,
          });
        } else if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            onImportNotes(
              parsed.map((n: Note) => ({
                ...n,
                folder: n.folder || 'Inbox',
                tags: Array.isArray(n.tags) ? n.tags : [],
              }))
            );
          }
        }
      } catch (err: any) {
        alert('Could not parse notes: ' + err.message);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(text);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const handleCopyNoteContent = () => {
    if (!selectedNote) return;
    navigator.clipboard.writeText(selectedNote.content);
    setCopiedNote(true);
    setTimeout(() => setCopiedNote(false), 2000);
  };

  const markdownComponents: Components = {
    h1: ({ children }) => (
      <h1 className="text-xl font-bold text-zinc-100 border-b border-zinc-800 pb-2 mt-1">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-base font-bold text-zinc-100 pt-3 border-b border-zinc-800/60 pb-1">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-sm font-semibold text-zinc-100 pt-2">{children}</h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 pt-2">
        {children}
      </h4>
    ),
    p: ({ children }) => <p className="text-zinc-300 leading-relaxed">{children}</p>,
    strong: ({ children }) => (
      <strong className="font-semibold text-zinc-100">{children}</strong>
    ),
    em: ({ children }) => <em className="italic text-zinc-200">{children}</em>,
    del: ({ children }) => (
      <del className="line-through text-zinc-500">{children}</del>
    ),
    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-emerald-400 underline underline-offset-2 hover:text-emerald-300"
      >
        {children}
      </a>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-emerald-500/60 bg-zinc-900/50 pl-3.5 pr-3 py-2 rounded-r-lg text-xs text-zinc-300 italic space-y-1">
        {children}
      </blockquote>
    ),
    ul: ({ className, children }) => {
      const isTaskList = className?.includes('contains-task-list');
      return (
        <ul
          className={`space-y-1.5 text-zinc-300 ${
            isTaskList ? 'list-none pl-1' : 'list-disc list-outside pl-5 marker:text-emerald-400/70'
          }`}
        >
          {children}
        </ul>
      );
    },
    ol: ({ children }) => (
      <ol className="list-decimal list-outside space-y-1.5 text-zinc-300 pl-5 marker:text-emerald-400/80">
        {children}
      </ol>
    ),
    li: ({ className, children }) => {
      const isTaskItem = className?.includes('task-list-item');
      return (
        <li
          className={`leading-relaxed ${
            isTaskItem ? 'flex items-start gap-2 list-none' : ''
          }`}
        >
          {children}
        </li>
      );
    },
    input: ({ type, checked }) => {
      if (type !== 'checkbox') return null;
      return (
        <input
          type="checkbox"
          checked={Boolean(checked)}
          readOnly
          className="mt-0.5 accent-emerald-400 rounded border-zinc-700 bg-zinc-950 pointer-events-none"
        />
      );
    },
    hr: () => <hr className="border-zinc-800 my-4" />,
    table: ({ children }) => (
      <div className="overflow-x-auto rounded-lg border border-zinc-800">
        <table className="w-full text-left border-collapse text-xs">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-zinc-900/90 text-zinc-200 border-b border-zinc-800">
        {children}
      </thead>
    ),
    tbody: ({ children }) => (
      <tbody className="divide-y divide-zinc-800/70 bg-zinc-950/40">{children}</tbody>
    ),
    tr: ({ children }) => <tr className="hover:bg-zinc-900/40">{children}</tr>,
    th: ({ children }) => (
      <th className="px-3 py-2 font-semibold text-zinc-200">{children}</th>
    ),
    td: ({ children }) => <td className="px-3 py-2 text-zinc-300">{children}</td>,
    pre: ({ children }) => {
      let lang = 'code';
      let rawCode = '';

      if (React.isValidElement<{ className?: string; children?: React.ReactNode }>(children)) {
        const match = /language-([^\s]+)/.exec(children.props.className || '');
        if (match?.[1]) lang = match[1];
        rawCode = String(children.props.children ?? '').replace(/\n$/, '');
      } else {
        rawCode = String(children ?? '').replace(/\n$/, '');
      }

      return (
        <div className="rounded-lg bg-zinc-950 border border-zinc-800 overflow-hidden">
          <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-900/70 border-b border-zinc-800/80 text-[10px] font-mono text-zinc-400">
            <span>{lang}</span>
            <button
              type="button"
              onClick={() => copyToClipboard(rawCode)}
              className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-200 cursor-pointer"
              title="Copy snippet"
            >
              {copiedCmd === rawCode ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <pre className="p-3.5 font-mono text-[11px] text-emerald-300 overflow-x-auto leading-relaxed">
            <code>{rawCode}</code>
          </pre>
        </div>
      );
    },
    code: ({ className, children }) => (
      <code
        className={`px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 font-mono text-[11px] text-emerald-300 ${
          className || ''
        }`}
      >
        {children}
      </code>
    ),
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header & Tab switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <BookOpenCheck className="w-5 h-5 text-emerald-400" />
            Knowledge Base & Wiki
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Zettelkasten notes, engineering mental models, and instant cheat sheets.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Sub-tab switcher */}
          <div className="p-1 bg-zinc-900 border border-zinc-800 rounded-lg flex items-center gap-1">
            <button
              onClick={() => setActiveTab('notes')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'notes'
                  ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Notes Vault
            </button>
            <button
              onClick={() => setActiveTab('cheatsheets')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'cheatsheets'
                  ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Dev Cheat Sheets
            </button>
          </div>

          {activeTab === 'notes' && (
            <>
              <button
                type="button"
                onClick={() => setShowFolderSidebar((prev) => !prev)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  showFolderSidebar
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-800 text-zinc-300'
                }`}
                title={showFolderSidebar ? 'Hide folders sidebar' : 'Show folders sidebar'}
              >
                {showFolderSidebar ? (
                  <PanelLeftClose className="w-3.5 h-3.5" />
                ) : (
                  <PanelLeftOpen className="w-3.5 h-3.5" />
                )}
                <span>Folders</span>
              </button>

              <button
                onClick={handleCreateNewNote}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Note
              </button>

              <button
                onClick={handleExportCurrentNote}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
                title="Export this note as .md"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                Export (.md)
              </button>

              <button
                onClick={handleExportAllNotes}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
                title="Export all notes as JSON"
              >
                <Download className="w-3.5 h-3.5 text-zinc-400" />
                Vault JSON
              </button>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImportNotes}
                accept=".md,.json"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
                title="Upload .md or .json notes"
              >
                <Upload className="w-3.5 h-3.5 text-zinc-400" />
                Import
              </button>
            </>
          )}
        </div>
      </div>

      {activeTab === 'notes' ? (
        /* Split-Pane Notes Workspace with Folders Browser */
        <div
          className={`flex flex-col lg:flex-row rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden min-h-[640px] lg:h-[calc(100vh-14.5rem)] ${
            isResizing ? 'select-none' : ''
          }`}
        >
          {/* Sidebar 1: Folders / Collections Browser */}
          {showFolderSidebar && (
            <aside
              aria-label="Note folders sidebar"
              className="w-full lg:w-56 xl:w-60 shrink-0 bg-zinc-950/75 border-b lg:border-b-0 lg:border-r border-zinc-800 p-3 flex flex-col space-y-3 lg:h-full"
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Folder className="w-3.5 h-3.5 text-emerald-400" />
                  Folders
                </span>
                <button
                  type="button"
                  onClick={() => setShowNewFolderInput((prev) => !prev)}
                  className="p-1 rounded-md text-zinc-400 hover:text-emerald-300 hover:bg-zinc-900 transition-colors cursor-pointer"
                  title="Create new folder"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                </button>
              </div>

              {showNewFolderInput && (
                <form onSubmit={handleCreateFolder} className="flex items-center gap-1">
                  <input
                    type="text"
                    autoFocus
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="Folder name..."
                    className="flex-1 min-w-0 bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={!newFolderName.trim()}
                    className="px-2 py-1 rounded-md bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-40 text-emerald-300 border border-emerald-500/30 text-[11px] font-medium cursor-pointer"
                  >
                    Add
                  </button>
                </form>
              )}

              {/* Quick Collections */}
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setSelectedFolder('all')}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    selectedFolder === 'all'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold'
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">All Notes</span>
                  </span>
                  <span className="font-mono text-[10px] text-zinc-500">{notes.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedFolder('pinned')}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    selectedFolder === 'pinned'
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold'
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Pin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Pinned</span>
                  </span>
                  <span className="font-mono text-[10px] text-zinc-500">{pinnedCount}</span>
                </button>
              </div>

              {/* Collections / Folder Tree */}
              <div className="border-t border-zinc-800/80 pt-2.5 flex-1 flex flex-col min-h-0">
                <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 px-1 mb-1.5">
                  Collections ({allFolders.length})
                </div>
                <div className="flex-1 overflow-y-auto space-y-1 pr-0.5 max-h-44 lg:max-h-none">
                  {allFolders.map((folder) => {
                    const isActive = selectedFolder === folder;
                    const isDragTarget = dragOverFolder === folder;
                    const count = folderCounts[folder] || 0;
                    return (
                      <button
                        key={folder}
                        type="button"
                        onClick={() => setSelectedFolder(folder)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverFolder(folder);
                        }}
                        onDragLeave={() => {
                          if (dragOverFolder === folder) setDragOverFolder(null);
                        }}
                        onDrop={(e) => handleFolderDrop(e, folder)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer border ${
                          isDragTarget
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : isActive
                            ? 'bg-zinc-800/90 border-zinc-700 text-zinc-100 font-semibold'
                            : 'border-transparent text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                        }`}
                        title={`Browse folder "${folder}" (or drop a note here to move it)`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {isActive ? (
                            <FolderOpen className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Folder className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          )}
                          <span className="truncate">{folder}</span>
                        </span>
                        <span className="font-mono text-[10px] text-zinc-500 shrink-0 ml-1">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="hidden lg:block text-[10px] text-zinc-600 px-1 pt-2 border-t border-zinc-900">
                  Tip: Drag any note onto a folder to organize it.
                </p>
              </div>
            </aside>
          )}

          {/* Resizable Split Container for Notes List + Preview */}
          <div
            ref={splitContainerRef}
            className="flex-1 min-w-0 flex flex-col lg:flex-row overflow-hidden lg:h-full"
          >
            {/* Middle Pane: Notes List & Filters */}
            <div
              style={{ ['--split-width' as string]: `${splitPercent}%` }}
              className="w-full lg:w-[var(--split-width)] shrink-0 bg-zinc-900/80 border-b lg:border-b-0 border-zinc-800 p-3.5 flex flex-col space-y-3 min-h-[300px] lg:min-h-0 lg:h-full"
            >
              {/* Pane Header */}
              <div className="flex items-center justify-between text-[11px] text-zinc-400 px-0.5 gap-2">
                <span className="font-semibold text-zinc-200 flex items-center gap-1.5 truncate">
                  {selectedFolder === 'all' ? (
                    <FileText className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : selectedFolder === 'pinned' ? (
                    <Pin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : (
                    <FolderOpen className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                  <span className="truncate">
                    {selectedFolder === 'all'
                      ? 'All Notes'
                      : selectedFolder === 'pinned'
                      ? 'Pinned Notes'
                      : selectedFolder}
                  </span>
                </span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-400 shrink-0">
                  {filteredNotes.length} / {notes.length}
                </span>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes, tags, folders..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-7 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Category Filter */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px]">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2 py-0.5 rounded capitalize whitespace-nowrap transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-zinc-800 text-zinc-100 font-semibold'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Tag Filter Bar */}
              {allTags.length > 0 && (
                <div className="space-y-1.5 border-t border-zinc-800/80 pt-2">
                  <div className="flex items-center justify-between text-[10px] text-zinc-500">
                    <span className="flex items-center gap-1 font-medium uppercase tracking-wider">
                      <Tag className="w-3 h-3 text-emerald-400" />
                      Filter by Tag
                    </span>
                    {selectedTag !== 'all' && (
                      <button
                        type="button"
                        onClick={() => setSelectedTag('all')}
                        className="text-emerald-400 hover:text-emerald-300 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1 flex-wrap max-h-20 overflow-y-auto pr-0.5">
                    <button
                      type="button"
                      onClick={() => setSelectedTag('all')}
                      className={`px-2 py-0.5 rounded text-[10px] transition-colors cursor-pointer ${
                        selectedTag === 'all'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                          : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                      }`}
                    >
                      All ({notes.length})
                    </button>
                    {allTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(selectedTag === tag ? 'all' : tag)}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                          selectedTag === tag
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                            : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                        }`}
                      >
                        #{tag} <span className="text-zinc-500">{tagCounts[tag]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Scrollable Note Cards */}
              <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-[340px] lg:max-h-none">
                {filteredNotes.length === 0 ? (
                  <div className="p-6 text-center text-xs text-zinc-500 space-y-2">
                    <p>No notes match your current folder or filters.</p>
                    {(searchQuery ||
                      selectedCategory !== 'all' ||
                      selectedTag !== 'all' ||
                      selectedFolder !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory('all');
                          setSelectedTag('all');
                          setSelectedFolder('all');
                        }}
                        className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>
                ) : (
                  filteredNotes.map((note) => {
                    const isSelected = note.id === (selectedNote?.id || '');
                    const noteTags = note.tags || [];
                    const noteFolder = note.folder || 'Inbox';
                    return (
                      <div
                        key={note.id}
                        role="button"
                        tabIndex={0}
                        draggable
                        onDragStart={(e) => handleNoteDragStart(e, note.id)}
                        onClick={() => handleSelectNote(note.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectNote(note.id);
                          }
                        }}
                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer relative focus:outline-none focus:ring-1 focus:ring-emerald-500/60 ${
                          isSelected
                            ? 'bg-zinc-800/95 border-emerald-500/50 text-zinc-100 shadow-sm border-l-2 border-l-emerald-400'
                            : 'bg-zinc-950/60 border-zinc-800/70 text-zinc-400 hover:bg-zinc-900 hover:border-zinc-700 hover:text-zinc-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="text-xs font-semibold truncate text-zinc-100">
                            {note.title}
                          </span>
                          {note.pinned && (
                            <Pin className="w-3 h-3 text-amber-400 shrink-0 fill-amber-400" />
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-500 line-clamp-2 leading-relaxed">
                          {note.content.replace(/[#*`>]/g, '').trim()}
                        </p>
                        {noteTags.length > 0 && (
                          <div className="mt-2 flex items-center gap-1 flex-wrap">
                            {noteTags.slice(0, 3).map((tag) => (
                              <button
                                key={tag}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedTag(selectedTag === tag ? 'all' : tag);
                                }}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                                  selectedTag === tag
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-emerald-300'
                                }`}
                                title={`Filter by #${tag}`}
                              >
                                #{tag}
                              </button>
                            ))}
                            {noteTags.length > 3 && (
                              <span className="text-[10px] text-zinc-500">+{noteTags.length - 3}</span>
                            )}
                          </div>
                        )}
                        <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-500 gap-2">
                          <span className="inline-flex items-center gap-1 truncate">
                            <Folder className="w-2.5 h-2.5 text-zinc-500 shrink-0" />
                            <span className="truncate">{noteFolder}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{note.category}</span>
                          </span>
                          <span className="shrink-0">{note.updatedAt}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Resizable Split Divider (Desktop) */}
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize notes list and preview pane"
              onMouseDown={() => setIsResizing(true)}
              onDoubleClick={() => setSplitPercent(36)}
              title="Drag to resize panes (double-click to reset)"
              className={`hidden lg:flex w-1.5 shrink-0 cursor-col-resize items-center justify-center transition-colors border-x border-zinc-800/80 ${
                isResizing ? 'bg-emerald-500/50' : 'bg-zinc-950/80 hover:bg-emerald-500/30'
              }`}
            >
              <div className="w-0.5 h-8 rounded-full bg-zinc-700" />
            </div>

            {/* Right Pane: Full Note Preview / Editor Area */}
            <div className="flex-1 min-w-0 bg-zinc-950/30 flex flex-col lg:h-full">
              {selectedNote ? (
                <>
                  {/* Preview/Editor Header Bar */}
                  <div className="border-b border-zinc-800/80 px-5 py-4 space-y-3 bg-zinc-900/40 shrink-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex-1 min-w-[200px]">
                        <input
                          type="text"
                          value={selectedNote.title}
                          onChange={(e) => handleTitleChange(e.target.value)}
                          className="w-full bg-transparent text-lg font-bold text-zinc-100 focus:outline-none focus:border-b focus:border-emerald-500"
                        />
                        <div className="text-[11px] text-zinc-500 flex items-center flex-wrap gap-2 mt-1.5">
                          <label className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 text-[10px]">
                            <Folder className="w-3 h-3 text-emerald-400" />
                            <select
                              aria-label="Note folder"
                              value={selectedNote.folder || 'Inbox'}
                              onChange={(e) => handleNoteFolderChange(selectedNote, e.target.value)}
                              className="bg-transparent text-zinc-200 focus:outline-none cursor-pointer"
                            >
                              {allFolders.map((folder) => (
                                <option key={folder} value={folder} className="bg-zinc-900 text-zinc-200">
                                  {folder}
                                </option>
                              ))}
                            </select>
                          </label>
                          <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 text-[10px]">
                            {selectedNote.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{wordCount} words</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-zinc-500" />
                            ~{readTimeMins} min read
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Updated {selectedNote.updatedAt}</span>
                        </div>
                      </div>

                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                      {/* Pane View Mode Switcher */}
                      <div className="p-0.5 bg-zinc-950 border border-zinc-800 rounded-lg flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => setPaneMode('preview')}
                          className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                            paneMode === 'preview'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                          title="Full rendered preview"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaneMode('split')}
                          className={`hidden sm:flex px-2 py-1 rounded-md text-[11px] font-medium items-center gap-1 cursor-pointer transition-colors ${
                            paneMode === 'split'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                          title="Side-by-side edit and live preview"
                        >
                          <Columns2 className="w-3.5 h-3.5" />
                          <span>Split</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaneMode('edit')}
                          className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                            paneMode === 'edit'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                          title="Edit raw markdown"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={handleCopyNoteContent}
                        className="p-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                        title="Copy full markdown content"
                      >
                        {copiedNote ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePin(selectedNote)}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                          selectedNote.pinned
                            ? 'bg-amber-950/40 border-amber-800/40 text-amber-400'
                            : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-zinc-200'
                        }`}
                        title={selectedNote.pinned ? 'Unpin note' : 'Pin note to top'}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteNote(selectedNote.id)}
                        className="p-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Delete note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Note Tags Management Bar */}
                  <div className="flex flex-col gap-2 pt-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] text-zinc-500 flex items-center gap-1 mr-1">
                        <Tag className="w-3 h-3 text-emerald-400" />
                        Tags:
                      </span>

                      {selectedNoteTags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono text-emerald-300"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedTag(selectedTag === tag ? 'all' : tag)}
                            className="hover:underline cursor-pointer"
                            title={`Filter sidebar by #${tag}`}
                          >
                            #{tag}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            className="text-emerald-400/70 hover:text-rose-400 transition-colors cursor-pointer"
                            title={`Remove #${tag}`}
                            aria-label={`Remove tag ${tag}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}

                      <form onSubmit={handleTagFormSubmit} className="inline-flex items-center gap-1">
                        <input
                          type="text"
                          value={newTagInput}
                          onChange={(e) => setNewTagInput(e.target.value)}
                          placeholder="Add tag (comma-separated)..."
                          className="bg-zinc-950 border border-zinc-800 rounded-md px-2 py-0.5 text-[11px] text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 w-40 sm:w-44"
                        />
                        <button
                          type="submit"
                          disabled={!newTagInput.trim()}
                          className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed border border-zinc-700 text-[11px] font-medium text-zinc-200 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3 text-emerald-400" />
                          Add
                        </button>
                      </form>
                    </div>

                    {suggestedTags.length > 0 && (
                      <div className="flex items-center gap-1 flex-wrap text-[10px] text-zinc-500">
                        <span>Quick add:</span>
                        {suggestedTags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => handleAddTags(tag)}
                            className="px-1.5 py-0.5 rounded bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-emerald-300 font-mono transition-colors cursor-pointer"
                          >
                            + #{tag}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Pane Body: Full Preview, Edit, or Live Split */}
                <div className="flex-1 min-h-0 flex flex-col sm:flex-row overflow-hidden">
                  {(paneMode === 'edit' || paneMode === 'split') && (
                    <div
                      className={`flex flex-col min-h-[260px] ${
                        paneMode === 'split'
                          ? 'sm:w-1/2 border-b sm:border-b-0 sm:border-r border-zinc-800'
                          : 'w-full flex-1'
                      }`}
                    >
                      <textarea
                        value={selectedNote.content}
                        onChange={(e) => handleContentChange(e.target.value)}
                        className="flex-1 w-full h-full bg-zinc-950/70 p-5 font-mono text-xs text-zinc-200 leading-relaxed focus:outline-none resize-none"
                        placeholder="Write Markdown..."
                      />
                    </div>
                  )}

                  {(paneMode === 'preview' || paneMode === 'split') && (
                    <div
                      className={`overflow-y-auto p-6 text-zinc-200 text-xs leading-relaxed space-y-3.5 font-sans ${
                        paneMode === 'split' ? 'sm:w-1/2 flex-1' : 'w-full flex-1'
                      }`}
                    >
                      {selectedNote.content.trim() ? (
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={markdownComponents}
                        >
                          {selectedNote.content}
                        </ReactMarkdown>
                      ) : (
                        <p className="text-zinc-500 italic">
                          This note has no content yet. Switch to Edit or Split mode to start writing.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-xs text-zinc-500 space-y-3">
                <FileText className="w-8 h-8 text-zinc-700" />
                <p>Select a note from the list on the left to preview its full content, or create a new note.</p>
                <button
                  type="button"
                  onClick={handleCreateNewNote}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Note
                </button>
              </div>
            )}
            </div>
          </div>
        </div>
      ) : (
        /* Dev Cheat Sheets Hub */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BUILT_IN_CHEATSHEETS.map((cs) => (
            <div
              key={cs.id}
              className="p-5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    {cs.title}
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-400">
                    {cs.category}
                  </span>
                </div>

                <div className="space-y-3">
                  {cs.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800/80 hover:border-zinc-700 transition-colors"
                    >
                      <div className="text-[11px] font-medium text-zinc-300 mb-1">
                        {item.label}
                      </div>
                      <div className="flex items-center justify-between gap-2 bg-zinc-900 p-1.5 rounded font-mono text-[11px] text-emerald-400">
                        <span className="truncate">{item.command}</span>
                        <button
                          onClick={() => copyToClipboard(item.command)}
                          className="text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer p-0.5"
                          title="Copy command"
                        >
                          {copiedCmd === item.command ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      {item.explanation && (
                        <div className="text-[10px] text-zinc-500 mt-1">
                          {item.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
