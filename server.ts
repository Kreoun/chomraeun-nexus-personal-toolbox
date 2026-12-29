import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    aiAvailable: !!ai,
    timestamp: new Date().toISOString(),
  });
});

// --- Live Tech & Paper Feed Proxy (fixed allowlisted HTTPS origins, 5-min TTL cache) ---
interface FeedItem {
  id: string;
  title: string;
  url: string;
  source: 'hn' | 'arxiv' | 'github';
  meta: string;
  summary?: string;
  publishedAt?: string;
}

const feedCache = new Map<string, { data: FeedItem[]; expiresAt: number }>();
const FEED_TTL_MS = 5 * 60 * 1000;

function safeHttpUrl(raw: string | undefined | null, fallback: string): string {
  if (!raw) return fallback;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : fallback;
  } catch {
    return fallback;
  }
}

async function fetchWithTimeout(url: string, init?: RequestInit, timeoutMs = 7000): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

app.get('/api/feeds/hn', async (_req: Request, res: Response) => {
  const key = 'hn';
  const cached = feedCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json({ items: cached.data, cached: true });
  }
  try {
    const idsResp = await fetchWithTimeout('https://hacker-news.firebaseio.com/v0/topstories.json');
    if (!idsResp.ok) throw new Error('HN API unavailable');
    const ids = ((await idsResp.json()) as number[]).slice(0, 14);
    const items = await Promise.all(
      ids.map(async (id): Promise<FeedItem | null> => {
        try {
          const itemResp = await fetchWithTimeout(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, undefined, 5000);
          if (!itemResp.ok) return null;
          const d = (await itemResp.json()) as {
            id: number;
            title?: string;
            url?: string;
            score?: number;
            by?: string;
            descendants?: number;
            time?: number;
          };
          if (!d?.title) return null;
          const hnPage = `https://news.ycombinator.com/item?id=${d.id}`;
          return {
            id: `hn-${d.id}`,
            title: String(d.title).slice(0, 220),
            url: safeHttpUrl(d.url, hnPage),
            source: 'hn',
            meta: `${d.score ?? 0} pts · ${d.descendants ?? 0} comments · by ${d.by ?? 'anon'}`,
            summary: d.url ? hnPage : undefined,
            publishedAt: d.time ? new Date(d.time * 1000).toISOString().split('T')[0] : undefined,
          };
        } catch {
          return null;
        }
      })
    );
    const valid = items.filter(Boolean) as FeedItem[];
    feedCache.set(key, { data: valid, expiresAt: Date.now() + FEED_TTL_MS });
    return res.json({ items: valid, cached: false });
  } catch (err: any) {
    return res.status(502).json({ error: err?.message || 'Could not load Hacker News feed.', items: [] });
  }
});

app.get('/api/feeds/arxiv', async (_req: Request, res: Response) => {
  const key = 'arxiv';
  const cached = feedCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json({ items: cached.data, cached: true });
  }
  try {
    const apiUrl =
      'https://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.LG+OR+cat:cs.SE&sortBy=submittedDate&sortOrder=descending&max_results=12';
    const resp = await fetchWithTimeout(apiUrl, { headers: { 'User-Agent': 'cs-tech-vault/1.0' } }, 8000);
    if (!resp.ok) throw new Error('arXiv API unavailable');
    const xml = await resp.text();
    const entries = xml.split('<entry>').slice(1);
    const items: FeedItem[] = entries
      .map((entry, idx) => {
        const idRaw = entry.match(/<id>([\s\S]*?)<\/id>/)?.[1] || '';
        const titleRaw = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '';
        const summaryRaw = entry.match(/<summary>([\s\S]*?)<\/summary>/)?.[1] || '';
        const publishedRaw = entry.match(/<published>([\s\S]*?)<\/published>/)?.[1] || '';
        const authors = Array.from(entry.matchAll(/<name>([\s\S]*?)<\/name>/g))
          .slice(0, 3)
          .map((m) => decodeXmlEntities(m[1]));
        const title = decodeXmlEntities(titleRaw);
        if (!title) return null;
        return {
          id: `arxiv-${idx}-${publishedRaw.slice(0, 10)}`,
          title: title.slice(0, 240),
          url: safeHttpUrl(idRaw.trim(), 'https://arxiv.org/list/cs.AI/recent'),
          source: 'arxiv' as const,
          meta: `${authors.join(', ') || 'arXiv Authors'}${publishedRaw ? ` · ${publishedRaw.slice(0, 10)}` : ''}`,
          summary: decodeXmlEntities(summaryRaw).slice(0, 280),
          publishedAt: publishedRaw ? publishedRaw.slice(0, 10) : undefined,
        };
      })
      .filter(Boolean) as FeedItem[];
    feedCache.set(key, { data: items, expiresAt: Date.now() + FEED_TTL_MS });
    return res.json({ items, cached: false });
  } catch (err: any) {
    return res.status(502).json({ error: err?.message || 'Could not load arXiv feed.', items: [] });
  }
});

