import { ActiveModule } from '../types';

export type OverviewSectionId =
  | 'quickDrop'
  | 'pinnedStrip'
  | 'quickLaunch'
  | 'vitalCards'
  | 'agenda'
  | 'researchTools'
  | 'habits'
  | 'reading';

export interface WorkspacePrefs {
  pinnedModules: ActiveModule[];
  hiddenModules: ActiveModule[];
  collapsedSections: string[];
  overviewSections: Record<OverviewSectionId, boolean>;
}

const PREFS_KEY = 'cc_vault_workspace_prefs_v1';

export const DEFAULT_WORKSPACE_PREFS: WorkspacePrefs = {
  pinnedModules: ['tech', 'mediastudio', 'ai', 'appearance'],
  hiddenModules: [],
  collapsedSections: [],
  overviewSections: {
    quickDrop: true,
    pinnedStrip: true,
    quickLaunch: true,
    vitalCards: true,
    agenda: true,
    researchTools: true,
    habits: true,
    reading: true,
  },
};

export const PROTECTED_MODULES: ReadonlySet<ActiveModule> = new Set<ActiveModule>([
  'overview',
  'appearance',
]);

export const OVERVIEW_SECTION_META: { id: OverviewSectionId; label: string; desc: string }[] = [
  { id: 'quickDrop', label: 'Quick PDF & Image Drop', desc: 'Drop files straight onto the dashboard' },
  { id: 'pinnedStrip', label: 'Pinned Favorites Strip', desc: 'Fast access to your pinned sidebar modules' },
  { id: 'quickLaunch', label: 'Quick Launch Cards', desc: 'Tools, Saved Links, CS, Vibe Coding, Themes' },
  { id: 'vitalCards', label: 'KPI Summary Cards', desc: 'Habits, Agenda, Cashflow, Books counts' },
  { id: 'agenda', label: 'Upcoming Schedule', desc: 'Next deadlines and calendar blocks' },
  { id: 'researchTools', label: 'Research & Tools Peek', desc: 'Active research project and tools shortcut' },
  { id: 'habits', label: "Today's Habit Checklist", desc: 'Check off daily streaks from home' },
  { id: 'reading', label: 'Currently Reading', desc: 'Book progress bar card' },
];

export const workspacePrefsService = {
  load(): WorkspacePrefs {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return DEFAULT_WORKSPACE_PREFS;
      const parsed = JSON.parse(raw) as Partial<WorkspacePrefs>;
      return {
        pinnedModules: Array.isArray(parsed.pinnedModules)
          ? parsed.pinnedModules
          : DEFAULT_WORKSPACE_PREFS.pinnedModules,
        hiddenModules: Array.isArray(parsed.hiddenModules)
          ? parsed.hiddenModules.filter((id) => !PROTECTED_MODULES.has(id))
          : DEFAULT_WORKSPACE_PREFS.hiddenModules,
        collapsedSections: Array.isArray(parsed.collapsedSections)
          ? parsed.collapsedSections
          : DEFAULT_WORKSPACE_PREFS.collapsedSections,
        overviewSections: {
          ...DEFAULT_WORKSPACE_PREFS.overviewSections,
          ...(parsed.overviewSections || {}),
        },
      };
    } catch {
      return DEFAULT_WORKSPACE_PREFS;
    }
  },

  save(prefs: WorkspacePrefs): void {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (e) {
      console.error('Failed to save workspace preferences', e);
    }
  },
};
