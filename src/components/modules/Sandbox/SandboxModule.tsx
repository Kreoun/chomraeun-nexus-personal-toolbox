import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Terminal,
  Grid3x3,
  GitCompare,
  Code2,
  Download,
  BarChart3,
} from 'lucide-react';
import { storageService } from '../../../services/storage';

type SandboxTab = 'sorting' | 'pathfinding' | 'diff' | 'preview';
type SortAlgo = 'bubble' | 'selection' | 'insertion' | 'quick';
type PathAlgo = 'bfs' | 'dfs' | 'dijkstra' | 'astar';

interface SortFrame {
  arr: number[];
  active: number[];
  swapped: number[];
  comparisons: number;
  swaps: number;
}

function buildSortFrames(input: number[], algo: SortAlgo): SortFrame[] {
  const arr = [...input];
  const frames: SortFrame[] = [{ arr: [...arr], active: [], swapped: [], comparisons: 0, swaps: 0 }];
  let comparisons = 0;
  let swaps = 0;

  const snap = (active: number[], swapped: number[]) => {
    frames.push({ arr: [...arr], active, swapped, comparisons, swaps });
  };

  if (algo === 'bubble') {
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        comparisons++;
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swaps++;
          snap([j, j + 1], [j, j + 1]);
        } else {
          snap([j, j + 1], []);
        }
      }
    }
  } else if (algo === 'selection') {
    for (let i = 0; i < arr.length; i++) {
      let min = i;
      for (let j = i + 1; j < arr.length; j++) {
        comparisons++;
        if (arr[j] < arr[min]) min = j;
        snap([min, j], []);
      }
      if (min !== i) {
        [arr[i], arr[min]] = [arr[min], arr[i]];
        swaps++;
        snap([], [i, min]);
      }
    }
  } else if (algo === 'insertion') {
    for (let i = 1; i < arr.length; i++) {
      let j = i;
      while (j > 0) {
        comparisons++;
        if (arr[j - 1] > arr[j]) {
          [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
          swaps++;
          snap([j - 1, j], [j - 1, j]);
          j--;
        } else {
          snap([j - 1, j], []);
          break;
        }
      }
    }
  } else {
    const qs = (lo: number, hi: number) => {
      if (lo >= hi) return;
      const pivot = arr[hi];
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comparisons++;
        if (arr[j] < pivot) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          snap([j, hi], [i, j]);
          i++;
        } else {
          snap([j, hi], []);
        }
      }
      [arr[i], arr[hi]] = [arr[hi], arr[i]];
      swaps++;
      snap([], [i, hi]);
      qs(lo, i - 1);
      qs(i + 1, hi);
    };
    qs(0, arr.length - 1);
  }
  snap([], []);
  return frames;
}

const ROWS = 12;
const COLS = 24;
const START: [number, number] = [5, 3];
const GOAL: [number, number] = [5, 20];

function keyOf(r: number, c: number) {
  return `${r},${c}`;
}

function runPathfinding(algo: PathAlgo, walls: Set<string>) {
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const startKey = keyOf(START[0], START[1]);
  const goalKey = keyOf(GOAL[0], GOAL[1]);
  const visitedOrder: string[] = [];
  const cameFrom = new Map<string, string>();
  const dist = new Map<string, number>([[startKey, 0]]);
  const seen = new Set<string>();

  const h = (r: number, c: number) => Math.abs(r - GOAL[0]) + Math.abs(c - GOAL[1]);
  const open: Array<{ r: number; c: number; priority: number }> = [{ r: START[0], c: START[1], priority: 0 }];

  while (open.length > 0) {
    let cur: { r: number; c: number; priority: number };
    if (algo === 'bfs') {
      cur = open.shift()!;
    } else if (algo === 'dfs') {
      cur = open.pop()!;
    } else {
      open.sort((a, b) => a.priority - b.priority);
      cur = open.shift()!;
    }
    const ck = keyOf(cur.r, cur.c);
    if (seen.has(ck)) continue;
    seen.add(ck);
    visitedOrder.push(ck);
    if (ck === goalKey) break;

    for (const [dr, dc] of dirs) {
      const nr = cur.r + dr;
      const nc = cur.c + dc;
      const nk = keyOf(nr, nc);
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || walls.has(nk) || seen.has(nk)) continue;
      const newCost = (dist.get(ck) ?? Infinity) + 1;
      if (algo === 'bfs' || algo === 'dfs') {
        if (!cameFrom.has(nk)) {
          cameFrom.set(nk, ck);
          open.push({ r: nr, c: nc, priority: 0 });
        }
      } else if (newCost < (dist.get(nk) ?? Infinity)) {
        dist.set(nk, newCost);
        cameFrom.set(nk, ck);
        open.push({ r: nr, c: nc, priority: algo === 'astar' ? newCost + h(nr, nc) : newCost });
      }
    }
  }

  const path: string[] = [];
  if (seen.has(goalKey)) {
    let cur: string | undefined = goalKey;
    while (cur && cur !== startKey) {
      path.push(cur);
      cur = cameFrom.get(cur);
    }
  }
  return { visitedOrder, path: new Set(path) };
}

