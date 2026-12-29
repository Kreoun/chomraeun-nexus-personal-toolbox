import React, { useState, useMemo } from 'react';
import {
  Atom,
  BookmarkPlus,
  ExternalLink,
  Check,
  Search,
  Cpu,
  RefreshCw,
  Rss,
  Compass,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { ELEMENTS, ElementData } from '../../../data/toolsCatalog';
import { ResourceBookmark } from '../../../types';

interface FeedItem {
  id: string;
  title: string;
  url: string;
  source: 'hn' | 'arxiv' | 'github';
  meta: string;
  summary?: string;
  publishedAt?: string;
}

interface DiscoverModuleProps {
  onSaveResource: (res: Omit<ResourceBookmark, 'id' | 'addedAt'>) => void;
  onSendToResearch?: (item: { title: string; url: string; summary: string; type: 'paper' | 'article' | 'repository' }) => void;
}

const CS_SCIENCE_TOPICS = [
  { title: 'CS50 & Systems Foundations', domain: 'Computer Science', url: 'https://cs50.harvard.edu', summary: 'Core algorithms, memory management, data structures, and web fundamentals.' },
  { title: 'MIT OpenCourseWare CS', domain: 'Computer Science', url: 'https://ocw.mit.edu/search/?d=Electrical%20Engineering%20and%20Computer%20Science', summary: 'Free lecture notes and problem sets covering AI, compilers, and operating systems.' },
  { title: 'Distill Machine Learning', domain: 'AI & ML', url: 'https://distill.pub', summary: 'Visual interactive articles explaining deep neural network internals.' },
  { title: 'MDN Web Docs', domain: 'Web Platform', url: 'https://developer.mozilla.org', summary: 'Canonical specification reference for HTML, CSS, JavaScript, and Web APIs.' },
  { title: 'Rust Book & Systems', domain: 'Systems', url: 'https://doc.rust-lang.org/book/', summary: 'Memory safety without garbage collection for high-throughput systems.' },
  { title: 'NIST Physical Constants', domain: 'Physics', url: 'https://physics.nist.gov/cuu/Constants/', summary: 'Authoritative SI fundamental physical constants and unit definitions.' },
  { title: 'Quantum Country', domain: 'Quantum CS', url: 'https://quantum.country', summary: 'Spaced-repetition introduction to quantum computing and quantum mechanics.' },
  { title: 'Hacker News (Tech Updates)', domain: 'Daily Radar', url: 'https://news.ycombinator.com', summary: 'Community-curated daily releases, papers, and software engineering discussions.' },
  { title: 'GitHub Trending', domain: 'Open Source', url: 'https://github.com/trending', summary: 'Discover fast-rising open-source tools, agents, and repositories each day.' },
];

export const DiscoverModule: React.FC<DiscoverModuleProps> = ({ onSaveResource, onSendToResearch }) => {
  const [maxN, setMaxN] = useState(16);
  const [elQuery, setElQuery] = useState('');
  const [selectedEl, setSelectedEl] = useState<ElementData>(ELEMENTS[13]); // Silicon default for CS!
  const [notice, setNotice] = useState<string | null>(null);

  const [feedSource, setFeedSource] = useState<'hn' | 'arxiv' | 'github'>('hn');
  const [feedItems, setFeedItems] = useState<Record<string, FeedItem[]>>({});
  const [feedLoading, setFeedLoading] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);

  const loadFeed = async (source: 'hn' | 'arxiv' | 'github') => {
    setFeedLoading(true);
    setFeedError(null);
    try {
      const resp = await fetch(`/api/feeds/${source}`);
      const json = await resp.json();
      if (!resp.ok) throw new Error(json?.error || 'Could not reach feed');
      setFeedItems((prev) => ({ ...prev, [source]: json.items || [] }));
    } catch (err: any) {
      setFeedError(err?.message || 'Unable to load live feed right now.');
    } finally {
      setFeedLoading(false);
    }
  };

  React.useEffect(() => {
    if (!feedItems[feedSource]) {
      loadFeed(feedSource);
    }
  }, [feedSource]);

  const currentFeed = feedItems[feedSource] || [];

  const saveFeedItem = (item: FeedItem) => {
    onSaveResource({
      title: item.title,
      url: item.url,
      category: item.source === 'arxiv' ? 'science' : item.source === 'github' ? 'dev' : 'articles',
      folder: item.source === 'arxiv' ? 'arXiv Papers' : item.source === 'github' ? 'GitHub Trending' : 'Tech Radar',
      status: 'saved',
      tags: [item.source, 'radar'],
      notes: item.summary || item.meta,
      isFavorite: false,
    });
    setNotice(`Saved "${item.title.slice(0, 48)}" to your collection.`);
    setTimeout(() => setNotice(null), 2600);
  };

  const sendFeedToResearch = (item: FeedItem) => {
    if (!onSendToResearch) return;
    onSendToResearch({
      title: item.title,
      url: item.url,
      summary: item.summary || item.meta,
      type: item.source === 'arxiv' ? 'paper' : item.source === 'github' ? 'repository' : 'article',
    });
    setNotice(`Sent "${item.title.slice(0, 48)}" to Research Hub.`);
    setTimeout(() => setNotice(null), 2600);
  };

  const bigOData = useMemo(() => {
    const pts = [];
    for (let n = 1; n <= maxN; n++) {
      pts.push({
        n,
        'O(1)': 1,
        'O(log n)': Number(Math.log2(n).toFixed(2)),
        'O(n)': n,
        'O(n log n)': Number((n * Math.log2(n)).toFixed(2)),
        'O(n²)': n * n,
      });
    }
    return pts;
  }, [maxN]);

  const filteredElements = useMemo(() => {
    const q = elQuery.trim().toLowerCase();
    if (!q) return ELEMENTS;
    return ELEMENTS.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.symbol.toLowerCase().includes(q) ||
        e.group.toLowerCase().includes(q) ||
        String(e.z) === q
    );
  }, [elQuery]);

  const saveTopic = (t: (typeof CS_SCIENCE_TOPICS)[number]) => {
    onSaveResource({
      title: t.title,
      url: t.url,
      category: t.domain.includes('Physics') ? 'science' : t.domain.includes('AI') ? 'ai' : 'cs',
      folder: 'Science & CS',
      status: 'saved',
      tags: [t.domain.toLowerCase().replace(/[^a-z0-9]+/g, '-')],
      notes: t.summary,
      isFavorite: false,
    });
    setNotice(`Bookmarked "${t.title}" into your collection.`);
    setTimeout(() => setNotice(null), 2500);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div>
        <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
          <Atom className="w-5 h-5 text-emerald-400" />
          <span>Computer Science & Science Explorer</span>
        </h2>
        <p className="text-xs text-zinc-400 mt-0.5">
          Interactive Big-O algorithm growth lab, full 118-element periodic explorer, and curated science/tech learning hubs.
        </p>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-lg border border-emerald-400/40 bg-zinc-900 text-xs text-zinc-100 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* Live Tech & Paper Feeds */}
      <section className="p-6 rounded-xl theme-surface border border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <Rss className="w-4 h-4 text-emerald-400" />
              <span>Live Tech & Paper Radar</span>
            </h3>
            <p className="text-xs text-zinc-400">
              Real-time updates cached for 5 minutes — save links straight to your Collection or Research Hub.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="tab-strip">
              {[
                { id: 'hn' as const, label: 'Hacker News' },
                { id: 'arxiv' as const, label: 'arXiv CS/AI' },
                { id: 'github' as const, label: 'GitHub Rising' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setFeedSource(s.id)}
                  data-active={feedSource === s.id}
                  className="tab-btn"
                >
                  {s.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => loadFeed(feedSource)}
              disabled={feedLoading}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-600 text-xs text-zinc-200 flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${feedLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {feedError ? (
          <div className="p-4 rounded-lg border border-rose-500/40 bg-zinc-950/60 text-xs text-rose-300 flex items-center justify-between gap-3">
            <span>{feedError}</span>
            <button type="button" onClick={() => loadFeed(feedSource)} className="underline cursor-pointer">Retry</button>
          </div>
        ) : feedLoading && currentFeed.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-24 rounded-xl bg-zinc-950/70 border border-zinc-800 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
            {currentFeed.map((item) => (
              <div key={item.id} className="p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800 flex flex-col justify-between gap-2">
                <div>
                  <a href={item.url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-zinc-100 hover:text-emerald-400 transition-colors line-clamp-2">
                    {item.title}
                  </a>
                  <div className="text-[11px] text-zinc-500 mt-1">{item.meta}</div>
                  {item.summary && item.source !== 'hn' && (
                    <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">{item.summary}</p>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/70 text-[11px]">
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => saveFeedItem(item)} className="text-zinc-300 hover:text-emerald-400 flex items-center gap-1 cursor-pointer">
                      <BookmarkPlus className="w-3.5 h-3.5" /> Save
                    </button>
                    {onSendToResearch && (
                      <button type="button" onClick={() => sendFeedToResearch(item)} className="text-zinc-300 hover:text-sky-400 flex items-center gap-1 cursor-pointer">
                        <Compass className="w-3.5 h-3.5" /> Research
                      </button>
                    )}
                  </div>
                  <a href={item.url} target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline flex items-center gap-1">
                    Open <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Big-O Complexity Visualizer */}
      <section className="p-6 rounded-xl theme-surface border border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-400" />
              <span>Algorithm Complexity Visualizer (Big-O Growth)</span>
            </h3>
            <p className="text-xs text-zinc-400">
              Slide input size n to see how quadratic growth diverges from linearithmic and logarithmic algorithms.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="text-zinc-400 font-mono tabular-nums">Max n = {maxN}</span>
            <input
              type="range"
              min={6}
              max={32}
              value={maxN}
              onChange={(e) => setMaxN(Number(e.target.value))}
              className="w-36 accent-emerald-400"
            />
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={bigOData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
              <XAxis dataKey="n" stroke="#94a3b8" tick={{ fontSize: 11 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12, color: '#f8fafc' }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="O(1)" stroke="#10b981" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="O(log n)" stroke="#06b6d4" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="O(n)" stroke="#3b82f6" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="O(n log n)" stroke="#f59e0b" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="O(n²)" stroke="#f43f5e" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Curated CS & Science Sources */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-zinc-100">Daily Science & CS Radar</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {CS_SCIENCE_TOPICS.map((t) => (
            <div key={t.title} className="p-4 rounded-xl theme-surface border border-zinc-800 flex flex-col justify-between gap-3">
              <div>
                <div className="text-[10px] text-emerald-400 font-medium">{t.domain}</div>
                <h4 className="text-sm font-semibold text-zinc-100 mt-0.5">{t.title}</h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{t.summary}</p>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t border-zinc-800/80 text-xs">
                <button type="button" onClick={() => saveTopic(t)} className="text-zinc-300 hover:text-emerald-400 flex items-center gap-1 cursor-pointer">
                  <BookmarkPlus className="w-3.5 h-3.5" /> Save Link
                </button>
                <a href={t.url} target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline flex items-center gap-1">
                  Open <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive 118-Element Periodic Table Browser */}
      <section className="p-6 rounded-xl theme-surface border border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              Interactive Periodic Table (All 118 Elements)
            </h3>
            <p className="text-xs text-zinc-400">
              Selected: <span className="text-emerald-400 font-semibold">{selectedEl.name} ({selectedEl.symbol})</span> · #{selectedEl.z} · {selectedEl.mass} u · {selectedEl.group}
            </p>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2" />
            <input
              type="text"
              value={elQuery}
              onChange={(e) => setElQuery(e.target.value)}
              placeholder="Filter element, symbol, group..."
              className="pl-8 pr-3 py-1.5 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 w-60"
            />
          </div>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-9 lg:grid-cols-12 gap-1.5 max-h-80 overflow-y-auto pr-1">
          {filteredElements.map((el) => {
            const active = selectedEl.z === el.z;
            return (
              <button
                key={el.z}
                type="button"
                onClick={() => setSelectedEl(el)}
                className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                  active
                    ? 'btn-accent border-transparent'
                    : 'bg-zinc-950 border-zinc-800 hover:border-emerald-400 text-zinc-100'
                }`}
              >
                <div className={`text-[9px] font-mono ${active ? 'opacity-80' : 'text-zinc-500'}`}>{el.z}</div>
                <div className="text-sm font-bold leading-tight">{el.symbol}</div>
                <div className={`text-[9px] truncate ${active ? 'opacity-80' : 'text-zinc-400'}`}>{el.name}</div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
