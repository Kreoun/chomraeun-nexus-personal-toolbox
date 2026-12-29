import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Loader2,
  Copy,
  Check,
  BookPlus,
  Download,
  Trash2,
  Bot,
  User,
  Sliders,
} from 'lucide-react';
import { AIChatMessage, Note } from '../../../types';
import { aiService } from '../../../services/ai';
import { storageService } from '../../../services/storage';

interface AIModuleProps {
  onSaveToNotes: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  initialPrompt?: string;
}

export const AIModule: React.FC<AIModuleProps> = ({ onSaveToNotes, initialPrompt }) => {
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'msg-1',
      role: 'assistant',
      content:
        'Welcome to your Personal AI Studio. I am connected via Gemini 3.8 Flash. How can I assist your schedule, engineering research, or knowledge synthesis today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState(initialPrompt || '');

  useEffect(() => {
    if (initialPrompt) setInputPrompt(initialPrompt);
  }, [initialPrompt]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [systemPersona, setSystemPersona] = useState(
    'You are an elite, highly organized personal assistant and productivity strategist for the Nexus Personal Toolbox. Provide structured, insightful, clear, and actionable responses.'
  );
  const [temperature, setTemperature] = useState(0.7);

  const handleSendMessage = async (textToSend?: string) => {
    const prompt = (textToSend || inputPrompt).trim();
    if (!prompt || isLoading) return;

    const userMessage: AIChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const responseText = await aiService.generateText(prompt, systemPersona, temperature);
      const assistantMessage: AIChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      const errorMessage: AIChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: `Error: ${err.message || 'Failed to generate response'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const saveMessageToWiki = (content: string) => {
    onSaveToNotes({
      title: `AI Synthesis: ${content.slice(0, 32).trim()}...`,
      category: 'AI Knowledge',
      folder: 'AI Research',
      tags: ['gemini', 'synthesis', 'ai-generated'],
      content: `# AI Synthesis\n\n${content}`,
      pinned: false,
    });
    alert('Output successfully saved to Knowledge Wiki Notes!');
  };

  const handleExportChat = () => {
    const transcript = messages
      .map((m) => `[${m.timestamp}] ${m.role.toUpperCase()}:\n${m.content}\n`)
      .join('\n---\n\n');
    storageService.downloadText(
      transcript,
      `nexus_ai_chat_${new Date().toISOString().split('T')[0]}.txt`
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            AI Studio & Prompt Lab
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Direct server-side Gemini 3.8 Flash intelligence for deep reasoning, writing, and code audits.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportChat}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Download conversation transcript"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            Export Chat
          </button>
          <button
            onClick={() => setMessages([])}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-rose-400 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Clear message history"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Quick Prompt Presets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {[
          {
            title: 'Summarize & Extract Tasks',
            prompt: 'Please analyze the following text, extract the 3 critical insights, and list concrete actionable next steps with owners and deadlines:',
          },
          {
            title: 'System Architecture Audit',
            prompt: 'Act as a Principal Software Architect. Review this technical requirement and formulate a resilient, low-latency, modular architecture spec:',
          },
          {
            title: 'Optimize Daily Routine',
            prompt: 'Given a heavy workday with 4 hours of coding and 2 meetings, design an optimal 90-minute ultradian time-block schedule incorporating breaks and workout:',
          },
          {
            title: 'Critical Devil’s Advocate',
            prompt: 'Critique this strategy ruthlessly. Point out the top 3 hidden failure modes, edge cases, and unintended consequences:',
          },
        ].map((preset, idx) => (
          <button
            key={idx}
            onClick={() => {
              setInputPrompt(preset.prompt + '\n\n');
            }}
            className="p-3 bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800/80 hover:border-zinc-700 rounded-xl text-left cursor-pointer transition-colors group"
          >
            <div className="text-xs font-semibold text-zinc-200 group-hover:text-emerald-400 transition-colors">
              {preset.title}
            </div>
            <div className="text-[11px] text-zinc-500 mt-1 line-clamp-2">
              {preset.prompt}
            </div>
          </button>
        ))}
      </div>

      {/* Chat Display Box */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl flex flex-col min-h-[500px] overflow-hidden">
        {/* Messages Stream */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[550px]">
          {messages.map((m) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={m.id}
                className={`flex gap-3 max-w-3xl ${
                  isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                    isUser
                      ? 'bg-sky-950 border border-sky-800/80 text-sky-400'
                      : 'bg-emerald-950 border border-emerald-800/80 text-emerald-400'
                  }`}
                >
                  {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                </div>

                <div
                  className={`p-4 rounded-2xl text-xs leading-relaxed space-y-2 ${
                    isUser
                      ? 'bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-tr-none'
                      : 'bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-tl-none'
                  }`}
                >
                  <div className="whitespace-pre-wrap font-sans">{m.content}</div>

                  {!isUser && (
                    <div className="pt-2 border-t border-zinc-800/80 flex items-center gap-3 text-[11px] text-zinc-500">
                      <span>{m.timestamp}</span>
                      <span>·</span>
                      <button
                        onClick={() => copyMessage(m.id, m.content)}
                        className="hover:text-zinc-300 flex items-center gap-1 cursor-pointer"
                      >
                        {copiedId === m.id ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        Copy
                      </button>
                      <span>·</span>
                      <button
                        onClick={() => saveMessageToWiki(m.content)}
                        className="hover:text-emerald-400 flex items-center gap-1 cursor-pointer"
                      >
                        <BookPlus className="w-3 h-3" />
                        Save to Wiki
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3 max-w-xl mr-auto">
              <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-800/80 text-emerald-400 flex items-center justify-center text-xs">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl rounded-tl-none flex items-center gap-2 text-xs text-zinc-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                <span>Gemini 3.8 Flash is reasoning...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-950/80">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <textarea
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              rows={2}
              placeholder="Ask anything or request technical analysis... (Press Enter to send)"
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 resize-none"
            />
            <button
              type="submit"
              disabled={isLoading || !inputPrompt.trim()}
              className="h-11 px-4 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 text-zinc-950 font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