interface DiffEntry {
  path: string;
  kind: 'added' | 'removed' | 'changed';
  left?: string;
  right?: string;
}

function diffJSON(a: unknown, b: unknown, prefix = '$'): DiffEntry[] {
  const out: DiffEntry[] = [];
  if (Object.is(a, b)) return out;
  const aIsObj = a !== null && typeof a === 'object';
  const bIsObj = b !== null && typeof b === 'object';
  if (!aIsObj || !bIsObj || Array.isArray(a) !== Array.isArray(b)) {
    out.push({ path: prefix, kind: 'changed', left: JSON.stringify(a), right: JSON.stringify(b) });
    return out;
  }
  const objA = a as Record<string, unknown>;
  const objB = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(objA), ...Object.keys(objB)]);
  for (const k of keys) {
    const p = Array.isArray(a) ? `${prefix}[${k}]` : `${prefix}.${k}`;
    if (!(k in objA)) {
      out.push({ path: p, kind: 'added', right: JSON.stringify(objB[k]) });
    } else if (!(k in objB)) {
      out.push({ path: p, kind: 'removed', left: JSON.stringify(objA[k]) });
    } else {
      out.push(...diffJSON(objA[k], objB[k], p));
    }
  }
  return out;
}

const DEFAULT_HTML = `<div class="card">
  <h2>Hello from CS Sandbox</h2>
  <p>Edit HTML, CSS, or JS and watch it update live.</p>
  <button id="btn">Clicked 0 times</button>
</div>
<style>
  body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; display: grid; place-items: center; min-height: 92vh; margin: 0; }
  .card { padding: 28px; border-radius: 16px; border: 1px solid #334155; background: #1e293b; text-align: center; max-width: 340px; }
  h2 { margin: 0 0 8px; color: #22d3ee; }
  p { color: #cbd5e1; font-size: 14px; }
  button { margin-top: 12px; padding: 8px 18px; border-radius: 8px; border: 0; background: #22d3ee; color: #082f49; font-weight: 600; cursor: pointer; }
</style>
<script>
  let n = 0;
  document.getElementById('btn').onclick = (e) => {
    n++;
    e.target.textContent = 'Clicked ' + n + ' times';
  };
</script>`;

