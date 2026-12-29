import React, { useState, useRef, useMemo } from 'react';
import {
  BookmarkCheck,
  Plus,
  Search,
  ExternalLink,
  Copy,
  Check,
  Star,
  Download,
  Upload,
  Trash2,
  Globe,
  Wand2,
  Folder,
  ClipboardCheck,
  Bookmark,
  X,
} from 'lucide-react';
import { ResourceBookmark } from '../../../types';
import { storageService } from '../../../services/storage';

interface ResourcesModuleProps {
  resources: ResourceBookmark[];
  onAddResource: (resource: Omit<ResourceBookmark, 'id' | 'addedAt'>) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteResource: (id: string) => void;
  onImportResources: (resources: ResourceBookmark[]) => void;
  onReplaceResources?: (resources: ResourceBookmark[]) => void;
}

const CATEGORIES: ResourceBookmark['category'][] = [
  'ai',
  'agents',
  'vibecoding',
  'cs',
  'science',
  'tools',
  'dev',
  'design',
  'articles',
  'reading',
];

function guessCategory(title: string, url: string, notes = ''): ResourceBookmark['category'] {
  const hay = `${title} ${url} ${notes}`.toLowerCase();
  if (/agent|langgraph|crewai|mcp|n8n|openhands|autogen/.test(hay)) return 'agents';
  if (/vibe|cursor|windsurf|copilot|bolt|v0|replit|lovable|aistudio/.test(hay)) return 'vibecoding';
  if (/openai|gemini|claude|llm|hugging|prompt|model|transformer|ai\b/.test(hay)) return 'ai';
  if (/arxiv|physics|quantum|biology|chemistry|nasa|nature|science|nist/.test(hay)) return 'science';
  if (/algorithm|leetcode|cs50|paperswithcode|roadmap|computer|compiler|database|sql/.test(hay)) return 'cs';
  if (/figma|lucide|tailwind|design|css|color|font|dribbble/.test(hay)) return 'design';
  if (/github|npm|react|vite|typescript|python|rust|docker|api|dev/.test(hay)) return 'dev';
  if (/book|pdf|read|distill|medium|substack/.test(hay)) return 'reading';
  if (/blog|article|news|guide|docs/.test(hay)) return 'articles';
  return 'tools';
}

