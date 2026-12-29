export type AppLanguage = 'en' | 'km';

export interface Translations {
  // Sidebar sections
  secCore: string;
  secScienceTools: string;
  secAiKnowledge: string;
  secProductivity: string;
  secCustomize: string;

  // Nav & Module labels
  navOverview: string;
  navProfile: string;
  navTools: string;
  navMediaStudio: string;
  navResources: string;
  navDiscover: string;
  navSandbox: string;
  navVibeCoding: string;
  navProcurement: string;
  navAI: string;
  navAgent: string;
  navKnowledge: string;
  navResearch: string;
  navBooks: string;
  navScheduling: string;
  navHabits: string;
  navFinance: string;
  navAppearance: string;
  navBackup: string;

  // Header titles
  hdrOverview: string;
  hdrProfile: string;
  hdrDiscover: string;
  hdrSandbox: string;
  hdrProcurement: string;
  hdrVibeCoding: string;
  hdrTools: string;
  hdrMediaStudio: string;
  hdrResources: string;
  hdrKnowledge: string;
  hdrResearch: string;
  hdrScheduling: string;
  hdrHabits: string;
  hdrFinance: string;
  hdrBooks: string;
  hdrAI: string;
  hdrAgent: string;
  hdrAppearance: string;
  hdrBackup: string;

  // Header actions & labels
  btnThemes: string;
  btnCapture: string;
  btnVault: string;
  btnAI: string;
  btnSynced: string;
  btnCloud: string;
  habitsLeft: string;
  todayCount: string;
  quickTheme: string;
  brandingLink: string;

  // Tools Suite
  toolsTitle: string;
  toolsReadySuffix: string;
  toolsSearchPrefix: string;
  toolsExportCSV: string;
  toolsOpen: string;
  toolsNoFavs: string;
  toolsNoRecent: string;
  toolsNoMatch: string;
  toolsShowAll: string;
  toolsShowing: string;
  toolsOf: string;
  toolsUnitSuffix: string;

  // Tool categories
  catAll: string;
  catFavorites: string;
  catRecent: string;
  catUnit: string;
  catBase: string;
  catTimezone: string;
  catDev: string;
  catRegex: string;
  catColor: string;
  catScience: string;
  catMath: string;
  catFinance: string;
  catAI: string;
  catReference: string;
  catMedia: string;

  // Appearance Studio
  appStudioTitle: string;
  appStudioDesc: string;
  appTabThemes: string;
  appTabFonts: string;
  appTabStyles: string;
  appTabLayout: string;
  appTabBrand: string;
  appExportPack: string;
  appImportPack: string;
  appResetAll: string;
  appLanguageTitle: string;
  appLanguageDesc: string;
  appFontTitle: string;
  appMonoFontTitle: string;
  appTextSize: string;
  appCardStyle: string;
  appTabStyle: string;
  appCornerRadius: string;
  appAnimation: string;
  appLayoutMode: string;
  appDensity: string;
  appAccentOverride: string;
  appUseThemeDefault: string;
}

