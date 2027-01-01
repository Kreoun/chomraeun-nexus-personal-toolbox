import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Briefcase,
  GraduationCap,
  Globe,
  Pencil,
  Check,
  X,
  Copy,
  Download,
  Plus,
  Trash2,
  RotateCcw,
  Printer,
  Camera,
  Image as ImageIcon,
  Layers,
  ChevronDown,
  FileSpreadsheet,
  FileText,
  FileType,
  FileDown,
  LayoutTemplate,
  User,
  Shuffle,
} from 'lucide-react';
import { UserProfile, ProfileExperience, ProfileEducation, ToolboxState } from '../../../types';
import { storageService } from '../../../services/storage';
import { BrandingConfig, compressImageToDataUrl } from '../../../services/theme';
import { ExportFormat, runExport } from '../../../services/exporter';
import { CVBuilder } from './CVBuilder';
import {
  AVATAR_PRESETS,
  LOGO_PRESETS,
  BACKGROUND_PRESETS,
  FOREGROUND_PRESETS,
  pickRandomPreset,
} from '../../../data/visualPresets';

interface ProfileModuleProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onResetProfile: () => void;
  branding?: BrandingConfig;
  onUpdateBranding?: (next: BrandingConfig) => void;
  vaultState?: ToolboxState;
}

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const formatCVMarkdown = (profile: UserProfile): string => {
  const contactParts = [
    profile.location,
    profile.phone.trim() || '(add your phone)',
    profile.email.trim() || '(add your email)',
  ].filter(Boolean);

  const lines: string[] = [
    `# ${profile.name}`,
    `**${profile.title}**`,
    contactParts.join(' | '),
    '',
    '## Summary',
    profile.summary,
    '',
    '## Experience',
  ];

  profile.experience.forEach((exp) => {
    lines.push(`### ${exp.role} · ${exp.company} (${exp.period})`);
    exp.highlights.forEach((item) => {
      if (item.trim()) lines.push(`- ${item}`);
    });
    lines.push('');
  });

  lines.push('## Education');
  profile.education.forEach((edu) => {
    lines.push(`- **${edu.degree}** · ${edu.institution} (${edu.period})`);
  });
  lines.push('');

  lines.push('## Skills');
  profile.skills.forEach((group) => {
    lines.push(`- **${group.category}**: ${group.items.join(', ')}`);
  });
  lines.push('');

  lines.push('## Languages');
  profile.languages.forEach((lang) => {
    lines.push(`- ${lang.name} · ${lang.proficiency}`);
  });
  lines.push('');

  lines.push('## Interests');
  lines.push(profile.interests);

  return lines.join('\n');
};