app.get('/api/feeds/github', async (_req: Request, res: Response) => {
  const key = 'github';
  const cached = feedCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json({ items: cached.data, cached: true });
  }
  try {
    const sinceDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const url = `https://api.github.com/search/repositories?q=created:>${sinceDate}&sort=stars&order=desc&per_page=12`;
    const resp = await fetchWithTimeout(
      url,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'cs-tech-vault/1.0',
        },
      },
      8000
    );
    if (!resp.ok) throw new Error('GitHub API rate limit or unavailable');
    const data = (await resp.json()) as {
      items?: Array<{
        id: number;
        full_name: string;
        html_url: string;
        description: string | null;
        stargazers_count: number;
        language: string | null;
        created_at: string;
      }>;
    };
    const items: FeedItem[] = (data.items || []).map((repo) => ({
      id: `gh-${repo.id}`,
      title: String(repo.full_name || '').slice(0, 180),
      url: safeHttpUrl(repo.html_url, 'https://github.com/trending'),
      source: 'github',
      meta: `${(repo.stargazers_count || 0).toLocaleString()} stars · ${repo.language || 'Multi-lang'} · ${repo.created_at?.slice(0, 10) || ''}`,
      summary: (repo.description || 'Trending open-source repository.').slice(0, 220),
      publishedAt: repo.created_at?.slice(0, 10),
    }));
    feedCache.set(key, { data: items, expiresAt: Date.now() + FEED_TTL_MS });
    return res.json({ items, cached: false });
  } catch (err: any) {
    return res.status(502).json({ error: err?.message || 'Could not load GitHub trending feed.', items: [] });
  }
});

// Gemini Generate Content endpoint
app.post('/api/gemini/generate', async (req: Request, res: Response) => {
  try {
    const { prompt, systemInstruction, temperature } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required.' });
    }

    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured. Please ensure GEMINI_API_KEY is provided in settings.',
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction || 'You are an elite, highly organized personal assistant and productivity strategist for the Nexus Personal Toolbox. Provide structured, insightful, clear, and actionable responses.',
        temperature: typeof temperature === 'number' ? temperature : 0.7,
      },
    });

    return res.json({ text: response.text ?? '' });
  } catch (error: any) {
    console.error('Error generating AI response:', error);
    return res.status(500).json({
      error: error.message || 'Failed to generate response from Gemini API',
    });
  }
});

// Gemini Autonomous Agent Step Execution endpoint
app.post('/api/gemini/agent-run', async (req: Request, res: Response) => {
  try {
    const { agentType, task, currentPlan, history } = req.body;
    if (!task) {
      return res.status(400).json({ error: 'Task description is required.' });
    }

    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured. Please ensure GEMINI_API_KEY is provided in settings.',
      });
    }

    const agentPrompt = `
You are acting as an Autonomous AI Agent: "${agentType || 'General Problem Solver'}".
Your goal is to execute the user's objective: "${task}".

Current State Context:
${JSON.stringify({ currentPlan, history }, null, 2)}

Provide your response in raw JSON format with the following structure:
{
  "thought": "Your internal chain-of-thought analysis of what has been accomplished and what to do next",
  "stepNumber": 1,
  "action": "Description of the concrete action taken in this step",
  "result": "The tangible output, breakdown, report, or synthesized result for this step",
  "nextStepSuggestion": "What the user or agent should execute next (or null if finished)",
  "isComplete": true/false
}
Do not wrap in markdown quotes if possible, output valid JSON.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: agentPrompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    let resultJson;
    try {
      resultJson = JSON.parse(response.text?.trim() || '{}');
    } catch {
      resultJson = {
        thought: 'Completed processing step.',
        stepNumber: 1,
        action: 'Analyzed request and synthesized answer',
        result: response.text,
        nextStepSuggestion: null,
        isComplete: true,
      };
    }

    return res.json(resultJson);
  } catch (error: any) {
    console.error('Error in agent execution:', error);
    return res.status(500).json({
      error: error.message || 'Agent execution failed',
    });
  }
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Vite 8's /@vite/client calls transport.connect() even when hmr/ws are false,
    // which triggers a WebSocket error in environments without a WS proxy.
    app.get('/@vite/client', async (_req: Request, res: Response, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          return next();
        }
        const patched = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket disabled */'
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        return res.send(patched);
      } catch {
        return next();
      }
    });

    app.use(vite.middlewares);
  }

  app.listen(PORT, () => {
    console.log(`Nexus Personal Toolbox server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