const EN: Translations = {
  secCore: 'CORE',
  secScienceTools: 'SCIENCE, CS & TOOLS',
  secAiKnowledge: 'AI & KNOWLEDGE',
  secProductivity: 'PRODUCTIVITY & LIFE',
  secCustomize: 'CUSTOMIZE & VAULT',

  navOverview: 'Overview Deck',
  navProfile: 'Profile & CV',
  navTools: 'Tools Suite',
  navMediaStudio: 'PDF & Image Studio',
  navResources: 'Saved Collection',
  navDiscover: 'CS & Science Lab',
  navSandbox: 'CS Sandboxes',
  navVibeCoding: 'Vibe Coding Lab',
  navProcurement: 'Assets & Procurement',
  navAI: 'AI Studio',
  navAgent: 'AI Agents',
  navKnowledge: 'Knowledge Wiki',
  navResearch: 'Research Hub',
  navBooks: 'Books Library',
  navScheduling: 'Schedule & Kanban',
  navHabits: 'Habit Tracker',
  navFinance: 'Financial Record',
  navAppearance: 'Themes & Branding',
  navBackup: 'Upload & Export',

  hdrOverview: 'Command Center',
  hdrProfile: 'Profile & CV',
  hdrDiscover: 'CS & Science Explorer',
  hdrSandbox: 'Interactive CS Sandboxes',
  hdrProcurement: 'Asset & Procurement Toolkit',
  hdrVibeCoding: 'Vibe Coding & AI Agents Lab',
  hdrTools: 'Universal Tools Suite',
  hdrMediaStudio: 'PDF & Image Power Studio',
  hdrResources: 'Saved Collection & Bookmarks',
  hdrKnowledge: 'Knowledge Base & Notes',
  hdrResearch: 'Research Hub',
  hdrScheduling: 'Scheduling & Kanban',
  hdrHabits: 'Habit Tracker',
  hdrFinance: 'Financial Records',
  hdrBooks: 'Books Library',
  hdrAI: 'AI Studio',
  hdrAgent: 'AI Agents',
  hdrAppearance: 'Themes, Fonts & Layout Studio',
  hdrBackup: 'Upload & Export Vault',

  btnThemes: 'Themes',
  btnCapture: 'Capture',
  btnVault: 'Vault',
  btnAI: 'AI',
  btnSynced: 'Synced',
  btnCloud: 'Cloud',
  habitsLeft: 'habits left',
  todayCount: 'today',
  quickTheme: 'Quick Theme',
  brandingLink: 'Studio →',

  toolsTitle: 'Universal Tools Suite',
  toolsReadySuffix: 'client-side tools · Instant copy & download',
  toolsSearchPrefix: 'Search',
  toolsExportCSV: 'Export CSV',
  toolsOpen: 'Open',
  toolsNoFavs: 'No pinned favorites yet',
  toolsNoRecent: 'No recently used tools yet',
  toolsNoMatch: 'No tools matched your search',
  toolsShowAll: 'Show All Tools',
  toolsShowing: 'Showing',
  toolsOf: 'of',
  toolsUnitSuffix: 'tools',

  catAll: 'All Tools',
  catFavorites: 'Favorites',
  catRecent: 'Recently Used',
  catUnit: 'Unit Converters',
  catBase: 'Number Bases',
  catTimezone: 'World Timezones',
  catDev: 'Dev & Crypto',
  catRegex: 'Regex Testers',
  catColor: 'Color & Design',
  catScience: 'Science & Elements',
  catMath: 'Math & CS Lab',
  catFinance: 'Finance & Assets',
  catAI: 'AI & Vibe Coding',
  catReference: 'Reference Tables',
  catMedia: 'Media & Audio',

  appStudioTitle: 'Themes, Fonts & Layout Studio',
  appStudioDesc: 'Switch language (English / Khmer), 20 themes, 12 fonts, card & tab styles, layouts, and upload your logo, background, and foreground layers.',
  appTabThemes: 'Themes',
  appTabFonts: 'Fonts & Khmer',
  appTabStyles: 'Card & Tab Styles',
  appTabLayout: 'Layout & Spacing',
  appTabBrand: 'Logo & Layers',
  appExportPack: 'Export Pack',
  appImportPack: 'Import Pack',
  appResetAll: 'Reset All',
  appLanguageTitle: 'Display Language',
  appLanguageDesc: 'Switch interface labels immediately between English and Khmer (ភាសាខ្មែរ).',
  appFontTitle: 'Interface Font Family',
  appMonoFontTitle: 'Code & Numbers Font (Monospace)',
  appTextSize: 'Text Size Scale',
  appCardStyle: 'Card Visual Style',
  appTabStyle: 'Tab Bar Style',
  appCornerRadius: 'Corner Roundness',
  appAnimation: 'Colorful Animation Effect',
  appLayoutMode: 'Navigation Layout',
  appDensity: 'Workspace Density',
  appAccentOverride: 'Custom Accent Color',
  appUseThemeDefault: 'Use theme default',
};

