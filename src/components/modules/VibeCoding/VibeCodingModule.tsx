import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  BookmarkPlus,
  ExternalLink,
  Code2,
  Plus,
  Trash2,
  Download,
  Bot,
} from 'lucide-react';
import { ResourceBookmark } from '../../../types';
import { storageService } from '../../../services/storage';

interface VibeCodingModuleProps {
  onSaveResource: (res: Omit<ResourceBookmark, 'id' | 'addedAt'>) => void;
  onSendToAI?: (prompt: string) => void;
}

interface CodeSnippet {
  id: string;
  title: string;
  lang: string;
  code: string;
}

const SNIPPETS_KEY = 'cs_vault_snippets_v1';

const DEFAULT_SNIPPETS: CodeSnippet[] = [
  {
    id: 'sn-1',
    title: 'TypeScript Safe LocalStorage Hook',
    lang: 'typescript',
    code: `export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}`,
  },
  {
    id: 'sn-2',
    title: 'Python Fast Deduplicate List Preserving Order',
    lang: 'python',
    code: `def unique_ordered(items):
    return list(dict.fromkeys(items))`,
  },
  {
    id: 'sn-3',
    title: 'Express Async Error Wrapper',
    lang: 'typescript',
    code: `const asyncHandler = (fn: any) => (req: any, res: any, next: any) =>
  Promise.resolve(fn(req, res, next)).catch(next);`,
  },
];

const VIBE_ECOSYSTEM: {
  name: string;
  url: string;
  category: ResourceBookmark['category'];
  kind: string;
  desc: string;
}[] = [
  { name: 'Google AI Studio', url: 'https://aistudio.google.com', category: 'vibecoding', kind: 'AI App Builder', desc: 'Build and deploy Gemini-powered web apps rapidly from natural language.' },
  { name: 'Cursor IDE', url: 'https://cursor.com', category: 'vibecoding', kind: 'AI Editor', desc: 'AI-native code editor with multi-file composer and agent workflows.' },
  { name: 'GitHub Copilot', url: 'https://github.com/features/copilot', category: 'vibecoding', kind: 'Coding Agent', desc: 'Code completions, chat, and automated PR agents integrated into GitHub.' },
  { name: 'LangGraph', url: 'https://langchain-ai.github.io/langgraph/', category: 'agents', kind: 'Agent Framework', desc: 'Stateful cyclic multi-agent orchestration graphs.' },
  { name: 'Model Context Protocol (MCP)', url: 'https://modelcontextprotocol.io', category: 'agents', kind: 'Open Standard', desc: 'Connect AI agents safely to tools, files, APIs, and databases.' },
  { name: 'Hugging Face', url: 'https://huggingface.co', category: 'ai', kind: 'Models & Datasets', desc: 'Open-weight LLMs, diffusion models, benchmarks, and Spaces.' },
  { name: 'arXiv CS.AI', url: 'https://arxiv.org/list/cs.AI/recent', category: 'science', kind: 'Research Preprints', desc: 'Daily latest Computer Science, AI, and ML research papers.' },
  { name: 'Papers with Code', url: 'https://paperswithcode.com', category: 'cs', kind: 'Benchmarks', desc: 'Connects research papers directly to open-source implementations.' },
  { name: 'Ollama', url: 'https://ollama.com', category: 'ai', kind: 'Local LLMs', desc: 'Run open-source language models privately on your own hardware.' },
  { name: 'n8n Automation', url: 'https://n8n.io', category: 'agents', kind: 'Workflow Agents', desc: 'Self-hostable node-based automation and AI agent pipelines.' },
  { name: 'OpenHands', url: 'https://github.com/All-Hands-AI/OpenHands', category: 'agents', kind: 'Coding Agent', desc: 'Open-source autonomous software engineering agent.' },
  { name: 'Roadmap.sh', url: 'https://roadmap.sh', category: 'cs', kind: 'Learning Paths', desc: 'Interactive Computer Science, AI, Backend, and DevOps roadmaps.' },
];

