import React, { useState } from 'react';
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
  ChevronDown,
  ChevronRight,
  Pin,
  PinOff,
  SlidersHorizontal,
  Eye,
  EyeOff,
  RotateCcw,
  X,
  Lock,
} from 'lucide-react';
import { ActiveModule, UserProfile } from '../../types';
import { BrandingConfig } from '../../services/theme';
import { getTranslations } from '../../services/i18n';
import {
  WorkspacePrefs,
  DEFAULT_WORKSPACE_PREFS,
  PROTECTED_MODULES,
} from '../../services/workspacePrefs';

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
  prefs: WorkspacePrefs;
  onUpdatePrefs: (next: WorkspacePrefs) => void;
}

interface NavItem {
  id: ActiveModule;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string | null;
}

interface NavSection {
  key: string;
  title: string;
  items: NavItem[];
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
  prefs,
  onUpdatePrefs,
}) => {
  const [isManageOpen, setIsManageOpen] = useState(false);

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

  const navSections: NavSection[] = [
    {
      key: 'core',
      title: t.secCore,
      items: [
        { id: 'overview', label: t.navOverview, icon: LayoutDashboard, badge: null },
        { id: 'profile', label: t.navProfile, icon: User, badge: null },
      ],
    },
    {
      key: 'science-tools',
      title: t.secScienceTools,
      items: [
        {
          id: 'tech',
          label: t.navTools,
          icon: Wrench,
          badge: `${Math.floor(toolsCount / 100) * 100}+`,
        },
        {
          id: 'mediastudio',
          label: t.navMediaStudio,
          icon: FileImage,
          badge: 'Pro',
        },
        {
          id: 'resources',
          label: t.navResources,
          icon: BookmarkCheck,
          badge: resourcesCount > 0 ? `${resourcesCount}` : null,
        },
        { id: 'discover', label: t.navDiscover, icon: Atom, badge: 'Live' },
        { id: 'sandbox', label: t.navSandbox, icon: Terminal, badge: null },
        { id: 'vibecoding', label: t.navVibeCoding, icon: Code2, badge: null },
        { id: 'procurement', label: t.navProcurement, icon: Briefcase, badge: null },
      ],
    },
    {
      key: 'ai-knowledge',
      title: t.secAiKnowledge,
      items: [
        { id: 'ai', label: t.navAI, icon: Sparkles, badge: null },
        { id: 'agent', label: t.navAgent, icon: Bot, badge: null },
        { id: 'knowledge', label: t.navKnowledge, icon: BookOpenCheck, badge: null },
        { id: 'research', label: t.navResearch, icon: Compass, badge: null },
        {
          id: 'books',
          label: t.navBooks,
          icon: Library,
          badge: booksReadingCount > 0 ? `${booksReadingCount}` : null,
        },
      ],
    },
    {
      key: 'productivity',
      title: t.secProductivity,
      items: [
        {
          id: 'scheduling',
          label: t.navScheduling,
          icon: CalendarClock,
          badge: activeEventsCount > 0 ? `${activeEventsCount}` : null,
        },
        {
          id: 'habits',
          label: t.navHabits,
          icon: Flame,
          badge: habitsPendingCount > 0 ? `${habitsPendingCount}` : null,
        },
        { id: 'finance', label: t.navFinance, icon: WalletCards, badge: null },
      ],
    },
    {
      key: 'customize',
      title: t.secCustomize,
      items: [
        { id: 'appearance', label: t.navAppearance, icon: Palette, badge: '20' },
        { id: 'backup', label: t.navBackup, icon: Archive, badge: null },
      ],
    },
  ];

  const allItems = navSections.flatMap((s) => s.items);
  const itemById = new Map<ActiveModule, NavItem>(allItems.map((i) => [i.id, i]));
  const hiddenSet = new Set<ActiveModule>(prefs.hiddenModules);
  const pinnedSet = new Set<ActiveModule>(prefs.pinnedModules);
  const collapsedSet = new Set<string>(prefs.collapsedSections);

  const isHidden = (id: ActiveModule) => hiddenSet.has(id) && !PROTECTED_MODULES.has(id);

  const pinnedItems = prefs.pinnedModules
    .map((id) => itemById.get(id))
    .filter((item): item is NavItem => Boolean(item));

  const visibleSections = navSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => !isHidden(item.id)),
    }))
    .filter((section) => section.items.length > 0);

  const togglePin = (id: ActiveModule) => {
    const nextPinned = pinnedSet.has(id)
      ? prefs.pinnedModules.filter((m) => m !== id)
      : [...prefs.pinnedModules, id];
    onUpdatePrefs({ ...prefs, pinnedModules: nextPinned });
  };

  const toggleHide = (id: ActiveModule) => {
    if (PROTECTED_MODULES.has(id)) return;
    const willHide = !hiddenSet.has(id);
    const nextHidden = willHide
      ? [...prefs.hiddenModules, id]
      : prefs.hiddenModules.filter((m) => m !== id);
    onUpdatePrefs({ ...prefs, hiddenModules: nextHidden });
  };

  const toggleSection = (key: string) => {
    const nextCollapsed = collapsedSet.has(key)
      ? prefs.collapsedSections.filter((k) => k !== key)
      : [...prefs.collapsedSections, key];
    onUpdatePrefs({ ...prefs, collapsedSections: nextCollapsed });
  };

  const resetLayout = () => {
    onUpdatePrefs({
      ...prefs,
      pinnedModules: DEFAULT_WORKSPACE_PREFS.pinnedModules,
      hiddenModules: DEFAULT_WORKSPACE_PREFS.hiddenModules,
      collapsedSections: DEFAULT_WORKSPACE_PREFS.collapsedSections,
    });
  };

  const hiddenCount = prefs.hiddenModules.filter((id) => !PROTECTED_MODULES.has(id)).length;

  const manageModal = isManageOpen && (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 backdrop-blur-sm p-4"
      onClick={() => setIsManageOpen(false)}
    >
      <div
        className="w-full max-w-xl max-h-[85vh] flex flex-col rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-emerald-400 shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-zinc-100 truncate">Manage Modules</h3>
              <p className="text-[11px] text-zinc-400 truncate">
                Pin favorites to the top and Dashboard, or hide modules you rarely use.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsManageOpen(false)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {navSections.map((section) => (
            <div key={section.key} className="space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 px-1">
                {section.title}
              </div>
              <div className="space-y-1.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const pinned = pinnedSet.has(item.id);
                  const hidden = isHidden(item.id);
                  const protectedMod = PROTECTED_MODULES.has(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl border transition-colors ${
                        hidden
                          ? 'bg-zinc-950/50 border-zinc-800/60 opacity-65'
                          : 'bg-zinc-950/80 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 text-zinc-300 shrink-0" />
                        <span className="text-xs font-medium text-zinc-100 truncate">
                          {item.label}
                        </span>
                        {protectedMod && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-500">
                            <Lock className="w-3 h-3" />
                            Core
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => togglePin(item.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                            pinned
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                          }`}
                          title={pinned ? 'Unpin favorite' : 'Pin to favorites'}
                        >
                          {pinned ? <PinOff className="w-3 h-3" /> : <Pin className="w-3 h-3" />}
                          <span>{pinned ? 'Pinned' : 'Pin'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={protectedMod}
                          onClick={() => toggleHide(item.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                            protectedMod
                              ? 'bg-zinc-900/60 border-zinc-800/60 text-zinc-600 cursor-not-allowed'
                              : hidden
                                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 cursor-pointer hover:bg-amber-500/25'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 cursor-pointer'
                          }`}
                          title={
                            protectedMod
                              ? 'Core module cannot be hidden'
                              : hidden
                                ? 'Show module in sidebar'
                                : 'Hide module from sidebar'
                          }
                        >
                          {hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          <span>{hidden ? 'Hidden' : 'Show'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-zinc-800 flex items-center justify-between gap-3 bg-zinc-950/40 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={resetLayout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 hover:text-zinc-100 bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/80 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Layout
            </button>
            <span className="text-[11px] text-zinc-500 font-mono tabular-nums hidden sm:inline">
              {prefs.pinnedModules.length} pinned · {hiddenCount} hidden
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsManageOpen(false)}
            className="btn-accent px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );

  // Horizontal Top Bar Navigation Mode
  if (isTopnav) {
    const visibleTopItems = allItems.filter((item) => !isHidden(item.id));
    return (
      <>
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
            {visibleTopItems.map((item) => {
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
          <button
            type="button"
            onClick={() => setIsManageOpen(true)}
            className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 shrink-0 cursor-pointer transition-colors"
            title="Manage Modules"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Modules</span>
          </button>
        </nav>
        {manageModal}
      </>
    );
  }

  return (
    <>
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
        <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-700/80 flex items-center justify-center overflow-hidden shrink-0 shadow-[0_3px_0_0_rgba(0,0,0,0.45)]">
            {branding.logoDataUrl ? (
              <img
                src={branding.logoDataUrl}
                alt={branding.siteName}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-emerald-400 font-extrabold text-sm font-mono">{initials}</span>
            )}
          </div>
          {!isCompact && (
            <div className="min-w-0">
              <div className="text-[15.5px] font-extrabold tracking-tight text-zinc-100 title-3d truncate leading-tight">
                {branding.siteName || profile.name}
              </div>
              <div className="text-[11px] font-semibold text-zinc-400 truncate mt-0.5">
                {branding.siteTagline || profile.title}
              </div>
            </div>
          )}
        </button>

        {/* Nav List */}
        <nav className={`flex-1 overflow-y-auto py-4 ${isCompact ? 'px-2 space-y-2' : 'px-3 space-y-4'}`}>
          {/* Pinned Favorites Section */}
          {pinnedItems.length > 0 && (
            <div className={`space-y-1 ${isCompact ? 'pb-2 border-b border-zinc-800/80' : ''}`}>
              {!isCompact && (
                <div className="px-2.5 flex items-center justify-between text-[10px] font-semibold text-emerald-400/90 tracking-wider">
                  <span className="inline-flex items-center gap-1">
                    <Pin className="w-2.5 h-2.5" />
                    PINNED
                  </span>
                  <span className="font-mono text-zinc-500">{pinnedItems.length}</span>
                </div>
              )}
              <div className="space-y-0.5">
                {pinnedItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.id;
                  return (
                    <div key={`pin-${item.id}`} className="group flex items-center gap-1">
                      <button
                        type="button"
                        title={item.label}
                        onClick={() => onNavigate(item.id)}
                        className={`flex-1 min-w-0 flex items-center rounded-lg text-[13.5px] font-bold transition-all cursor-pointer ${
                          isCompact ? 'justify-center py-2.5 px-2' : 'justify-between px-2.5 py-2 text-left'
                        } ${
                          isActive
                            ? 'btn-accent'
                            : 'text-zinc-200 hover:text-zinc-100 hover:bg-zinc-900/70'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 shrink-0" />
                          {!isCompact && (
                            <span className={`truncate whitespace-nowrap ${isActive ? '' : 'tool-name-3d'}`}>
                              {item.label}
                            </span>
                          )}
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
                      {!isCompact && (
                        <button
                          type="button"
                          onClick={() => togglePin(item.id)}
                          className="p-1.5 rounded-md text-emerald-400/70 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-zinc-100 hover:bg-zinc-900/80 transition-all cursor-pointer shrink-0"
                          title={`Unpin ${item.label}`}
                        >
                          <PinOff className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Collapsible Section Groups */}
          {visibleSections.map((section) => {
            const isCollapsed = !isCompact && collapsedSet.has(section.key);
            return (
              <div key={section.key} className="space-y-1">
                {!isCompact && (
                  <button
                    type="button"
                    onClick={() => toggleSection(section.key)}
                    className="w-full px-2.5 py-1 flex items-center justify-between text-[11px] font-extrabold text-zinc-500 hover:text-zinc-200 tracking-wider uppercase transition-colors cursor-pointer"
                    title={isCollapsed ? `Expand ${section.title}` : `Collapse ${section.title}`}
                  >
                    <span className="truncate">{section.title}</span>
                    {isCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                    )}
                  </button>
                )}
                {!isCollapsed && (
                  <div className="space-y-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeModule === item.id;
                      const isPinned = pinnedSet.has(item.id);
                      return (
                        <div key={item.id} className="group flex items-center gap-1">
                          <button
                            type="button"
                            title={item.label}
                            onClick={() => onNavigate(item.id)}
                            className={`flex-1 min-w-0 flex items-center rounded-lg text-[13.5px] font-bold transition-all cursor-pointer ${
                              isCompact ? 'justify-center py-2.5 px-2' : 'justify-between px-2.5 py-2 text-left'
                            } ${
                              isActive
                                ? 'btn-accent'
                                : 'text-zinc-300 hover:text-zinc-100 hover:bg-zinc-900/70'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Icon className="w-4 h-4 shrink-0" />
                              {!isCompact && (
                                <span className={`truncate whitespace-nowrap ${isActive ? '' : 'tool-name-3d'}`}>
                                  {item.label}
                                </span>
                              )}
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
                          {!isCompact && (
                            <button
                              type="button"
                              onClick={() => togglePin(item.id)}
                              className={`p-1.5 rounded-md transition-all cursor-pointer shrink-0 ${
                                isPinned
                                  ? 'text-emerald-400/80 opacity-60 hover:opacity-100 hover:bg-zinc-900/80'
                                  : 'text-zinc-500 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-emerald-400 hover:bg-zinc-900/80'
                              }`}
                              title={isPinned ? `Unpin ${item.label}` : `Pin ${item.label}`}
                            >
                              {isPinned ? <PinOff className="w-3 h-3" /> : <Pin className="w-3 h-3" />}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Manage Modules Trigger */}
        <div className={`border-t border-zinc-800/80 ${isCompact ? 'p-2' : 'px-3 py-2'}`}>
          <button
            type="button"
            onClick={() => setIsManageOpen(true)}
            title="Manage Modules"
            className={`w-full flex items-center rounded-lg text-[11px] font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/70 transition-colors cursor-pointer ${
              isCompact ? 'justify-center py-2' : 'justify-between px-2.5 py-1.5'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              {!isCompact && <span className="truncate">Manage Modules</span>}
            </span>
            {!isCompact && hiddenCount > 0 && (
              <span className="text-[10px] font-mono text-amber-400/90 tabular-nums">
                {hiddenCount} hid
              </span>
            )}
          </button>
        </div>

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
      {manageModal}
    </>
  );
};
