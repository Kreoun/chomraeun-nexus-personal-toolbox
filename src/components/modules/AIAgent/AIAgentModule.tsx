import React, { useState } from 'react';
import {
  Bot,
  Play,
  RotateCw,
  CheckCircle,
  Clock,
  ArrowRight,
  Download,
  Trash2,
  Sparkles,
  Layers,
  Check,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { AgentRun, AgentStep } from '../../../types';
import { aiService } from '../../../services/ai';
import { storageService } from '../../../services/storage';

interface AIAgentModuleProps {
  agentHistory: AgentRun[];
  onSaveAgentRun: (run: AgentRun) => void;
  onClearHistory: () => void;
}

const AGENT_PRESETS = [
  {
    type: 'Deep Research Analyst',
    icon: '🧠',
    description: 'Decomposes ambiguous technical inquiries into structured research matrix and verification steps.',
    defaultTask: 'Formulate a research and evaluation matrix for deploying local LLMs with speculative decoding on resource-constrained servers.',
  },
  {
    type: 'Executive Schedule & Focus Optimizer',
    icon: '⏱️',
    description: 'Audits daily calendar demands and structures 90-minute deep work blocks aligned with circadian peaks.',
    defaultTask: 'Design a 5-day hyper-focused sprint schedule with 4 hours daily uninterrupted deep work, mobility, and zero context switching.',
  },
  {
    type: 'Tech Architect & Code Auditor',
    icon: '💻',
    description: 'Produces system architecture specs, decoupled data models, and resilience failure matrices.',
    defaultTask: 'Design an event-driven architecture for a distributed personal sync engine with offline-first indexedDB storage and server reconciliation.',
  },
  {
    type: 'Personal Wealth & Budget Strategist',
    icon: '💰',
    description: 'Analyzes income-to-expense ratios, trims recurring overhead, and builds investment allocation models.',
    defaultTask: 'Create an aggressive 12-month wealth accumulation plan to increase savings rate from 35% to 55% while maintaining health investments.',
  },
  {
    type: 'Atomic Habit & Routine Coach',
    icon: '🎯',
    description: 'Constructs habit loops, environmental cues, and friction-reducing protocols for lifelong consistency.',
    defaultTask: 'Build an atomic habit loop for reading 30 pages every evening with a frictionless cue, environment design, and 2-minute rule start.',
  },
];

export const AIAgentModule: React.FC<AIAgentModuleProps> = ({
  agentHistory,
  onSaveAgentRun,
  onClearHistory,
}) => {
  const [selectedPreset, setSelectedPreset] = useState(AGENT_PRESETS[0]);
  const [taskInput, setTaskInput] = useState(AGENT_PRESETS[0].defaultTask);
  const [currentRun, setCurrentRun] = useState<AgentRun | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  // Execute Step
  const handleExecuteNextStep = async () => {
    if (!taskInput.trim() || isRunning) return;

    let active = currentRun;
    if (!active) {
      active = {
        id: `run-${Date.now()}`,
        agentType: selectedPreset.type,
        task: taskInput.trim(),
        status: 'running',
        steps: [],
        startedAt: new Date().toISOString(),
      };
      setCurrentRun(active);
    }

    setIsRunning(true);

    try {
      const stepResponse = await aiService.runAgentStep({
        agentType: active.agentType,
        task: active.task,
        currentPlan: active.steps.map((s) => `Step ${s.stepNumber}: ${s.action}`).join('\n'),
        history: active.steps,
      });

      const newStep: AgentStep = {
        stepNumber: active.steps.length + 1,
        thought: stepResponse.thought,
        action: stepResponse.action,
        result: stepResponse.result,
        timestamp: new Date().toLocaleTimeString(),
        isComplete: stepResponse.isComplete,
      };

      const updatedRun: AgentRun = {
        ...active,
        status: stepResponse.isComplete ? 'completed' : 'running',
        steps: [...active.steps, newStep],
        finishedAt: stepResponse.isComplete ? new Date().toISOString() : undefined,
      };

      setCurrentRun(updatedRun);
      onSaveAgentRun(updatedRun);
    } catch (err: any) {
      alert('Agent run encountered error: ' + err.message);
    } finally {
      setIsRunning(false);
    }
  };

  // Reset / New Run
  const handleNewRun = () => {
    setCurrentRun(null);
  };

  // Export Transcript
  const handleExportTranscript = () => {
    if (!currentRun) return;
    const transcript = `# Autonomous Agent Execution Transcript: ${currentRun.agentType}
**Task:** ${currentRun.task}
**Started:** ${currentRun.startedAt}
**Status:** ${currentRun.status}

${currentRun.steps
  .map(
    (s) => `### Step ${s.stepNumber}: ${s.action}
*Agent Thought:* ${s.thought}

**Tangible Output / Artifact:**
${s.result}
`
  )
  .join('\n\n---\n\n')}
`;

    storageService.downloadText(
      transcript,
      `agent_run_${currentRun.agentType.toLowerCase().replace(/\s+/g, '_')}.md`,
      'text/markdown'
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-400" />
            Autonomous AI Agents
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Multi-step reasoning agents with transparent thought loops, action planning, and artifact outputs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {currentRun && (
            <button
              onClick={handleExportTranscript}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              Export Transcript (.md)
            </button>
          )}
          <button
            onClick={handleNewRun}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5 text-zinc-400" />
            New Agent Run
          </button>
        </div>
      </div>

      {/* Preset Agent Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {AGENT_PRESETS.map((preset) => {
          const isSelected = selectedPreset.type === preset.type;
          return (
            <button
              key={preset.type}
              onClick={() => {
                setSelectedPreset(preset);
                setTaskInput(preset.defaultTask);
              }}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-zinc-900 border-indigo-500/80 shadow-md ring-1 ring-indigo-500/30'
                  : 'bg-zinc-950/60 border-zinc-900 hover:bg-zinc-900/60 hover:border-zinc-800'
              }`}
            >
              <div>
                <div className="text-lg mb-1">{preset.icon}</div>
                <div className="text-xs font-semibold text-zinc-100">{preset.type}</div>
                <p className="text-[11px] text-zinc-500 mt-1 line-clamp-2 leading-relaxed">
                  {preset.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Task Objective Configuration */}
      <div className="p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-4">
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1">
            Agent Goal & Execution Objective ({selectedPreset.type})
          </label>
          <textarea
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            rows={2}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 resize-none font-sans"
            placeholder="Describe the high-level objective for this autonomous agent to break down and execute..."
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="text-[11px] text-zinc-500 flex items-center gap-2">
            <span>Autonomous engine: Gemini 3.8 Flash</span>
            <span>·</span>
            <span>Step-by-step verifiable action loop</span>
          </div>

          <button
            onClick={handleExecuteNextStep}
            disabled={isRunning || !taskInput.trim()}
            className="flex items-center gap-2 px-5 py-2 text-xs font-semibold text-zinc-950 bg-indigo-400 hover:bg-indigo-300 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Executing Step...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                {currentRun?.steps.length ? 'Run Next Step' : 'Launch Agent'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Execution Timeline */}
      {currentRun && currentRun.steps.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              Agent Execution Steps ({currentRun.steps.length})
            </h3>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400">
              Status: {currentRun.status.toUpperCase()}
            </span>
          </div>

          <div className="space-y-4">
            {currentRun.steps.map((step) => (
              <div
                key={step.stepNumber}
                className="p-5 bg-zinc-900/70 border border-zinc-800 rounded-xl space-y-3"
              >
                {/* Step Header */}
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-indigo-950 border border-indigo-800 text-indigo-400 text-xs font-mono font-bold flex items-center justify-center">
                      {step.stepNumber}
                    </span>
                    <span className="text-xs font-semibold text-zinc-100">
                      {step.action}
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {step.timestamp}
                  </span>
                </div>

                {/* Agent Internal Thought */}
                <div className="p-3 bg-zinc-950 border border-zinc-800/80 rounded-lg">
                  <div className="text-[10px] font-mono uppercase text-indigo-400 mb-1 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Agent Internal Chain-of-Thought:
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed font-sans italic">
                    "{step.thought}"
                  </p>
                </div>

                {/* Tangible Result / Artifact */}
                <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-lg">
                  <div className="text-[10px] font-mono uppercase text-zinc-400 mb-2">
                    Tangible Output Artifact:
                  </div>
                  <div className="text-xs text-zinc-200 leading-relaxed font-sans whitespace-pre-wrap">
                    {step.result}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