export const ProfileModule: React.FC<ProfileModuleProps> = ({
  profile,
  onUpdateProfile,
  onResetProfile,
  branding,
  onUpdateBranding,
  vaultState,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState<'overview' | 'builder'>('overview');
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [quickPhone, setQuickPhone] = useState(profile.phone);
  const [quickEmail, setQuickEmail] = useState(profile.email);
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showMediaPanel, setShowMediaPanel] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const avatarInputRef = React.useRef<HTMLInputElement>(null);
  const bgInputRef = React.useRef<HTMLInputElement>(null);
  const fgInputRef = React.useRef<HTMLInputElement>(null);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  useEffect(() => {
    setDraft(profile);
    setQuickPhone(profile.phone);
    setQuickEmail(profile.email);
  }, [profile]);

  const handleSaveFull = () => {
    onUpdateProfile({
      ...draft,
      name: draft.name.trim() || 'Chin Chomraeun',
      title: draft.title.trim() || 'Procurement & Fixed Asset Management Specialist',
      experience: draft.experience.map((exp) => ({
        ...exp,
        highlights: exp.highlights.filter((h) => h.trim().length > 0),
      })),
    });
    setIsEditing(false);
  };

  const handleCancelFull = () => {
    setDraft(profile);
    setIsEditing(false);
  };

  const handleSaveQuickContact = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      phone: quickPhone.trim(),
      email: quickEmail.trim(),
    });
    setIsEditingContact(false);
  };

  const handleCopyMarkdown = async () => {
    const md = formatCVMarkdown(profile);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      storageService.downloadText(
        md,
        `${profile.name.replace(/\s+/g, '_')}_CV.md`,
        'text/markdown'
      );
    }
  };

  const handleExportCV = async (format: ExportFormat) => {
    setShowExportMenu(false);
    const statePayload: ToolboxState = vaultState
      ? { ...vaultState, profile }
      : {
          version: '1.0.0',
          exportedAt: new Date().toISOString(),
          profile,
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
      const res = await runExport(statePayload, 'profile', format);
      const label =
        format === 'xlsx' ? 'Excel (.xlsx)' : format === 'pdf' ? 'PDF (.pdf)' : format === 'md' ? 'Markdown (.md)' : 'Word (.docx)';
      flashNotice(
        res.khmerNotice
          ? `CV exported as ${label}. Tip: use Print / PDF for full Khmer glyph rendering.`
          : `CV exported as ${label}.`
      );
    } catch {
      flashNotice('Could not generate export file.');
    }
  };

  const handleUploadProfilePhoto = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      flashNotice('Please choose an image file (PNG, JPG, WebP, or SVG).');
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file, 480, 0.85);
      onUpdateProfile({ ...profile, avatarDataUrl: dataUrl });
      flashNotice('Profile photo updated.');
    } catch {
      flashNotice('Could not read profile photo.');
    }
  };

  const handleUploadLayer = async (
    file: File | undefined,
    field: 'backgroundDataUrl' | 'foregroundDataUrl'
  ) => {
    if (!file || !branding || !onUpdateBranding) return;
    if (!file.type.startsWith('image/')) {
      flashNotice('Please choose an image file (PNG, JPG, WebP, GIF, or SVG).');
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file, field === 'backgroundDataUrl' ? 1400 : 1200, 0.8);
      onUpdateBranding({ ...branding, [field]: dataUrl });
      flashNotice(field === 'backgroundDataUrl' ? 'Background layer uploaded.' : 'Foreground overlay uploaded.');
    } catch {
      flashNotice('Could not read image file.');
    }
  };

  const updateExperience = (
    idx: number,
    patch: Partial<ProfileExperience>
  ) => {
    setDraft((prev) => ({
      ...prev,
      experience: prev.experience.map((exp, i) =>
        i === idx ? { ...exp, ...patch } : exp
      ),
    }));
  };

  const addExperience = () => {
    const next: ProfileExperience = {
      id: `exp-${Date.now()}`,
      role: 'New Role Title',
      company: 'Organization',
      period: '2026 – Present',
      highlights: ['Key responsibility or achievement'],
    };
    setDraft((prev) => ({
      ...prev,
      experience: [next, ...prev.experience],
    }));
  };

  const removeExperience = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== idx),
    }));
  };

  const updateEducation = (
    idx: number,
    patch: Partial<ProfileEducation>
  ) => {
    setDraft((prev) => ({
      ...prev,
      education: prev.education.map((edu, i) =>
        i === idx ? { ...edu, ...patch } : edu
      ),
    }));
  };

  const updateSkillCategoryItems = (idx: number, raw: string) => {
    const items = raw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    setDraft((prev) => ({
      ...prev,
      skills: prev.skills.map((group, i) =>
        i === idx ? { ...group, items } : group
      ),
    }));
  };

  const initials = getInitials(profile.name);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Top Mode Switcher */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="tab-strip self-start">
          <button
            type="button"
            data-active={viewMode === 'overview'}
            onClick={() => setViewMode('overview')}
            className="tab-btn"
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile & Resume</span>
          </button>
          <button
            type="button"
            data-active={viewMode === 'builder'}
            onClick={() => setViewMode('builder')}
            className="tab-btn"
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span>CV Builder & Samples (8)</span>
          </button>
        </div>
      </div>

      {viewMode === 'builder' ? (
        <CVBuilder
          profile={profile}
          onSaveToProfile={onUpdateProfile}
          vaultState={vaultState}
        />
      ) : (
        <div className="max-w-5xl mx-auto space-y-6">
      {notice && (
        <div className="px-4 py-2.5 rounded-lg border border-emerald-400/40 bg-zinc-900 text-xs text-zinc-100 flex items-center gap-2 print:hidden">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Header / Identity Card */}
      <section className="p-6 md:p-8 rounded-xl bg-zinc-900/70 border border-zinc-800">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex items-start gap-5 min-w-0">
            <div className="relative group shrink-0">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  handleUploadProfilePhoto(e.target.files?.[0]);
                  if (avatarInputRef.current) avatarInputRef.current.value = '';
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="w-20 h-20 rounded-2xl bg-zinc-950 border border-zinc-700 hover:border-emerald-400 flex items-center justify-center text-xl font-bold text-emerald-400 tracking-tight font-mono overflow-hidden relative cursor-pointer transition-colors"
                title="Upload profile photo"
              >
                {profile.avatarDataUrl ? (
                  <img
                    src={profile.avatarDataUrl}
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
                <span className="print:hidden absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <Camera className="w-5 h-5" />
                </span>
              </button>
              {profile.avatarDataUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateProfile({ ...profile, avatarDataUrl: null })}
                  className="print:hidden -top-1.5 -right-1.5 absolute w-5 h-5 rounded-full bg-zinc-900 border border-zinc-700 hover:border-rose-400 text-zinc-400 hover:text-rose-400 flex items-center justify-center cursor-pointer"
                  title="Remove profile photo"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="min-w-0">
              <h2 className="text-2xl md:text-3xl font-bold text-zinc-100 tracking-tight">
                {profile.name}
              </h2>
              <p className="text-sm md:text-base font-medium text-emerald-400 mt-1">
                {profile.title}
              </p>

              {/* Contact Line — clean unboxed metadata with typographic separators */}
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-300">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{profile.location}</span>
                </span>
                <span aria-hidden="true" className="text-zinc-600">
                  |
                </span>
                <button
                  type="button"
                  onClick={() => setIsEditingContact(true)}
                  className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    profile.phone
                      ? 'text-zinc-200 hover:text-emerald-400'
                      : 'text-zinc-400 hover:text-emerald-400 underline decoration-dotted underline-offset-4'
                  }`}
                  title="Click to update phone number"
                >
                  <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span className="font-mono tabular-nums">
                    {profile.phone || '(add your phone)'}
                  </span>
                </button>
                <span aria-hidden="true" className="text-zinc-600">
                  |
                </span>
                <button
                  type="button"
                  onClick={() => setIsEditingContact(true)}
                  className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    profile.email
                      ? 'text-zinc-200 hover:text-emerald-400'
                      : 'text-zinc-400 hover:text-emerald-400 underline decoration-dotted underline-offset-4'
                  }`}
                  title="Click to update email address"
                >
                  <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{profile.email || '(add your email)'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Print or save Resume as PDF"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied CV</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Copy Markdown</span>
                </>
              )}
            </button>
            {branding && onUpdateBranding && (
              <button
                type="button"
                onClick={() => setShowMediaPanel((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Upload profile photo, background, and foreground"
              >
                <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
                <span>Media</span>
              </button>
            )}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowExportMenu((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-zinc-400" />
                <span>Export CV</span>
                <ChevronDown className="w-3 h-3 text-zinc-500" />
              </button>
              {showExportMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowExportMenu(false)} />
                  <div className="absolute right-0 mt-1.5 w-48 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-1.5 z-50 space-y-0.5 text-xs">
                    {[
                      { fmt: 'xlsx' as ExportFormat, label: 'Excel (.xlsx)', icon: FileSpreadsheet, color: 'text-emerald-400' },
                      { fmt: 'pdf' as ExportFormat, label: 'PDF (.pdf)', icon: FileDown, color: 'text-rose-400' },
                      { fmt: 'md' as ExportFormat, label: 'Markdown (.md)', icon: FileText, color: 'text-purple-400' },
                      { fmt: 'docx' as ExportFormat, label: 'Word (.docx)', icon: FileType, color: 'text-sky-400' },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.fmt}
                          type="button"
                          onClick={() => handleExportCV(opt.fmt)}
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
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCancelFull}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveFull}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Inline Contact Quick-Edit Bar (shows when clicked or when user wants to add phone/email) */}
        {(isEditingContact || (!isEditing && (!profile.phone || !profile.email))) && (
          <form
            onSubmit={handleSaveQuickContact}
            className="mt-5 pt-5 border-t border-zinc-800/80 flex flex-col sm:flex-row sm:items-end gap-3 print:hidden"
          >
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={quickPhone}
                onChange={(e) => setQuickPhone(e.target.value)}
                placeholder="(add your phone)"
                className="w-full px-3 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={quickEmail}
                onChange={(e) => setQuickEmail(e.target.value)}
                placeholder="(add your email)"
                className="w-full px-3 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Save Contact
              </button>
              {isEditingContact && (
                <button
                  type="button"
                  onClick={() => {
                    setQuickPhone(profile.phone);
                    setQuickEmail(profile.email);
                    setIsEditingContact(false);
                  }}
                  className="px-3 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-950 border border-zinc-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Close
                </button>
              )}
            </div>
          </form>
        )}

        {/* Quick Switcher & Upload Panel: Profile Avatar, Logo, Background & Foreground */}
        {showMediaPanel && branding && onUpdateBranding && (
          <div className="mt-5 pt-5 border-t border-zinc-800/80 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 print:hidden">
            {/* Profile Avatar */}
            <div className="p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-100">
                <span className="flex items-center gap-1.5"><Camera className="w-3.5 h-3.5 text-emerald-400" /> Avatar ({AVATAR_PRESETS.length})</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const pick = pickRandomPreset(AVATAR_PRESETS);
                      onUpdateProfile({ ...profile, avatarDataUrl: pick.src });
                      flashNotice(`Avatar switched to ${pick.name}.`);
                    }}
                    className="text-[11px] text-emerald-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <Shuffle className="w-2.5 h-2.5" /> Random
                  </button>
                  {profile.avatarDataUrl && (
                    <button
                      type="button"
                      onClick={() => onUpdateProfile({ ...profile, avatarDataUrl: null })}
                      className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {AVATAR_PRESETS.slice(0, 12).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onUpdateProfile({ ...profile, avatarDataUrl: p.src });
                      flashNotice(`Avatar switched to ${p.name}.`);
                    }}
                    title={p.name}
                    className={`aspect-square rounded-lg overflow-hidden border cursor-pointer ${
                      profile.avatarDataUrl === p.src ? 'border-emerald-400 ring-1 ring-emerald-400' : 'border-zinc-800 hover:border-zinc-500'
                    }`}
                  >
                    <img src={p.src} alt={p.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="w-full py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 rounded-lg cursor-pointer"
              >
                Upload Custom Photo
              </button>
            </div>

            {/* Workspace Logo */}
            <div className="p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-100">
                <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-amber-400" /> Logo ({LOGO_PRESETS.length})</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const pick = pickRandomPreset(LOGO_PRESETS);
                      onUpdateBranding({ ...branding, logoDataUrl: pick.src });
                      flashNotice(`Logo switched to ${pick.name}.`);
                    }}
                    className="text-[11px] text-emerald-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <Shuffle className="w-2.5 h-2.5" /> Random
                  </button>
                  {branding.logoDataUrl && (
                    <button
                      type="button"
                      onClick={() => onUpdateBranding({ ...branding, logoDataUrl: null })}
                      className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {LOGO_PRESETS.slice(0, 12).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onUpdateBranding({ ...branding, logoDataUrl: p.src });
                      flashNotice(`Logo switched to ${p.name}.`);
                    }}
                    title={p.name}
                    className={`aspect-square rounded-lg overflow-hidden border bg-zinc-900 cursor-pointer ${
                      branding.logoDataUrl === p.src ? 'border-emerald-400 ring-1 ring-emerald-400' : 'border-zinc-800 hover:border-zinc-500'
                    }`}
                  >
                    <img src={p.src} alt={p.name} referrerPolicy="no-referrer" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
              <div className="text-[10px] text-zinc-500 text-center py-1">
                See all {LOGO_PRESETS.length} logos in Appearance Studio
              </div>
            </div>

            {/* Background Layer */}
            <div className="p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-100">
                <span className="flex items-center gap-1.5"><ImageIcon className="w-3.5 h-3.5 text-sky-400" /> Background ({BACKGROUND_PRESETS.length})</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const pick = pickRandomPreset(BACKGROUND_PRESETS);
                      onUpdateBranding({
                        ...branding,
                        backgroundDataUrl: pick.src,
                        backgroundOpacity: pick.recommendedOpacity ?? 0.4,
                        backgroundBlur: pick.recommendedBlur ?? 0,
                        backgroundFit: pick.recommendedFit ?? 'cover',
                      });
                      flashNotice(`Background switched to ${pick.name}.`);
                    }}
                    className="text-[11px] text-emerald-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <Shuffle className="w-2.5 h-2.5" /> Random
                  </button>
                  {branding.backgroundDataUrl && (
                    <button
                      type="button"
                      onClick={() => onUpdateBranding({ ...branding, backgroundDataUrl: null })}
                      className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {BACKGROUND_PRESETS.slice(0, 8).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onUpdateBranding({
                        ...branding,
                        backgroundDataUrl: p.src,
                        backgroundOpacity: p.recommendedOpacity ?? 0.4,
                        backgroundBlur: p.recommendedBlur ?? 0,
                        backgroundFit: p.recommendedFit ?? 'cover',
                      });
                      flashNotice(`Background switched to ${p.name}.`);
                    }}
                    title={p.name}
                    className={`aspect-[16/10] rounded-md overflow-hidden border cursor-pointer ${
                      branding.backgroundDataUrl === p.src ? 'border-emerald-400 ring-1 ring-emerald-400' : 'border-zinc-800 hover:border-zinc-500'
                    }`}
                  >
                    <img src={p.src} alt={p.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <input
                ref={bgInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  handleUploadLayer(e.target.files?.[0], 'backgroundDataUrl');
                  if (bgInputRef.current) bgInputRef.current.value = '';
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => bgInputRef.current?.click()}
                className="w-full py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 rounded-lg cursor-pointer"
              >
                Upload Background
              </button>
            </div>

            {/* Foreground Overlay */}
            <div className="p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-100">
                <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-purple-400" /> Foreground ({FOREGROUND_PRESETS.length})</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const pick = pickRandomPreset(FOREGROUND_PRESETS);
                      onUpdateBranding({
                        ...branding,
                        foregroundDataUrl: pick.src,
                        foregroundOpacity: pick.recommendedOpacity ?? 0.2,
                        foregroundBlend: pick.recommendedBlend ?? 'screen',
                      });
                      flashNotice(`Foreground switched to ${pick.name}.`);
                    }}
                    className="text-[11px] text-emerald-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <Shuffle className="w-2.5 h-2.5" /> Random
                  </button>
                  {branding.foregroundDataUrl && (
                    <button
                      type="button"
                      onClick={() => onUpdateBranding({ ...branding, foregroundDataUrl: null })}
                      className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {FOREGROUND_PRESETS.slice(0, 8).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onUpdateBranding({
                        ...branding,
                        foregroundDataUrl: p.src,
                        foregroundOpacity: p.recommendedOpacity ?? 0.2,
                        foregroundBlend: p.recommendedBlend ?? 'screen',
                      });
                      flashNotice(`Foreground switched to ${p.name}.`);
                    }}
                    title={p.name}
                    className={`aspect-[16/10] rounded-md overflow-hidden border bg-zinc-900 cursor-pointer ${
                      branding.foregroundDataUrl === p.src ? 'border-emerald-400 ring-1 ring-emerald-400' : 'border-zinc-800 hover:border-zinc-500'
                    }`}
                  >
                    <img src={p.src} alt={p.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <input
                ref={fgInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  handleUploadLayer(e.target.files?.[0], 'foregroundDataUrl');
                  if (fgInputRef.current) fgInputRef.current.value = '';
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fgInputRef.current?.click()}
                className="w-full py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 rounded-lg cursor-pointer"
              >
                Upload Foreground
              </button>
            </div>
          </div>
        )}
      </section>

      {isEditing ? (
        /* Full Edit Form */
        <section className="p-6 md:p-8 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <div>
              <h3 className="text-base font-semibold text-zinc-100">
                Edit Profile & Resume Details
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Changes save automatically to your local vault and sync across the dashboard.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onResetProfile();
                setIsEditing(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200 border border-zinc-800 hover:border-zinc-700 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Professional Title
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={draft.location}
                onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Phone
                </label>
                <input
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  placeholder="(add your phone)"
                  className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  placeholder="(add your email)"
                  className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Summary
            </label>
            <textarea
              rows={3}
              value={draft.summary}
              onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-500 leading-relaxed"
            />
          </div>

          {/* Experience Editor */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-zinc-100">Experience</h4>
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-400 bg-emerald-950/40 border border-emerald-800/50 hover:bg-emerald-950/70 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Role</span>
              </button>
            </div>

            <div className="divide-y divide-zinc-800 border border-zinc-800 rounded-lg bg-zinc-950/60">
              {draft.experience.map((exp, idx) => (
                <div key={exp.id} className="p-4 space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) => updateExperience(idx, { role: e.target.value })}
                      placeholder="Role title"
                      className="px-3 py-1.5 text-xs bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExperience(idx, { company: e.target.value })}
                      placeholder="Company"
                      className="px-3 py-1.5 text-xs bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-500"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={exp.period}
                        onChange={(e) => updateExperience(idx, { period: e.target.value })}
                        placeholder="Period (e.g. 2018 – Present)"
                        className="flex-1 px-3 py-1.5 text-xs bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => removeExperience(idx)}
                        className="p-1.5 text-zinc-500 hover:text-rose-400 rounded-md transition-colors cursor-pointer"
                        title="Remove role"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-500 mb-1">
                      Responsibilities & Achievements (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={exp.highlights.join('\n')}
                      onChange={(e) =>
                        updateExperience(idx, {
                          highlights: e.target.value.split('\n'),
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-200 focus:outline-none focus:border-emerald-500 leading-relaxed"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Education & Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-zinc-100">Education</h4>
              {draft.education.map((edu, idx) => (
                <div key={edu.id} className="space-y-2 p-3 border border-zinc-800 rounded-lg bg-zinc-950/60">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => updateEducation(idx, { degree: e.target.value })}
                    placeholder="Degree"
                    className="w-full px-3 py-1.5 text-xs bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-500"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) => updateEducation(idx, { institution: e.target.value })}
                      placeholder="Institution"
                      className="px-3 py-1.5 text-xs bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="text"
                      value={edu.period}
                      onChange={(e) => updateEducation(idx, { period: e.target.value })}
                      placeholder="Period"
                      className="px-3 py-1.5 text-xs bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-zinc-100">Skills (one per line)</h4>
              {draft.skills.map((group, idx) => (
                <div key={group.category} className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-400">
                    {group.category}
                  </label>
                  <textarea
                    rows={3}
                    value={group.items.join('\n')}
                    onChange={(e) => updateSkillCategoryItems(idx, e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Interests
            </label>
            <input
              type="text"
              value={draft.interests}
              onChange={(e) => setDraft({ ...draft, interests: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </section>
      ) : (
        /* Structured Resume View */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left 2 Columns: Summary, Experience, Education */}
          <div className="lg:col-span-2 space-y-6">
            {/* Summary */}
            <section className="p-6 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <h3 className="text-sm font-semibold text-zinc-100 mb-3">
                Summary
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed">
                {profile.summary}
              </p>
            </section>

            {/* Experience */}
            <section className="p-6 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <div className="flex items-center gap-2 mb-5">
                <Briefcase className="w-4 h-4 text-emerald-400 shrink-0" />
                <h3 className="text-sm font-semibold text-zinc-100">
                  Experience
                </h3>
              </div>

              <div className="divide-y divide-zinc-800/80">
                {profile.experience.map((exp, idx) => (
                  <article
                    key={exp.id}
                    className={idx === 0 ? 'pb-6' : idx === profile.experience.length - 1 ? 'pt-6' : 'py-6'}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <h4 className="text-sm font-semibold text-zinc-100">
                        {exp.role}
                        <span className="text-zinc-500 font-normal mx-1.5">·</span>
                        <span className="text-zinc-300 font-medium">{exp.company}</span>
                      </h4>
                      <span className="text-xs font-mono tabular-nums text-emerald-400 shrink-0">
                        {exp.period}
                      </span>
                    </div>

                    <ul className="mt-3 space-y-2 text-xs md:text-sm text-zinc-300">
                      {exp.highlights.map((bullet, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5 leading-relaxed">
                          <span className="text-emerald-400 mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400/80 shrink-0" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </section>

            {/* Education */}
            <section className="p-6 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <div className="flex items-center gap-2 mb-4">
                <GraduationCap className="w-4 h-4 text-sky-400 shrink-0" />
                <h3 className="text-sm font-semibold text-zinc-100">
                  Education
                </h3>
              </div>

              <div className="divide-y divide-zinc-800/80">
                {profile.education.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className={`flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 ${
                      idx > 0 ? 'pt-4' : ''
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-zinc-100">
                        {edu.degree}
                      </div>
                      <div className="text-xs text-zinc-400 mt-0.5">
                        {edu.institution}
                      </div>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-zinc-400 shrink-0">
                      {edu.period}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Skills, Languages, Interests */}
          <div className="space-y-6">
            {/* Skills */}
            <section className="p-6 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-5">
              <h3 className="text-sm font-semibold text-zinc-100">Skills</h3>

              <div className="space-y-5 divide-y divide-zinc-800/80">
                {profile.skills.map((group, idx) => (
                  <div key={group.category} className={idx > 0 ? 'pt-5' : ''}>
                    <h4 className="text-xs font-semibold text-emerald-400 mb-2.5">
                      {group.category}
                    </h4>
                    <ul className="space-y-2 text-xs text-zinc-300">
                      {group.items.map((item, iIdx) => (
                        <li key={iIdx} className="flex items-center justify-between gap-2">
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Languages */}
            <section className="p-6 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <div className="flex items-center gap-2 mb-4">
                <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
                <h3 className="text-sm font-semibold text-zinc-100">
                  Languages
                </h3>
              </div>

              <div className="space-y-3 divide-y divide-zinc-800/80">
                {profile.languages.map((lang, idx) => (
                  <div
                    key={lang.name}
                    className={`flex items-baseline justify-between gap-3 ${
                      idx > 0 ? 'pt-3' : ''
                    }`}
                  >
                    <span className="text-xs font-semibold text-zinc-100">
                      {lang.name}
                    </span>
                    <span className="text-xs text-zinc-400 text-right">
                      {lang.proficiency}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Interests */}
            <section className="p-6 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <h3 className="text-sm font-semibold text-zinc-100 mb-2.5">
                Interests
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {profile.interests}
              </p>
            </section>
          </div>
        </div>
      )}
        </div>
      )}
    </div>
  );
};
