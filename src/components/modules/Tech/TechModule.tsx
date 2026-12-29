import React, { useState, useMemo } from 'react';
import {
  TerminalSquare,
  Copy,
  Check,
  FileCode,
  Search,
  Key,
  Clock,
  Send,
  Palette,
  AlertCircle,
  Sparkles,
  RotateCw,
} from 'lucide-react';

export const TechModule: React.FC = () => {
  const [activeTool, setActiveTool] = useState<
    'json' | 'regex' | 'base64' | 'uuid' | 'cron' | 'curl' | 'css'
  >('json');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // --- JSON Tool State ---
  const [jsonInput, setJsonInput] = useState(`{
  "system": "nexus-os",
  "version": 1.2,
  "status": "operational",
  "modules": ["scheduling", "knowledge", "research", "tech", "agents"]
}`);
  const [jsonError, setJsonError] = useState<string | null>(null);

  const handleFormatJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed, null, 2));
      setJsonError(null);
    } catch (e: any) {
      setJsonError(e.message);
    }
  };

  const handleMinifyJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed));
      setJsonError(null);
    } catch (e: any) {
      setJsonError(e.message);
    }
  };

  // --- Regex Tool State ---
  const [regexPattern, setRegexPattern] = useState(
    '([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})'
  );
  const [regexFlags, setRegexFlags] = useState('g');
  const [regexTestStr, setRegexTestStr] = useState(
    'Contact developer at lead@nexustoolbox.dev or support@company.org for technical inquiries.'
  );

  const regexMatches = useMemo(() => {
    try {
      if (!regexPattern) return [];
      const re = new RegExp(regexPattern, regexFlags);
      const matches: { text: string; index: number; groups: string[] }[] = [];
      let m;
      if (regexFlags.includes('g')) {
        while ((m = re.exec(regexTestStr)) !== null) {
          matches.push({
            text: m[0],
            index: m.index,
            groups: m.slice(1),
          });
          if (m.index === re.lastIndex) re.lastIndex++;
        }
      } else {
        m = re.exec(regexTestStr);
        if (m) {
          matches.push({ text: m[0], index: m.index, groups: m.slice(1) });
        }
      }
      return matches;
    } catch {
      return [];
    }
  }, [regexPattern, regexFlags, regexTestStr]);

  // --- Base64 / URL State ---
  const [codecInput, setCodecInput] = useState('Hello Nexus Operating System 2026!');
  const [codecOutput, setCodecOutput] = useState('');
  const [codecMode, setCodecMode] = useState<'b64-encode' | 'b64-decode' | 'url-encode' | 'url-decode'>('b64-encode');

  const runCodec = (mode: typeof codecMode, val: string) => {
    setCodecMode(mode);
    try {
      if (mode === 'b64-encode') setCodecOutput(btoa(val));
      if (mode === 'b64-decode') setCodecOutput(atob(val));
      if (mode === 'url-encode') setCodecOutput(encodeURIComponent(val));
      if (mode === 'url-decode') setCodecOutput(decodeURIComponent(val));
    } catch (err: any) {
      setCodecOutput(`[Error]: ${err.message}`);
    }
  };

  // --- UUID / Timestamp State ---
  const [uuids, setUuids] = useState<string[]>([
    'a3b890f1-482a-43cf-b59e-e8b4e723910c',
    '89d71c42-0f18-4a92-bf31-9c60e73e91aa',
    '342fa71e-98b3-4627-8ea3-630fbc021489',
  ]);
  const generateUuids = (count = 3) => {
    const list: string[] = [];
    for (let i = 0; i < count; i++) {
      list.push(crypto.randomUUID());
    }
    setUuids(list);
  };

  // --- Cron Explainer State ---
  const [cronExpr, setCronExpr] = useState('*/15 9-17 * * 1-5');

  const cronExplanation = useMemo(() => {
    const parts = cronExpr.trim().split(/\s+/);
    if (parts.length !== 5) return 'Invalid 5-field cron syntax (min hour day month weekday)';
    const [min, hour, dom, mon, dow] = parts;
    return `Executes at minute ${min}, during hours ${hour}, on day-of-month ${dom}, during month ${mon}, on day-of-week ${dow}.`;
  }, [cronExpr]);

  // --- Curl Builder State ---
  const [curlMethod, setCurlMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('POST');
  const [curlUrl, setCurlUrl] = useState('https://api.example.com/v1/vault/sync');
  const [curlHeader, setCurlHeader] = useState('Authorization: Bearer <TOKEN>\nContent-Type: application/json');
  const [curlBody, setCurlBody] = useState('{\n  "batchId": "b-9021",\n  "status": "ready"\n}');

  const generatedCurl = useMemo(() => {
    const headerFlags = curlHeader
      .split('\n')
      .map((h) => h.trim())
      .filter(Boolean)
      .map((h) => `-H "${h}"`)
      .join(' ');
    const bodyFlag = curlMethod !== 'GET' && curlBody ? `-d '${curlBody.replace(/\n/g, '')}'` : '';
    return `curl -X ${curlMethod} "${curlUrl}" ${headerFlags} ${bodyFlag}`.trim();
  }, [curlMethod, curlUrl, curlHeader, curlBody]);

  // --- CSS Box Shadow / Color State ---
  const [shadowX, setShadowX] = useState(0);
  const [shadowY, setShadowY] = useState(10);
  const [shadowBlur, setShadowBlur] = useState(25);
  const [shadowSpread, setShadowSpread] = useState(-5);
  const [shadowColor, setShadowColor] = useState('rgba(0, 0, 0, 0.4)');
  const [accentColor, setAccentColor] = useState('#10b981');

  const computedBoxShadow = `${shadowX}px ${shadowY}px ${shadowBlur}px ${shadowSpread}px ${shadowColor}`;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Bar */}
      <div>
        <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
          <TerminalSquare className="w-5 h-5 text-purple-400" />
          Developer & Tech Utilities
        </h2>
        <p className="text-xs text-zinc-400 mt-0.5">
          Local, high-speed engineering tools for data formatting, regex debugging, cryptography, and network scripting.
        </p>
      </div>

      {/* Utilities Tab Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-zinc-800 text-xs">
        {[
          { id: 'json', label: 'JSON Formatter', icon: FileCode },
          { id: 'regex', label: 'Regex Playground', icon: Search },
          { id: 'base64', label: 'Base64 & URL Codec', icon: Key },
          { id: 'uuid', label: 'UUID & Timestamp', icon: RotateCw },
          { id: 'cron', label: 'Cron Explainer', icon: Clock },
          { id: 'curl', label: 'cURL Builder', icon: Send },
          { id: 'css', label: 'CSS & Colors', icon: Palette },
        ].map((tool) => {
          const Icon = tool.icon;
          const isActive = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id as any)}
              className={`flex items-center gap-2 px-3 py-2 rounded-t-lg font-medium transition-colors cursor-pointer shrink-0 border-b-2 ${
                isActive
                  ? 'border-purple-500 text-purple-400 bg-zinc-900/60'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/30'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tool Container */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-6 min-h-[480px]">
        {/* 1. JSON FORMATTER */}
        {activeTool === 'json' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-300">
                JSON Validator, Prettifier & Minifier
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleFormatJson}
                  className="px-3 py-1.5 bg-purple-950/40 border border-purple-800/60 hover:bg-purple-900/50 text-purple-300 text-xs font-medium rounded-lg cursor-pointer"
                >
                  Prettify (Indent 2)
                </button>
                <button
                  onClick={handleMinifyJson}
                  className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium rounded-lg cursor-pointer"
                >
                  Minify
                </button>
                <button
                  onClick={() => copyText(jsonInput, 'json')}
                  className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium rounded-lg cursor-pointer flex items-center gap-1"
                >
                  {copiedKey === 'json' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  Copy
                </button>
              </div>
            </div>

            {jsonError && (
              <div className="p-3 bg-rose-950/40 border border-rose-800/60 rounded-lg text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>JSON Syntax Error: {jsonError}</span>
              </div>
            )}

            <textarea
              value={jsonInput}
              onChange={(e) => {
                setJsonInput(e.target.value);
                setJsonError(null);
              }}
              rows={16}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-4 font-mono text-xs text-zinc-200 leading-relaxed focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>
        )}

        {/* 2. REGEX PLAYGROUND */}
        {activeTool === 'regex' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-3">
                <label className="block text-xs text-zinc-400 mb-1">Regular Expression Pattern</label>
                <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-purple-300">
                  <span className="text-zinc-500 mr-1">/</span>
                  <input
                    type="text"
                    value={regexPattern}
                    onChange={(e) => setRegexPattern(e.target.value)}
                    className="w-full bg-transparent focus:outline-none text-zinc-100"
                    placeholder="Enter regex pattern..."
                  />
                  <span className="text-zinc-500 ml-1">/</span>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Flags</label>
                <input
                  type="text"
                  value={regexFlags}
                  onChange={(e) => setRegexFlags(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-zinc-100 focus:outline-none"
                  placeholder="g, i, m"
                />
              </div>
            </div>

            {/* Quick Templates */}
            <div className="flex items-center gap-2 text-[11px] text-zinc-400 overflow-x-auto pb-1">
              <span>Quick Patterns:</span>
              <button
                onClick={() => {
                  setRegexPattern('([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})');
                  setRegexFlags('g');
                }}
                className="hover:text-purple-400 cursor-pointer"
              >
                Email
              </button>
              <span>·</span>
              <button
                onClick={() => {
                  setRegexPattern('https?:\\/\\/[\\w\\-\\.]+(?::[0-9]+)?(?:\\/[\\w\\-._~:/?#[\\]@!$&\'()*+,;=]*)?');
                  setRegexFlags('gi');
                }}
                className="hover:text-purple-400 cursor-pointer"
              >
                URL
              </button>
              <span>·</span>
              <button
                onClick={() => {
                  setRegexPattern('\\b(?:[0-9]{1,3}\\.){3}[0-9]{1,3}\\b');
                  setRegexFlags('g');
                }}
                className="hover:text-purple-400 cursor-pointer"
              >
                IPv4
              </button>
              <span>·</span>
              <button
                onClick={() => {
                  setRegexPattern('[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}');
                  setRegexFlags('gi');
                }}
                className="hover:text-purple-400 cursor-pointer"
              >
                UUID
              </button>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Test String</label>
              <textarea
                value={regexTestStr}
                onChange={(e) => setRegexTestStr(e.target.value)}
                rows={4}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 font-mono text-xs text-zinc-200 focus:outline-none resize-none"
              />
            </div>

            {/* Results Match Count */}
            <div>
              <div className="text-xs font-semibold text-zinc-300 mb-2 flex items-center justify-between">
                <span>Matches Found: {regexMatches.length}</span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {regexMatches.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 bg-zinc-950 border border-zinc-800/80 rounded-lg flex items-center justify-between text-xs font-mono"
                  >
                    <div>
                      <span className="text-purple-400 font-semibold">{m.text}</span>
                      <span className="text-zinc-500 text-[10px] ml-2">Index: {m.index}</span>
                      {m.groups.length > 0 && (
                        <div className="text-[10px] text-zinc-400 mt-0.5">
                          Groups: [{m.groups.join(', ')}]
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. BASE64 & URL CODEC */}
        {activeTool === 'base64' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => runCodec('b64-encode', codecInput)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                  codecMode === 'b64-encode'
                    ? 'bg-purple-950/40 border border-purple-800 text-purple-300'
                    : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                Base64 Encode
              </button>
              <button
                onClick={() => runCodec('b64-decode', codecInput)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                  codecMode === 'b64-decode'
                    ? 'bg-purple-950/40 border border-purple-800 text-purple-300'
                    : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                Base64 Decode
              </button>
              <button
                onClick={() => runCodec('url-encode', codecInput)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                  codecMode === 'url-encode'
                    ? 'bg-purple-950/40 border border-purple-800 text-purple-300'
                    : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                URL Encode
              </button>
              <button
                onClick={() => runCodec('url-decode', codecInput)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                  codecMode === 'url-decode'
                    ? 'bg-purple-950/40 border border-purple-800 text-purple-300'
                    : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                URL Decode
              </button>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Input Text</label>
              <textarea
                value={codecInput}
                onChange={(e) => {
                  setCodecInput(e.target.value);
                  runCodec(codecMode, e.target.value);
                }}
                rows={5}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 font-mono text-xs text-zinc-200 focus:outline-none resize-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-zinc-400">Processed Output</label>
                <button
                  onClick={() => copyText(codecOutput, 'codec')}
                  className="text-xs text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === 'codec' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  Copy Output
                </button>
              </div>
              <textarea
                value={codecOutput || btoa(codecInput)}
                readOnly
                rows={5}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 font-mono text-xs text-purple-300 focus:outline-none resize-none"
              />
            </div>
          </div>
        )}

        {/* 4. UUID & TIMESTAMP GENERATOR */}
        {activeTool === 'uuid' && (
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-300">
                  UUID v4 Generator (RFC 4122)
                </span>
                <button
                  onClick={() => generateUuids(5)}
                  className="px-3 py-1.5 bg-purple-950/40 border border-purple-800 text-purple-300 text-xs font-medium rounded-lg cursor-pointer flex items-center gap-1"
                >
                  <RotateCw className="w-3 h-3" /> Generate 5 New
                </button>
              </div>

              <div className="space-y-2">
                {uuids.map((id, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg flex items-center justify-between font-mono text-xs text-purple-300"
                  >
                    <span>{id}</span>
                    <button
                      onClick={() => copyText(id, id)}
                      className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
                      title="Copy UUID"
                    >
                      {copiedKey === id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Current Epoch Timestamps */}
            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-2">
              <span className="text-xs font-semibold text-zinc-300">
                Live Unix Timestamp Reference
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-2.5 bg-zinc-900 rounded-lg border border-zinc-800/80">
                  <div className="text-[10px] text-zinc-500">Epoch Seconds</div>
                  <div className="text-zinc-200 mt-1">{Math.floor(Date.now() / 1000)}</div>
                </div>
                <div className="p-2.5 bg-zinc-900 rounded-lg border border-zinc-800/80">
                  <div className="text-[10px] text-zinc-500">ISO 8601 UTC</div>
                  <div className="text-zinc-200 mt-1">{new Date().toISOString()}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. CRON EXPLAINER */}
        {activeTool === 'cron' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Enter 5-Field Cron Expression (Minute Hour Day-of-Month Month Day-of-Week)
              </label>
              <input
                type="text"
                value={cronExpr}
                onChange={(e) => setCronExpr(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs font-mono text-purple-300 focus:outline-none focus:border-purple-500"
                placeholder="*/15 * * * *"
              />
            </div>

            {/* Plain English Translation */}
            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
              <div className="text-[10px] uppercase font-mono text-zinc-400 mb-1">
                Humanized Schedule Interpretation:
              </div>
              <div className="text-xs text-zinc-200 leading-relaxed font-medium">
                {cronExplanation}
              </div>
            </div>

            {/* Predefined Presets */}
            <div className="text-xs text-zinc-400 space-y-2 pt-2">
              <span className="font-semibold text-zinc-300">Quick Cron Presets:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { label: 'Every 15 minutes', expr: '*/15 * * * *' },
                  { label: 'Every hour at :00', expr: '0 * * * *' },
                  { label: 'Every midnight (00:00)', expr: '0 0 * * *' },
                  { label: 'Every weekday morning at 08:30', expr: '30 8 * * 1-5' },
                ].map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCronExpr(p.expr)}
                    className="p-2 bg-zinc-950 border border-zinc-800/80 hover:border-zinc-700 rounded-lg text-left cursor-pointer flex justify-between text-xs"
                  >
                    <span>{p.label}</span>
                    <span className="font-mono text-purple-400">{p.expr}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 6. CURL BUILDER */}
        {activeTool === 'curl' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">HTTP Method</label>
                <select
                  value={curlMethod}
                  onChange={(e: any) => setCurlMethod(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs text-zinc-100 focus:outline-none"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs text-zinc-400 mb-1">Endpoint URL</label>
                <input
                  type="text"
                  value={curlUrl}
                  onChange={(e) => setCurlUrl(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs text-zinc-100 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Headers (one per line)</label>
              <textarea
                value={curlHeader}
                onChange={(e) => setCurlHeader(e.target.value)}
                rows={2}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono text-xs text-zinc-200 focus:outline-none resize-none"
              />
            </div>

            {curlMethod !== 'GET' && (
              <div>
                <label className="block text-xs text-zinc-400 mb-1">JSON Request Body</label>
                <textarea
                  value={curlBody}
                  onChange={(e) => setCurlBody(e.target.value)}
                  rows={3}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 font-mono text-xs text-zinc-200 focus:outline-none resize-none"
                />
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-zinc-400">Generated cURL Command</label>
                <button
                  onClick={() => copyText(generatedCurl, 'curl')}
                  className="text-xs text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === 'curl' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  Copy cURL
                </button>
              </div>
              <pre className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg font-mono text-xs text-purple-300 overflow-x-auto whitespace-pre-wrap">
                {generatedCurl}
              </pre>
            </div>
          </div>
        )}

        {/* 7. CSS & COLORS */}
        {activeTool === 'css' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-4">
                <span className="text-xs font-semibold text-zinc-300 block">
                  CSS Box Shadow Builder
                </span>
                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between text-zinc-400 mb-1">
                      <span>Horizontal Offset: {shadowX}px</span>
                    </div>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      value={shadowX}
                      onChange={(e) => setShadowX(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-zinc-400 mb-1">
                      <span>Vertical Offset: {shadowY}px</span>
                    </div>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      value={shadowY}
                      onChange={(e) => setShadowY(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-zinc-400 mb-1">
                      <span>Blur Radius: {shadowBlur}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={80}
                      value={shadowBlur}
                      onChange={(e) => setShadowBlur(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg font-mono text-xs text-purple-300 flex items-center justify-between">
                  <span>box-shadow: {computedBoxShadow};</span>
                  <button
                    onClick={() => copyText(`box-shadow: ${computedBoxShadow};`, 'shadow')}
                    className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
                  >
                    {copiedKey === 'shadow' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              {/* Interactive Visual Preview Box */}
              <div className="p-8 bg-zinc-950 border border-zinc-800 rounded-2xl flex items-center justify-center min-h-[220px]">
                <div
                  className="w-36 h-36 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-medium text-zinc-400 transition-all"
                  style={{
                    boxShadow: computedBoxShadow,
                  }}
                >
                  Live Shadow Box
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