export const VibeCodingModule: React.FC<VibeCodingModuleProps> = ({
  onSaveResource,
  onSendToAI,
}) => {
  const [appIdea, setAppIdea] = useState('A searchable personal archive for Science & AI links with tags, themes, and instant exports');
  const [stack, setStack] = useState('React 19 + TypeScript + Tailwind CSS v4 + Recharts');
  const [style, setStyle] = useState('Modern dark glass with colorful animated aurora accents');
  const [features, setFeatures] = useState('Search & filters, drag-and-drop folders, JSON/HTML/CSV import & export, switchable themes');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [snippets, setSnippets] = useState<CodeSnippet[]>(() => {
    try {
      const raw = localStorage.getItem(SNIPPETS_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_SNIPPETS;
    } catch {
      return DEFAULT_SNIPPETS;
    }
  });
  const [newTitle, setNewTitle] = useState('');
  const [newLang, setNewLang] = useState('typescript');
  const [newCode, setNewCode] = useState('');

  useEffect(() => {
    localStorage.setItem(SNIPPETS_KEY, JSON.stringify(snippets));
  }, [snippets]);

  const vibePrompt = `Build a complete, production-ready web application for:
"${appIdea}"

Tech Stack: ${stack}
Visual Direction: ${style}
Core Features: ${features}

Engineering Requirements:
- Modular React + TypeScript components with clean state management
- Zero dead buttons or placeholder boxes; every control works end-to-end
- Responsive layout across desktop and mobile
- Accessible contrast, keyboard shortcuts, and smooth GPU-composited animations
- Full local persistence plus JSON, CSV, and Markdown export/import`;

  const copy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleBookmark = (item: (typeof VIBE_ECOSYSTEM)[number]) => {
    onSaveResource({
      title: item.name,
      url: item.url,
      category: item.category,
      folder: item.category === 'agents' ? 'AI Agents' : item.category === 'vibecoding' ? 'Vibe Coding' : 'CS & AI',
      status: 'saved',
      tags: [item.category, item.kind.toLowerCase().replace(/\s+/g, '-')],
      notes: item.desc,
      isFavorite: false,
    });
    setSavedNotice(`Saved "${item.name}" to your Collection.`);
    setTimeout(() => setSavedNotice(null), 2500);
  };

  const handleAddSnippet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCode.trim()) return;
    setSnippets([{ id: `sn-${Date.now()}`, title: newTitle.trim(), lang: newLang, code: newCode }, ...snippets]);
    setNewTitle('');
    setNewCode('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Bot className="w-5 h-5 text-emerald-400" />
            <span>Vibe Coding & AI Agents Lab</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Build better AI coding prompts, curate your favorite agent tools, and keep reusable code snippets organized.
          </p>
        </div>

        <button
          type="button"
          onClick={() => storageService.downloadJSON(snippets, `code_snippets_${new Date().toISOString().split('T')[0]}.json`)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-zinc-200 cursor-pointer self-start"
        >
          <Download className="w-3.5 h-3.5 text-emerald-400" />
          Export Snippets
        </button>
      </div>

      {savedNotice && (
        <div className="px-4 py-2.5 rounded-lg border border-emerald-400/40 bg-zinc-900 text-xs text-zinc-100 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Vibe Coding Prompt Architect */}
      <section className="p-6 rounded-xl theme-surface border border-zinc-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Vibe Coding Prompt Architect</span>
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => copy(vibePrompt, 'vibe')}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg btn-accent cursor-pointer flex items-center gap-1.5"
            >
              {copiedId === 'vibe' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedId === 'vibe' ? 'Copied' : 'Copy Spec'}
            </button>
            {onSendToAI && (
              <button
                type="button"
                onClick={() => onSendToAI(vibePrompt)}
                className="px-3 py-1.5 text-xs font-medium bg-zinc-950 border border-zinc-700 hover:border-emerald-400 rounded-lg text-zinc-100 cursor-pointer"
              >
                Send to AI Studio
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1">App / Tool Idea</label>
              <textarea rows={2} value={appIdea} onChange={(e) => setAppIdea(e.target.value)} className="w-full p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Tech Stack</label>
              <input type="text" value={stack} onChange={(e) => setStack(e.target.value)} className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Visual Style</label>
              <input type="text" value={style} onChange={(e) => setStyle(e.target.value)} className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Must-Have Features</label>
              <input type="text" value={features} onChange={(e) => setFeatures(e.target.value)} className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100" />
            </div>
          </div>

          <textarea
            readOnly
            value={vibePrompt}
            rows={11}
            className="w-full p-3.5 text-xs font-mono bg-zinc-950 border border-emerald-400/40 rounded-lg text-zinc-100 leading-relaxed"
          />
        </div>
      </section>

      {/* Curated AI, Agent & Vibe Coding Directory */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-zinc-100">
          Curated AI, Agent & Vibe Coding Ecosystem
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {VIBE_ECOSYSTEM.map((item) => (
            <div key={item.name} className="p-4 rounded-xl theme-surface border border-zinc-800 flex flex-col justify-between gap-3">
              <div>
                <div className="text-[10px] text-emerald-400 font-medium">{item.kind}</div>
                <h4 className="text-sm font-semibold text-zinc-100 mt-0.5">{item.name}</h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{item.desc}</p>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t border-zinc-800/80 text-xs">
                <button
                  type="button"
                  onClick={() => handleBookmark(item)}
                  className="text-zinc-300 hover:text-emerald-400 flex items-center gap-1 cursor-pointer"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" /> Save
                </button>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-400 hover:underline flex items-center gap-1"
                >
                  Visit <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Code Snippet Vault */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleAddSnippet} className="p-5 rounded-xl theme-surface border border-zinc-800 space-y-3 text-xs h-fit">
          <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-emerald-400" />
            <span>Add Code Snippet</span>
          </h3>
          <input
            type="text"
            placeholder="Snippet title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            required
            className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100"
          />
          <select
            value={newLang}
            onChange={(e) => setNewLang(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100"
          >
            <option value="typescript">TypeScript</option>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="sql">SQL</option>
            <option value="bash">Bash</option>
            <option value="css">CSS</option>
          </select>
          <textarea
            rows={5}
            placeholder="Paste reusable code..."
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            required
            className="w-full p-2.5 font-mono bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100"
          />
          <button type="submit" className="w-full py-2 font-semibold rounded-lg btn-accent cursor-pointer flex items-center justify-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Save Snippet
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3">
          {snippets.map((sn) => (
            <div key={sn.id} className="p-4 rounded-xl theme-surface border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-100 truncate">{sn.title}</div>
                  <div className="text-[10px] text-zinc-400 font-mono">{sn.lang}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => copy(sn.code, sn.id)} className="text-xs text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer">
                    {copiedId === sn.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy
                  </button>
                  <button type="button" onClick={() => setSnippets((prev) => prev.filter((x) => x.id !== sn.id))} className="text-zinc-500 hover:text-rose-400 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <pre className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-zinc-200 overflow-x-auto">{sn.code}</pre>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
