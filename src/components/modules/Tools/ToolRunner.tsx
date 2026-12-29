import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Copy,
  Check,
  ArrowLeftRight,
  Download,
  RotateCw,
  Upload,
  Volume2,
  Square,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import {
  ToolDefinition,
  UNIT_DOMAINS,
  TIMEZONES,
  TEMP_UNITS,
  ELEMENTS,
  FORMULA_SPECS,
  AI_PROMPT_TEMPLATES,
  REFERENCE_TABLES,
} from '../../../data/toolsCatalog';
import { storageService } from '../../../services/storage';

interface ToolRunnerProps {
  tool: ToolDefinition;
  onSendPromptToAI?: (prompt: string) => void;
}

const MORSE_MAP: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  ' ': '/',
};

function convertTemp(value: number, from: string, to: string): number {
  let c = value;
  if (from === 'F') c = (value - 32) * (5 / 9);
  else if (from === 'K') c = value - 273.15;
  else if (from === 'R') c = (value - 491.67) * (5 / 9);
  else if (from === 'Re') c = value * 1.25;

  if (to === 'C') return c;
  if (to === 'F') return c * (9 / 5) + 32;
  if (to === 'K') return c + 273.15;
  if (to === 'R') return (c + 273.15) * (9 / 5);
  if (to === 'Re') return c * 0.8;
  return c;
}

function formatNum(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e9 || abs < 1e-5) return n.toExponential(6);
  return Number(n.toPrecision(8)).toLocaleString(undefined, { maximumFractionDigits: 6 });
}

