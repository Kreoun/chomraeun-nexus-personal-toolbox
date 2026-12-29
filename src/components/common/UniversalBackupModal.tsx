import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  X,
  FileJson,
  FileSpreadsheet,
  FileText,
  FileType,
  FileDown,
  Calendar,
  CheckCircle,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { ToolboxState } from '../../types';
import { storageService } from '../../services/storage';
import { getToolsCatalog } from '../../data/toolsCatalog';
import { ExportDatasetKey, ExportFormat, runExport } from '../../services/exporter';

interface UniversalBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: ToolboxState;
  onStateUpdate: (newState: ToolboxState) => void;
}

const FORMAT_BUTTONS: {
  fmt: ExportFormat;
  label: string;
  ext: string;
  icon: React.ElementType;
  color: string;
}[] = [
  { fmt: 'xlsx', label: 'Excel', ext: '.xlsx', icon: FileSpreadsheet, color: 'text-emerald-400' },
  { fmt: 'pdf', label: 'PDF', ext: '.pdf', icon: FileDown, color: 'text-rose-400' },
  { fmt: 'md', label: 'Markdown', ext: '.md', icon: FileText, color: 'text-purple-400' },
  { fmt: 'docx', label: 'Word', ext: '.docx', icon: FileType, color: 'text-sky-400' },
];

