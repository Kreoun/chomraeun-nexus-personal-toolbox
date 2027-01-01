import React, { useRef, useState } from 'react';
import {
  Palette,
  Upload,
  Trash2,
  Download,
  RotateCcw,
  Check,
  Image as ImageIcon,
  Layers,
  Sparkles,
  Sun,
  Moon,
  Flame,
  Type,
  LayoutTemplate,
  Sliders,
  Languages,
  ArrowUpRight,
  Wrench,
  Camera,
  Shuffle,
} from 'lucide-react';
import {
  BrandingConfig,
  DEFAULT_BRANDING,
  THEMES,
  FONT_OPTIONS,
  MONO_FONT_OPTIONS,
  CARD_STYLES,
  TAB_STYLES,
  CORNER_RADII,
  LAYOUT_MODES,
  DENSITY_MODES,
  AnimationMode,
  BackgroundFit,
  ForegroundBlend,
  LayoutModeId,
  compressImageToDataUrl,
} from '../../../services/theme';
import { UserProfile } from '../../../types';
import { getTranslations } from '../../../services/i18n';
import { storageService } from '../../../services/storage';
import {
  AVATAR_PRESETS,
  LOGO_PRESETS,
  BACKGROUND_PRESETS,
  FOREGROUND_PRESETS,
  VisualPreset,
  pickRandomPreset,
} from '../../../data/visualPresets';

interface AppearanceModuleProps {
  branding: BrandingConfig;
  onUpdateBranding: (next: BrandingConfig) => void;
  profile?: UserProfile;
  onUpdateProfile?: (next: UserProfile) => void;
}

type StudioTab = 'themes' | 'fonts' | 'styles' | 'layout' | 'brand';

const ACCENT_SWATCHES = [
  '#22d3ee',
  '#10b981',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#f43f5e',
  '#f59e0b',
  '#84cc16',
  '#14b8a6',
  '#e11d48',
];

const KHMER_FONT_IDS = new Set([
  'kantumruy-pro',
  'noto-khmer',
  'battambang',
  'suwannaphum',
  'koh-santepheap',
]);

function LayoutWireframe({ mode }: { mode: LayoutModeId }) {
  if (mode === 'topnav') {
    return (
      <div className="h-20 rounded-lg bg-zinc-950/90 border border-zinc-800 p-1.5 flex flex-col gap-1.5">
        <div className="h-2.5 rounded bg-zinc-800 flex items-center gap-1 px-1.5">
          <span className="w-2 h-1 rounded-full bg-emerald-400" />
          <span className="w-4 h-1 rounded-full bg-zinc-600" />
          <span className="w-4 h-1 rounded-full bg-zinc-600" />
        </div>
        <div className="h-2.5 rounded bg-zinc-900 border border-zinc-800 flex items-center gap-1 px-1.5">
          <span className="w-5 h-1 rounded-full bg-emerald-400/80" />
          <span className="w-4 h-1 rounded-full bg-zinc-700" />
          <span className="w-4 h-1 rounded-full bg-zinc-700" />
          <span className="w-4 h-1 rounded-full bg-zinc-700" />
        </div>
        <div className="flex-1 grid grid-cols-3 gap-1">
          <div className="rounded bg-zinc-900 border border-zinc-800" />
          <div className="rounded bg-zinc-900 border border-zinc-800" />
          <div className="rounded bg-zinc-900 border border-zinc-800" />
        </div>
      </div>
    );
  }

  const sidebar = (
    <div
      className={`${
        mode === 'compact' ? 'w-4 items-center' : 'w-11 px-1.5'
      } rounded bg-zinc-900 border border-zinc-800 flex flex-col gap-1 py-1.5 shrink-0`}
    >
      <div className={`${mode === 'compact' ? 'w-2 h-2' : 'w-full h-1.5'} rounded-full bg-emerald-400`} />
      <div className={`${mode === 'compact' ? 'w-2 h-1.5' : 'w-4/5 h-1'} rounded-full bg-zinc-700`} />
      <div className={`${mode === 'compact' ? 'w-2 h-1.5' : 'w-full h-1'} rounded-full bg-zinc-700`} />
      <div className={`${mode === 'compact' ? 'w-2 h-1.5' : 'w-3/4 h-1'} rounded-full bg-zinc-700`} />
    </div>
  );

  const content = (
    <div className="flex-1 flex flex-col gap-1.5 min-w-0">
      <div className="h-3 rounded bg-zinc-800/90" />
      <div className="flex-1 grid grid-cols-2 gap-1">
        <div className="rounded bg-zinc-900 border border-zinc-800" />
        <div className="rounded bg-zinc-900 border border-zinc-800" />
      </div>
    </div>
  );

  return (
    <div
      className={`h-20 rounded-lg bg-zinc-950/90 border border-zinc-800 p-1.5 flex gap-1.5 ${
        mode === 'right' ? 'flex-row-reverse' : 'flex-row'
      }`}
    >
      {sidebar}
      {content}
    </div>
  );
}

