import React, { useState } from 'react';
import {
  Search,
  HardDrive,
  Sparkles,
  Command,
  Plus,
  Palette,
  Check,
  Wand2,
} from 'lucide-react';
import { ActiveModule, UserProfile } from '../../types';
import { BrandingConfig, THEMES } from '../../services/theme';
import { getTranslations } from '../../services/i18n';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeModule: ActiveModule;
  onNavigate: (module: ActiveModule) => void;
  onOpenCommandPalette: () => void;
  onOpenBackupModal: () => void;
  onOpenQuickCapture: () => void;
  habitsTodayPending: number;
  upcomingEventsCount: number;
  profile: UserProfile;
  branding: BrandingConfig;
  onSelectTheme: (themeId: string) => void;
  onToggleLanguage: () => void;
  onSurpriseMe?: () => void;
  cloudSyncSlot?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({
  activeModule,
  onNavigate,
  onOpenCommandPalette,
  onOpenBackupModal,
  onOpenQuickCapture,
  habitsTodayPending,
  upcomingEventsCount,
  profile,
  branding,
  onSelectTheme,
  onToggleLanguage,
  onSurpriseMe,
  cloudSyncSlot,
}) => {
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const t = getTranslations(branding.language);

  const getModuleTitle = () => {
    switch (activeModule) {
      case 'overview': return t.hdrOverview;
      case 'profile': return t.hdrProfile;
      case 'discover': return t.hdrDiscover;
      case 'sandbox': return t.hdrSandbox;
      case 'procurement': return t.hdrProcurement;
      case 'vibecoding': return t.hdrVibeCoding;
      case 'tech': return t.hdrTools;
      case 'mediastudio': return t.hdrMediaStudio;
      case 'resources': return t.hdrResources;
      case 'knowledge': return t.hdrKnowledge;
      case 'research': return t.hdrResearch;
      case 'scheduling': return t.hdrScheduling;
      case 'habits': return t.hdrHabits;
      case 'finance': return t.hdrFinance;
      case 'books': return t.hdrBooks;
      case 'ai': return t.hdrAI;
      case 'agent': return t.hdrAgent;
      case 'appearance': return t.hdrAppearance;
      case 'backup': return t.hdrBackup;
      default: return branding.siteName || 'Chin Chomraeun · Tech Vault';
    }
  };

  return (
    <header
      className="h-16 border-b border-zinc-800 backdrop-blur-md sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between gap-4 shrink-0"
      style={{ backgroundColor: 'var(--bg-surface)' }}
    >
      <div className="min-w-0">
        <h1 className="text-xl md:text-2xl font-extrabold text-zinc-100 title-3d truncate leading-tight">
          {getModuleTitle()}
        </h1>
        <div className="text-xs text-zinc-400 hidden sm:flex items-center gap-2 truncate">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="hover:text-emerald-400 font-medium transition-colors cursor-pointer"
          >
            {profile.name}
          </button>
          {habitsTodayPending > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>{habitsTodayPending} {t.habitsLeft}</span>
            </>
          )}
          {upcomingEventsCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>{upcomingEventsCount} {t.todayCount}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 relative">
        {cloudSyncSlot}
        <PWAInstallButton />

        {/* 1-Click English / Khmer Toggle */}
        <button
          type="button"
          onClick={onToggleLanguage}
          className="flex items-center gap-1 text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-2.5 py-1.5 rounded-lg cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          title={branding.language === 'km' ? 'Switch to English' : 'ប្ដូរទៅភាសាខ្មែរ'}
          style={branding.language === 'en' ? { fontFamily: "'Kantumruy Pro', 'Noto Sans Khmer', sans-serif" } : undefined}
        >
          <span>{branding.language === 'km' ? 'EN' : 'ខ្មែរ'}</span>
        </button>

        {/* 1-Click Surprise Me! 3D Vibe Mixer */}
        {onSurpriseMe && (
          <button
            type="button"
            onClick={onSurpriseMe}
            className="flex items-center gap-1.5 text-xs font-extrabold text-zinc-100 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 hover:border-emerald-400/70 px-3 py-1.5 rounded-lg cursor-pointer whitespace-nowrap shrink-0 transition-all shadow-[0_2px_0_0_rgba(0,0,0,0.45)] hover:-translate-y-0.5 active:translate-y-0.5"
            title="Surprise Me! Remix Theme, Logo, Avatar & 3D Vibe (Alt+S)"
          >
            <Wand2 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden lg:inline">Surprise</span>
          </button>
        )}

        {/* Quick Theme Switcher Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowThemeMenu((v) => !v)}
            className="flex items-center gap-1.5 text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            title={t.quickTheme}
          >
            <Palette className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden lg:inline">{t.btnThemes}</span>
          </button>

          {showThemeMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowThemeMenu(false)} />
              <div className="absolute right-0 mt-2 w-64 max-h-80 overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl p-2 z-50 space-y-1">
                <div className="px-2 py-1 text-[10px] font-semibold text-zinc-400 flex items-center justify-between">
                  <span>{t.quickTheme} ({THEMES.length})</span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowThemeMenu(false);
                      onNavigate('appearance');
                    }}
                    className="text-emerald-400 hover:underline cursor-pointer"
                  >
                    {t.brandingLink}
                  </button>
                </div>
                {THEMES.map((tItem) => {
                  const active = branding.themeId === tItem.id;
                  return (
                    <button
                      key={tItem.id}
                      type="button"
                      onClick={() => {
                        onSelectTheme(tItem.id);
                        setShowThemeMenu(false);
                      }}
                      className={`w-full px-2 py-1.5 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        active ? 'bg-zinc-950 text-emerald-400' : 'text-zinc-200 hover:bg-zinc-950/60'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex rounded overflow-hidden w-7 h-3.5 shrink-0 border border-zinc-700">
                          {tItem.swatches.slice(0, 3).map((c, idx) => (
                            <div key={idx} className="flex-1" style={{ backgroundColor: c }} />
                          ))}
                        </div>
                        <span className="truncate">{tItem.name}</span>
                      </div>
                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenQuickCapture}
          className="flex items-center gap-1.5 text-xs font-extrabold btn-accent px-3.5 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          title={t.btnCapture}
        >
          <Plus className="w-4 h-4 stroke-[2.75]" />
          <span className="hidden sm:inline">{t.btnCapture}</span>
        </button>

        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 text-xs font-bold text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          title="Search or Jump (Cmd+K)"
        >
          <Search className="w-3.5 h-3.5" />
          <kbd className="hidden md:inline-flex items-center gap-0.5 text-[10px] font-mono">
            <Command className="w-2.5 h-2.5" />K
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('ai')}
          className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden md:inline">{t.btnAI}</span>
        </button>

        <button
          type="button"
          onClick={onOpenBackupModal}
          className="flex items-center gap-1.5 text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          title="Upload / Download Vault"
        >
          <HardDrive className="w-3.5 h-3.5 text-zinc-400" />
          <span className="hidden md:inline">{t.btnVault}</span>
        </button>
      </div>
    </header>
  );
};