export const UniversalBackupModal: React.FC<UniversalBackupModalProps> = ({
  isOpen,
  onClose,
  state,
  onStateUpdate,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const toolsCount = getToolsCatalog().length;

  const datasets: { key: Exclude<ExportDatasetKey, 'all'>; label: string; count: number }[] = [
    { key: 'profile', label: 'Profile & CV', count: (state.profile?.experience?.length || 0) + (state.profile?.education?.length || 0) },
    { key: 'events', label: 'Schedule & Kanban', count: state.events.length },
    { key: 'notes', label: 'Knowledge Notes', count: state.notes.length },
    { key: 'research', label: 'Research Hub', count: state.researchProjects.length },
    { key: 'habits', label: 'Habit Tracker', count: state.habits.length },
    { key: 'finance', label: 'Financial Ledger', count: state.transactions.length },
    { key: 'books', label: 'Books Library', count: state.books.length },
    { key: 'resources', label: 'Saved Collection', count: state.resources.length },
    { key: 'agents', label: 'AI Agent History', count: state.agentHistory.length },
    { key: 'tools', label: 'Tools Suite Catalog', count: toolsCount },
  ];

  const showNotification = (msg: string, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(null), 4500);
    } else {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(null), 4500);
    }
  };

  const handleMultiExport = async (dataset: ExportDatasetKey, format: ExportFormat) => {
    const busyId = `${dataset}:${format}`;
    setBusyKey(busyId);
    try {
      const res = await runExport(state, dataset, format);
      const fmtLabel = format === 'xlsx' ? 'Excel' : format === 'pdf' ? 'PDF' : format === 'md' ? 'Markdown' : 'Word';
      const dsLabel = dataset === 'all' ? 'Full Vault' : datasets.find((d) => d.key === dataset)?.label || dataset;
      if (res.khmerNotice) {
        showNotification(`${dsLabel} exported as PDF. Note: Word (.docx), Excel (.xlsx) & Markdown (.md) preserve Khmer script natively.`);
      } else {
        showNotification(`${dsLabel} exported as ${fmtLabel} (.${format}).`);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Export failed';
      showNotification(`Export error: ${message}`, true);
    } finally {
      setBusyKey(null);
    }
  };

  const handleExportFullJSON = () => {
    const timestamp = new Date().toISOString().split('T')[0];
    storageService.downloadJSON(state, `cc_tech_vault_backup_${timestamp}.json`);
    showNotification('Complete vault JSON backup downloaded.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(String(event.target?.result || ''));
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid JSON format');
        }

        const newState: ToolboxState = {
          version: parsed.version || '1.0.0',
          exportedAt: new Date().toISOString(),
          profile: parsed.profile || state.profile,
          events: parsed.events || state.events,
          notes: parsed.notes || state.notes,
          researchProjects: parsed.researchProjects || state.researchProjects,
          habits: parsed.habits || state.habits,
          transactions: parsed.transactions || state.transactions,
          budgets: parsed.budgets || state.budgets,
          books: parsed.books || state.books,
          resources: parsed.resources || state.resources,
          agentHistory: parsed.agentHistory || state.agentHistory,
          focusSessions: parsed.focusSessions || state.focusSessions,
        };

        storageService.save(newState);
        onStateUpdate(newState);
        showNotification('Vault successfully restored from uploaded backup.');
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Invalid file';
        showNotification(`Failed to parse backup file: ${message}`, true);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleResetSample = () => {
    const resetState = storageService.reset();
    onStateUpdate(resetState);
    setConfirmReset(false);
    showNotification('Reset to sample vault completed.');
  };

  const handleExportScheduleICS = () => {
    storageService.downloadICS(state.events, `cc_tech_vault_calendar_${new Date().toISOString().split('T')[0]}.ics`);
    showNotification('Schedule exported to iCalendar .ics format.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
              <Download className="w-4 h-4 text-emerald-400" />
              Universal Hub: Upload & Export
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Export your complete vault or any individual dataset as Excel, PDF, Markdown, Word, JSON, or Calendar (.ics).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-200 p-1.5 rounded-lg cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status alerts */}
        {successMsg && (
          <div className="mx-6 mt-4 p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-lg flex items-center gap-2 text-xs text-emerald-300 shrink-0">
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="mx-6 mt-4 p-3 bg-rose-950/40 border border-rose-800/60 rounded-lg flex items-center gap-2 text-xs text-rose-300 shrink-0">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Export Everything in 4 Document Formats */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase text-zinc-400 tracking-wider">
              Export Entire Vault ({datasets.length} Datasets)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {FORMAT_BUTTONS.map((fb) => {
                const Icon = fb.icon;
                const isBusy = busyKey === `all:${fb.fmt}`;
                return (
                  <button
                    key={fb.fmt}
                    type="button"
                    disabled={busyKey !== null}
                    onClick={() => handleMultiExport('all', fb.fmt)}
                    className="p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-400/50 text-left cursor-pointer transition-colors disabled:opacity-50"
                  >
                    <div className="flex items-center justify-between mb-1">
                      {isBusy ? (
                        <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
                      ) : (
                        <Icon className={`w-4 h-4 ${fb.color}`} />
                      )}
                      <span className="text-[10px] font-mono text-zinc-500">{fb.ext}</span>
                    </div>
                    <div className="text-xs font-semibold text-zinc-100">All → {fb.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Per-Dataset Export Matrix */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase text-zinc-400 tracking-wider">
                Export Individual Datasets
              </div>
              <button
                type="button"
                onClick={handleExportScheduleICS}
                className="text-[11px] text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Calendar className="w-3 h-3" />
                Calendar (.ics)
              </button>
            </div>

            <div className="border border-zinc-800 rounded-xl divide-y divide-zinc-800/80 bg-zinc-900/50 overflow-hidden">
              {datasets.map((ds) => (
                <div
                  key={ds.key}
                  className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-zinc-900/80 transition-colors"
                >
                  <div className="min-w-0 flex items-baseline gap-2">
                    <span className="text-xs font-medium text-zinc-100 truncate">{ds.label}</span>
                    <span className="text-[11px] font-mono text-zinc-500 tabular-nums shrink-0">
                      {ds.count.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                    {FORMAT_BUTTONS.map((fb) => {
                      const isBusy = busyKey === `${ds.key}:${fb.fmt}`;
                      const Icon = fb.icon;
                      return (
                        <button
                          key={fb.fmt}
                          type="button"
                          disabled={busyKey !== null}
                          onClick={() => handleMultiExport(ds.key, fb.fmt)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-600 rounded-md text-zinc-200 cursor-pointer disabled:opacity-40 whitespace-nowrap transition-colors"
                          title={`Export ${ds.label} as ${fb.label} (${fb.ext})`}
                        >
                          {isBusy ? (
                            <Loader2 className="w-3 h-3 animate-spin text-emerald-400" />
                          ) : (
                            <Icon className={`w-3 h-3 ${fb.color}`} />
                          )}
                          <span>{fb.label === 'Markdown' ? 'MD' : fb.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* JSON Backup & Restore */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100 mb-1">
                  <FileJson className="w-4 h-4 text-emerald-400" />
                  Full JSON Backup
                </div>
                <p className="text-xs text-zinc-400 mb-4">
                  Lossless snapshot including profile, photo, notes, bookmarks, schedule, habits, finance, books, and agent history.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportFullJSON}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold btn-accent rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download JSON Backup
              </button>
            </div>

            <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100 mb-1">
                  <Upload className="w-4 h-4 text-sky-400" />
                  Restore / Upload Vault
                </div>
                <p className="text-xs text-zinc-400 mb-4">
                  Upload a saved JSON backup file to restore your profile, bookmarks, tools notes, and personal logs.
                </p>
              </div>
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".json"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Choose JSON Backup File
                </button>
              </div>
            </div>
          </div>

          {/* Reset Vault */}
          <div className="pt-4 border-t border-zinc-900 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-zinc-400">
              Need fresh templates or testing data?
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-amber-300">Overwrite local edits?</span>
                <button
                  type="button"
                  onClick={handleResetSample}
                  className="px-3 py-1.5 text-xs font-semibold bg-amber-400 text-zinc-950 rounded-lg cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 hover:bg-amber-950/30 px-3 py-1.5 rounded-lg border border-amber-900/40 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset to Sample Vault
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