export const AppearanceModule: React.FC<AppearanceModuleProps> = ({
  branding,
  onUpdateBranding,
  profile,
  onUpdateProfile,
}) => {
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const fgInputRef = useRef<HTMLInputElement>(null);
  const packInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<StudioTab>('themes');
  const [groupFilter, setGroupFilter] = useState<'all' | 'dark' | 'vibrant' | 'light'>('all');
  const [fontFilter, setFontFilter] = useState<'all' | 'latin' | 'khmer'>('all');
  const [brandSection, setBrandSection] = useState<'all' | 'avatar' | 'logo' | 'background' | 'foreground'>('all');
  const [notice, setNotice] = useState<string | null>(null);

  const t = getTranslations(branding.language);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const handleLanguageChange = (lang: 'en' | 'km') => {
    const nextFont =
      lang === 'km' && !KHMER_FONT_IDS.has(branding.fontFamily)
        ? 'kantumruy-pro'
        : branding.fontFamily;
    onUpdateBranding({ ...branding, language: lang, fontFamily: nextFont });
    showNotice(lang === 'km' ? 'បានប្ដូរទៅភាសាខ្មែរ (Khmer active).' : 'Switched interface to English.');
  };

  const handleImageUpload = async (
    file: File | undefined,
    field: 'logoDataUrl' | 'backgroundDataUrl' | 'foregroundDataUrl',
    maxWidth: number
  ) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showNotice('Please choose an image file (PNG, JPG, WebP, GIF, or SVG).');
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file, maxWidth, 0.8);
      onUpdateBranding({ ...branding, [field]: dataUrl });
      showNotice(`${file.name} uploaded and applied live.`);
    } catch {
      showNotice('Could not read that image file.');
    }
  };

  const handleAvatarUpload = async (file: File | undefined) => {
    if (!file || !profile || !onUpdateProfile) return;
    if (!file.type.startsWith('image/')) {
      showNotice('Please choose an image file (PNG, JPG, WebP, or SVG).');
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file, 480, 0.85);
      onUpdateProfile({ ...profile, avatarDataUrl: dataUrl });
      showNotice('Profile photo uploaded and applied live.');
    } catch {
      showNotice('Could not read that image file.');
    }
  };

  const applyPresetAvatar = (preset: VisualPreset) => {
    if (!profile || !onUpdateProfile) return;
    onUpdateProfile({ ...profile, avatarDataUrl: preset.src });
    showNotice(`Profile avatar switched to ${preset.name}.`);
  };

  const applyPresetLogo = (preset: VisualPreset) => {
    onUpdateBranding({ ...branding, logoDataUrl: preset.src });
    showNotice(`Logo switched to ${preset.name}.`);
  };

  const applyPresetBackground = (preset: VisualPreset) => {
    onUpdateBranding({
      ...branding,
      backgroundDataUrl: preset.src,
      backgroundOpacity: preset.recommendedOpacity ?? branding.backgroundOpacity,
      backgroundBlur: preset.recommendedBlur ?? branding.backgroundBlur,
      backgroundFit: preset.recommendedFit ?? branding.backgroundFit,
    });
    showNotice(`Background switched to ${preset.name}.`);
  };

  const applyPresetForeground = (preset: VisualPreset) => {
    onUpdateBranding({
      ...branding,
      foregroundDataUrl: preset.src,
      foregroundOpacity: preset.recommendedOpacity ?? branding.foregroundOpacity,
      foregroundBlend: preset.recommendedBlend ?? branding.foregroundBlend,
    });
    showNotice(`Foreground overlay switched to ${preset.name}.`);
  };

  const handleShuffleAllVisuals = () => {
    const nextBg = pickRandomPreset(BACKGROUND_PRESETS);
    const nextFg = pickRandomPreset(FOREGROUND_PRESETS);
    const nextLogo = pickRandomPreset(LOGO_PRESETS);
    onUpdateBranding({
      ...branding,
      logoDataUrl: nextLogo.src,
      backgroundDataUrl: nextBg.src,
      backgroundOpacity: nextBg.recommendedOpacity ?? 0.4,
      backgroundBlur: nextBg.recommendedBlur ?? 0,
      backgroundFit: nextBg.recommendedFit ?? 'cover',
      foregroundDataUrl: nextFg.src,
      foregroundOpacity: nextFg.recommendedOpacity ?? 0.18,
      foregroundBlend: nextFg.recommendedBlend ?? 'screen',
    });
    if (profile && onUpdateProfile) {
      const nextAv = pickRandomPreset(AVATAR_PRESETS);
      onUpdateProfile({ ...profile, avatarDataUrl: nextAv.src });
      showNotice(`Shuffled all visuals: ${nextAv.name} · ${nextLogo.name} · ${nextBg.name} · ${nextFg.name}`);
    } else {
      showNotice(`Shuffled visuals: ${nextLogo.name} · ${nextBg.name} · ${nextFg.name}`);
    }
  };

  const handleExportThemePack = () => {
    storageService.downloadJSON(
      branding,
      `cc_tech_vault_theme_${branding.themeId}_${new Date().toISOString().split('T')[0]}.json`
    );
    showNotice('Theme, font & layout pack exported as JSON.');
  };

  const handleImportThemePack = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (typeof parsed !== 'object' || !parsed) {
          throw new Error('Invalid JSON structure');
        }
        onUpdateBranding({ ...DEFAULT_BRANDING, ...parsed });
        showNotice('Theme & layout pack imported successfully.');
      } catch {
        showNotice('Invalid theme pack JSON file.');
      }
    };
    reader.readAsText(file);
    if (packInputRef.current) packInputRef.current.value = '';
  };

  const filteredThemes = THEMES.filter((th) =>
    groupFilter === 'all' ? true : th.group === groupFilter
  );

  const filteredFonts = FONT_OPTIONS.filter((f) =>
    fontFilter === 'all' ? true : f.script === fontFilter
  );

  const studioTabs: { id: StudioTab; label: string; icon: React.ElementType }[] = [
    { id: 'themes', label: t.appTabThemes, icon: Palette },
    { id: 'fonts', label: t.appTabFonts, icon: Type },
    { id: 'styles', label: t.appTabStyles, icon: Sliders },
    { id: 'layout', label: t.appTabLayout, icon: LayoutTemplate },
    { id: 'brand', label: t.appTabBrand, icon: Layers },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Palette className="w-5 h-5 text-emerald-400" />
            <span>{t.appStudioTitle}</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5 max-w-2xl">
            {t.appStudioDesc}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleExportThemePack}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            {t.appExportPack}
          </button>
          <input
            ref={packInputRef}
            type="file"
            accept=".json"
            onChange={handleImportThemePack}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => packInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            {t.appImportPack}
          </button>
          <button
            type="button"
            onClick={() => {
              onUpdateBranding(DEFAULT_BRANDING);
              showNotice('Theme, font, language, and layout reset to default.');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.appResetAll}
          </button>
        </div>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-lg border border-emerald-400/40 bg-zinc-900 text-xs text-zinc-100 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Studio Tab Strip (live-responds to Tab Bar Style!) */}
      <div className="tab-strip overflow-x-auto no-scrollbar">
        {studioTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              data-active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="tab-btn"
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: THEMES */}
      {activeTab === 'themes' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-zinc-100">
              {THEMES.length} Themes
            </h3>

            <div className="tab-strip self-start sm:self-auto">
              {[
                { id: 'all', label: 'All', icon: Palette },
                { id: 'vibrant', label: 'Vibrant', icon: Flame },
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'light', label: 'Light', icon: Sun },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-active={groupFilter === tab.id}
                    onClick={() => setGroupFilter(tab.id as 'all' | 'dark' | 'vibrant' | 'light')}
                    className="tab-btn"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredThemes.map((theme) => {
              const isSelected = branding.themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() =>
                    onUpdateBranding({ ...branding, themeId: theme.id, customAccent: null })
                  }
                  style={{ '--card-accent': theme.swatches[2] } as React.CSSProperties}
                  className={`vault-card text-left cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected ? '!border-emerald-400 ring-1 ring-emerald-400/50' : ''
                  }`}
                >
                  <div className="relative z-10 w-full">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-xs font-semibold text-zinc-100 truncate">
                        {theme.name}
                      </span>
                      {isSelected && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                    </div>
                    <div className="flex h-8 rounded-lg overflow-hidden border border-black/20">
                      {theme.swatches.map((color, i) => (
                        <div key={i} className="flex-1" style={{ backgroundColor: color }} />
                      ))}
                    </div>
                  </div>
                  <div className="relative z-10 text-[11px] text-zinc-400 leading-snug">
                    {theme.description}
                  </div>
                  <div className="relative z-10 text-[10px] text-zinc-500 capitalize">
                    {theme.group} · {theme.isLight ? 'Light surface' : 'Dark surface'}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: FONTS & KHMER */}
      {activeTab === 'fonts' && (
        <div className="space-y-6">
          {/* Language Switcher Card */}
          <section className="vault-card flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative z-10 flex items-start gap-3">
              <div className="w-10 h-10 icon-emblem shrink-0">
                <Languages className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">{t.appLanguageTitle}</h3>
                <p className="text-xs text-zinc-400 mt-0.5">{t.appLanguageDesc}</p>
              </div>
            </div>
            <div className="relative z-10 tab-strip shrink-0">
              <button
                type="button"
                data-active={branding.language === 'en'}
                onClick={() => handleLanguageChange('en')}
                className="tab-btn"
              >
                <span>English (EN)</span>
              </button>
              <button
                type="button"
                data-active={branding.language === 'km'}
                onClick={() => handleLanguageChange('km')}
                className="tab-btn"
                style={{ fontFamily: "'Kantumruy Pro', 'Noto Sans Khmer', sans-serif" }}
              >
                <span>ភាសាខ្មែរ (KM)</span>
              </button>
            </div>
          </section>

          {/* UI Font Family Gallery */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-zinc-100">
                {t.appFontTitle} ({FONT_OPTIONS.length})
              </h3>
              <div className="tab-strip self-start sm:self-auto">
                {[
                  { id: 'all', label: 'All (12)' },
                  { id: 'latin', label: 'English / Latin (7)' },
                  { id: 'khmer', label: 'ភាសាខ្មែរ (5)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    data-active={fontFilter === opt.id}
                    onClick={() => setFontFilter(opt.id as 'all' | 'latin' | 'khmer')}
                    className="tab-btn"
                  >
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFonts.map((font) => {
                const isSelected = branding.fontFamily === font.id;
                const accent = font.script === 'khmer' ? '#a855f7' : '#22d3ee';
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => {
                      onUpdateBranding({ ...branding, fontFamily: font.id });
                      showNotice(`Font switched to ${font.name}.`);
                    }}
                    style={{ '--card-accent': accent } as React.CSSProperties}
                    className={`vault-card text-left cursor-pointer flex flex-col justify-between gap-3 ${
                      isSelected ? '!border-emerald-400 ring-1 ring-emerald-400/50' : ''
                    }`}
                  >
                    <div className="relative z-10 w-full flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-zinc-100">{font.name}</div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                          {font.kind} · {font.script === 'khmer' ? 'Khmer Unicode' : 'Latin'}
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                    </div>

                    <div
                      className="relative z-10 text-base font-medium text-zinc-100 leading-relaxed pt-2 border-t border-zinc-800/70"
                      style={{ fontFamily: font.css }}
                    >
                      {font.sample}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Monospace & Text Scale */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="vault-card space-y-3">
              <div className="relative z-10 text-xs font-semibold text-zinc-100">
                {t.appMonoFontTitle}
              </div>
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-2">
                {MONO_FONT_OPTIONS.map((mono) => {
                  const active = branding.monoFont === mono.id;
                  return (
                    <button
                      key={mono.id}
                      type="button"
                      onClick={() => onUpdateBranding({ ...branding, monoFont: mono.id })}
                      className={`px-3 py-2.5 rounded-lg border text-left cursor-pointer transition-colors ${
                        active
                          ? 'btn-accent border-transparent'
                          : 'bg-zinc-950/70 border-zinc-800 text-zinc-300 hover:border-zinc-600'
                      }`}
                      style={{ fontFamily: mono.css }}
                    >
                      <div className="text-xs font-semibold truncate">{mono.name}</div>
                      <div className="text-[10px] opacity-80 mt-0.5">0123 · {'{ }'}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="vault-card space-y-3">
              <div className="relative z-10 text-xs font-semibold text-zinc-100">{t.appTextSize}</div>
              <div className="relative z-10 tab-strip w-full grid grid-cols-3">
                {(['compact', 'default', 'comfortable'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    data-active={branding.fontScale === sz}
                    onClick={() => onUpdateBranding({ ...branding, fontScale: sz })}
                    className="tab-btn justify-center capitalize"
                  >
                    <span>{sz}</span>
                  </button>
                ))}
              </div>
              <p className="relative z-10 text-[11px] text-zinc-400">
                Khmer script automatically adjusts line height so vowels and subscripts stay crisp.
              </p>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: CARD & TAB STYLES */}
      {activeTab === 'styles' && (
        <div className="space-y-6">
          {/* Live Interactive Preview Strip */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
            <div className="lg:col-span-2 vault-card flex flex-col justify-between gap-4">
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 icon-emblem shrink-0">
                    <Wrench className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-emerald-400">Live Style Preview</div>
                    <h3 className="text-base font-bold text-zinc-100 mt-0.5">
                      {branding.language === 'km'
                        ? 'ឧបករណ៍បម្លែង និង វិភាគទិន្នន័យ AI'
                        : 'Quantum Circuit & JSON Formatter'}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      {branding.language === 'km'
                        ? 'កាត ផ្ទាំង ភាពមូលជ្រុង និង ពុម្ពអក្សរប្ដូរភ្លាមៗនៅទីនេះ។'
                        : 'Every card, tab bar, radius, and font updates across the entire vault live.'}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-0.5 text-xs font-medium text-emerald-400 shrink-0">
                  {t.toolsOpen} <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="relative z-10 tab-strip self-start">
                <button type="button" data-active="true" className="tab-btn">
                  {t.catAll}
                </button>
                <button type="button" data-active="false" className="tab-btn">
                  {t.catAI}
                </button>
                <button type="button" data-active="false" className="tab-btn">
                  {t.catScience}
                </button>
              </div>
            </div>

            <div className="vault-card space-y-4">
              <div className="relative z-10 space-y-2">
                <div className="text-xs font-semibold text-zinc-100 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t.appAnimation}</span>
                </div>
                <div className="tab-strip w-full grid grid-cols-3">
                  {(['full', 'subtle', 'off'] as AnimationMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      data-active={branding.animationMode === mode}
                      onClick={() => onUpdateBranding({ ...branding, animationMode: mode })}
                      className="tab-btn justify-center capitalize"
                    >
                      <span>{mode}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative z-10 space-y-2">
                <div className="text-xs font-semibold text-zinc-100 flex items-center justify-between gap-2">
                  <span>{t.appAccentOverride}</span>
                  {branding.customAccent && (
                    <button
                      type="button"
                      onClick={() => onUpdateBranding({ ...branding, customAccent: null })}
                      className="text-[11px] text-zinc-400 hover:text-zinc-200 cursor-pointer"
                    >
                      {t.appUseThemeDefault}
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {ACCENT_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onUpdateBranding({ ...branding, customAccent: hex })}
                      className={`w-6 h-6 rounded-full cursor-pointer transition-transform hover:scale-110 border-2 ${
                        branding.customAccent === hex ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                  <input
                    type="color"
                    value={branding.customAccent || '#22d3ee'}
                    onChange={(e) => onUpdateBranding({ ...branding, customAccent: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                    title="Pick custom accent color"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 5 Card Styles */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-100">{t.appCardStyle} (5)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {CARD_STYLES.map((styleOpt) => {
                const active = branding.cardStyle === styleOpt.id;
                return (
                  <button
                    key={styleOpt.id}
                    type="button"
                    onClick={() => onUpdateBranding({ ...branding, cardStyle: styleOpt.id })}
                    className={`p-4 rounded-xl border text-left cursor-pointer transition-colors space-y-1.5 ${
                      active
                        ? 'border-emerald-400 bg-zinc-900 ring-1 ring-emerald-400/50'
                        : 'border-zinc-800 theme-surface hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-100">{styleOpt.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-snug">{styleOpt.desc}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4 Tab Bar Styles */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-100">{t.appTabStyle} (4)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {TAB_STYLES.map((tabOpt) => {
                const active = branding.tabStyle === tabOpt.id;
                return (
                  <button
                    key={tabOpt.id}
                    type="button"
                    onClick={() => onUpdateBranding({ ...branding, tabStyle: tabOpt.id })}
                    className={`p-4 rounded-xl border text-left cursor-pointer transition-colors space-y-1.5 ${
                      active
                        ? 'border-emerald-400 bg-zinc-900 ring-1 ring-emerald-400/50'
                        : 'border-zinc-800 theme-surface hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-100">{tabOpt.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-snug">{tabOpt.desc}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4 Corner Radii */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-100">{t.appCornerRadius} (4)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CORNER_RADII.map((rad) => {
                const active = branding.cornerRadius === rad.id;
                return (
                  <button
                    key={rad.id}
                    type="button"
                    onClick={() => onUpdateBranding({ ...branding, cornerRadius: rad.id })}
                    className={`p-4 border text-left cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'border-emerald-400 bg-zinc-900 ring-1 ring-emerald-400/50'
                        : 'border-zinc-800 theme-surface hover:border-zinc-600'
                    }`}
                    style={{ borderRadius: rad.card }}
                  >
                    <div>
                      <div className="text-xs font-semibold text-zinc-100">{rad.label}</div>
                      <div className="text-[11px] font-mono text-zinc-400 mt-0.5">{rad.card}</div>
                    </div>
                    {active && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: LAYOUT & SPACING */}
      {activeTab === 'layout' && (
        <div className="space-y-6">
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-100">{t.appLayoutMode} (4)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {LAYOUT_MODES.map((mode) => {
                const active = branding.layoutMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      onUpdateBranding({ ...branding, layoutMode: mode.id });
                      showNotice(`Layout switched to ${mode.label}.`);
                    }}
                    className={`vault-card text-left cursor-pointer space-y-3 ${
                      active ? '!border-emerald-400 ring-1 ring-emerald-400/50' : ''
                    }`}
                  >
                    <div className="relative z-10">
                      <LayoutWireframe mode={mode.id} />
                    </div>
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-zinc-100">{mode.label}</span>
                        {active && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-1 leading-snug">{mode.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-100">{t.appDensity} (3)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {DENSITY_MODES.map((den) => {
                const active = branding.density === den.id;
                return (
                  <button
                    key={den.id}
                    type="button"
                    onClick={() => onUpdateBranding({ ...branding, density: den.id })}
                    className={`vault-card text-left cursor-pointer space-y-1.5 ${
                      active ? '!border-emerald-400 ring-1 ring-emerald-400/50' : ''
                    }`}
                  >
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-100">{den.label}</span>
                      <span className="text-[11px] font-mono text-zinc-400">{den.pad}</span>
                    </div>
                    <p className="relative z-10 text-[11px] text-zinc-400">{den.desc}</p>
                    {active && (
                      <div className="relative z-10 text-[11px] text-emerald-400 font-medium flex items-center gap-1 pt-1">
                        <Check className="w-3.5 h-3.5" /> Active
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: LOGO & LAYERS */}
      {activeTab === 'brand' && (
        <div className="space-y-5">
          {/* Quick Visual Library Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="tab-strip self-start overflow-x-auto no-scrollbar max-w-full">
              {[
                { id: 'all', label: 'All Layers' },
                ...(profile && onUpdateProfile ? [{ id: 'avatar', label: `Avatars (${AVATAR_PRESETS.length})` }] : []),
                { id: 'logo', label: `Logos (${LOGO_PRESETS.length})` },
                { id: 'background', label: `Backgrounds (${BACKGROUND_PRESETS.length})` },
                { id: 'foreground', label: `Foregrounds (${FOREGROUND_PRESETS.length})` },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  data-active={brandSection === s.id}
                  onClick={() => setBrandSection(s.id as typeof brandSection)}
                  className="tab-btn"
                >
                  <span>{s.label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleShuffleAllVisuals}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold btn-accent rounded-lg cursor-pointer whitespace-nowrap"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Shuffle All Visuals
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateBranding({
                    ...branding,
                    logoDataUrl: null,
                    backgroundDataUrl: null,
                    foregroundDataUrl: null,
                  });
                  if (profile && onUpdateProfile) {
                    onUpdateProfile({ ...profile, avatarDataUrl: null });
                  }
                  showNotice('Cleared custom and preset visuals.');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear Visuals
              </button>
            </div>
          </div>

          <section className={`grid grid-cols-1 gap-5 ${brandSection === 'all' ? 'md:grid-cols-2' : ''}`}>
            {/* 0. Profile Avatar Switcher & Upload */}
            {profile && onUpdateProfile && (brandSection === 'all' || brandSection === 'avatar') && (
              <div className="vault-card space-y-4">
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-zinc-100">Profile Avatar</div>
                    <div className="text-[11px] text-zinc-400">Pick from {AVATAR_PRESETS.length} built-in avatars or upload your own</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => applyPresetAvatar(pickRandomPreset(AVATAR_PRESETS))}
                      className="text-xs text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Shuffle className="w-3 h-3" /> Random
                    </button>
                    {profile.avatarDataUrl && (
                      <button
                        type="button"
                        onClick={() => onUpdateProfile({ ...profile, avatarDataUrl: null })}
                        className="text-xs text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative z-10 flex items-center gap-3">
                  <div className="h-20 w-20 rounded-2xl bg-zinc-950 border border-zinc-700 flex items-center justify-center overflow-hidden shrink-0">
                    {profile.avatarDataUrl ? (
                      <img
                        src={profile.avatarDataUrl}
                        alt={profile.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Camera className="w-6 h-6 text-zinc-500 opacity-60" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        handleAvatarUpload(e.target.files?.[0]);
                        if (avatarInputRef.current) avatarInputRef.current.value = '';
                      }}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      className="w-full py-2 text-xs font-semibold rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5 text-emerald-400" />
                      Upload Custom Photo (Optional)
                    </button>
                    <p className="text-[11px] text-zinc-400">
                      Applied across your Profile &amp; CV page and sidebar footer.
                    </p>
                  </div>
                </div>

                <div className={`relative z-10 grid gap-2 pt-2 border-t border-zinc-800 ${brandSection === 'avatar' ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-6'}`}>
                  {AVATAR_PRESETS.map((preset) => {
                    const active = profile.avatarDataUrl === preset.src;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPresetAvatar(preset)}
                        title={`${preset.name} · ${preset.category}`}
                        className={`group relative aspect-square rounded-xl overflow-hidden border transition-transform hover:scale-105 cursor-pointer ${
                          active ? 'border-emerald-400 ring-2 ring-emerald-400/50' : 'border-zinc-800 hover:border-zinc-500'
                        }`}
                      >
                        <img src={preset.src} alt={preset.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        {active && (
                          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-400 text-zinc-950 flex items-center justify-center">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 1. Logo Switcher & Upload */}
            {(brandSection === 'all' || brandSection === 'logo') && (
              <div className="vault-card space-y-4">
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-zinc-100">Workspace Logo</div>
                    <div className="text-[11px] text-zinc-400">Switch between {LOGO_PRESETS.length} vector marks or upload your own</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => applyPresetLogo(pickRandomPreset(LOGO_PRESETS))}
                      className="text-xs text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Shuffle className="w-3 h-3" /> Random
                    </button>
                    {branding.logoDataUrl && (
                      <button
                        type="button"
                        onClick={() => onUpdateBranding({ ...branding, logoDataUrl: null })}
                        className="text-xs text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative z-10 flex items-center gap-3">
                  <div className="h-20 w-20 rounded-2xl bg-zinc-950 border border-zinc-700 flex items-center justify-center overflow-hidden shrink-0 p-2">
                    {branding.logoDataUrl ? (
                      <img
                        src={branding.logoDataUrl}
                        alt="Active logo preview"
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full object-contain rounded-lg"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-zinc-500 opacity-60" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e.target.files?.[0], 'logoDataUrl', 360)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="w-full py-2 text-xs font-semibold rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5 text-emerald-400" />
                      Upload Custom Logo (Optional)
                    </button>
                    <p className="text-[11px] text-zinc-400">
                      Shown in the sidebar brand header and exported workspace theme pack.
                    </p>
                  </div>
                </div>

                <div className={`relative z-10 grid gap-2 pt-2 border-t border-zinc-800 ${brandSection === 'logo' ? 'grid-cols-4 sm:grid-cols-8' : 'grid-cols-4 sm:grid-cols-8'}`}>
                  {LOGO_PRESETS.map((preset) => {
                    const active = branding.logoDataUrl === preset.src;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPresetLogo(preset)}
                        title={`${preset.name} · ${preset.category}`}
                        className={`group relative aspect-square rounded-xl overflow-hidden border bg-zinc-950 transition-transform hover:scale-105 cursor-pointer ${
                          active ? 'border-emerald-400 ring-2 ring-emerald-400/50' : 'border-zinc-800 hover:border-zinc-500'
                        }`}
                      >
                        <img src={preset.src} alt={preset.name} referrerPolicy="no-referrer" className="w-full h-full object-contain" />
                        {active && (
                          <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 text-zinc-950 flex items-center justify-center">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-zinc-800">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">Site Name</label>
                    <input
                      type="text"
                      value={branding.siteName}
                      onChange={(e) => onUpdateBranding({ ...branding, siteName: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">Site Tagline</label>
                    <input
                      type="text"
                      value={branding.siteTagline}
                      onChange={(e) => onUpdateBranding({ ...branding, siteTagline: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 2. Background Layer Switcher & Upload */}
            {(brandSection === 'all' || brandSection === 'background') && (
              <div className="vault-card space-y-4">
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-zinc-100">Background Layer</div>
                    <div className="text-[11px] text-zinc-400">Choose from {BACKGROUND_PRESETS.length} wallpapers &amp; patterns or upload your own</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => applyPresetBackground(pickRandomPreset(BACKGROUND_PRESETS))}
                      className="text-xs text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Shuffle className="w-3 h-3" /> Random
                    </button>
                    {branding.backgroundDataUrl && (
                      <button
                        type="button"
                        onClick={() => onUpdateBranding({ ...branding, backgroundDataUrl: null })}
                        className="text-xs text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative z-10 h-24 rounded-lg bg-zinc-950 border border-zinc-700 flex items-center justify-center overflow-hidden">
                  {branding.backgroundDataUrl ? (
                    <img
                      src={branding.backgroundDataUrl}
                      alt="Active background preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-xs text-zinc-500">
                      <ImageIcon className="w-5 h-5 mx-auto mb-1 opacity-60" />
                      Animated theme aurora active
                    </div>
                  )}
                </div>

                <div className={`relative z-10 grid gap-2 ${brandSection === 'background' ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-4'}`}>
                  {BACKGROUND_PRESETS.map((preset) => {
                    const active = branding.backgroundDataUrl === preset.src;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPresetBackground(preset)}
                        title={`${preset.name} · ${preset.category}`}
                        className={`group relative aspect-[16/10] rounded-lg overflow-hidden border text-left cursor-pointer ${
                          active ? 'border-emerald-400 ring-2 ring-emerald-400/50' : 'border-zinc-800 hover:border-zinc-500'
                        }`}
                      >
                        <img src={preset.src} alt={preset.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-1.5 py-1">
                          <div className="text-[10px] font-medium text-zinc-100 truncate">{preset.name}</div>
                        </div>
                        {active && (
                          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-400 text-zinc-950 flex items-center justify-center">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <input
                  ref={bgInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files?.[0], 'backgroundDataUrl', 1400)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => bgInputRef.current?.click()}
                  className="relative z-10 w-full py-2 text-xs font-semibold rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  Upload Custom Background (Optional)
                </button>

                <div className="relative z-10 space-y-2.5 pt-2 border-t border-zinc-800 text-xs">
                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                      <span>Opacity</span>
                      <span className="font-mono tabular-nums">{Math.round(branding.backgroundOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={0.9}
                      step={0.05}
                      value={branding.backgroundOpacity}
                      onChange={(e) =>
                        onUpdateBranding({ ...branding, backgroundOpacity: Number(e.target.value) })
                      }
                      className="w-full accent-emerald-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                        <span>Blur</span>
                        <span className="font-mono tabular-nums">{branding.backgroundBlur}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={24}
                        step={1}
                        value={branding.backgroundBlur}
                        onChange={(e) =>
                          onUpdateBranding({ ...branding, backgroundBlur: Number(e.target.value) })
                        }
                        className="w-full accent-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">Fit Mode</label>
                      <select
                        value={branding.backgroundFit}
                        onChange={(e) =>
                          onUpdateBranding({ ...branding, backgroundFit: e.target.value as BackgroundFit })
                        }
                        className="w-full px-2 py-1 text-xs bg-zinc-950 border border-zinc-800 rounded-md text-zinc-100"
                      >
                        <option value="cover">Cover</option>
                        <option value="contain">Contain</option>
                        <option value="repeat">Tile</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Foreground Overlay Switcher & Upload */}
            {(brandSection === 'all' || brandSection === 'foreground') && (
              <div className="vault-card space-y-4">
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-zinc-100">Foreground Overlay</div>
                    <div className="text-[11px] text-zinc-400">Layer {FOREGROUND_PRESETS.length} subtle textures, glows &amp; frames or upload your own</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => applyPresetForeground(pickRandomPreset(FOREGROUND_PRESETS))}
                      className="text-xs text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Shuffle className="w-3 h-3" /> Random
                    </button>
                    {branding.foregroundDataUrl && (
                      <button
                        type="button"
                        onClick={() => onUpdateBranding({ ...branding, foregroundDataUrl: null })}
                        className="text-xs text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative z-10 h-24 rounded-lg bg-zinc-900 border border-zinc-700 flex items-center justify-center overflow-hidden">
                  {branding.foregroundDataUrl ? (
                    <img
                      src={branding.foregroundDataUrl}
                      alt="Active foreground preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-xs text-zinc-500">
                      <Layers className="w-5 h-5 mx-auto mb-1 opacity-60" />
                      No foreground overlay active
                    </div>
                  )}
                </div>

                <div className={`relative z-10 grid gap-2 ${brandSection === 'foreground' ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3 sm:grid-cols-4'}`}>
                  {FOREGROUND_PRESETS.map((preset) => {
                    const active = branding.foregroundDataUrl === preset.src;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPresetForeground(preset)}
                        title={`${preset.name} · ${preset.category}`}
                        className={`group relative aspect-[16/10] rounded-lg overflow-hidden border bg-gradient-to-br from-zinc-900 via-slate-900 to-zinc-800 text-left cursor-pointer ${
                          active ? 'border-emerald-400 ring-2 ring-emerald-400/50' : 'border-zinc-800 hover:border-zinc-500'
                        }`}
                      >
                        <img
                          src={preset.src}
                          alt={preset.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-90"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-1.5 py-1">
                          <div className="text-[10px] font-medium text-zinc-100 truncate">{preset.name}</div>
                        </div>
                        {active && (
                          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-400 text-zinc-950 flex items-center justify-center">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <input
                  ref={fgInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files?.[0], 'foregroundDataUrl', 1200)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fgInputRef.current?.click()}
                  className="relative z-10 w-full py-2 text-xs font-semibold rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  Upload Custom Foreground (Optional)
                </button>

                <div className="relative z-10 space-y-2.5 pt-2 border-t border-zinc-800 text-xs">
                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                      <span>Overlay Opacity</span>
                      <span className="font-mono tabular-nums">{Math.round(branding.foregroundOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.02}
                      max={0.5}
                      step={0.02}
                      value={branding.foregroundOpacity}
                      onChange={(e) =>
                        onUpdateBranding({ ...branding, foregroundOpacity: Number(e.target.value) })
                      }
                      className="w-full accent-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">Blend Mode</label>
                    <select
                      value={branding.foregroundBlend}
                      onChange={(e) =>
                        onUpdateBranding({
                          ...branding,
                          foregroundBlend: e.target.value as ForegroundBlend,
                        })
                      }
                      className="w-full px-2 py-1 text-xs bg-zinc-950 border border-zinc-800 rounded-md text-zinc-100"
                    >
                      <option value="screen">Screen (Bright highlights)</option>
                      <option value="overlay">Overlay (High contrast)</option>
                      <option value="soft-light">Soft Light (Subtle)</option>
                      <option value="multiply">Multiply (Darken)</option>
                      <option value="normal">Normal</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
