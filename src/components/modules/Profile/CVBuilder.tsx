import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Palette,
  Pencil,
  Printer,
  Download,
  Check,
  Plus,
  Trash2,
  Camera,
  RotateCcw,
  FileSpreadsheet,
  FileDown,
  FileText,
  FileType,
  ChevronDown,
  UserCheck,
  FilePlus2,
} from 'lucide-react';
import { UserProfile, ProfileExperience, ProfileEducation, ToolboxState } from '../../../types';
import {
  CV_TEMPLATES,
  CV_SAMPLES,
  CV_ACCENT_SWATCHES,
  CV_FONTS,
  BLANK_CV_PROFILE,
  CVTemplateId,
  CVFontId,
} from '../../../data/cvSamples';
import { CVPreview, CVSectionVisibility } from './CVPreview';
import { compressImageToDataUrl } from '../../../services/theme';
import { ExportFormat, runExport } from '../../../services/exporter';

interface CVBuilderProps {
  profile: UserProfile;
  onSaveToProfile: (next: UserProfile) => void;
  vaultState?: ToolboxState;
}

const PREFS_KEY = 'cc_cv_builder_prefs_v1';

interface SavedBuilderPrefs {
  template: CVTemplateId;
  accent: string;
  fontId: CVFontId;
  sections: CVSectionVisibility;
}

const DEFAULT_PREFS: SavedBuilderPrefs = {
  template: 'modern-sidebar',
  accent: '#0f766e',
  fontId: 'jakarta',
  sections: {
    photo: true,
    summary: true,
    experience: true,
    education: true,
    skills: true,
    languages: true,
    interests: true,
  },
};

function cloneProfile(p: UserProfile): UserProfile {
  return JSON.parse(JSON.stringify(p));
}

