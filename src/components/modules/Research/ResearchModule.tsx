import React, { useState, useRef } from 'react';
import {
  Compass,
  Plus,
  BookOpen,
  Link as LinkIcon,
  Sparkles,
  Download,
  Upload,
  CheckCircle,
  Clock,
  Trash2,
  FileText,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { ResearchProject, ResearchSource } from '../../../types';
import { storageService } from '../../../services/storage';
import { aiService } from '../../../services/ai';

interface ResearchModuleProps {
  projects: ResearchProject[];
  onAddProject: (project: Omit<ResearchProject, 'id' | 'updatedAt'>) => void;
  onUpdateProject: (project: ResearchProject) => void;
  onDeleteProject: (id: string) => void;
  onImportProjects: (projects: ResearchProject[]) => void;
}

export const ResearchModule: React.FC<ResearchModuleProps> = ({
  projects,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onImportProjects,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [showAddSourceModal, setShowAddSourceModal] = useState(false);

  // New Project Form
  const [newTitle, setNewTitle] = useState('');
  const [newHypothesis, setNewHypothesis] = useState('');
  const [newTags, setNewTags] = useState('ai, systems, architecture');

  // New Source Form
  const [srcTitle, setSrcTitle] = useState('');
  const [srcAuthor, setSrcAuthor] = useState('');
  const [srcYear, setSrcYear] = useState('2026');
  const [srcUrl, setSrcUrl] = useState('');
  const [srcType, setSrcType] = useState<ResearchSource['citationType']>('paper');
  const [srcNotes, setSrcNotes] = useState('');

  // Finding input
  const [newFindingText, setNewFindingText] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeProject = projects.find((p) => p.id === selectedProjectId) || projects[0];

  // Add Source to active project
  const handleAddSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !srcTitle.trim()) return;

    const newSource: ResearchSource = {
      id: `src-${Date.now()}`,
      title: srcTitle.trim(),
      author: srcAuthor.trim() || undefined,
      year: srcYear.trim() || undefined,
      url: srcUrl.trim() || undefined,
      citationType: srcType,
      keyNotes: srcNotes.trim(),
    };

    onUpdateProject({
      ...activeProject,
      sources: [...activeProject.sources, newSource],
      updatedAt: new Date().toISOString().split('T')[0],
    });

    setSrcTitle('');
    setSrcAuthor('');
    setSrcUrl('');
    setSrcNotes('');
    setShowAddSourceModal(false);
  };

  // Add Finding
  const handleAddFinding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !newFindingText.trim()) return;

    onUpdateProject({
      ...activeProject,
      findings: [...activeProject.findings, newFindingText.trim()],
      updatedAt: new Date().toISOString().split('T')[0],
    });

    setNewFindingText('');
  };

  // Delete Finding
  const handleDeleteFinding = (idx: number) => {
    if (!activeProject) return;
    const updated = [...activeProject.findings];
    updated.splice(idx, 1);
    onUpdateProject({
      ...activeProject,
      findings: updated,
      updatedAt: new Date().toISOString().split('T')[0],
    });
  };

  // AI Synthesis via Gemini
  const handleAISynthesize = async () => {
    if (!activeProject) return;
    setIsSynthesizing(true);

    const prompt = `
You are a Lead Research Scientist and Technical Synthesizer.
Analyze the following research project and write an executive Research Brief & Literature Synthesis.

Project Title: "${activeProject.title}"
Core Hypothesis: "${activeProject.hypothesis}"

Sources:
${activeProject.sources.map((s) => `- [${s.citationType.toUpperCase()}] ${s.title} (${s.author || 'Unknown'}, ${s.year || 'N/A'}): ${s.keyNotes}`).join('\n')}

Empirical Findings:
${activeProject.findings.map((f, i) => `${i + 1}. ${f}`).join('\n')}

Format your response as a high-density, rigorous research report with:
1. Executive Summary & Verification of Hypothesis
2. Cross-Source Convergence & Discrepancies
3. Concrete Implementation Directives
4. Remaining Unknowns & Next Test Vectors
`;

    try {
      const summary = await aiService.generateText(prompt);
      onUpdateProject({
        ...activeProject,
        summaryReport: summary,
        status: 'synthesizing',
        updatedAt: new Date().toISOString().split('T')[0],
      });
    } catch (err: any) {
      alert('Synthesis error: ' + err.message);
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Export Report as Markdown
  const handleExportReport = () => {
    if (!activeProject) return;
    const md = `# Research Brief: ${activeProject.title}
**Hypothesis:** ${activeProject.hypothesis}
**Status:** ${activeProject.status}
**Updated:** ${activeProject.updatedAt}

## Sources & Literature
${activeProject.sources
  .map(
    (s) =>
      `- **${s.title}** (${s.author || 'Unknown'}, ${s.year || ''}) [${s.citationType}]\n  *Notes:* ${s.keyNotes}`
  )
  .join('\n\n')}

## Findings & Data Points
${activeProject.findings.map((f, i) => `${i + 1}. ${f}`).join('\n')}

## Executive Synthesis Report
${activeProject.summaryReport || 'No AI synthesis generated yet.'}
`;

    storageService.downloadText(
      md,
      `research_brief_${activeProject.title.toLowerCase().replace(/\s+/g, '_')}.md`,
      'text/markdown'
    );
  };

  const handleExportAllProjects = () => {
    storageService.downloadJSON(projects, `nexus_research_vault_${new Date().toISOString().split('T')[0]}.json`);
  };

  const handleImportProjects = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          onImportProjects(parsed);
        }
      } catch (err: any) {
        alert('Could not parse research file: ' + err.message);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddProject({
      title: newTitle.trim(),
      hypothesis: newHypothesis.trim(),
      status: 'in-progress',
      tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
      sources: [],
      findings: [],
    });

    setNewTitle('');
    setNewHypothesis('');
    setShowAddProjectModal(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-400" />
            Research & Synthesis Hub
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Hypothesis validation, literature citations manager, and AI synthesis engine.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowAddProjectModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-950 bg-indigo-400 hover:bg-indigo-300 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Research Inquiry
          </button>

          <button
            onClick={handleExportReport}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Export this research brief as .md"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            Export Brief (.md)
          </button>

          <button
            onClick={handleExportAllProjects}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Export all research data as JSON"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            Vault JSON
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportProjects}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Import research JSON"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            Import
          </button>
        </div>
      </div>

      {/* Main Layout: Project Selector + Active Inquiry Canvas */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Project List (4 cols) */}
        <div className="md:col-span-4 space-y-2">
          <div className="text-xs font-semibold uppercase text-zinc-400 tracking-wider px-1">
            Research Inquiries
          </div>
          {projects.map((proj) => {
            const isSelected = proj.id === activeProject?.id;
            return (
              <div
                key={proj.id}
                onClick={() => setSelectedProjectId(proj.id)}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-zinc-900 border-indigo-500/50 text-zinc-100 shadow-sm'
                    : 'bg-zinc-950/60 border-zinc-900 text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h4 className="text-xs font-semibold text-zinc-100 truncate">
                    {proj.title}
                  </h4>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 capitalize">
                    {proj.status}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                  {proj.hypothesis}
                </p>
                <div className="mt-3 flex items-center justify-between text-[10px] text-zinc-500">
                  <span>{proj.sources.length} sources · {proj.findings.length} findings</span>
                  <span>{proj.updatedAt}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Project Canvas (8 cols) */}
        <div className="md:col-span-8 space-y-6">
          {activeProject ? (
            <>
              {/* Inquiry Hypothesis Card */}
              <div className="p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-zinc-100">
                    {activeProject.title}
                  </h3>
                  <button
                    onClick={() => onDeleteProject(activeProject.id)}
                    className="text-zinc-600 hover:text-rose-400 p-1 rounded transition-colors cursor-pointer"
                    title="Delete research project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 bg-zinc-950 border border-zinc-800/80 rounded-lg">
                  <div className="text-[10px] uppercase font-mono text-zinc-400 mb-1">
                    Core Hypothesis / Research Question:
                  </div>
                  <p className="text-xs text-zinc-200 italic leading-relaxed">
                    "{activeProject.hypothesis}"
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap text-[11px] text-zinc-400 pt-1">
                  <span>Status:</span>
                  <select
                    value={activeProject.status}
                    onChange={(e: any) =>
                      onUpdateProject({
                        ...activeProject,
                        status: e.target.value,
                        updatedAt: new Date().toISOString().split('T')[0],
                      })
                    }
                    className="bg-zinc-900 border border-zinc-700 rounded px-2 py-0.5 text-xs text-zinc-200 focus:outline-none"
                  >
                    <option value="ideation">Ideation</option>
                    <option value="in-progress">In-Progress</option>
                    <option value="synthesizing">Synthesizing</option>
                    <option value="published">Published / Concluded</option>
                  </select>
                </div>
              </div>

              {/* Sources & Citations */}
              <div className="p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase text-zinc-400 tracking-wider flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                    Literature & Source Citations ({activeProject.sources.length})
                  </h4>
                  <button
                    onClick={() => setShowAddSourceModal(true)}
                    className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 cursor-pointer font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Citation
                  </button>
                </div>

                {activeProject.sources.length === 0 ? (
                  <div className="p-6 text-center text-xs text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
                    No sources cited yet. Add papers, articles, books, or repositories.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeProject.sources.map((src) => (
                      <div
                        key={src.id}
                        className="p-3 bg-zinc-950 border border-zinc-800/80 rounded-lg flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold text-zinc-200">
                              {src.title}
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.2 bg-zinc-800 rounded text-zinc-400 capitalize">
                              {src.citationType}
                            </span>
                            {src.year && (
                              <span className="text-[10px] text-zinc-500">{src.year}</span>
                            )}
                          </div>
                          {src.author && (
                            <div className="text-[11px] text-zinc-400 mt-0.5">
                              by {src.author}
                            </div>
                          )}
                          <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                            {src.keyNotes}
                          </p>
                          {src.url && (
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] text-sky-400 hover:underline flex items-center gap-1 mt-1.5"
                            >
                              <ExternalLink className="w-3 h-3" />
                              View link
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Empirical Findings & Data Points */}
              <div className="p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-4">
                <h4 className="text-xs font-semibold uppercase text-zinc-400 tracking-wider flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  Key Findings & Empirical Notes
                </h4>

                <form onSubmit={handleAddFinding} className="flex gap-2">
                  <input
                    type="text"
                    value={newFindingText}
                    onChange={(e) => setNewFindingText(e.target.value)}
                    placeholder="Log a verified finding or takeaway bullet..."
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-lg cursor-pointer"
                  >
                    Add
                  </button>
                </form>

                <div className="space-y-1.5">
                  {activeProject.findings.map((f, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-zinc-950 border border-zinc-800/60 rounded-lg flex items-center justify-between text-xs text-zinc-300 gap-3"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-zinc-600 font-mono text-[11px] shrink-0">
                          #{idx + 1}
                        </span>
                        <span>{f}</span>
                      </div>
                      <button
                        onClick={() => handleDeleteFinding(idx)}
                        className="text-zinc-600 hover:text-rose-400 p-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Literature Synthesis Report */}
              <div className="p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-semibold uppercase text-zinc-400 tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      Executive Synthesis & Meta-Analysis
                    </h4>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Synthesize sources, test hypothesis validity, and draft report via Gemini AI.
                    </p>
                  </div>
                  <button
                    onClick={handleAISynthesize}
                    disabled={isSynthesizing}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-950 bg-indigo-400 hover:bg-indigo-300 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                  >
                    {isSynthesizing ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Synthesizing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        AI Synthesize
                      </>
                    )}
                  </button>
                </div>

                {activeProject.summaryReport ? (
                  <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-200 leading-relaxed font-sans whitespace-pre-wrap">
                    {activeProject.summaryReport}
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
                    Click "AI Synthesize" above to generate an executive research brief combining your cited papers and findings.
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-xs text-zinc-500">
              Select or create a research inquiry to begin.
            </div>
          )}
        </div>
      </div>

      {/* Modal: New Project */}
      {showAddProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl p-6">
            <h3 className="text-base font-semibold text-zinc-100 mb-4">
              Create Research Inquiry
            </h3>
            <form onSubmit={handleCreateProject} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Topic / Inquiry Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. LLM Verifiers in Production"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Core Hypothesis or Inquiry Question</label>
                <textarea
                  required
                  rows={3}
                  placeholder="What are you attempting to prove, disprove, or synthesize?"
                  value={newHypothesis}
                  onChange={(e) => setNewHypothesis(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. ai, memory, cache"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProjectModal(false)}
                  className="px-3 py-1.5 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-400 hover:bg-indigo-300 text-zinc-950 font-semibold rounded-lg cursor-pointer"
                >
                  Create Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: New Source */}
      {showAddSourceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl p-6">
            <h3 className="text-base font-semibold text-zinc-100 mb-4">
              Add Source Citation
            </h3>
            <form onSubmit={handleAddSource} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Source Title / Paper Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Language Models are Few-Shot Learners"
                  value={srcTitle}
                  onChange={(e) => setSrcTitle(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Author(s)</label>
                  <input
                    type="text"
                    placeholder="Brown et al."
                    value={srcAuthor}
                    onChange={(e) => setSrcAuthor(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Year</label>
                  <input
                    type="text"
                    placeholder="2020"
                    value={srcYear}
                    onChange={(e) => setSrcYear(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Type</label>
                  <select
                    value={srcType}
                    onChange={(e: any) => setSrcType(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="paper">Scientific Paper</option>
                    <option value="article">Technical Article</option>
                    <option value="book">Book</option>
                    <option value="repository">Code Repository</option>
                    <option value="video">Lecture / Talk</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">URL / DOI (optional)</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={srcUrl}
                    onChange={(e) => setSrcUrl(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Key Insight / Excerpt</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Primary conclusion or empirical takeaway from this source..."
                  value={srcNotes}
                  onChange={(e) => setSrcNotes(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSourceModal(false)}
                  className="px-3 py-1.5 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-400 hover:bg-indigo-300 text-zinc-950 font-semibold rounded-lg cursor-pointer"
                >
                  Save Citation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
