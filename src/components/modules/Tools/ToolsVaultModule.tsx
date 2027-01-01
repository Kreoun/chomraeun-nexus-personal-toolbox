import React, { useMemo, useState, useEffect } from 'react';
import {
  Search,
  Star,
  Download,
  X,
  Wrench,
  ChevronLeft,
  ChevronRight,
  Clock,
  ArrowUpRight,
  Ruler,
  Binary,
  Globe,
  Code2,
  Regex,
  Palette,
  Atom,
  Sigma,
  Landmark,
  Sparkles,
  BookMarked,
  Music,
  LayoutGrid,
  List,
  Layers,
} from 'lucide-react';
import {
  getToolsCatalog,
  TOOL_CATEGORIES,
  ToolCategory,
  ToolDefinition,
} from '../../../data/toolsCatalog';
import { ToolRunner } from './ToolRunner';
import { storageService } from '../../../services/storage';
import { AppLanguage, getTranslations, TOOL_CAT_I18N_KEY } from '../../../services/i18n';

interface ToolsVaultModuleProps {
  onSendPromptToAI?: (prompt: string) => void;
  language?: AppLanguage;
}

const FAVS_KEY = 'cs_vault_tool_favs_v1';
const RECENT_KEY = 'cs_vault_tool_recent_v1';
const PAGE_SIZE = 48;

const CATEGORY_ICON_MAP: Record<ToolCategory | 'all' | 'favorites' | 'recent', React.ElementType> = {
  all: Layers,
  favorites: Star,
  recent: Clock,
  unit: Ruler,
  base: Binary,
  timezone: Globe,
  dev: Code2,
  regex: Regex,
  color: Palette,
  science: Atom,
  math: Sigma,
  finance: Landmark,
  ai: Sparkles,
  reference: BookMarked,
  media: Music,
};

const CATEGORY_META = Object.fromEntries(
  TOOL_CATEGORIES.map((c) => [c.id, c])
) as Record<ToolCategory | 'all' | 'favorites' | 'recent', { id: string; label: string; color: string }>;