export const CVBuilder: React.FC<CVBuilderProps> = ({
  profile,
  onSaveToProfile,
  vaultState,
}) => {
  const [prefs, setPrefs] = useState<SavedBuilderPrefs>(() => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return DEFAULT_PREFS;
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PREFS,
        ...parsed,
        sections: { ...DEFAULT_PREFS.sections, ...(parsed.sections || {}) },
      };
    } catch {
      return DEFAULT_PREFS;
    }
  });

  const [draft, setDraft] = useState<UserProfile>(() => cloneProfile(profile));
  const [activeSampleId, setActiveSampleId] = useState<string>('my-profile');
  const [panelTab, setPanelTab] = useState<'samples' | 'design' | 'edit'>('samples');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore quota error
    }
  }, [prefs]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3200);
  };

  const loadMyProfile = () => {
    setDraft(cloneProfile(profile));
    setActiveSampleId('my-profile');
    flash('Loaded your saved Profile & CV.');
  };

  const loadSample = (sampleId: string) => {
    const sample = CV_SAMPLES.find((s) => s.id === sampleId);
    if (!sample) return;
    setDraft(cloneProfile(sample.profile));
    setPrefs((prev) => ({
      ...prev,
      template: sample.recommendedTemplate,
      accent: sample.recommendedAccent,
    }));
    setActiveSampleId(sampleId);
    flash(`Loaded "${sample.label}" sample with ${sample.recommendedTemplate} layout.`);
  };

  const loadBlank = () => {
    setDraft(cloneProfile(BLANK_CV_PROFILE));
    setActiveSampleId('blank');
    setPanelTab('edit');
    flash('Started a blank CV draft.');
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      flash('Please select an image file (PNG, JPG, WebP, or SVG).');
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file, 480, 0.85);
      setDraft((prev) => ({ ...prev, avatarDataUrl: dataUrl }));
      setPrefs((prev) => ({ ...prev, sections: { ...prev.sections, photo: true } }));
      flash('Photo added to CV draft.');
    } catch {
      flash('Could not read that image file.');
    }
  };

  const handleSaveToProfile = () => {
    onSaveToProfile(cloneProfile(draft));
    setActiveSampleId('my-profile');
    flash('Saved this CV draft to your active Profile & CV.');
  };

  const handleExport = async (format: ExportFormat) => {
    setShowExportMenu(false);
    const payload: ToolboxState = vaultState
      ? { ...vaultState, profile: draft }
      : {
          version: '1.0.0',
          exportedAt: new Date().toISOString(),
          profile: draft,
          events: [],
          notes: [],
          researchProjects: [],
          habits: [],
          transactions: [],
          budgets: [],
          books: [],
          resources: [],
          agentHistory: [],
        };
    try {
      const res = await runExport(payload, 'profile', format);
      const ext = format.toUpperCase();
      flash(
        res.khmerNotice
          ? `Exported as ${ext}. Use Print / PDF for full Khmer glyph rendering.`
          : `CV exported as ${ext}.`
      );
    } catch {
      flash('Could not export CV.');
    }
  };

  const handlePrint = () => {
    document.body.classList.add('cv-print-mode');
    window.print();
    setTimeout(() => document.body.classList.remove('cv-print-mode'), 600);
  };

  const updateExp = (idx: number, patch: Partial<ProfileExperience>) => {
    setDraft((prev) => ({
      ...prev,
      experience: prev.experience.map((e, i) => (i === idx ? { ...e, ...patch } : e)),
    }));
  };

  const addExp = () => {
    setDraft((prev) => ({
      ...prev,
      experience: [
        {
          id: `exp-${Date.now()}`,
          role: 'Role Title',
          company: 'Organization',
          period: '2025 – Present',
          highlights: ['Key achievement or impact'],
        },
        ...prev.experience,
      ],
    }));
  };

  const removeExp = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== idx),
    }));
  };

  const updateEdu = (idx: number, patch: Partial<ProfileEducation>) => {
    setDraft((prev) => ({
      ...prev,
      education: prev.education.map((e, i) => (i === idx ? { ...e, ...patch } : e)),
    }));
  };

  const addEdu = () => {
    setDraft((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}`,
          degree: 'Degree / Certificate',
          institution: 'Institution Name',
          period: '2020 – 2024',
        },
      ],
    }));
  };

  const removeEdu = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== idx),
    }));
  };

  const toggleSection = (key: keyof CVSectionVisibility) => {
    setPrefs((prev) => ({
      ...prev,
      sections: { ...prev.sections, [key]: !prev.sections[key] },
    }));
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="no-print p-4 rounded-xl theme-surface border border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-bold text-zinc-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>CV Builder Studio</span>
            <span className="text-[11px] font-mono text-zinc-400 font-normal">
              · {CV_TEMPLATES.length} templates · {CV_SAMPLES.length} samples
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5 truncate">
            Previewing: <span className="text-zinc-200 font-medium">{draft.name}</span> — edits stay in this draft until you save to your profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSaveToProfile}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold btn-accent rounded-lg cursor-pointer whitespace-nowrap"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Save to My Profile</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-zinc-200 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-400" />
            <span>Print / PDF</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowExportMenu((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-zinc-200 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-zinc-400" />
              <span>Export</span>
              <ChevronDown className="w-3 h-3 text-zinc-500" />
            </button>
            {showExportMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowExportMenu(false)} />
                <div className="absolute right-0 mt-1.5 w-44 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-1.5 z-50 text-xs space-y-0.5">
                  {[
                    { fmt: 'docx' as ExportFormat, label: 'Word (.docx)', icon: FileType, color: 'text-sky-400' },
                    { fmt: 'pdf' as ExportFormat, label: 'PDF (.pdf)', icon: FileDown, color: 'text-rose-400' },
                    { fmt: 'xlsx' as ExportFormat, label: 'Excel (.xlsx)', icon: FileSpreadsheet, color: 'text-emerald-400' },
                    { fmt: 'md' as ExportFormat, label: 'Markdown (.md)', icon: FileText, color: 'text-purple-400' },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.fmt}
                        type="button"
                        onClick={() => handleExport(opt.fmt)}
                        className="w-full px-2.5 py-2 rounded-lg hover:bg-zinc-950 text-zinc-200 flex items-center gap-2 cursor-pointer"
                      >
                        <Icon className={`w-3.5 h-3.5 ${opt.color}`} />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {notice && (
        <div className="no-print px-4 py-2 rounded-lg border border-emerald-400/40 bg-zinc-900 text-xs text-zinc-100 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Split-Pane Studio */}
      <div className="grid grid-cols-1 xl:grid-cols-[380px_1fr] gap-6 items-start">
        {/* Left Control Panel */}
        <aside className="no-print rounded-xl theme-surface border border-zinc-800 overflow-hidden xl:sticky xl:top-4">
          <div className="p-3 border-b border-zinc-800">
            <div className="tab-strip w-full grid grid-cols-3">
              {[
                { id: 'samples', label: 'Samples', icon: Sparkles },
                { id: 'design', label: 'Design', icon: Palette },
                { id: 'edit', label: 'Edit Text', icon: Pencil },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    data-active={panelTab === t.id}
                    onClick={() => setPanelTab(t.id as 'samples' | 'design' | 'edit')}
                    className="tab-btn justify-center"
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 max-h-[75vh] overflow-y-auto space-y-4">
            {/* TAB: SAMPLES */}
            {panelTab === 'samples' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={loadMyProfile}
                    className={`p-2.5 rounded-lg border text-left text-xs cursor-pointer transition-colors ${
                      activeSampleId === 'my-profile'
                        ? 'border-emerald-400 bg-zinc-900 text-emerald-400 font-semibold'
                        : 'border-zinc-800 bg-zinc-950/70 text-zinc-200 hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>My Profile</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={loadBlank}
                    className={`p-2.5 rounded-lg border text-left text-xs cursor-pointer transition-colors ${
                      activeSampleId === 'blank'
                        ? 'border-emerald-400 bg-zinc-900 text-emerald-400 font-semibold'
                        : 'border-zinc-800 bg-zinc-950/70 text-zinc-200 hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <FilePlus2 className="w-3.5 h-3.5" />
                      <span>Start Blank</span>
                    </div>
                  </button>
                </div>

                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 pt-2">
                  Ready-to-Use CV Samples ({CV_SAMPLES.length})
                </div>

                <div className="space-y-2">
                  {CV_SAMPLES.map((sample) => {
                    const active = activeSampleId === sample.id;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => loadSample(sample.id)}
                        className={`w-full p-3 rounded-xl border text-left cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                          active
                            ? 'border-emerald-400 bg-zinc-900 ring-1 ring-emerald-400/40'
                            : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-600'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-zinc-100 truncate">
                            {sample.label}
                          </div>
                          <div className="text-[11px] text-zinc-400 mt-0.5 flex items-center gap-1.5">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: sample.recommendedAccent }}
                            />
                            <span>{sample.roleTag}</span>
                            <span>·</span>
                            <span className="truncate">{sample.profile.name}</span>
                          </div>
                        </div>
                        {active && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: DESIGN */}
            {panelTab === 'design' && (
              <div className="space-y-5">
                {/* Templates */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-zinc-100">
                    Templates ({CV_TEMPLATES.length})
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {CV_TEMPLATES.map((tpl) => {
                      const active = prefs.template === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => setPrefs((p) => ({ ...p, template: tpl.id }))}
                          className={`p-2.5 rounded-lg border text-left cursor-pointer transition-colors ${
                            active
                              ? 'border-emerald-400 bg-zinc-900 ring-1 ring-emerald-400/40'
                              : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-600'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-zinc-100 truncate">
                              {tpl.name}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                          </div>
                          <div className="text-[10px] text-zinc-400 mt-0.5 truncate">{tpl.tag}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Accent Swatches */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-zinc-100">Accent Color</div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {CV_ACCENT_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setPrefs((p) => ({ ...p, accent: hex }))}
                        className={`w-7 h-7 rounded-full cursor-pointer border-2 transition-transform hover:scale-110 ${
                          prefs.accent === hex ? 'border-white scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                    <input
                      type="color"
                      value={prefs.accent}
                      onChange={(e) => setPrefs((p) => ({ ...p, accent: e.target.value }))}
                      className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                      title="Custom CV color"
                    />
                  </div>
                </div>

                {/* Font Pairing */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-zinc-100">Typography</div>
                  <div className="space-y-1.5">
                    {CV_FONTS.map((f) => {
                      const active = prefs.fontId === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setPrefs((p) => ({ ...p, fontId: f.id }))}
                          className={`w-full px-3 py-2 rounded-lg border text-left text-xs flex items-center justify-between cursor-pointer ${
                            active
                              ? 'border-emerald-400 bg-zinc-900 text-emerald-400 font-semibold'
                              : 'border-zinc-800 bg-zinc-950/60 text-zinc-200 hover:border-zinc-600'
                          }`}
                          style={{ fontFamily: f.css }}
                        >
                          <span>{f.label}</span>
                          {active && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Section Toggles */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-zinc-100">Visible Sections</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {(
                      [
                        ['photo', 'Profile Photo'],
                        ['summary', 'Summary'],
                        ['experience', 'Experience'],
                        ['education', 'Education'],
                        ['skills', 'Skills'],
                        ['languages', 'Languages'],
                        ['interests', 'Interests'],
                      ] as [keyof CVSectionVisibility, string][]
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-zinc-950/60 border border-zinc-800 cursor-pointer text-zinc-200"
                      >
                        <input
                          type="checkbox"
                          checked={prefs.sections[key]}
                          onChange={() => toggleSection(key)}
                          className="accent-emerald-400"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: LIVE EDIT */}
            {panelTab === 'edit' && (
              <div className="space-y-4 text-xs">
                {/* Photo */}
                <div className="flex items-center gap-3 p-3 rounded-lg bg-zinc-950/70 border border-zinc-800">
                  <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-700 overflow-hidden flex items-center justify-center shrink-0">
                    {draft.avatarDataUrl ? (
                      <img src={draft.avatarDataUrl} alt="CV avatar" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-4 h-4 text-zinc-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-wrap gap-2">
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        handlePhotoUpload(e.target.files?.[0]);
                        if (photoInputRef.current) photoInputRef.current.value = '';
                      }}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-md btn-accent font-semibold cursor-pointer"
                    >
                      Upload Photo
                    </button>
                    {draft.avatarDataUrl && (
                      <button
                        type="button"
                        onClick={() => setDraft((p) => ({ ...p, avatarDataUrl: null }))}
                        className="px-2 py-1.5 text-rose-400 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                {/* Basics */}
                <div className="space-y-2">
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder="Full Name"
                    className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100"
                  />
                  <input
                    type="text"
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    placeholder="Professional Title"
                    className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100"
                  />
                  <input
                    type="text"
                    value={draft.location}
                    onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                    placeholder="Location"
                    className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="tel"
                      value={draft.phone}
                      onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                      placeholder="Phone"
                      className="px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 font-mono"
                    />
                    <input
                      type="email"
                      value={draft.email}
                      onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                      placeholder="Email"
                      className="px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={draft.summary}
                    onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                    placeholder="Summary"
                    className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 leading-relaxed"
                  />
                </div>

                {/* Experience */}
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-zinc-100">Experience</span>
                    <button
                      type="button"
                      onClick={addExp}
                      className="text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                  {draft.experience.map((exp, idx) => (
                    <div key={exp.id} className="p-2.5 rounded-lg bg-zinc-950/70 border border-zinc-800 space-y-1.5">
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) => updateExp(idx, { role: e.target.value })}
                          placeholder="Role"
                          className="flex-1 min-w-0 px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-zinc-100"
                        />
                        <button
                          type="button"
                          onClick={() => removeExp(idx)}
                          className="text-zinc-500 hover:text-rose-400 p-1 cursor-pointer"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => updateExp(idx, { company: e.target.value })}
                          placeholder="Company"
                          className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-zinc-100"
                        />
                        <input
                          type="text"
                          value={exp.period}
                          onChange={(e) => updateExp(idx, { period: e.target.value })}
                          placeholder="Period"
                          className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-zinc-100 font-mono"
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={exp.highlights.join('\n')}
                        onChange={(e) => updateExp(idx, { highlights: e.target.value.split('\n') })}
                        placeholder="One bullet per line"
                        className="w-full px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-zinc-200 leading-snug"
                      />
                    </div>
                  ))}
                </div>

                {/* Education */}
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-zinc-100">Education</span>
                    <button
                      type="button"
                      onClick={addEdu}
                      className="text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                  {draft.education.map((edu, idx) => (
                    <div key={edu.id} className="p-2.5 rounded-lg bg-zinc-950/70 border border-zinc-800 space-y-1.5">
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => updateEdu(idx, { degree: e.target.value })}
                          placeholder="Degree"
                          className="flex-1 min-w-0 px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-zinc-100"
                        />
                        <button
                          type="button"
                          onClick={() => removeEdu(idx)}
                          className="text-zinc-500 hover:text-rose-400 p-1 cursor-pointer"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => updateEdu(idx, { institution: e.target.value })}
                          placeholder="School"
                          className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-zinc-100"
                        />
                        <input
                          type="text"
                          value={edu.period}
                          onChange={(e) => updateEdu(idx, { period: e.target.value })}
                          placeholder="Years"
                          className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-zinc-100 font-mono"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Skills */}
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  <span className="font-semibold text-zinc-100 block">Skills (comma separated)</span>
                  {draft.skills.map((grp, idx) => (
                    <div key={idx} className="space-y-1">
                      <input
                        type="text"
                        value={grp.category}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            skills: p.skills.map((s, i) =>
                              i === idx ? { ...s, category: e.target.value } : s
                            ),
                          }))
                        }
                        className="w-full px-2 py-1 bg-zinc-950 border border-zinc-800 rounded text-emerald-400 font-medium"
                      />
                      <input
                        type="text"
                        value={grp.items.join(', ')}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            skills: p.skills.map((s, i) =>
                              i === idx
                                ? { ...s, items: e.target.value.split(',').map((v) => v.trim()).filter(Boolean) }
                                : s
                            ),
                          }))
                        }
                        className="w-full px-2 py-1 bg-zinc-950 border border-zinc-800 rounded text-zinc-200"
                      />
                    </div>
                  ))}
                </div>

                {/* Interests */}
                <div className="space-y-1 pt-2 border-t border-zinc-800">
                  <span className="font-semibold text-zinc-100 block">Interests</span>
                  <input
                    type="text"
                    value={draft.interests}
                    onChange={(e) => setDraft({ ...draft, interests: e.target.value })}
                    className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100"
                  />
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Right Live A4 Preview */}
        <div className="cv-preview-stage rounded-2xl bg-zinc-900/50 border border-zinc-800 p-4 sm:p-6 overflow-x-auto">
          <CVPreview
            profile={draft}
            template={prefs.template}
            accent={prefs.accent}
            fontId={prefs.fontId}
            sections={prefs.sections}
          />
        </div>
      </div>
    </div>
  );
};