export const SandboxModule: React.FC = () => {
  const [tab, setTab] = useState<SandboxTab>('sorting');

  // --- Sorting state ---
  const [sortAlgo, setSortAlgo] = useState<SortAlgo>('quick');
  const [size, setSize] = useState(26);
  const [speedMs, setSpeedMs] = useState(60);
  const [baseArr, setBaseArr] = useState<number[]>(() =>
    Array.from({ length: 26 }, () => Math.floor(Math.random() * 88) + 12)
  );
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const frames = useMemo(() => buildSortFrames(baseArr, sortAlgo), [baseArr, sortAlgo]);
  const frame = frames[Math.min(frameIdx, frames.length - 1)] || frames[0];

  useEffect(() => {
    if (!playing) return;
    if (frameIdx >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setFrameIdx((i) => i + 1), speedMs);
    return () => clearTimeout(timer);
  }, [playing, frameIdx, frames.length, speedMs]);

  const shuffleSort = (n = size) => {
    setPlaying(false);
    setFrameIdx(0);
    setBaseArr(Array.from({ length: n }, () => Math.floor(Math.random() * 88) + 12));
  };

  // --- Pathfinding state ---
  const [pathAlgo, setPathAlgo] = useState<PathAlgo>('astar');
  const [walls, setWalls] = useState<Set<string>>(() => new Set(['3,11', '4,11', '5,11', '6,11', '7,11', '8,11']));
  const [visitedSet, setVisitedSet] = useState<Set<string>>(new Set());
  const [pathSet, setPathSet] = useState<Set<string>>(new Set());
  const [drawing, setDrawing] = useState(false);
  const animTimer = useRef<number | null>(null);

  const clearPathTimers = () => {
    if (animTimer.current) {
      window.clearInterval(animTimer.current);
      animTimer.current = null;
    }
  };

  useEffect(() => () => clearPathTimers(), []);

  const toggleWall = (r: number, c: number) => {
    const k = keyOf(r, c);
    if (k === keyOf(START[0], START[1]) || k === keyOf(GOAL[0], GOAL[1])) return;
    setWalls((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  const runPath = () => {
    clearPathTimers();
    setVisitedSet(new Set());
    setPathSet(new Set());
    const result = runPathfinding(pathAlgo, walls);
    let idx = 0;
    animTimer.current = window.setInterval(() => {
      if (idx < result.visitedOrder.length) {
        const k = result.visitedOrder[idx++];
        setVisitedSet((prev) => {
          const next = new Set(prev);
          next.add(k);
          return next;
        });
      } else {
        setPathSet(result.path);
        clearPathTimers();
      }
    }, 14);
  };

  // --- JSON Diff state ---
  const [leftJson, setLeftJson] = useState('{\n  "name": "CS Vault",\n  "tools": 5104,\n  "theme": "aurora-cyber",\n  "offline": false\n}');
  const [rightJson, setRightJson] = useState('{\n  "name": "CS & Tech Vault",\n  "tools": 5104,\n  "theme": "tokyo-night",\n  "offline": true,\n  "pwa": true\n}');

  const jsonDiffResult = useMemo(() => {
    try {
      const a = JSON.parse(leftJson);
      const b = JSON.parse(rightJson);
      return { error: null, diffs: diffJSON(a, b) };
    } catch (e: any) {
      return { error: e?.message || 'Invalid JSON', diffs: [] };
    }
  }, [leftJson, rightJson]);

  // --- Live HTML/CSS/JS Pad ---
  const [code, setCode] = useState(DEFAULT_HTML);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12" onMouseUp={() => setDrawing(false)}>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Terminal className="w-5 h-5 text-emerald-400" />
            <span>Interactive CS Sandboxes & Visualizers</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Step through sorting and pathfinding algorithms, compare JSON trees, and prototype HTML/CSS/JS safely offline.
          </p>
        </div>

        <div className="tab-strip overflow-x-auto no-scrollbar">
          {[
            { id: 'sorting' as SandboxTab, label: 'Sorting', icon: BarChart3 },
            { id: 'pathfinding' as SandboxTab, label: 'Pathfinding', icon: Grid3x3 },
            { id: 'diff' as SandboxTab, label: 'JSON Diff', icon: GitCompare },
            { id: 'preview' as SandboxTab, label: 'Live Code Pad', icon: Code2 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                data-active={tab === t.id}
                className="tab-btn"
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* --- SORTING VISUALIZER --- */}
      {tab === 'sorting' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 p-5 rounded-xl theme-surface border border-zinc-800 flex flex-col justify-between">
            <div className="h-72 flex items-end gap-1 px-1">
              {frame.arr.map((val, idx) => {
                const isSwapped = frame.swapped.includes(idx);
                const isActive = frame.active.includes(idx);
                const colorClass = isSwapped
                  ? 'bg-rose-400'
                  : isActive
                    ? 'bg-amber-400'
                    : 'bg-emerald-400/80';
                return (
                  <div
                    key={idx}
                    className={`flex-1 rounded-t transition-all duration-75 ${colorClass}`}
                    style={{ height: `${val}%` }}
                    title={`Value: ${val}`}
                  />
                );
              })}
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
              <div className="flex items-center gap-3">
                <span>Comparisons: <strong className="font-mono tabular-nums text-zinc-100">{frame.comparisons}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Swaps: <strong className="font-mono tabular-nums text-zinc-100">{frame.swaps}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Step: <strong className="font-mono tabular-nums text-zinc-100">{frameIdx}/{frames.length - 1}</strong></span>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="text-emerald-400">■ Ready</span>
                <span className="text-amber-400">■ Compare</span>
                <span className="text-rose-400">■ Swap</span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-xl theme-surface border border-zinc-800 space-y-4 text-xs">
            <h3 className="text-sm font-semibold text-zinc-100">Controls</h3>
            <label className="block space-y-1">
              <span className="text-zinc-400">Algorithm</span>
              <select
                value={sortAlgo}
                onChange={(e) => {
                  setPlaying(false);
                  setFrameIdx(0);
                  setSortAlgo(e.target.value as SortAlgo);
                }}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-100"
              >
                <option value="quick">Quick Sort — O(n log n) avg</option>
                <option value="insertion">Insertion Sort — O(n²)</option>
                <option value="selection">Selection Sort — O(n²)</option>
                <option value="bubble">Bubble Sort — O(n²)</option>
              </select>
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-zinc-400">
                <span>Array Size</span>
                <span className="font-mono tabular-nums text-zinc-100">{size} bars</span>
              </div>
              <input
                type="range"
                min={10}
                max={48}
                value={size}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setSize(n);
                  shuffleSort(n);
                }}
                className="w-full accent-emerald-400"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-zinc-400">
                <span>Step Delay</span>
                <span className="font-mono tabular-nums text-zinc-100">{speedMs} ms</span>
              </div>
              <input type="range" min={10} max={240} step={10} value={speedMs} onChange={(e) => setSpeedMs(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
            <div className="grid grid-cols-3 gap-2 pt-2">
              <button type="button" onClick={() => setPlaying((p) => !p)} className="py-2 rounded-lg btn-accent font-semibold flex items-center justify-center gap-1 cursor-pointer">
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <button type="button" onClick={() => { setPlaying(false); setFrameIdx((i) => Math.min(frames.length - 1, i + 1)); }} className="py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-100 flex items-center justify-center gap-1 cursor-pointer">
                <StepForward className="w-3.5 h-3.5" /> Step
              </button>
              <button type="button" onClick={() => shuffleSort(size)} className="py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-100 flex items-center justify-center gap-1 cursor-pointer">
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- PATHFINDING VISUALIZER --- */}
      {tab === 'pathfinding' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl theme-surface border border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <select value={pathAlgo} onChange={(e) => setPathAlgo(e.target.value as PathAlgo)} className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-100">
                <option value="astar">A* Search (Shortest + Heuristic)</option>
                <option value="dijkstra">Dijkstra (Shortest)</option>
                <option value="bfs">Breadth-First Search (BFS)</option>
                <option value="dfs">Depth-First Search (DFS)</option>
              </select>
              <button type="button" onClick={runPath} className="px-3.5 py-1.5 rounded-lg btn-accent font-semibold flex items-center gap-1.5 cursor-pointer">
                <Play className="w-3.5 h-3.5" /> Run Search
              </button>
              <button type="button" onClick={() => { clearPathTimers(); setVisitedSet(new Set()); setPathSet(new Set()); }} className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 cursor-pointer">
                Clear Path
              </button>
              <button type="button" onClick={() => { clearPathTimers(); setWalls(new Set()); setVisitedSet(new Set()); setPathSet(new Set()); }} className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 cursor-pointer">
                Clear Walls
              </button>
            </div>
            <div className="flex items-center gap-3 text-zinc-400">
              <span>Visited: <strong className="font-mono tabular-nums text-zinc-100">{visitedSet.size}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Path length: <strong className="font-mono tabular-nums text-emerald-400">{pathSet.size}</strong></span>
            </div>
          </div>

          <div className="p-4 rounded-xl theme-surface border border-zinc-800 overflow-x-auto select-none">
            <div className="inline-grid gap-1" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(20px, 1fr))` }}>
              {Array.from({ length: ROWS * COLS }, (_, idx) => {
                const r = Math.floor(idx / COLS);
                const c = idx % COLS;
                const k = keyOf(r, c);
                const isStart = k === keyOf(START[0], START[1]);
                const isGoal = k === keyOf(GOAL[0], GOAL[1]);
                const isWall = walls.has(k);
                const isPath = pathSet.has(k);
                const isVis = visitedSet.has(k);
                const cls = isStart
                  ? 'bg-emerald-400 text-zinc-950 font-bold'
                  : isGoal
                    ? 'bg-rose-400 text-zinc-950 font-bold'
                    : isWall
                      ? 'bg-zinc-600'
                      : isPath
                        ? 'bg-amber-400'
                        : isVis
                          ? 'bg-sky-500/60'
                          : 'bg-zinc-950 border border-zinc-800/70 hover:bg-zinc-800';
                return (
                  <button
                    key={k}
                    type="button"
                    onMouseDown={() => { setDrawing(true); toggleWall(r, c); }}
                    onMouseEnter={() => { if (drawing) toggleWall(r, c); }}
                    className={`w-6 h-6 rounded-[4px] text-[10px] flex items-center justify-center cursor-pointer transition-colors ${cls}`}
                    title={isStart ? 'Start' : isGoal ? 'Goal' : 'Click or drag to toggle wall'}
                  >
                    {isStart ? 'S' : isGoal ? 'G' : ''}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 text-[11px] text-zinc-400 flex flex-wrap items-center gap-3">
              <span>Click or drag cells to draw walls</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400">S Start</span>
              <span className="text-rose-400">G Goal</span>
              <span className="text-sky-400">■ Visited</span>
              <span className="text-amber-400">■ Shortest Path</span>
            </div>
          </div>
        </div>
      )}

      {/* --- JSON DIFF --- */}
      {tab === 'diff' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1 text-xs">
              <span className="text-zinc-400">Original JSON (Left)</span>
              <textarea value={leftJson} onChange={(e) => setLeftJson(e.target.value)} rows={10} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 font-mono text-zinc-100" />
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-zinc-400">Updated JSON (Right)</span>
              <textarea value={rightJson} onChange={(e) => setRightJson(e.target.value)} rows={10} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 font-mono text-zinc-100" />
            </label>
          </div>
          <div className="p-4 rounded-xl theme-surface border border-zinc-800 space-y-2 text-xs">
            <h3 className="text-sm font-semibold text-zinc-100">
              Differences ({jsonDiffResult.diffs.length})
            </h3>
            {jsonDiffResult.error ? (
              <div className="text-rose-400">Invalid JSON: {jsonDiffResult.error}</div>
            ) : jsonDiffResult.diffs.length === 0 ? (
              <div className="text-emerald-400">Both JSON documents are identical.</div>
            ) : (
              <div className="divide-y divide-zinc-800/70 font-mono">
                {jsonDiffResult.diffs.map((d) => (
                  <div key={d.path} className="py-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className={d.kind === 'added' ? 'text-emerald-400' : d.kind === 'removed' ? 'text-rose-400' : 'text-amber-400'}>
                      {d.kind === 'added' ? 'ADDED' : d.kind === 'removed' ? 'REMOVED' : 'CHANGED'}
                    </span>
                    <span className="text-zinc-100">{d.path}</span>
                    {d.left !== undefined && <span className="text-rose-400 line-through">{d.left}</span>}
                    {d.right !== undefined && <span className="text-emerald-400">{d.right}</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- LIVE HTML/CSS/JS PREVIEW PAD --- */}
      {tab === 'preview' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-zinc-400">Sandboxed preview — isolated from app storage and network credentials.</span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setCode(DEFAULT_HTML)} className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 cursor-pointer">
                Reset Starter
              </button>
              <button type="button" onClick={() => storageService.downloadText(code, 'sandbox_preview.html', 'text/html')} className="px-3 py-1.5 rounded-lg btn-accent font-semibold flex items-center gap-1 cursor-pointer">
                <Download className="w-3.5 h-3.5" /> Download HTML
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={18}
              spellCheck={false}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 font-mono text-xs text-zinc-100"
            />
            <iframe
              title="Live HTML CSS JS Sandbox Preview"
              sandbox="allow-scripts"
              referrerPolicy="no-referrer"
              srcDoc={code}
              className="w-full h-[380px] lg:h-full min-h-[360px] rounded-xl border border-zinc-800 bg-zinc-950"
            />
          </div>
        </div>
      )}
    </div>
  );
};
