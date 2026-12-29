import React from 'react';
import {
  LayoutDashboard,
  CalendarClock,
  BookOpenCheck,
  Compass,
  Wrench,
  Sparkles,
  Bot,
  Flame,
  WalletCards,
  Library,
  BookmarkCheck,
  Archive,
  User,
  Atom,
  Code2,
  Palette,
  Terminal,
  Briefcase,
  FileImage,
} from 'lucide-react';
import { ActiveModule, UserProfile } from '../../types';
import { BrandingConfig } from '../../services/theme';
import { getTranslations } from '../../services/i18n';

interface SidebarProps {
  activeModule: ActiveModule;
  onNavigate: (module: ActiveModule) => void;
  habitsPendingCount: number;
  activeEventsCount: number;
  booksReadingCount: number;
  toolsCount: number;
  resourcesCount: number;
  profile: UserProfile;
  branding: BrandingConfig;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onNavigate,
  habitsPendingCount,
  activeEventsCount,
  booksReadingCount,
  toolsCount,
  resourcesCount,
  profile,
  branding,
}) => {
  const t = getTranslations(branding.language);
  const layoutMode = branding.layoutMode || 'sidebar';
  const isCompact = layoutMode === 'compact';
  const isRight = layoutMode === 'right';
  const isTopnav = layoutMode === 'topnav';

  const initials =
    profile.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'CC';

  const navSections = [
    {
      title: t.secCore,
      items: [
        { id: 'overview' as ActiveModule, label: t.navOverview, icon: LayoutDashboard, badge: null },
        { id: 'profile' as ActiveModule, label: t.navProfile, icon: User, badge: null },
      ],
    },
    {
      title: t.secScienceTools,
      items: [
        {
          id: 'tech' as ActiveModule,
          label: t.navTools,
          icon: Wrench,
          badge: `${Math.floor(toolsCount / 100) * 100}+`,
        },
        {
          id: 'mediastudio' as ActiveModule,
          label: t.navMediaStudio,
          icon: FileImage,
          badge: 'Pro',
        },
        {
          id: 'resources' as ActiveModule,
          label: t.navResources,
          icon: BookmarkCheck,
          badge: resourcesCount > 0 ? `${resourcesCount}` : null,
        },
        { id: 'discover' as ActiveModule, label: t.navDiscover, icon: Atom, badge: 'Live' },
        { id: 'sandbox' as ActiveModule, label: t.navSandbox, icon: Terminal, badge: null },
        { id: 'vibecoding' as ActiveModule, label: t.navVibeCoding, icon: Code2, badge: null },
        { id: 'procurement' as ActiveModule, label: t.navProcurement, icon: Briefcase, badge: null },
      ],
    },
    {
      title: t.secAiKnowledge,
      items: [
        { id: 'ai' as ActiveModule, label: t.navAI, icon: Sparkles, badge: null },
        { id: 'agent' as ActiveModule, label: t.navAgent, icon: Bot, badge: null },
        { id: 'knowledge' as ActiveModule, label: t.navKnowledge, icon: BookOpenCheck, badge: null },
        { id: 'research' as ActiveModule, label: t.navResearch, icon: Compass, badge: null },
        {
          id: 'books' as ActiveModule,
          label: t.navBooks,
          icon: Library,
          badge: booksReadingCount > 0 ? `${booksReadingCount}` : null,
        },
      ],
    },
    {
      title: t.secProductivity,
      items: [
        {
          id: 'scheduling' as ActiveModule,
          label: t.navScheduling,
          icon: CalendarClock,
          badge: activeEventsCount > 0 ? `${activeEventsCount}` : null,
        },
        {
          id: 'habits' as ActiveModule,
          label: t.navHabits,
          icon: Flame,
          badge: habitsPendingCount > 0 ? `${habitsPendingCount}` : null,
        },
        { id: 'finance' as ActiveModule, label: t.navFinance, icon: WalletCards, badge: null },
      ],
    },
    {
      title: t.secCustomize,
      items: [
        { id: 'appearance' as ActiveModule, label: t.navAppearance, icon: Palette, badge: '20' },
        { id: 'backup' as ActiveModule, label: t.navBackup, icon: Archive, badge: null },
      ],
    },
  ];

  // Horizontal Top Bar Navigation Mode
  if (isTopnav) {
    const allItems = navSections.flatMap((s) => s.items);
    return (
      <nav
        className="no-print border-b border-zinc-800 px-4 md:px-8 py-2 flex items-center gap-3 overflow-x-auto no-scrollbar shrink-0 z-20"
        style={{ backgroundColor: 'var(--bg-sidebar)' }}
      >
        <button
          type="button"
          onClick={() => onNavigate('appearance')}
          className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-700/80 flex items-center justify-center overflow-hidden shrink-0 cursor-pointer"
          title={branding.siteName}
        >
          {branding.logoDataUrl ? (
            <img src={branding.logoDataUrl} alt={branding.siteName} className="w-full h-full object-contain" />
          ) : (
            <span className="text-emerald-400 font-bold text-[11px] font-mono">{initials}</span>
          )}
        </button>
        <div className="tab-strip shrink-0">
          {allItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-active={isActive}
                onClick={() => onNavigate(item.id)}
                className="tab-btn"
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    );
  }

  return (
    <aside
      className={`${isCompact ? 'w-[72px]' : 'w-64'} ${
        isRight ? 'border-l' : 'border-r'
      } border-zinc-800 flex flex-col shrink-0 select-none relative z-20 transition-[width] duration-200`}
      style={{ backgroundColor: 'var(--bg-sidebar)' }}
    >
      {/* Brand / Uploadable Logo */}
      <button
        type="button"
        onClick={() => onNavigate('appearance')}
        className={`h-16 border-b border-zinc-800 flex items-center text-left hover:opacity-90 transition-opacity cursor-pointer ${
          isCompact ? 'justify-center px-2' : 'px-4 gap-3'
        }`}
        title={branding.siteName || 'Customize logo, theme, and branding'}
      >
        <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-700/80 flex items-center justify-center overflow-hidden shrink-0">
          {branding.logoDataUrl ? (
            <img
              src={branding.logoDataUrl}
              alt={branding.siteName}
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="text-emerald-400 font-bold text-xs font-mono">{initials}</span>
          )}
        </div>
        {!isCompact && (
          <div className="min-w-0">
            <div className="text-sm font-bold tracking-tight text-zinc-100 truncate">
              {branding.siteName || profile.name}
            </div>
            <div className="text-[11px] text-zinc-400 truncate">
              {branding.siteTagline || profile.title}
            </div>
          </div>
        )}
      </button>

      {/* Nav List */}
      <nav className={`flex-1 overflow-y-auto py-4 ${isCompact ? 'px-2 space-y-2' : 'px-3 space-y-5'}`}>
        {navSections.map((section) => (
          <div key={section.title} className="space-y-1">
            {!isCompact && (
              <div className="px-2.5 text-[10px] font-semibold text-zinc-500 tracking-wider">
                {section.title}
              </div>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => onNavigate(item.id)}
                    className={`w-full flex items-center rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isCompact ? 'justify-center py-2.5 px-2' : 'justify-between px-2.5 py-2 text-left'
                    } ${
                      isActive
                        ? 'btn-accent'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      {!isCompact && <span className="truncate whitespace-nowrap">{item.label}</span>}
                    </div>
                    {!isCompact && item.badge && (
                      <span
                        className={`text-[10px] font-mono tabular-nums ${
                          isActive ? 'opacity-85' : 'text-zinc-500'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Owner Link */}
      <button
        type="button"
        onClick={() => onNavigate('profile')}
        title={profile.name}
        className={`py-3 border-t border-zinc-800 text-[11px] text-zinc-400 hover:text-zinc-100 flex items-center gap-2.5 cursor-pointer transition-colors ${
          isCompact ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        {isCompact ? (
          profile.avatarDataUrl ? (
            <img src={profile.avatarDataUrl} alt={profile.name} className="w-7 h-7 rounded-full object-cover border border-zinc-700" />
          ) : (
            <User className="w-4 h-4" />
          )
        ) : (
          <>
            <div className="flex items-center gap-2 min-w-0">
              {profile.avatarDataUrl && (
                <img src={profile.avatarDataUrl} alt={profile.name} className="w-6 h-6 rounded-full object-cover border border-zinc-700 shrink-0" />
              )}
              <span className="truncate font-medium">{profile.name}</span>
            </div>
            <span className="text-[10px] text-zinc-500 truncate ml-2 shrink-0">{profile.location.split(',')[0]}</span>
          </>
        )}
      </button>
    </aside>
  );
};