function runTextTransform(input: string, mode: string, shift = 13): string {
  const words = (s: string) =>
    s
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/[_\-./]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  try {
    switch (mode) {
      case 'upper': return input.toUpperCase();
      case 'lower': return input.toLowerCase();
      case 'title': return input.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
      case 'sentence': return input.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
      case 'camel': {
        const ws = words(input).map((w) => w.toLowerCase());
        return ws.map((w, i) => (i === 0 ? w : w[0].toUpperCase() + w.slice(1))).join('');
      }
      case 'pascal': return words(input).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join('');
      case 'snake': return words(input).map((w) => w.toLowerCase()).join('_');
      case 'screaming': return words(input).map((w) => w.toUpperCase()).join('_');
      case 'kebab': return words(input).map((w) => w.toLowerCase()).join('-');
      case 'dot': return words(input).map((w) => w.toLowerCase()).join('.');
      case 'path': return words(input).map((w) => w.toLowerCase()).join('/');
      case 'slug': return input.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      case 'alternating': return input.split('').map((c, i) => (i % 2 === 0 ? c.toLowerCase() : c.toUpperCase())).join('');
      case 'invert': return input.split('').map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join('');
      case 'reverse': return input.split('').reverse().join('');
      case 'reverse-words': return input.split('\n').map((l) => l.split(/\s+/).reverse().join(' ')).join('\n');
      case 'sort-az': return input.split('\n').sort((a, b) => a.localeCompare(b)).join('\n');
      case 'sort-za': return input.split('\n').sort((a, b) => b.localeCompare(a)).join('\n');
      case 'sort-len': return input.split('\n').sort((a, b) => a.length - b.length).join('\n');
      case 'dedupe': return Array.from(new Set(input.split('\n'))).join('\n');
      case 'trim': return input.split('\n').map((l) => l.trim()).join('\n');
      case 'strip-empty': return input.split('\n').filter((l) => l.trim().length > 0).join('\n');
      case 'number-lines': return input.split('\n').map((l, i) => `${i + 1}. ${l}`).join('\n');
      case 'single-line': return input.replace(/\s*\n\s*/g, ' ').trim();
      case 'extract-emails': return Array.from(new Set(input.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [])).join('\n') || '(No emails found)';
      case 'extract-urls': return Array.from(new Set(input.match(/https?:\/\/[^\s"'<>]+/gi) || [])).join('\n') || '(No URLs found)';
      case 'extract-numbers': return (input.match(/-?\d+(\.\d+)?/g) || []).join('\n') || '(No numbers found)';
      case 'b64-enc': return btoa(unescape(encodeURIComponent(input)));
      case 'b64-dec': return decodeURIComponent(escape(atob(input.trim())));
      case 'url-enc': return encodeURIComponent(input);
      case 'url-dec': return decodeURIComponent(input);
      case 'html-enc': return input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      case 'html-dec': {
        const el = document.createElement('textarea');
        el.innerHTML = input;
        return el.value;
      }
      case 'text-hex': return Array.from(new TextEncoder().encode(input)).map((b) => b.toString(16).padStart(2, '0')).join(' ');
      case 'hex-text': {
        const bytes = input.replace(/[^0-9a-fA-F]/g, '').match(/.{1,2}/g) || [];
        return new TextDecoder().decode(new Uint8Array(bytes.map((b) => parseInt(b, 16))));
      }
      case 'text-bin': return Array.from(new TextEncoder().encode(input)).map((b) => b.toString(2).padStart(8, '0')).join(' ');
      case 'rot13':
      case 'caesar': {
        const s = mode === 'rot13' ? 13 : shift;
        return input.replace(/[a-zA-Z]/g, (ch) => {
          const base = ch <= 'Z' ? 65 : 97;
          return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
        });
      }
      case 'morse-enc': return input.toUpperCase().split('').map((c) => MORSE_MAP[c] || c).join(' ');
      case 'json-escape': return JSON.stringify(input);
      case 'json-unescape': return JSON.parse(input.startsWith('"') ? input : `"${input}"`);
      case 'markdown-strip': return input.replace(/^#+\s+/gm, '').replace(/[*_~`]+/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
      case 'word-freq': {
        const counts = new Map<string, number>();
        (input.toLowerCase().match(/[a-z0-9']+/g) || []).forEach((w) => counts.set(w, (counts.get(w) || 0) + 1));
        return Array.from(counts.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 30)
          .map(([w, c]) => `${w}: ${c}`)
          .join('\n') || '(No words found)';
      }
      case 'stats': {
        const chars = input.length;
        const ws = input.trim() ? input.trim().split(/\s+/).length : 0;
        const lines = input ? input.split('\n').length : 0;
        const bytes = new TextEncoder().encode(input).length;
        const freqs = new Map<string, number>();
        for (const ch of input) freqs.set(ch, (freqs.get(ch) || 0) + 1);
        let entropy = 0;
        if (chars > 0) {
          freqs.forEach((c) => {
            const p = c / chars;
            entropy -= p * Math.log2(p);
          });
        }
        return [
          `Characters: ${chars}`,
          `Words: ${ws}`,
          `Lines: ${lines}`,
          `UTF-8 Bytes: ${bytes}`,
          `Est. Reading Time: ${Math.max(1, Math.ceil(ws / 220))} min`,
          `Shannon Entropy: ${entropy.toFixed(3)} bits/char`,
        ].join('\n');
      }
      default:
        return input;
    }
  } catch (e: any) {
    return `Error: ${e?.message || 'Unable to process input'}`;
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [34, 211, 238];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function rgbToCmyk(r: number, g: number, b: number): [number, number, number, number] {
  const rf = r / 255, gf = g / 255, bf = b / 255;
  const k = 1 - Math.max(rf, gf, bf);
  if (k === 1) return [0, 0, 0, 100];
  return [
    Math.round(((1 - rf - k) / (1 - k)) * 100),
    Math.round(((1 - gf - k) / (1 - k)) * 100),
    Math.round(((1 - bf - k) / (1 - k)) * 100),
    Math.round(k * 100),
  ];
}

function luminance(r: number, g: number, b: number): number {
  const c = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function fnv1a(str: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export const ToolRunner: React.FC<ToolRunnerProps> = ({ tool, onSendPromptToAI }) => {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (text: string, id = 'out') => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 1800);
  };

  // --- Generic states reset cleanly on tool change ---
  const [numInput, setNumInput] = useState('1');
  const [swapped, setSwapped] = useState(false);
  const [baseInput, setBaseInput] = useState('255');
  const [tzTime, setTzTime] = useState('12:00');
  const [colorHex, setColorHex] = useState('#22d3ee');
  const [textInput, setTextInput] = useState('Hello Computer Science & AI Vibe Coding 2026!\nhttps://react.dev\nhello@example.com');
  const [regexPat, setRegexPat] = useState(tool.params.pattern || '[a-z]+');
  const [regexFlags, setRegexFlags] = useState(tool.params.flags || 'gi');
  const [regexText, setRegexText] = useState(tool.params.sample || 'Test string 123 hello@example.com');
  const [hashOut, setHashOut] = useState('');
  const [pwLen, setPwLen] = useState(20);
  const [jsonText, setJsonText] = useState('{\n  "hub": "CS & Tech Vault",\n  "tools": 5200,\n  "active": true\n}');
  const [jsonErr, setJsonErr] = useState<string | null>(null);
  const [uuids, setUuids] = useState<string[]>([]);
  const [cronExpr, setCronExpr] = useState('*/15 9-17 * * 1-5');
  const [curlMethod, setCurlMethod] = useState('POST');
  const [curlUrl, setCurlUrl] = useState('https://api.example.com/v1/items');
  const [curlBody, setCurlBody] = useState('{"name":"sensor-01"}');
  const [shadowY, setShadowY] = useState(14);
  const [shadowBlur, setShadowBlur] = useState(32);
  const [formulaVals, setFormulaVals] = useState<Record<string, number>>({});
  const [promptVars, setPromptVars] = useState<Record<string, string>>({});
  const [refQuery, setRefQuery] = useState('');
  const [moles, setMoles] = useState(1);

  // Media tool state
  const [mediaDataUrl, setMediaDataUrl] = useState<string | null>(null);
  const [mediaOutUrl, setMediaOutUrl] = useState<string | null>(null);
  const [mediaQuality, setMediaQuality] = useState(0.85);
  const [toneFreq, setToneFreq] = useState(440);
  const [toneType, setToneType] = useState<OscillatorType>('sine');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  useEffect(() => {
    setSwapped(false);
    setRegexPat(tool.params.pattern || '[a-z]+');
    setRegexFlags(tool.params.flags || 'gi');
    setRegexText(tool.params.sample || '');
    setRefQuery('');
    setJsonErr(null);

    if (tool.kind === 'base_converter') {
      const f = tool.params.from || 10;
      setBaseInput((255).toString(f).toUpperCase());
    }
    if (tool.kind === 'uuid_tool') {
      setUuids(Array.from({ length: 5 }, () => crypto.randomUUID()));
    }
    if (tool.kind === 'formula_calc') {
      const spec = FORMULA_SPECS.find((f) => f.id === tool.params.formulaId);
      if (spec) {
        const init: Record<string, number> = {};
        spec.fields.forEach((f) => { init[f.key] = f.defaultValue; });
        setFormulaVals(init);
      }
    }
    if (tool.kind === 'prompt_generator') {
      const tpl = AI_PROMPT_TEMPLATES.find((p) => p.id === tool.params.templateId);
      if (tpl) setPromptVars({ ...tpl.defaults });
    }
    if (tool.kind === 'hash_crypto' && tool.params.algo === 'JWT') {
      setTextInput('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjaGluLWNob21yYWV1biIsInJvbGUiOiJzcGVjaWFsaXN0IiwiaWF0IjoxNzY3MDAwMDAwfQ.signature');
    }
  }, [tool]);

  // Compute async Web Crypto hashes cleanly
  useEffect(() => {
    if (tool.kind !== 'hash_crypto') return;
    const algo = tool.params.algo;
    if (algo === 'SHA-1' || algo === 'SHA-256' || algo === 'SHA-384' || algo === 'SHA-512') {
      const data = new TextEncoder().encode(textInput);
      crypto.subtle
        .digest(algo, data)
        .then((buf) => {
          const hex = Array.from(new Uint8Array(buf))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');
          setHashOut(hex);
        })
        .catch(() => setHashOut('Web Crypto unavailable'));
    } else if (algo === 'CHECKSUM') {
      setHashOut(`FNV-1a (32-bit): 0x${fnv1a(textInput)}\nLength (bytes): ${new TextEncoder().encode(textInput).length}`);
    } else if (algo === 'JWT') {
      try {
        const parts = textInput.trim().split('.');
        if (parts.length < 2) throw new Error('Expected header.payload.signature format');
        const dec = (s: string) => JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/')));
        setHashOut(JSON.stringify({ header: dec(parts[0]), payload: dec(parts[1]) }, null, 2));
      } catch (e: any) {
        setHashOut(`Invalid JWT: ${e.message}`);
      }
    }
  }, [tool, textInput]);

  // Regex matches memo
  const regexMatches = useMemo(() => {
    if (tool.kind !== 'regex_tester') return [];
    try {
      const flags = regexFlags.includes('g') ? regexFlags : regexFlags + 'g';
      const re = new RegExp(regexPat, flags);
      const out: { text: string; index: number; groups: string[] }[] = [];
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(regexText)) !== null && guard < 200) {
        out.push({ text: m[0], index: m.index, groups: m.slice(1) });
        if (m.index === re.lastIndex) re.lastIndex++;
        guard++;
      }
      return out;
    } catch {
      return [];
    }
  }, [tool.kind, regexPat, regexFlags, regexText]);

  const stopTone = () => {
    try { oscRef.current?.stop(); } catch { /* noop */ }
    oscRef.current = null;
  };

  const playTone = () => {
    stopTone();
    const ctx = audioCtxRef.current || new AudioContext();
    audioCtxRef.current = ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = toneType;
    osc.frequency.value = toneFreq;
    gain.gain.value = 0.12;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    oscRef.current = osc;
  };

  // --- RENDERERS ---
  if (tool.kind === 'unit_converter') {
    const domain = UNIT_DOMAINS.find((d) => d.id === tool.params.domainId) || UNIT_DOMAINS[0];
    const fromCode = swapped ? tool.params.to : tool.params.from;
    const toCode = swapped ? tool.params.from : tool.params.to;
    const fromUnit = domain.units.find((u) => u.code === fromCode) || domain.units[0];
    const toUnit = domain.units.find((u) => u.code === toCode) || domain.units[1];
    const val = parseFloat(numInput);
    const baseVal = Number.isFinite(val) ? val * fromUnit.toBase : 0;
    const result = baseVal / toUnit.toBase;

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              {fromUnit.name} ({fromUnit.code})
            </label>
            <input
              type="number"
              value={numInput}
              onChange={(e) => setNumInput(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-mono tabular-nums bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-400"
            />
          </div>
          <button
            type="button"
            onClick={() => setSwapped(!swapped)}
            className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-emerald-400 cursor-pointer"
            title="Swap units"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              {toUnit.name} ({toUnit.code})
            </label>
            <div className="px-3 py-2.5 text-sm font-mono tabular-nums bg-zinc-950 border border-emerald-400/50 rounded-lg text-emerald-400 font-semibold flex items-center justify-between gap-2">
              <span className="truncate">{formatNum(result)}</span>
              <button type="button" onClick={() => copy(String(result))} className="text-zinc-400 hover:text-zinc-100 cursor-pointer shrink-0">
                {copied === 'out' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="text-xs text-zinc-400 font-mono">
          1 {fromUnit.code} = {formatNum(fromUnit.toBase / toUnit.toBase)} {toUnit.code}
        </div>

        <div className="border border-zinc-800 rounded-lg overflow-hidden">
          <div className="px-3 py-2 bg-zinc-950 text-[11px] font-semibold text-zinc-400">
            All {domain.label} Equivalents
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-zinc-800 max-h-60 overflow-y-auto">
            {domain.units.map((u) => (
              <div key={u.code} className="p-2.5 bg-zinc-900 text-xs">
                <div className="text-zinc-400 text-[10px] truncate">{u.name}</div>
                <div className="font-mono tabular-nums text-zinc-100 mt-0.5 truncate">
                  {formatNum(baseVal / u.toBase)} {u.code}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tool.kind === 'temp_converter') {
    const f = swapped ? tool.params.to : tool.params.from;
    const t = swapped ? tool.params.from : tool.params.to;
    const val = parseFloat(numInput);
    const out = Number.isFinite(val) ? convertTemp(val, f, t) : 0;
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">From ({f})</label>
            <input type="number" value={numInput} onChange={(e) => setNumInput(e.target.value)} className="w-full px-3 py-2.5 text-sm font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
          </div>
          <button type="button" onClick={() => setSwapped(!swapped)} className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer">
            <ArrowLeftRight className="w-4 h-4" />
          </button>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">To ({t})</label>
            <div className="px-3 py-2.5 text-sm font-mono bg-zinc-950 border border-emerald-400/50 rounded-lg text-emerald-400 font-semibold flex justify-between">
              <span>{out.toFixed(4)} °{t}</span>
              <button type="button" onClick={() => copy(out.toFixed(4))} className="cursor-pointer">
                {copied === 'out' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {TEMP_UNITS.map((u) => (
            <div key={u.code} className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-xs">
              <div className="text-zinc-400 text-[10px]">{u.name}</div>
              <div className="font-mono tabular-nums text-zinc-100 mt-1">
                {Number.isFinite(val) ? convertTemp(val, f, u.code).toFixed(2) : '—'}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tool.kind === 'base_converter') {
    const fromBase = swapped ? tool.params.to : tool.params.from;
    const toBase = swapped ? tool.params.from : tool.params.to;
    const dec = parseInt(baseInput.trim(), fromBase);
    const valid = !Number.isNaN(dec);
    const converted = valid ? dec.toString(toBase).toUpperCase() : 'Invalid digits for base ' + fromBase;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Input (Base-{fromBase})</label>
            <input type="text" value={baseInput} onChange={(e) => setBaseInput(e.target.value)} className="w-full px-3 py-2.5 text-sm font-mono uppercase bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
          </div>
          <button type="button" onClick={() => setSwapped(!swapped)} className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer">
            <ArrowLeftRight className="w-4 h-4" />
          </button>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Output (Base-{toBase})</label>
            <div className="px-3 py-2.5 text-sm font-mono bg-zinc-950 border border-emerald-400/50 rounded-lg text-emerald-400 font-semibold flex justify-between gap-2">
              <span className="truncate">{converted}</span>
              {valid && (
                <button type="button" onClick={() => copy(converted)} className="cursor-pointer shrink-0">
                  {copied === 'out' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>
        </div>
        {valid && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
            <div className="p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg"><div className="text-[10px] text-zinc-400">Binary (2)</div><div className="truncate mt-0.5">{dec.toString(2)}</div></div>
            <div className="p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg"><div className="text-[10px] text-zinc-400">Octal (8)</div><div className="truncate mt-0.5">{dec.toString(8)}</div></div>
            <div className="p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg"><div className="text-[10px] text-zinc-400">Decimal (10)</div><div className="truncate mt-0.5">{dec.toString(10)}</div></div>
            <div className="p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg"><div className="text-[10px] text-zinc-400">Hex (16)</div><div className="truncate mt-0.5">0x{dec.toString(16).toUpperCase()}</div></div>
          </div>
        )}
      </div>
    );
  }

  if (tool.kind === 'timezone_converter') {
    const fTz = TIMEZONES.find((z) => z.id === (swapped ? tool.params.toId : tool.params.fromId)) || TIMEZONES[0];
    const tTz = TIMEZONES.find((z) => z.id === (swapped ? tool.params.fromId : tool.params.toId)) || TIMEZONES[1];
    const [hh, mm] = tzTime.split(':').map(Number);
    const totalMin = (hh || 0) * 60 + (mm || 0);
    const diffMin = Math.round((tTz.offset - fTz.offset) * 60);
    let targetMin = totalMin + diffMin;
    let dayNote = 'Same day';
    if (targetMin >= 1440) { targetMin -= 1440; dayNote = 'Next day (+1)'; }
    if (targetMin < 0) { targetMin += 1440; dayNote = 'Previous day (-1)'; }
    const outH = String(Math.floor(targetMin / 60)).padStart(2, '0');
    const outM = String(targetMin % 60).padStart(2, '0');
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">{fTz.label} (UTC{fTz.offset >= 0 ? '+' : ''}{fTz.offset})</label>
            <input type="time" value={tzTime} onChange={(e) => setTzTime(e.target.value)} className="w-full px-3 py-2.5 text-sm font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
          </div>
          <button type="button" onClick={() => setSwapped(!swapped)} className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer">
            <ArrowLeftRight className="w-4 h-4" />
          </button>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">{tTz.label} (UTC{tTz.offset >= 0 ? '+' : ''}{tTz.offset})</label>
            <div className="px-3 py-2.5 text-sm font-mono bg-zinc-950 border border-emerald-400/50 rounded-lg text-emerald-400 font-semibold flex justify-between">
              <span>{outH}:{outM}</span>
              <span className="text-xs font-normal text-zinc-400">{dayNote}</span>
            </div>
          </div>
        </div>
        <div className="text-xs text-zinc-400">
          Offset difference: {tTz.offset - fTz.offset >= 0 ? '+' : ''}{tTz.offset - fTz.offset} hours
        </div>
      </div>
    );
  }

  if (tool.kind === 'color_converter') {
    const [r, g, b] = hexToRgb(colorHex);
    const [h, s, l] = rgbToHsl(r, g, b);
    const [c, m, y, k] = rgbToCmyk(r, g, b);
    const lum = luminance(r, g, b);
    const contrastWhite = ((1.05) / (lum + 0.05)).toFixed(2);
    const contrastBlack = ((lum + 0.05) / 0.05).toFixed(2);
    const entries = [
      ['HEX', colorHex.toUpperCase()],
      ['RGB', `rgb(${r}, ${g}, ${b})`],
      ['HSL', `hsl(${h}, ${s}%, ${l}%)`],
      ['CMYK', `cmyk(${c}%, ${m}%, ${y}%, ${k}%)`],
      ['Luminance', lum.toFixed(4)],
      ['Contrast vs White', `${contrastWhite}:1 (${Number(contrastWhite) >= 4.5 ? 'AA Pass' : 'Low'})`],
      ['Contrast vs Black', `${contrastBlack}:1 (${Number(contrastBlack) >= 4.5 ? 'AA Pass' : 'Low'})`],
    ];
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <input type="color" value={colorHex} onChange={(e) => setColorHex(e.target.value)} className="w-16 h-16 rounded-xl border border-zinc-800 bg-transparent cursor-pointer" />
          <div className="flex-1">
            <label className="block text-xs text-zinc-400 mb-1">Pick or Enter Hex Color</label>
            <input type="text" value={colorHex} onChange={(e) => setColorHex(e.target.value)} className="w-full px-3 py-2 text-sm font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {entries.map(([kName, v]) => (
            <button key={kName} type="button" onClick={() => copy(v, kName)} className="p-2.5 bg-zinc-950 border border-zinc-800 hover:border-emerald-400 rounded-lg text-left flex justify-between items-center text-xs cursor-pointer">
              <span className="text-zinc-400">{kName}</span>
              <span className="font-mono text-zinc-100">{copied === kName ? 'Copied!' : v}</span>
            </button>
          ))}
        </div>
        <div className="flex h-10 rounded-lg overflow-hidden border border-zinc-800">
          {[0, 30, 120, 180, 240, 300].map((deg) => (
            <div key={deg} className="flex-1" style={{ backgroundColor: `hsl(${(h + deg) % 360}, ${s}%, ${l}%)` }} title={`Hue ${(h + deg) % 360}°`} />
          ))}
        </div>
      </div>
    );
  }

  if (tool.kind === 'text_transform') {
    const output = runTextTransform(textInput, tool.params.mode, tool.params.shift);
    return (
      <div className="space-y-3">
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Input Text</label>
          <textarea rows={5} value={textInput} onChange={(e) => setTextInput(e.target.value)} className="w-full p-3 text-xs font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs text-zinc-400">Output Result</label>
            <div className="flex items-center gap-3 text-xs">
              <button type="button" onClick={() => copy(output)} className="text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer">
                {copied === 'out' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy
              </button>
              <button type="button" onClick={() => storageService.downloadText(output, `${tool.id}_output.txt`)} className="text-zinc-400 hover:text-zinc-100 flex items-center gap-1 cursor-pointer">
                <Download className="w-3.5 h-3.5" /> Download
              </button>
            </div>
          </div>
          <textarea rows={5} readOnly value={output} className="w-full p-3 text-xs font-mono bg-zinc-950 border border-emerald-400/40 rounded-lg text-emerald-400" />
        </div>
      </div>
    );
  }

  if (tool.kind === 'regex_tester') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-3">
            <label className="block text-xs text-zinc-400 mb-1">Pattern</label>
            <input type="text" value={regexPat} onChange={(e) => setRegexPat(e.target.value)} className="w-full px-3 py-2 text-xs font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Flags</label>
            <input type="text" value={regexFlags} onChange={(e) => setRegexFlags(e.target.value)} className="w-full px-3 py-2 text-xs font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
          </div>
        </div>
        <textarea rows={4} value={regexText} onChange={(e) => setRegexText(e.target.value)} className="w-full p-3 text-xs font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
        <div className="text-xs font-semibold text-zinc-200">Matches Found: {regexMatches.length}</div>
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {regexMatches.map((m, i) => (
            <div key={i} className="p-2 bg-zinc-950 border border-zinc-800 rounded-lg font-mono text-xs flex justify-between gap-2">
              <span className="text-emerald-400 break-all">{m.text}</span>
              <span className="text-zinc-500 shrink-0">idx {m.index}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tool.kind === 'hash_crypto') {
    const algo = tool.params.algo;
    if (algo === 'PASSWORD') {
      const genPassword = () => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*_-+=';
        const arr = new Uint32Array(pwLen);
        crypto.getRandomValues(arr);
        setHashOut(Array.from(arr, (n) => chars[n % chars.length]).join(''));
      };
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <label className="text-xs text-zinc-400">Length: <span className="font-mono text-zinc-100">{pwLen}</span></label>
            <input type="range" min={8} max={64} value={pwLen} onChange={(e) => setPwLen(Number(e.target.value))} className="flex-1 accent-emerald-400" />
            <button type="button" onClick={genPassword} className="px-4 py-2 text-xs font-semibold rounded-lg btn-accent cursor-pointer flex items-center gap-1.5">
              <RotateCw className="w-3.5 h-3.5" /> Generate
            </button>
          </div>
          <div className="p-3 bg-zinc-950 border border-emerald-400/40 rounded-lg font-mono text-sm text-emerald-400 flex justify-between items-center gap-2">
            <span className="break-all">{hashOut || 'Click Generate to create a strong password'}</span>
            {hashOut && <button type="button" onClick={() => copy(hashOut)} className="cursor-pointer shrink-0"><Copy className="w-4 h-4" /></button>}
          </div>
        </div>
      );
    }
    return (
      <div className="space-y-3">
        <textarea rows={4} value={textInput} onChange={(e) => setTextInput(e.target.value)} className="w-full p-3 text-xs font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" placeholder="Enter text or JWT..." />
        <div className="flex justify-between text-xs text-zinc-400">
          <span>{algo} Output</span>
          <button type="button" onClick={() => copy(hashOut)} className="text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer">
            {copied === 'out' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy
          </button>
        </div>
        <pre className="p-3 bg-zinc-950 border border-emerald-400/40 rounded-lg font-mono text-xs text-emerald-400 overflow-x-auto whitespace-pre-wrap break-all">{hashOut}</pre>
      </div>
    );
  }

  if (tool.kind === 'json_tool') {
    const runJson = (mode: 'format' | 'minify' | 'sort') => {
      try {
        const parsed = JSON.parse(jsonText);
        if (mode === 'minify') setJsonText(JSON.stringify(parsed));
        else if (mode === 'sort' && typeof parsed === 'object' && parsed && !Array.isArray(parsed)) {
          const sorted = Object.fromEntries(Object.keys(parsed).sort().map((k) => [k, parsed[k]]));
          setJsonText(JSON.stringify(sorted, null, 2));
        } else setJsonText(JSON.stringify(parsed, null, 2));
        setJsonErr(null);
      } catch (e: any) {
        setJsonErr(e.message);
      }
    };
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => runJson('format')} className="px-3 py-1.5 text-xs font-semibold rounded-lg btn-accent cursor-pointer">Prettify</button>
          <button type="button" onClick={() => runJson('minify')} className="px-3 py-1.5 text-xs bg-zinc-900 border border-zinc-800 rounded-lg cursor-pointer">Minify</button>
          <button type="button" onClick={() => runJson('sort')} className="px-3 py-1.5 text-xs bg-zinc-900 border border-zinc-800 rounded-lg cursor-pointer">Sort Keys</button>
          <button type="button" onClick={() => copy(jsonText)} className="px-3 py-1.5 text-xs bg-zinc-900 border border-zinc-800 rounded-lg cursor-pointer">{copied === 'out' ? 'Copied' : 'Copy'}</button>
        </div>
        {jsonErr && <div className="p-2.5 bg-rose-950/40 border border-rose-800 rounded-lg text-xs text-rose-300 flex items-center gap-2"><AlertCircle className="w-4 h-4" />{jsonErr}</div>}
        <textarea rows={10} value={jsonText} onChange={(e) => setJsonText(e.target.value)} className="w-full p-3 text-xs font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
      </div>
    );
  }

  if (tool.kind === 'uuid_tool') {
    return (
      <div className="space-y-3">
        <button type="button" onClick={() => setUuids(Array.from({ length: 6 }, () => crypto.randomUUID()))} className="px-3.5 py-2 text-xs font-semibold rounded-lg btn-accent cursor-pointer flex items-center gap-1.5">
          <RotateCw className="w-3.5 h-3.5" /> Generate 6 New UUIDs
        </button>
        <div className="space-y-2">
          {uuids.map((id) => (
            <div key={id} className="p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg font-mono text-xs flex justify-between items-center">
              <span className="text-emerald-400">{id}</span>
              <button type="button" onClick={() => copy(id, id)} className="text-zinc-400 hover:text-zinc-100 cursor-pointer">{copied === id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}</button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tool.kind === 'cron_tool') {
    const parts = cronExpr.trim().split(/\s+/);
    const desc = parts.length === 5
      ? `Runs at minute ${parts[0]}, hour ${parts[1]}, day-of-month ${parts[2]}, month ${parts[3]}, day-of-week ${parts[4]}.`
      : 'Expected 5 space-separated fields: min hour day month weekday.';
    return (
      <div className="space-y-4">
        <input type="text" value={cronExpr} onChange={(e) => setCronExpr(e.target.value)} className="w-full px-3 py-2.5 text-sm font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-emerald-400" />
        <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-200">{desc}</div>
        <div className="flex flex-wrap gap-2 text-xs">
          {['*/15 * * * *', '0 * * * *', '0 0 * * *', '30 8 * * 1-5'].map((c) => (
            <button key={c} type="button" onClick={() => setCronExpr(c)} className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg font-mono cursor-pointer">{c}</button>
          ))}
        </div>
      </div>
    );
  }

  if (tool.kind === 'curl_tool') {
    const cmd = `curl -X ${curlMethod} "${curlUrl}" -H "Content-Type: application/json"${curlMethod !== 'GET' ? ` -d '${curlBody}'` : ''}`;
    return (
      <div className="space-y-3">
        <div className="flex gap-2">
          <select value={curlMethod} onChange={(e) => setCurlMethod(e.target.value)} className="px-3 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100">
            <option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option>
          </select>
          <input type="text" value={curlUrl} onChange={(e) => setCurlUrl(e.target.value)} className="flex-1 px-3 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
        </div>
        {curlMethod !== 'GET' && <textarea rows={3} value={curlBody} onChange={(e) => setCurlBody(e.target.value)} className="w-full p-2.5 text-xs font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />}
        <div className="p-3 bg-zinc-950 border border-emerald-400/40 rounded-lg font-mono text-xs text-emerald-400 flex justify-between gap-2">
          <span className="break-all">{cmd}</span>
          <button type="button" onClick={() => copy(cmd)} className="cursor-pointer shrink-0"><Copy className="w-4 h-4" /></button>
        </div>
      </div>
    );
  }

  if (tool.kind === 'css_tool') {
    const shadow = `0px ${shadowY}px ${shadowBlur}px -4px rgba(0, 0, 0, 0.45)`;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="space-y-3 text-xs">
          <div><div className="text-zinc-400 mb-1">Vertical Offset: {shadowY}px</div><input type="range" min={-40} max={40} value={shadowY} onChange={(e) => setShadowY(Number(e.target.value))} className="w-full accent-emerald-400" /></div>
          <div><div className="text-zinc-400 mb-1">Blur Radius: {shadowBlur}px</div><input type="range" min={0} max={80} value={shadowBlur} onChange={(e) => setShadowBlur(Number(e.target.value))} className="w-full accent-emerald-400" /></div>
          <button type="button" onClick={() => copy(`box-shadow: ${shadow};`)} className="w-full p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg font-mono text-emerald-400 text-left cursor-pointer">
            box-shadow: {shadow};
          </button>
        </div>
        <div className="h-44 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center">
          <div className="w-28 h-28 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-xs text-zinc-300" style={{ boxShadow: shadow }}>Preview</div>
        </div>
      </div>
    );
  }

  if (tool.kind === 'formula_calc') {
    const spec = FORMULA_SPECS.find((f) => f.id === tool.params.formulaId);
    if (!spec) return null;
    const vals: Record<string, number> = {};
    spec.fields.forEach((f) => { vals[f.key] = formulaVals[f.key] ?? f.defaultValue; });
    const results = spec.compute(vals);
    return (
      <div className="space-y-4">
        <div className="text-xs font-mono text-zinc-400 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg">
          Formula: {spec.formulaText}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {spec.fields.map((f) => (
            <div key={f.key}>
              <label className="block text-xs text-zinc-400 mb-1">
                {f.label} {f.unit ? `(${f.unit})` : ''}
              </label>
              <input
                type="number"
                step={f.step || 'any'}
                value={vals[f.key]}
                onChange={(e) => setFormulaVals({ ...formulaVals, [f.key]: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-400"
              />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {results.map((r) => (
            <div key={r.label} className="p-3.5 bg-zinc-950 border border-emerald-400/40 rounded-lg flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] text-zinc-400">{r.label}</div>
                <div className="text-base font-bold font-mono tabular-nums text-emerald-400 mt-0.5">{r.value}</div>
              </div>
              <button type="button" onClick={() => copy(r.value, r.label)} className="text-zinc-400 hover:text-zinc-100 cursor-pointer">
                {copied === r.label ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tool.kind === 'element_lookup') {
    const el = ELEMENTS.find((e) => e.z === tool.params.z) || ELEMENTS[0];
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-5 p-5 rounded-xl bg-zinc-950 border border-zinc-800">
          <div className="w-20 h-20 rounded-xl border border-emerald-400/60 bg-zinc-900 flex flex-col items-center justify-center shrink-0">
            <span className="text-[10px] font-mono text-zinc-400">{el.z}</span>
            <span className="text-2xl font-bold text-emerald-400">{el.symbol}</span>
            <span className="text-[10px] font-mono text-zinc-400">{el.mass}</span>
          </div>
          <div className="space-y-1 text-xs">
            <h4 className="text-lg font-bold text-zinc-100">{el.name}</h4>
            <div className="text-zinc-400">Classification: <span className="text-zinc-100">{el.group}</span></div>
            <div className="text-zinc-400 font-mono">Atomic Number: {el.z} · Atomic Mass: {el.mass} g/mol</div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Moles Calculator (mol)</label>
            <input type="number" step="0.1" value={moles} onChange={(e) => setMoles(Number(e.target.value))} className="w-full px-3 py-2 text-sm font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
          </div>
          <div className="p-2.5 bg-zinc-950 border border-emerald-400/40 rounded-lg font-mono text-sm text-emerald-400">
            {(moles * el.mass).toFixed(4)} grams of {el.symbol}
          </div>
        </div>
      </div>
    );
  }

  if (tool.kind === 'prompt_generator') {
    const tpl = AI_PROMPT_TEMPLATES.find((p) => p.id === tool.params.templateId);
    if (!tpl) return null;
    const vars = { ...tpl.defaults, ...promptVars };
    const rendered = tpl.template.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] || '');
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {Object.keys(tpl.defaults).map((k) => (
            <div key={k}>
              <label className="block text-xs text-zinc-400 capitalize mb-1">{k}</label>
              <input type="text" value={vars[k]} onChange={(e) => setPromptVars({ ...vars, [k]: e.target.value })} className="w-full px-3 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
            </div>
          ))}
        </div>
        <textarea rows={9} readOnly value={rendered} className="w-full p-3 text-xs font-mono bg-zinc-950 border border-emerald-400/40 rounded-lg text-zinc-100 leading-relaxed" />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => copy(rendered)} className="px-4 py-2 text-xs font-semibold rounded-lg btn-accent cursor-pointer flex items-center gap-1.5">
            {copied === 'out' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy Prompt
          </button>
          {onSendPromptToAI && (
            <button type="button" onClick={() => onSendPromptToAI(rendered)} className="px-4 py-2 text-xs font-medium bg-zinc-900 border border-zinc-700 hover:border-emerald-400 rounded-lg cursor-pointer flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Open in AI Studio
            </button>
          )}
        </div>
      </div>
    );
  }

  if (tool.kind === 'reference_lookup') {
    const tbl = REFERENCE_TABLES[tool.params.tableKey];
    if (!tbl) return null;
    const rows = tbl.rows.filter((r) => r.join(' ').toLowerCase().includes(refQuery.toLowerCase()));
    return (
      <div className="space-y-3">
        <input type="text" value={refQuery} onChange={(e) => setRefQuery(e.target.value)} placeholder={`Search ${tbl.title}...`} className="w-full px-3 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
        <div className="border border-zinc-800 rounded-lg overflow-hidden max-h-80 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-zinc-400 sticky top-0">
              <tr>{tbl.columns.map((c) => <th key={c} className="px-3 py-2 font-semibold">{c}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {rows.map((row, i) => (
                <tr key={i} className="hover:bg-zinc-900/60">
                  {row.map((cell, ci) => <td key={ci} className={`px-3 py-2 ${ci === 0 ? 'font-mono text-emerald-400' : 'text-zinc-200'}`}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (tool.kind === 'media_utility') {
    if (tool.params.mode === 'tts') {
      return (
        <div className="space-y-3">
          <textarea rows={4} value={textInput} onChange={(e) => setTextInput(e.target.value)} className="w-full p-3 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(textInput);
                window.speechSynthesis.speak(u);
              }}
              className="px-4 py-2 text-xs font-semibold rounded-lg btn-accent cursor-pointer flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" /> Speak Aloud
            </button>
            <button type="button" onClick={() => window.speechSynthesis.cancel()} className="px-4 py-2 text-xs bg-zinc-900 border border-zinc-800 rounded-lg cursor-pointer flex items-center gap-1.5">
              <Square className="w-3.5 h-3.5" /> Stop
            </button>
          </div>
        </div>
      );
    }

    if (tool.params.mode === 'tone') {
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Frequency: <span className="font-mono text-zinc-100">{toneFreq} Hz</span></label>
              <input type="range" min={100} max={2000} value={toneFreq} onChange={(e) => { setToneFreq(Number(e.target.value)); if (oscRef.current) oscRef.current.frequency.value = Number(e.target.value); }} className="w-full accent-emerald-400" />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Waveform</label>
              <select value={toneType} onChange={(e) => setToneType(e.target.value as OscillatorType)} className="w-full px-3 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100">
                <option value="sine">Sine</option><option value="square">Square</option><option value="triangle">Triangle</option><option value="sawtooth">Sawtooth</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={playTone} className="px-4 py-2 text-xs font-semibold rounded-lg btn-accent cursor-pointer">Play Tone</button>
            <button type="button" onClick={stopTone} className="px-4 py-2 text-xs bg-zinc-900 border border-zinc-800 rounded-lg cursor-pointer">Stop</button>
          </div>
        </div>
      );
    }

    // Image conversion / Base64
    const handleFile = (file?: File) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const src = String(ev.target?.result || '');
        setMediaDataUrl(src);
        if (tool.params.format === 'base64') {
          setMediaOutUrl(src);
          return;
        }
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          canvas.getContext('2d')?.drawImage(img, 0, 0);
          setMediaOutUrl(canvas.toDataURL(tool.params.format, mediaQuality));
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    };

    return (
      <div className="space-y-4">
        <label className="block p-6 border border-dashed border-zinc-700 rounded-xl bg-zinc-950 text-center cursor-pointer hover:border-emerald-400">
          <Upload className="w-5 h-5 mx-auto mb-1 text-zinc-400" />
          <span className="text-xs text-zinc-300">Click to select an image file</span>
          <input type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0])} className="hidden" />
        </label>
        {tool.params.format !== 'base64' && (
          <div className="text-xs">
            <span className="text-zinc-400">Quality: {Math.round(mediaQuality * 100)}%</span>
            <input type="range" min={0.2} max={1} step={0.05} value={mediaQuality} onChange={(e) => setMediaQuality(Number(e.target.value))} className="w-full accent-emerald-400" />
          </div>
        )}
        {mediaDataUrl && mediaOutUrl && (
          <div className="space-y-3">
            {tool.params.format === 'base64' ? (
              <>
                <textarea rows={5} readOnly value={mediaOutUrl} className="w-full p-2.5 text-[11px] font-mono bg-zinc-950 border border-zinc-800 rounded-lg" />
                <button type="button" onClick={() => copy(mediaOutUrl)} className="px-4 py-2 text-xs font-semibold rounded-lg btn-accent cursor-pointer">Copy Base64 URL</button>
              </>
            ) : (
              <div className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-lg">
                <img src={mediaOutUrl} alt="Converted preview" className="h-16 rounded object-contain" />
                <a href={mediaOutUrl} download={`converted.${tool.params.format.split('/')[1]}`} className="px-4 py-2 text-xs font-semibold rounded-lg btn-accent inline-flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return null;
};