const KM: Translations = {
  secCore: 'ទំព័រស្នូល',
  secScienceTools: 'វិទ្យាសាស្ត្រ និង ឧបករណ៍',
  secAiKnowledge: 'បញ្ញាសិប្បនិម្មិត និង ចំណេះដឹង',
  secProductivity: 'ផលិតភាព និង ជីវិត',
  secCustomize: 'កែប្រែ និង រក្សាទុក',

  navOverview: 'ទំព័រដើមសង្ខេប',
  navProfile: 'ប្រវត្តិរូប និង CV',
  navTools: 'បណ្ដុំឧបករណ៍',
  navMediaStudio: 'ស្ទូឌីយោ PDF & រូបភាព',
  navResources: 'បណ្ណាល័យតំណភ្ជាប់',
  navDiscover: 'វិទ្យាសាស្ត្រ និង CS',
  navSandbox: 'ទីពិសោធន៍កូដ CS',
  navVibeCoding: 'Vibe Coding',
  navProcurement: 'ទ្រព្យសកម្ម និង លទ្ធកម្ម',
  navAI: 'ស្ទូឌីយោ AI',
  navAgent: 'ភ្នាក់ងារ AI',
  navKnowledge: 'កំណត់ត្រាចំណេះដឹង',
  navResearch: 'មជ្ឈមណ្ឌលស្រាវជ្រាវ',
  navBooks: 'បណ្ណាល័យសៀវភៅ',
  navScheduling: 'កាលវិភាគ និង កិច្ចការ',
  navHabits: 'តាមដានទម្លាប់',
  navFinance: 'កំណត់ត្រាហិរញ្ញវត្ថុ',
  navAppearance: 'រចនាប័ទ្ម ពុម្ពអក្សរ',
  navBackup: 'នាំចូល និង នាំចេញ',

  hdrOverview: 'មជ្ឈមណ្ឌលគ្រប់គ្រង',
  hdrProfile: 'ប្រវត្តិរូប និង CV',
  hdrDiscover: 'រុករកវិទ្យាសាស្ត្រ និង CS',
  hdrSandbox: 'ទីពិសោធន៍ក្បួនដោះស្រាយ CS',
  hdrProcurement: 'ឧបករណ៍ទ្រព្យសកម្ម និង លទ្ធកម្ម',
  hdrVibeCoding: 'ទីពិសោធន៍ Vibe Coding & AI',
  hdrTools: 'បណ្ដុំឧបករណ៍ចម្រុះ',
  hdrMediaStudio: 'ស្ទូឌីយោ PDF និង រូបភាព',
  hdrResources: 'បណ្ណាល័យតំណភ្ជាប់បានរក្សាទុក',
  hdrKnowledge: 'កំណត់ត្រា និង ចំណេះដឹង',
  hdrResearch: 'មជ្ឈមណ្ឌលស្រាវជ្រាវ',
  hdrScheduling: 'កាលវិភាគ និង ក្ដារកិច្ចការ',
  hdrHabits: 'តាមដានទម្លាប់ប្រចាំថ្ងៃ',
  hdrFinance: 'កំណត់ត្រាហិរញ្ញវត្ថុ',
  hdrBooks: 'បណ្ណាល័យសៀវភៅ',
  hdrAI: 'ស្ទូឌីយោ AI',
  hdrAgent: 'ភ្នាក់ងារ AI',
  hdrAppearance: 'ស្ទូឌីយោរចនាប័ទ្ម ពុម្ពអក្សរ និង ប្លង់',
  hdrBackup: 'នាំចូល និង នាំចេញទិន្នន័យ',

  btnThemes: 'រចនាប័ទ្ម',
  btnCapture: 'កត់ត្រា',
  btnVault: 'ទិន្នន័យ',
  btnAI: 'AI',
  btnSynced: 'បានសមកាល',
  btnCloud: 'ពពក',
  habitsLeft: 'ទម្លាប់នៅសល់',
  todayCount: 'ថ្ងៃនេះ',
  quickTheme: 'ប្ដូរពណ៌រហ័ស',
  brandingLink: 'ស្ទូឌីយោ →',

  toolsTitle: 'បណ្ដុំឧបករណ៍ចម្រុះ',
  toolsReadySuffix: 'ឧបករណ៍ដំណើរការភ្លាមៗ · ចម្លង និង ទាញយក',
  toolsSearchPrefix: 'ស្វែងរក',
  toolsExportCSV: 'ទាញយក CSV',
  toolsOpen: 'បើក',
  toolsNoFavs: 'មិនទាន់មានឧបករណ៍សំណព្វទេ',
  toolsNoRecent: 'មិនទាន់មានឧបករណ៍ប្រើថ្មីៗទេ',
  toolsNoMatch: 'រកមិនឃើញឧបករណ៍ត្រូវនឹងពាក្យស្វែងរក',
  toolsShowAll: 'បង្ហាញឧបករណ៍ទាំងអស់',
  toolsShowing: 'បង្ហាញ',
  toolsOf: 'ក្នុងចំណោម',
  toolsUnitSuffix: 'ឧបករណ៍',

  catAll: 'ទាំងអស់',
  catFavorites: 'សំណព្វ',
  catRecent: 'ប្រើថ្មីៗ',
  catUnit: 'បម្លែងខ្នាត',
  catBase: 'ប្រព័ន្ធគោលលេខ',
  catTimezone: 'ម៉ោងពិភពលោក',
  catDev: 'កូដ និង សុវត្ថិភាព',
  catRegex: 'សាកល្បង Regex',
  catColor: 'ពណ៌ និង រចនា',
  catScience: 'វិទ្យាសាស្ត្រ និង ធាតុគីមី',
  catMath: 'គណិតវិទ្យា និង CS',
  catFinance: 'ហិរញ្ញវត្ថុ និង ទ្រព្យ',
  catAI: 'AI និង Vibe Coding',
  catReference: 'តារាងយោង',
  catMedia: 'សំឡេង និង មេឌៀ',

  appStudioTitle: 'ស្ទូឌីយោរចនាប័ទ្ម ពុម្ពអក្សរ និង ប្លង់',
  appStudioDesc: 'ប្ដូរភាសា (ខ្មែរ / English) រចនាប័ទ្ម ២០ ម៉ូដ ពុម្ពអក្សរ ១២ ប្រភេទ ម៉ូដកាត ប្លង់ទំព័រ និង ផ្ទុកឡើងរូបសញ្ញា ផ្ទៃខាងក្រោយ។',
  appTabThemes: 'ពណ៌រចនាប័ទ្ម',
  appTabFonts: 'ពុម្ពអក្សរ និង ខ្មែរ',
  appTabStyles: 'ម៉ូដកាត និង ផ្ទាំង',
  appTabLayout: 'ប្លង់ និង ចន្លោះ',
  appTabBrand: 'ឡូហ្គោ និង ផ្ទៃ',
  appExportPack: 'នាំចេញ',
  appImportPack: 'នាំចូល',
  appResetAll: 'កំណត់ដើមវិញ',
  appLanguageTitle: 'ភាសាបង្ហាញ',
  appLanguageDesc: 'ប្ដូរភាសាផ្ទាំងប្រើប្រាស់ភ្លាមៗរវាងភាសាខ្មែរ និង អង់គ្លេស។',
  appFontTitle: 'ប្រភេទពុម្ពអក្សរ',
  appMonoFontTitle: 'ពុម្ពអក្សរកូដ និង លេខ',
  appTextSize: 'ទំហំអក្សរ',
  appCardStyle: 'រចនាប័ទ្មកាត',
  appTabStyle: 'រចនាប័ទ្មផ្ទាំង (Tabs)',
  appCornerRadius: 'ភាពមូលជ្រុង',
  appAnimation: 'ចលនាពណ៌',
  appLayoutMode: 'ប្លង់ម៉ឺនុយ',
  appDensity: 'ចន្លោះកាត',
  appAccentOverride: 'ពណ៌សង្កត់ផ្ទាល់ខ្លួន',
  appUseThemeDefault: 'ប្រើពណ៌ដើម',
};

export function getTranslations(lang: AppLanguage = 'en'): Translations {
  return lang === 'km' ? KM : EN;
}

export const TOOL_CAT_I18N_KEY: Record<string, keyof Translations> = {
  all: 'catAll',
  favorites: 'catFavorites',
  recent: 'catRecent',
  unit: 'catUnit',
  base: 'catBase',
  timezone: 'catTimezone',
  dev: 'catDev',
  regex: 'catRegex',
  color: 'catColor',
  science: 'catScience',
  math: 'catMath',
  finance: 'catFinance',
  ai: 'catAI',
  reference: 'catReference',
  media: 'catMedia',
};