function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | 'ellipsis')[] = [1];
  if (current > 3) pages.push('ellipsis');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (current < total - 2) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export const ToolsVaultModule: React.FC<ToolsVaultModuleProps> = ({
  onSendPromptToAI,
  language = 'en',
}) => {
  const t = getTranslations(language);
  const catalog = useMemo(() => getToolsCatalog(), []);
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'all' | 'favorites' | 'recent'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [activeTool, setActiveTool] = useState<ToolDefinition | null>(null);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(FAVS_KEY) || '[]'); } catch { return []; }
  });
  const [recentIds, setRecentIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(FAVS_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recentIds));
  }, [recentIds]);

  const openTool = (tool: ToolDefinition) => {
    setActiveTool(tool);
    setRecentIds((prev) => [tool.id, ...prev.filter((id) => id !== tool.id)].slice(0, 30));
  };

  const toggleFav = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const favSet = useMemo(() => new Set(favorites), [favorites]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = catalog;
    if (selectedCategory === 'favorites') {
      list = list.filter((t) => favSet.has(t.id));
    } else if (selectedCategory === 'recent') {
      const map = new Map(catalog.map((t) => [t.id, t]));
      list = recentIds.map((id) => map.get(id)).filter(Boolean) as ToolDefinition[];
    } else if (selectedCategory !== 'all') {
      list = list.filter((t) => t.category === selectedCategory);
    }

    if (q) {
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.subCategory.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );
    }
    return list;
  }, [catalog, selectedCategory, searchQuery, favSet, recentIds]);

  const totalPages = Math.max(1, Math.ceil(filteredTools.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleTools = filteredTools.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: catalog.length, favorites: favorites.length, recent: recentIds.length };
    for (const t of catalog) {
      counts[t.category] = (counts[t.category] || 0) + 1;
    }
    return counts;
  }, [catalog, favorites.length, recentIds.length]);

  const handleExportCSV = () => {
    storageService.downloadCSV(
      ['ID', 'Name', 'Category', 'SubCategory', 'Description'],
      filteredTools.map((t) => [t.id, t.name, t.category, t.subCategory, t.description]),
      `cs_tech_tools_${filteredTools.length}.csv`
    );
  };

  const activeCategoryMeta = CATEGORY_META[selectedCategory];
  const ActiveModalIcon = activeTool ? CATEGORY_ICON_MAP[activeTool.category] || Wrench : Wrench;
  const activeModalColor = activeTool ? CATEGORY_META[activeTool.category]?.color || '#22d3ee' : '#22d3ee';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Studio Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 icon-emblem shrink-0"
              style={{ '--card-accent': activeCategoryMeta?.color || '#22d3ee' } as React.CSSProperties}
            >
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-100 title-3d leading-tight">
                {t.toolsTitle}
              </h2>
              <p className="text-xs text-zinc-400 tabular-nums">
                <span className="font-semibold gradient-title font-mono">
                  {filteredTools.length.toLocaleString()}
                </span>
                {filteredTools.length !== catalog.length ? (
                  <span> {t.toolsOf} {catalog.length.toLocaleString()}</span>
                ) : null}{' '}
                {t.toolsReadySuffix}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`${t.toolsSearchPrefix} ${catalog.length.toLocaleString()} ${t.toolsUnitSuffix}...`}
              className="pl-9 pr-8 py-2 text-xs bg-zinc-950/80 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400 transition-colors w-64 sm:w-72 backdrop-blur-md"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 text-zinc-500 hover:text-zinc-200 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="tab-strip shrink-0" role="group" aria-label="View mode">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              data-active={viewMode === 'grid'}
              className="tab-btn !px-2.5 !py-1.5"
              title="Grid view"
              aria-label="Grid view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              data-active={viewMode === 'list'}
              className="tab-btn !px-2.5 !py-1.5"
              title="Compact list view"
              aria-label="Compact list view"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium theme-surface border border-zinc-800 hover:border-emerald-400/50 rounded-xl text-zinc-200 cursor-pointer whitespace-nowrap transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            {t.toolsExportCSV}
          </button>
        </div>
      </div>

      {/* Segmented Category Tab Bar */}
      <div className="tab-strip overflow-x-auto no-scrollbar">
        {TOOL_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          const Icon = CATEGORY_ICON_MAP[cat.id] || Layers;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              data-active={active}
              className="tab-btn"
            >
              <Icon
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: active ? undefined : cat.color }}
              />
              <span>{TOOL_CAT_I18N_KEY[cat.id] ? t[TOOL_CAT_I18N_KEY[cat.id]] : cat.label}</span>
              <span
                className={`font-mono tabular-nums text-[10px] ${
                  active ? 'opacity-80' : 'text-zinc-500'
                }`}
              >
                {(categoryCounts[cat.id] || 0).toLocaleString()}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tools Grid / List */}
      {visibleTools.length === 0 ? (
        <div className="p-14 text-center vault-card rounded-2xl text-xs text-zinc-400 space-y-2">
          <div className="text-sm font-semibold text-zinc-200">
            {selectedCategory === 'favorites'
              ? t.toolsNoFavs
              : selectedCategory === 'recent'
              ? t.toolsNoRecent
              : t.toolsNoMatch}
          </div>
          <p className="text-zinc-400 max-w-md mx-auto">
            {selectedCategory === 'favorites'
              ? 'Click the star on any tool card to pin your go-to utilities here.'
              : selectedCategory === 'recent'
              ? 'Open any tool to keep a quick history of what you used last.'
              : 'Try a broader keyword or switch back to All Tools.'}
          </p>
          {(selectedCategory !== 'all' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="mt-2 px-4 py-2 rounded-xl btn-accent text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            >
              {t.toolsShowAll} ({catalog.length.toLocaleString()})
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visibleTools.map((tool) => {
            const isFav = favSet.has(tool.id);
            const meta = CATEGORY_META[tool.category];
            const accent = meta?.color || '#22d3ee';
            const Icon = CATEGORY_ICON_MAP[tool.category] || Wrench;
            return (
              <div
                key={tool.id}
                role="button"
                tabIndex={0}
                onClick={() => openTool(tool)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openTool(tool);
                  }
                }}
                style={{ '--card-accent': accent } as React.CSSProperties}
                className="vault-card p-5 rounded-2xl cursor-pointer flex flex-col justify-between gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <div className="relative z-10 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-11 icon-emblem shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => toggleFav(e, tool.id)}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                        isFav
                          ? 'text-amber-400'
                          : 'text-zinc-500 hover:text-amber-400 hover:bg-zinc-900/50'
                      }`}
                      title={isFav ? 'Remove favorite' : 'Pin to favorites'}
                      aria-label={isFav ? 'Remove favorite' : 'Pin to favorites'}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400' : ''}`} />
                    </button>
                  </div>

                  <div>
                    <h3 className="text-[15.5px] font-extrabold text-zinc-100 tool-name-3d leading-snug group-hover:text-emerald-400 transition-colors">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 flex items-center justify-between gap-2 pt-3 border-t border-zinc-800/70 text-[11px] text-zinc-500">
                  <span className="truncate">
                    {tool.subCategory} · <span className="capitalize">{tool.category}</span>
                  </span>
                  <span
                    className="inline-flex items-center gap-0.5 font-medium shrink-0 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
                    style={{ color: accent }}
                  >
                    {t.toolsOpen}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl theme-surface border border-zinc-800 divide-y divide-zinc-800/70 overflow-hidden">
          {visibleTools.map((tool) => {
            const isFav = favSet.has(tool.id);
            const accent = CATEGORY_META[tool.category]?.color || '#22d3ee';
            const Icon = CATEGORY_ICON_MAP[tool.category] || Wrench;
            return (
              <div
                key={tool.id}
                role="button"
                tabIndex={0}
                onClick={() => openTool(tool)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openTool(tool);
                  }
                }}
                style={{ '--card-accent': accent } as React.CSSProperties}
                className="px-4 py-3 flex items-center justify-between gap-4 hover:bg-zinc-900/50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 icon-emblem shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-extrabold text-zinc-100 tool-name-3d group-hover:text-emerald-400 transition-colors truncate">
                      {tool.name}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">
                      {tool.description}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="hidden md:inline text-[11px] text-zinc-500">
                    {tool.subCategory} · <span className="capitalize">{tool.category}</span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => toggleFav(e, tool.id)}
                    className={`p-1 cursor-pointer ${isFav ? 'text-amber-400' : 'text-zinc-500 hover:text-amber-400'}`}
                    aria-label={isFav ? 'Remove favorite' : 'Pin to favorites'}
                  >
                    <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400' : ''}`} />
                  </button>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-emerald-400 transition-colors" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Refined Numbered Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-zinc-400">
          <span className="font-mono tabular-nums">
            {t.toolsShowing} {((safePage - 1) * PAGE_SIZE + 1).toLocaleString()}–
            {Math.min(safePage * PAGE_SIZE, filteredTools.length).toLocaleString()} {t.toolsOf}{' '}
            {filteredTools.length.toLocaleString()} {t.toolsUnitSuffix}
          </span>

          <div className="tab-strip self-start sm:self-auto">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="tab-btn !px-2 !py-1.5 disabled:opacity-35"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {getPageNumbers(safePage, totalPages).map((entry, idx) =>
              entry === 'ellipsis' ? (
                <span key={`e-${idx}`} className="px-1.5 text-zinc-500 select-none">
                  …
                </span>
              ) : (
                <button
                  key={entry}
                  type="button"
                  onClick={() => setPage(entry)}
                  data-active={entry === safePage}
                  className="tab-btn !px-2.5 !py-1 font-mono tabular-nums"
                >
                  {entry}
                </button>
              )
            )}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="tab-btn !px-2 !py-1.5 disabled:opacity-35"
              aria-label="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Live Tool Runner Modal */}
      {activeTool && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setActiveTool(null)}
        >
          <div
            style={{ '--card-accent': activeModalColor } as React.CSSProperties}
            className="w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-zinc-800 flex items-start justify-between gap-4 sticky top-0 bg-zinc-900/95 backdrop-blur-md z-10">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 icon-emblem shrink-0 mt-0.5">
                  <ActiveModalIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium capitalize" style={{ color: activeModalColor }}>
                    {activeTool.category} · {activeTool.subCategory}
                  </div>
                  <h3 className="text-base font-bold text-zinc-100 truncate">
                    {activeTool.name}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">{activeTool.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => toggleFav(e, activeTool.id)}
                  className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-amber-400 cursor-pointer transition-colors"
                  title="Pin favorite"
                >
                  <Star className={`w-4 h-4 ${favSet.has(activeTool.id) ? 'text-amber-400 fill-amber-400' : 'text-zinc-400'}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTool(null)}
                  className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-zinc-100 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <ToolRunner tool={activeTool} onSendPromptToAI={onSendPromptToAI} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