function parseNetscapeBookmarks(html: string): ResourceBookmark[] {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const anchors = Array.from(doc.querySelectorAll('a[href]'));
  const today = new Date().toISOString().split('T')[0];
  return anchors
    .map((a, idx) => {
      const url = a.getAttribute('href') || '';
      if (!/^https?:\/\//i.test(url)) return null;
      const title = (a.textContent || url).trim().slice(0, 140);
      const rawTags = a.getAttribute('tags') || '';
      const category = guessCategory(title, url, rawTags);
      const parentH3 = a.closest('dl')?.previousElementSibling?.textContent?.trim();
      return {
        id: `imp-${Date.now()}-${idx}`,
        title,
        url,
        category,
        folder: parentH3 || 'Imported',
        status: 'saved' as const,
        tags: rawTags
          ? rawTags.split(',').map((t) => t.trim()).filter(Boolean)
          : [category],
        notes: '',
        isFavorite: false,
        addedAt: today,
      };
    })
    .filter(Boolean) as ResourceBookmark[];
}

export const ResourcesModule: React.FC<ResourcesModuleProps> = ({
  resources,
  onAddResource,
  onToggleFavorite,
  onDeleteResource,
  onImportResources,
  onReplaceResources,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [pricingFilter, setPricingFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'favorites' | 'rating' | 'tested' | 'newest'>('favorites');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBookmarklet, setShowBookmarklet] = useState(false);
  const [editingReview, setEditingReview] = useState<ResourceBookmark | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bookmarkletRef = useRef<HTMLAnchorElement>(null);

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<ResourceBookmark['category']>('ai');
  const [folder, setFolder] = useState('Tech Radar');
  const [status, setStatus] = useState<ResourceBookmark['status']>('saved');
  const [pricing, setPricing] = useState<ResourceBookmark['pricing']>('freemium');
  const [tags, setTags] = useState('ai, cs, tools');
  const [notes, setNotes] = useState('');

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const bookmarkletCode = `javascript:(function(){var u=encodeURIComponent(location.href),t=encodeURIComponent(document.title);window.open('${origin}/?save_url='+u+'&save_title='+t,'_blank');})();`;

  React.useEffect(() => {
    if (showBookmarklet && bookmarkletRef.current) {
      bookmarkletRef.current.setAttribute('href', bookmarkletCode);
    }
  }, [showBookmarklet, bookmarkletCode]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3200);
  };

  const safeHref = (raw: string) => (/^https?:\/\//i.test(raw) ? raw : '#');

  const folders = useMemo(() => {
    const set = new Set<string>();
    resources.forEach((r) => set.add(r.folder || 'General'));
    return Array.from(set).sort();
  }, [resources]);

  const copyUrl = (id: string, link: string) => {
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    onAddResource({
      title: title.trim(),
      url: url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`,
      category,
      folder: folder.trim() || 'General',
      status,
      pricing,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      notes: notes.trim(),
      isFavorite: false,
    });
    setTitle('');
    setUrl('');
    setNotes('');
    setShowAddModal(false);
    showNotice('Link saved to your organized collection.');
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview || !onReplaceResources) return;
    onReplaceResources(
      resources.map((r) => (r.id === editingReview.id ? editingReview : r))
    );
    setEditingReview(null);
    showNotice('Test-Bench review updated.');
  };

  const handleAutoOrganize = () => {
    if (!onReplaceResources) return;
    const seen = new Set<string>();
    let duplicates = 0;
    let recategorized = 0;

    const cleaned: ResourceBookmark[] = [];
    for (const r of resources) {
      const key = r.url.trim().toLowerCase().replace(/\/+$/, '');
      if (seen.has(key)) {
        duplicates++;
        continue;
      }
      seen.add(key);
      const suggested = guessCategory(r.title, r.url, r.notes);
      if (suggested !== r.category) recategorized++;
      cleaned.push({
        ...r,
        category: suggested,
        folder: r.folder || (suggested === 'ai' || suggested === 'agents' ? 'AI & Agents' : 'General'),
        status: r.status || 'saved',
      });
    }

    onReplaceResources(cleaned);
    showNotice(`Cleaned collection: removed ${duplicates} duplicate(s), organized ${recategorized} link(s).`);
  };

  const handleExportJSON = () => {
    storageService.downloadJSON(resources, `cs_bookmarks_${new Date().toISOString().split('T')[0]}.json`);
  };

  const handleExportCSV = () => {
    storageService.downloadCSV(
      ['Title', 'URL', 'Category', 'Folder', 'Status', 'Tags', 'Favorite', 'Notes', 'AddedAt'],
      resources.map((r) => [
        r.title,
        r.url,
        r.category,
        r.folder || 'General',
        r.status || 'saved',
        r.tags.join('; '),
        r.isFavorite ? 'yes' : 'no',
        r.notes || '',
        r.addedAt,
      ]),
      `cs_bookmarks_${new Date().toISOString().split('T')[0]}.csv`
    );
  };

  const handleExportHTML = () => {
    const html = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Chin Chomraeun · Tech Vault Bookmarks</TITLE>
<H1>Chin Chomraeun · Tech Vault Bookmarks</H1>
<DL><p>
${resources
  .map(
    (r) =>
      `    <DT><A HREF="${r.url}" ADD_DATE="${Math.floor(new Date(r.addedAt).getTime() / 1000)}" TAGS="${r.tags.join(',')}">${r.title}</A>\n    <DD>${r.notes || ''}`
  )
  .join('\n')}
</DL><p>`;
    storageService.downloadText(html, `cs_bookmarks_${new Date().toISOString().split('T')[0]}.html`, 'text/html');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = String(event.target?.result || '');
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            onImportResources(parsed);
            showNotice(`Imported ${parsed.length} links from JSON.`);
          } else {
            showNotice('Expected a JSON array of bookmarks.');
          }
        } else if (file.name.endsWith('.html') || file.name.endsWith('.htm')) {
          const parsed = parseNetscapeBookmarks(text);
          if (parsed.length > 0) {
            onImportResources(parsed);
            showNotice(`Imported & auto-categorized ${parsed.length} browser bookmarks!`);
          } else {
            showNotice('No http/https bookmarks found in that HTML file.');
          }
        } else {
          showNotice('Please upload a .json or browser-exported .html bookmark file.');
        }
      } catch (err: any) {
        showNotice('Could not parse file: ' + (err?.message || 'Unknown error'));
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const filteredResources = useMemo(
    () =>
      resources
        .filter((r) => (selectedCategory === 'all' ? true : r.category === selectedCategory))
        .filter((r) => (selectedFolder === 'all' ? true : (r.folder || 'General') === selectedFolder))
        .filter((r) => (statusFilter === 'all' ? true : (r.status || 'saved') === statusFilter))
        .filter((r) => (pricingFilter === 'all' ? true : (r.pricing || 'free') === pricingFilter))
        .filter((r) => {
          const q = searchQuery.toLowerCase();
          if (!q) return true;
          return (
            r.title.toLowerCase().includes(q) ||
            r.url.toLowerCase().includes(q) ||
            (r.notes || '').toLowerCase().includes(q) ||
            (r.pros || '').toLowerCase().includes(q) ||
            (r.cons || '').toLowerCase().includes(q) ||
            (r.folder || '').toLowerCase().includes(q) ||
            r.tags.some((t) => t.toLowerCase().includes(q))
          );
        })
        .sort((a, b) => {
          if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
          if (sortBy === 'tested') return (b.lastTested || '').localeCompare(a.lastTested || '');
          if (sortBy === 'newest') return (b.addedAt || '').localeCompare(a.addedAt || '');
          return (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0) || (b.rating || 0) - (a.rating || 0);
        }),
    [resources, selectedCategory, selectedFolder, statusFilter, pricingFilter, sortBy, searchQuery]
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <BookmarkCheck className="w-5 h-5 text-emerald-400" />
            <span>Curated Collection & Bookmarks</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Import messy Chrome/Edge/Firefox HTML bookmarks, auto-categorize links, remove duplicates, and export anytime.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg btn-accent cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Link
          </button>

          {onReplaceResources && (
            <button
              type="button"
              onClick={handleAutoOrganize}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 rounded-lg cursor-pointer whitespace-nowrap"
              title="Remove duplicate URLs and auto-assign categories"
            >
              <Wand2 className="w-3.5 h-3.5 text-emerald-400" />
              Auto-Organize
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowBookmarklet(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 rounded-lg cursor-pointer whitespace-nowrap"
            title="Get one-click browser Save to Vault bookmarklet"
          >
            <Bookmark className="w-3.5 h-3.5 text-sky-400" />
            Bookmarklet
          </button>

          <button type="button" onClick={handleExportHTML} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 rounded-lg cursor-pointer whitespace-nowrap">
            <Download className="w-3.5 h-3.5" /> HTML
          </button>
          <button type="button" onClick={handleExportCSV} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 rounded-lg cursor-pointer whitespace-nowrap">
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button type="button" onClick={handleExportJSON} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 rounded-lg cursor-pointer whitespace-nowrap">
            <Download className="w-3.5 h-3.5" /> JSON
          </button>

          <input ref={fileInputRef} type="file" accept=".json,.html,.htm" onChange={handleImport} className="hidden" />
          <button type="button" onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 rounded-lg cursor-pointer whitespace-nowrap">
            <Upload className="w-3.5 h-3.5 text-emerald-400" /> Import
          </button>
        </div>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-lg border border-emerald-400/40 bg-zinc-900 text-xs text-zinc-100 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Filters */}
      <div className="space-y-3">
        <div className="tab-strip overflow-x-auto no-scrollbar">
          {['all', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              data-active={selectedCategory === cat}
              className="tab-btn capitalize"
            >
              {cat === 'all' ? 'All Saved' : cat === 'ai' ? 'AI' : cat === 'cs' ? 'CS' : cat === 'vibecoding' ? 'Vibe Coding' : cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={selectedFolder}
            onChange={(e) => setSelectedFolder(e.target.value)}
            className="px-3 py-1.5 text-xs bg-zinc-950/80 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none focus:border-emerald-400"
          >
            <option value="all">All Folders</option>
            {folders.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-zinc-950/80 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none focus:border-emerald-400"
          >
            <option value="all">All Status</option>
            <option value="saved">Saved</option>
            <option value="testing">Testing</option>
            <option value="daily">Daily Driver</option>
            <option value="dropped">Dropped</option>
            <option value="archived">Archived</option>
          </select>
          <select
            value={pricingFilter}
            onChange={(e) => setPricingFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-zinc-950/80 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none focus:border-emerald-400"
          >
            <option value="all">All Pricing</option>
            <option value="free">Free</option>
            <option value="opensource">Open Source</option>
            <option value="freemium">Freemium</option>
            <option value="paid">Paid</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-1.5 text-xs bg-zinc-950/80 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none focus:border-emerald-400"
          >
            <option value="favorites">Sort: Favorites</option>
            <option value="rating">Sort: Rating</option>
            <option value="tested">Sort: Last Tested</option>
            <option value="newest">Sort: Newest</option>
          </select>
          <div className="relative flex-1 min-w-[200px] sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search links, pros, tags..."
              className="bg-zinc-950/80 border border-zinc-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-400 w-full sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* Grid */}
      {filteredResources.length === 0 ? (
        <div className="p-12 text-center vault-card rounded-2xl text-xs text-zinc-400">
          No links match your filter. Add a link or import your browser bookmarks HTML file above.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResources.map((res) => {
            const catAccentMap: Record<ResourceBookmark['category'], string> = {
              ai: '#f97316',
              agents: '#a855f7',
              vibecoding: '#22d3ee',
              cs: '#6366f1',
              science: '#14b8a6',
              tools: '#10b981',
              dev: '#3b82f6',
              design: '#f43f5e',
              articles: '#0ea5e9',
              reading: '#f59e0b',
            };
            const cardAccent = catAccentMap[res.category] || '#22d3ee';
            return (
            <div
              key={res.id}
              style={{ '--card-accent': cardAccent } as React.CSSProperties}
              className="vault-card p-5 rounded-2xl flex flex-col justify-between group"
            >
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 icon-emblem shrink-0">
                      <Globe className="w-4 h-4" />
                    </div>
                    <span className="text-[13.5px] font-semibold text-zinc-100 group-hover:text-emerald-400 transition-colors truncate">
                      {res.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => onToggleFavorite(res.id)} className="p-1 text-zinc-500 hover:text-amber-400 cursor-pointer" title="Toggle favorite">
                      <Star className={`w-3.5 h-3.5 ${res.isFavorite ? 'text-amber-400 fill-amber-400' : ''}`} />
                    </button>
                    <button type="button" onClick={() => onDeleteResource(res.id)} className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer" title="Delete">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="text-[11px] font-mono text-zinc-500 truncate mb-2">{res.url}</div>
                {res.notes && <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed mb-2">{res.notes}</p>}
                {(res.pros || res.cons) && (
                  <div className="text-[11px] space-y-0.5 mb-2">
                    {res.pros && <div className="text-emerald-400 truncate">+ {res.pros}</div>}
                    {res.cons && <div className="text-rose-400 truncate">- {res.cons}</div>}
                  </div>
                )}

                <div className="text-[11px] text-zinc-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <Folder className="w-3 h-3" /> {res.folder || 'General'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{res.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{res.status === 'daily' ? 'Daily Driver' : res.status || 'saved'}</span>
                  {res.pricing && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{res.pricing === 'opensource' ? 'Open Source' : res.pricing}</span>
                    </>
                  )}
                  {res.rating && res.rating > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-400 font-mono tabular-nums">★ {res.rating}/5</span>
                    </>
                  )}
                </div>
              </div>

              <div className="relative z-10 mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs gap-2">
                <span className="text-[10px] text-zinc-500 font-mono tabular-nums">
                  {res.lastTested ? `Tested ${res.lastTested}` : res.addedAt}
                </span>
                <div className="flex items-center gap-1.5">
                  {onReplaceResources && (
                    <button
                      type="button"
                      onClick={() => setEditingReview({ ...res, lastTested: res.lastTested || new Date().toISOString().split('T')[0] })}
                      className="px-2 py-1 rounded-lg bg-zinc-900/90 border border-zinc-800 hover:border-emerald-400 text-zinc-200 flex items-center gap-1 text-[11px] cursor-pointer transition-colors"
                      title="Edit Test-Bench review"
                    >
                      <ClipboardCheck className="w-3 h-3 text-emerald-400" />
                      <span>Review</span>
                    </button>
                  )}
                  <button type="button" onClick={() => copyUrl(res.id, res.url)} className="px-2 py-1 rounded-lg bg-zinc-900/90 border border-zinc-800 hover:border-zinc-600 text-zinc-200 flex items-center gap-1 text-[11px] cursor-pointer transition-colors" title="Copy URL">
                    {copiedId === res.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                  <a href={safeHref(res.url)} target="_blank" rel="noreferrer" className="px-2.5 py-1 rounded-lg btn-accent flex items-center gap-1 text-[11px] font-semibold">
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={() => setShowAddModal(false)}>
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-semibold text-zinc-100 mb-4">Add Link to Collection</h3>
            <form onSubmit={handleCreateResource} className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Title</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Papers with Code" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100" />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">URL</label>
                <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as ResourceBookmark['category'])} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100 capitalize">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value as ResourceBookmark['status'])} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100">
                    <option value="saved">Saved</option>
                    <option value="testing">Testing</option>
                    <option value="daily">Daily Driver</option>
                    <option value="dropped">Dropped</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Pricing</label>
                  <select value={pricing} onChange={(e) => setPricing(e.target.value as ResourceBookmark['pricing'])} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100">
                    <option value="free">Free</option>
                    <option value="opensource">Open Source</option>
                    <option value="freemium">Freemium</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Folder</label>
                  <input type="text" value={folder} onChange={(e) => setFolder(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100" />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Tags</label>
                  <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100" />
                </div>
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">Notes</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-3 py-1.5 text-zinc-400 hover:text-zinc-100 cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 font-semibold rounded-lg btn-accent cursor-pointer">Save Link</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Test-Bench Review Modal */}
      {editingReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={() => setEditingReview(null)}>
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-zinc-100 truncate pr-2">Test-Bench Review</h3>
              <button type="button" onClick={() => setEditingReview(null)} className="text-zinc-400 hover:text-zinc-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="text-xs text-emerald-400 font-medium mb-3 truncate">{editingReview.title}</div>
            <form onSubmit={handleSaveReview} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-zinc-400">Status</span>
                  <select value={editingReview.status || 'saved'} onChange={(e) => setEditingReview({ ...editingReview, status: e.target.value as ResourceBookmark['status'] })} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100">
                    <option value="saved">Saved</option>
                    <option value="testing">Testing</option>
                    <option value="daily">Daily Driver</option>
                    <option value="dropped">Dropped</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-zinc-400">Pricing</span>
                  <select value={editingReview.pricing || 'free'} onChange={(e) => setEditingReview({ ...editingReview, pricing: e.target.value as ResourceBookmark['pricing'] })} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100">
                    <option value="free">Free</option>
                    <option value="opensource">Open Source</option>
                    <option value="freemium">Freemium</option>
                    <option value="paid">Paid</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-zinc-400">Rating</span>
                  <div className="flex items-center gap-1 pt-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setEditingReview({ ...editingReview, rating: n })}
                        className="p-1 cursor-pointer"
                        title={`Rate ${n}/5`}
                      >
                        <Star className={`w-4 h-4 ${(editingReview.rating || 0) >= n ? 'text-amber-400 fill-amber-400' : 'text-zinc-600'}`} />
                      </button>
                    ))}
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="text-zinc-400">Last Tested</span>
                  <input type="date" value={editingReview.lastTested || ''} onChange={(e) => setEditingReview({ ...editingReview, lastTested: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100" />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-zinc-400">Pros (what worked well)</span>
                <input type="text" value={editingReview.pros || ''} onChange={(e) => setEditingReview({ ...editingReview, pros: e.target.value })} placeholder="Fast, great UI, generous free tier..." className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100" />
              </label>
              <label className="block space-y-1">
                <span className="text-zinc-400">Cons (limitations)</span>
                <input type="text" value={editingReview.cons || ''} onChange={(e) => setEditingReview({ ...editingReview, cons: e.target.value })} placeholder="Rate limits, missing export..." className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100" />
              </label>
              <label className="block space-y-1">
                <span className="text-zinc-400">Notes</span>
                <textarea rows={2} value={editingReview.notes || ''} onChange={(e) => setEditingReview({ ...editingReview, notes: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100" />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingReview(null)} className="px-3 py-1.5 text-zinc-400 hover:text-zinc-100 cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 font-semibold rounded-lg btn-accent cursor-pointer">Save Review</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Browser Bookmarklet Modal */}
      {showBookmarklet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" onClick={() => setShowBookmarklet(false)}>
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-zinc-100">Quick Save Bookmarklet</h3>
              <button type="button" onClick={() => setShowBookmarklet(false)} className="text-zinc-400 hover:text-zinc-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Drag the button below onto your browser’s bookmarks bar. Whenever you find an interesting app, AI tool, or paper, click it to save the page straight into Chin Chomraeun · Tech Vault.
            </p>
            <div className="flex items-center justify-center py-4 rounded-xl bg-zinc-950 border border-dashed border-zinc-700">
              <a
                ref={bookmarkletRef}
                onClick={(e) => {
                  e.preventDefault();
                  showNotice('Drag this button to your browser bookmarks bar instead of clicking it here.');
                }}
                className="px-4 py-2 rounded-lg btn-accent text-xs font-semibold flex items-center gap-2 cursor-grab"
              >
                <Bookmark className="w-3.5 h-3.5" />
                Save to Tech Vault
              </a>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] text-zinc-400 block">Or copy manually as a bookmark URL:</label>
              <div className="flex items-center gap-2">
                <input readOnly value={bookmarkletCode} className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-[10px] font-mono text-zinc-300" />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(bookmarkletCode);
                    showNotice('Bookmarklet copied to clipboard.');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-100 cursor-pointer whitespace-nowrap"
                >
                  Copy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
