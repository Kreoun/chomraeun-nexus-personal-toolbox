export type AnimationMode = 'full' | 'subtle' | 'off';
export type BackgroundFit = 'cover' | 'contain' | 'repeat';
export type ForegroundBlend = 'normal' | 'screen' | 'overlay' | 'soft-light' | 'multiply';
export type AppLanguage = 'en' | 'km';
export type CardStyleId = 'glass' | 'elevated' | 'outlined' | 'gradient' | 'minimal';
export type TabStyleId = 'pill' | 'underline' | 'soft' | 'boxed';
export type CornerRadiusId = 'sharp' | 'rounded' | 'soft' | 'pill';
export type LayoutModeId = 'sidebar' | 'compact' | 'right' | 'topnav';
export type DensityId = 'compact' | 'comfortable' | 'spacious';
export type FontFamilyId =
  | 'plus-jakarta'
  | 'outfit'
  | 'dm-sans'
  | 'bricolage'
  | 'manrope'
  | 'lora'
  | 'jetbrains-mono'
  | 'kantumruy-pro'
  | 'noto-khmer'
  | 'battambang'
  | 'suwannaphum'
  | 'koh-santepheap';
export type MonoFontId = 'jetbrains' | 'ibm-plex' | 'space-mono';

export interface FontOption {
  id: FontFamilyId;
  name: string;
  script: 'latin' | 'khmer';
  kind: string;
  sample: string;
  css: string;
}

export const FONT_OPTIONS: FontOption[] = [
  { id: 'plus-jakarta', name: 'Plus Jakarta Sans', script: 'latin', kind: 'Geometric UI', sample: 'Clean & sharp modern tech', css: "'Plus Jakarta Sans', 'Kantumruy Pro', ui-sans-serif, sans-serif" },
  { id: 'outfit', name: 'Outfit', script: 'latin', kind: 'Futuristic Sans', sample: 'Sleek rounded headings', css: "'Outfit', 'Kantumruy Pro', ui-sans-serif, sans-serif" },
  { id: 'dm-sans', name: 'DM Sans', script: 'latin', kind: 'Humanist Sans', sample: 'Crisp everyday readability', css: "'DM Sans', 'Kantumruy Pro', ui-sans-serif, sans-serif" },
  { id: 'bricolage', name: 'Bricolage Grotesque', script: 'latin', kind: 'Expressive Studio', sample: 'Distinctive creative voice', css: "'Bricolage Grotesque', 'Kantumruy Pro', ui-sans-serif, sans-serif" },
  { id: 'manrope', name: 'Manrope', script: 'latin', kind: 'Precision Tech', sample: 'Balanced Swiss proportions', css: "'Manrope', 'Kantumruy Pro', ui-sans-serif, sans-serif" },
  { id: 'lora', name: 'Lora', script: 'latin', kind: 'Editorial Serif', sample: 'Calm research & reading', css: "'Lora', 'Kantumruy Pro', Georgia, serif" },
  { id: 'jetbrains-mono', name: 'JetBrains Mono', script: 'latin', kind: 'Developer Mono', sample: 'Code-first workspace', css: "'JetBrains Mono', 'Kantumruy Pro', monospace" },
  { id: 'kantumruy-pro', name: 'Kantumruy Pro', script: 'khmer', kind: 'Khmer Modern UI', sample: 'បច្ចេកវិទ្យា និង វិទ្យាសាស្ត្រ · CS', css: "'Kantumruy Pro', 'Plus Jakarta Sans', ui-sans-serif, sans-serif" },
  { id: 'noto-khmer', name: 'Noto Sans Khmer', script: 'khmer', kind: 'Khmer Clean', sample: 'ប្រព័ន្ធឧបករណ៍ ៥,១០០+ · AI', css: "'Noto Sans Khmer', 'Plus Jakarta Sans', ui-sans-serif, sans-serif" },
  { id: 'battambang', name: 'Battambang', script: 'khmer', kind: 'Khmer Classic', sample: 'ស្រាវជ្រាវ និង ចំណេះដឹង · 2026', css: "'Battambang', 'Plus Jakarta Sans', ui-sans-serif, sans-serif" },
  { id: 'suwannaphum', name: 'Suwannaphum', script: 'khmer', kind: 'Khmer Balanced', sample: 'ការគ្រប់គ្រងទ្រព្យសកម្ម · ERP', css: "'Suwannaphum', 'Plus Jakarta Sans', ui-sans-serif, sans-serif" },
  { id: 'koh-santepheap', name: 'Koh Santepheap', script: 'khmer', kind: 'Khmer Rounded', sample: 'ស្ទូឌីយោរចនាប័ទ្មខ្មែរ · Vault', css: "'Koh Santepheap', 'Plus Jakarta Sans', ui-sans-serif, sans-serif" },
];

export const MONO_FONT_OPTIONS: { id: MonoFontId; name: string; css: string }[] = [
  { id: 'jetbrains', name: 'JetBrains Mono', css: "'JetBrains Mono', ui-monospace, monospace" },
  { id: 'ibm-plex', name: 'IBM Plex Mono', css: "'IBM Plex Mono', ui-monospace, monospace" },
  { id: 'space-mono', name: 'Space Mono', css: "'Space Mono', ui-monospace, monospace" },
];

export const CARD_STYLES: { id: CardStyleId; label: string; desc: string }[] = [
  { id: 'glass', label: 'Frosted Glass', desc: 'Translucent blur with subtle top sheen and glow' },
  { id: 'elevated', label: 'Soft Elevated', desc: 'Solid surface with crisp layered shadow depth' },
  { id: 'outlined', label: 'Blueprint Line', desc: 'Ultra-clean flat border-focused precision' },
  { id: 'gradient', label: 'Chromatic Tint', desc: 'Vibrant category-tinted gradient surface wash' },
  { id: 'minimal', label: 'Editorial Flat', desc: 'Airy low-border surfaces for quiet focus' },
];

export const TAB_STYLES: { id: TabStyleId; label: string; desc: string }[] = [
  { id: 'pill', label: 'Segmented Glass', desc: 'Frosted track with glowing active highlight' },
  { id: 'underline', label: 'Underline Bar', desc: 'Clean editorial tabs with crisp active bar' },
  { id: 'soft', label: 'Soft Tinted', desc: 'Subtle tinted active buttons without heavy frame' },
  { id: 'boxed', label: 'Crisp Outlined', desc: 'Individual bordered buttons with accent edge' },
];

export const CORNER_RADII: { id: CornerRadiusId; label: string; card: string; control: string }[] = [
  { id: 'sharp', label: 'Sharp', card: '6px', control: '5px' },
  { id: 'rounded', label: 'Balanced', card: '16px', control: '10px' },
  { id: 'soft', label: 'Soft', card: '22px', control: '14px' },
  { id: 'pill', label: 'Curved', card: '26px', control: '9999px' },
];

export const LAYOUT_MODES: { id: LayoutModeId; label: string; desc: string }[] = [
  { id: 'sidebar', label: 'Left Sidebar', desc: 'Classic full navigation panel on the left' },
  { id: 'compact', label: 'Compact Rail', desc: 'Slim icon rail for maximum workspace width' },
  { id: 'right', label: 'Right Sidebar', desc: 'Navigation panel pinned to the right edge' },
  { id: 'topnav', label: 'Top Bar Nav', desc: 'Full-width canvas with horizontal top navigation' },
];

export const DENSITY_MODES: { id: DensityId; label: string; desc: string; pad: string }[] = [
  { id: 'compact', label: 'Compact', desc: 'More cards & data visible at once', pad: '14px' },
  { id: 'comfortable', label: 'Balanced', desc: 'Ideal breathing room for daily use', pad: '20px' },
  { id: 'spacious', label: 'Spacious', desc: 'Airy open layout with generous margins', pad: '26px' },
];

export interface ThemeDefinition {
  id: string;
  name: string;
  group: 'dark' | 'vibrant' | 'light';
  isLight: boolean;
  description: string;
  vars: {
    '--bg-app': string;
    '--bg-sidebar': string;
    '--bg-surface': string;
    '--bg-elevated': string;
    '--bg-input': string;
    '--border-color': string;
    '--border-subtle': string;
    '--text-primary': string;
    '--text-secondary': string;
    '--text-muted': string;
    '--accent': string;
    '--accent-hover': string;
    '--accent-soft': string;
    '--accent-text': string;
    '--accent-2': string;
    '--accent-3': string;
    '--aurora-1': string;
    '--aurora-2': string;
    '--aurora-3': string;
  };
  swatches: [string, string, string, string];
}

export interface BrandingConfig {
  themeId: string;
  siteName: string;
  siteTagline: string;
  logoDataUrl: string | null;
  backgroundDataUrl: string | null;
  backgroundOpacity: number; // 0 to 1
  backgroundBlur: number; // 0 to 24 px
  backgroundFit: BackgroundFit;
  foregroundDataUrl: string | null;
  foregroundOpacity: number; // 0 to 0.6
  foregroundBlend: ForegroundBlend;
  animationMode: AnimationMode;
  customAccent: string | null;
  fontScale: 'compact' | 'default' | 'comfortable';
  language: AppLanguage;
  fontFamily: FontFamilyId;
  monoFont: MonoFontId;
  cardStyle: CardStyleId;
  tabStyle: TabStyleId;
  cornerRadius: CornerRadiusId;
  layoutMode: LayoutModeId;
  density: DensityId;
}

export const DEFAULT_BRANDING: BrandingConfig = {
  themeId: 'aurora-cyber',
  siteName: 'Chin Chomraeun · Tech Vault',
  siteTagline: 'Science · AI · 5,000+ Tools',
  logoDataUrl: null,
  backgroundDataUrl: null,
  backgroundOpacity: 0.25,
  backgroundBlur: 4,
  backgroundFit: 'cover',
  foregroundDataUrl: null,
  foregroundOpacity: 0.14,
  foregroundBlend: 'screen',
  animationMode: 'full',
  customAccent: null,
  fontScale: 'default',
  language: 'en',
  fontFamily: 'plus-jakarta',
  monoFont: 'jetbrains',
  cardStyle: 'glass',
  tabStyle: 'pill',
  cornerRadius: 'rounded',
  layoutMode: 'sidebar',
  density: 'comfortable',
};

export const THEMES: ThemeDefinition[] = [
  // --- DARK THEMES ---
  {
    id: 'obsidian-emerald',
    name: 'Obsidian Emerald',
    group: 'dark',
    isLight: false,
    description: 'Deep carbon slate with crisp emerald precision accents',
    vars: {
      '--bg-app': '#09090b',
      '--bg-sidebar': '#0c0c0f',
      '--bg-surface': 'rgba(24, 24, 27, 0.78)',
      '--bg-elevated': '#18181b',
      '--bg-input': '#09090b',
      '--border-color': '#27272a',
      '--border-subtle': 'rgba(63, 63, 70, 0.5)',
      '--text-primary': '#f4f4f5',
      '--text-secondary': '#a1a1aa',
      '--text-muted': '#71717a',
      '--accent': '#10b981',
      '--accent-hover': '#34d399',
      '--accent-soft': 'rgba(16, 185, 129, 0.14)',
      '--accent-text': '#052e16',
      '--accent-2': '#06b6d4',
      '--accent-3': '#6366f1',
      '--aurora-1': 'rgba(16, 185, 129, 0.22)',
      '--aurora-2': 'rgba(6, 182, 212, 0.18)',
      '--aurora-3': 'rgba(99, 102, 241, 0.15)',
    },
    swatches: ['#09090b', '#18181b', '#10b981', '#06b6d4'],
  },
  {
    id: 'midnight-cobalt',
    name: 'Midnight Cobalt',
    group: 'dark',
    isLight: false,
    description: 'Observatory navy with electric sapphire telemetry tones',
    vars: {
      '--bg-app': '#070b14',
      '--bg-sidebar': '#0a101d',
      '--bg-surface': 'rgba(15, 23, 42, 0.8)',
      '--bg-elevated': '#131d33',
      '--bg-input': '#070b14',
      '--border-color': '#1e293b',
      '--border-subtle': 'rgba(51, 65, 85, 0.5)',
      '--text-primary': '#f1f5f9',
      '--text-secondary': '#94a3b8',
      '--text-muted': '#64748b',
      '--accent': '#3b82f6',
      '--accent-hover': '#60a5fa',
      '--accent-soft': 'rgba(59, 130, 246, 0.16)',
      '--accent-text': '#eff6ff',
      '--accent-2': '#06b6d4',
      '--accent-3': '#8b5cf6',
      '--aurora-1': 'rgba(59, 130, 246, 0.24)',
      '--aurora-2': 'rgba(6, 182, 212, 0.18)',
      '--aurora-3': 'rgba(139, 92, 246, 0.16)',
    },
    swatches: ['#070b14', '#131d33', '#3b82f6', '#06b6d4'],
  },
  {
    id: 'dracula-dusk',
    name: 'Dracula Dusk',
    group: 'dark',
    isLight: false,
    description: 'Classic code editor palette with lavender and pink highlights',
    vars: {
      '--bg-app': '#191a24',
      '--bg-sidebar': '#1e1f2c',
      '--bg-surface': 'rgba(40, 42, 54, 0.84)',
      '--bg-elevated': '#282a36',
      '--bg-input': '#191a24',
      '--border-color': '#44475a',
      '--border-subtle': 'rgba(98, 114, 164, 0.35)',
      '--text-primary': '#f8f8f2',
      '--text-secondary': '#c5cbe3',
      '--text-muted': '#8a94b8',
      '--accent': '#bd93f9',
      '--accent-hover': '#d1b3ff',
      '--accent-soft': 'rgba(189, 147, 249, 0.18)',
      '--accent-text': '#191a24',
      '--accent-2': '#ff79c6',
      '--accent-3': '#50fa7b',
      '--aurora-1': 'rgba(189, 147, 249, 0.24)',
      '--aurora-2': 'rgba(255, 121, 198, 0.18)',
      '--aurora-3': 'rgba(80, 250, 123, 0.12)',
    },
    swatches: ['#191a24', '#282a36', '#bd93f9', '#ff79c6'],
  },
  {
    id: 'nord-polar',
    name: 'Nord Polar',
    group: 'dark',
    isLight: false,
    description: 'Arctic blue-gray workspace tuned for long coding sessions',
    vars: {
      '--bg-app': '#1f242e',
      '--bg-sidebar': '#242933',
      '--bg-surface': 'rgba(46, 52, 64, 0.82)',
      '--bg-elevated': '#333a47',
      '--bg-input': '#1f242e',
      '--border-color': '#434c5e',
      '--border-subtle': 'rgba(76, 86, 106, 0.5)',
      '--text-primary': '#eceff4',
      '--text-secondary': '#c3ccd9',
      '--text-muted': '#8e9bb0',
      '--accent': '#88c0d0',
      '--accent-hover': '#9fd2e0',
      '--accent-soft': 'rgba(136, 192, 208, 0.16)',
      '--accent-text': '#1f242e',
      '--accent-2': '#81a1c1',
      '--accent-3': '#a3be8c',
      '--aurora-1': 'rgba(136, 192, 208, 0.22)',
      '--aurora-2': 'rgba(129, 161, 193, 0.18)',
      '--aurora-3': 'rgba(163, 190, 140, 0.14)',
    },
    swatches: ['#1f242e', '#333a47', '#88c0d0', '#a3be8c'],
  },
  {
    id: 'matrix-green',
    name: 'Terminal Phosphor',
    group: 'dark',
    isLight: false,
    description: 'Classic green phosphor CRT lab aesthetic',
    vars: {
      '--bg-app': '#040906',
      '--bg-sidebar': '#060e09',
      '--bg-surface': 'rgba(10, 24, 15, 0.82)',
      '--bg-elevated': '#0c1f14',
      '--bg-input': '#040906',
      '--border-color': '#1a3b27',
      '--border-subtle': 'rgba(34, 197, 94, 0.22)',
      '--text-primary': '#dcfce7',
      '--text-secondary': '#86efac',
      '--text-muted': '#4ade80',
      '--accent': '#22c55e',
      '--accent-hover': '#4ade80',
      '--accent-soft': 'rgba(34, 197, 94, 0.16)',
      '--accent-text': '#052e16',
      '--accent-2': '#10b981',
      '--accent-3': '#84cc16',
      '--aurora-1': 'rgba(34, 197, 94, 0.22)',
      '--aurora-2': 'rgba(16, 185, 129, 0.16)',
      '--aurora-3': 'rgba(132, 204, 22, 0.12)',
    },
    swatches: ['#040906', '#0c1f14', '#22c55e', '#84cc16'],
  },
  {
    id: 'graphite-mono',
    name: 'Graphite Mono',
    group: 'dark',
    isLight: false,
    description: 'Minimal monochrome charcoal for distraction-free focus',
    vars: {
      '--bg-app': '#0b0b0c',
      '--bg-sidebar': '#111113',
      '--bg-surface': 'rgba(26, 26, 29, 0.85)',
      '--bg-elevated': '#202024',
      '--bg-input': '#0b0b0c',
      '--border-color': '#2e2e33',
      '--border-subtle': 'rgba(82, 82, 91, 0.4)',
      '--text-primary': '#fafafa',
      '--text-secondary': '#b4b4bc',
      '--text-muted': '#7d7d87',
      '--accent': '#e4e4e7',
      '--accent-hover': '#ffffff',
      '--accent-soft': 'rgba(228, 228, 231, 0.12)',
      '--accent-text': '#09090b',
      '--accent-2': '#a1a1aa',
      '--accent-3': '#71717a',
      '--aurora-1': 'rgba(161, 161, 170, 0.1)',
      '--aurora-2': 'rgba(113, 113, 122, 0.08)',
      '--aurora-3': 'rgba(212, 212, 216, 0.06)',
    },
    swatches: ['#0b0b0c', '#202024', '#a1a1aa', '#fafafa'],
  },
  {
    id: 'deep-forest',
    name: 'Deep Forest',
    group: 'dark',
    isLight: false,
    description: 'Moss and pine night tones with warm sage highlights',
    vars: {
      '--bg-app': '#08100d',
      '--bg-sidebar': '#0b1612',
      '--bg-surface': 'rgba(16, 31, 25, 0.82)',
      '--bg-elevated': '#14261f',
      '--bg-input': '#08100d',
      '--border-color': '#213f33',
      '--border-subtle': 'rgba(52, 211, 153, 0.18)',
      '--text-primary': '#ecfdf5',
      '--text-secondary': '#a7f3d0',
      '--text-muted': '#6ee7b7',
      '--accent': '#34d399',
      '--accent-hover': '#6ee7b7',
      '--accent-soft': 'rgba(52, 211, 153, 0.16)',
      '--accent-text': '#022c22',
      '--accent-2': '#fbbf24',
      '--accent-3': '#2dd4bf',
      '--aurora-1': 'rgba(52, 211, 153, 0.22)',
      '--aurora-2': 'rgba(45, 212, 191, 0.16)',
      '--aurora-3': 'rgba(251, 191, 36, 0.12)',
    },
    swatches: ['#08100d', '#14261f', '#34d399', '#fbbf24'],
  },
  {
    id: 'ocean-teal',
    name: 'Abyssal Teal',
    group: 'dark',
    isLight: false,
    description: 'Deep ocean trench with bioluminescent teal waves',
    vars: {
      '--bg-app': '#051117',
      '--bg-sidebar': '#081922',
      '--bg-surface': 'rgba(11, 32, 43, 0.82)',
      '--bg-elevated': '#0f2b3a',
      '--bg-input': '#051117',
      '--border-color': '#184459',
      '--border-subtle': 'rgba(45, 212, 191, 0.2)',
      '--text-primary': '#ecfeff',
      '--text-secondary': '#a5f3fc',
      '--text-muted': '#67e8f9',
      '--accent': '#14b8a6',
      '--accent-hover': '#2dd4bf',
      '--accent-soft': 'rgba(20, 184, 166, 0.18)',
      '--accent-text': '#042f2e',
      '--accent-2': '#38bdf8',
      '--accent-3': '#0ea5e9',
      '--aurora-1': 'rgba(20, 184, 166, 0.24)',
      '--aurora-2': 'rgba(56, 189, 248, 0.2)',
      '--aurora-3': 'rgba(14, 165, 233, 0.15)',
    },
    swatches: ['#051117', '#0f2b3a', '#14b8a6', '#38bdf8'],
  },

  // --- VIBRANT / COLORFUL THEMES ---
  {
    id: 'aurora-cyber',
    name: 'Aurora Spectrum',
    group: 'vibrant',
    isLight: false,
    description: 'Animated northern lights blending cyan, emerald, and violet',
    vars: {
      '--bg-app': '#070a12',
      '--bg-sidebar': '#0b101d',
      '--bg-surface': 'rgba(15, 21, 38, 0.78)',
      '--bg-elevated': '#161f38',
      '--bg-input': '#080c17',
      '--border-color': '#253152',
      '--border-subtle': 'rgba(99, 102, 241, 0.28)',
      '--text-primary': '#f8fafc',
      '--text-secondary': '#b4c2e0',
      '--text-muted': '#7c8db5',
      '--accent': '#22d3ee',
      '--accent-hover': '#67e8f9',
      '--accent-soft': 'rgba(34, 211, 238, 0.16)',
      '--accent-text': '#082f49',
      '--accent-2': '#a855f7',
      '--accent-3': '#34d399',
      '--aurora-1': 'rgba(34, 211, 238, 0.28)',
      '--aurora-2': 'rgba(168, 85, 247, 0.26)',
      '--aurora-3': 'rgba(52, 211, 153, 0.22)',
    },
    swatches: ['#070a12', '#22d3ee', '#a855f7', '#34d399'],
  },
  {
    id: 'synthwave-sunset',
    name: 'Synthwave Sunset',
    group: 'vibrant',
    isLight: false,
    description: 'Retro-futuristic plum with magenta, orange, and gold gradients',
    vars: {
      '--bg-app': '#12081c',
      '--bg-sidebar': '#180c26',
      '--bg-surface': 'rgba(36, 17, 56, 0.8)',
      '--bg-elevated': '#2d1547',
      '--bg-input': '#12081c',
      '--border-color': '#492470',
      '--border-subtle': 'rgba(244, 114, 182, 0.28)',
      '--text-primary': '#fdf2f8',
      '--text-secondary': '#e9d5ff',
      '--text-muted': '#c084fc',
      '--accent': '#f43f5e',
      '--accent-hover': '#fb7185',
      '--accent-soft': 'rgba(244, 63, 94, 0.2)',
      '--accent-text': '#fff1f2',
      '--accent-2': '#f59e0b',
      '--accent-3': '#a855f7',
      '--aurora-1': 'rgba(244, 63, 94, 0.28)',
      '--aurora-2': 'rgba(245, 158, 11, 0.22)',
      '--aurora-3': 'rgba(168, 85, 247, 0.25)',
    },
    swatches: ['#12081c', '#f43f5e', '#f59e0b', '#a855f7'],
  },
  {
    id: 'nebula-violet',
    name: 'Nebula Violet',
    group: 'vibrant',
    isLight: false,
    description: 'Deep space indigo energized by electric iris and sky hues',
    vars: {
      '--bg-app': '#0c0818',
      '--bg-sidebar': '#120d24',
      '--bg-surface': 'rgba(28, 20, 56, 0.8)',
      '--bg-elevated': '#231947',
      '--bg-input': '#0c0818',
      '--border-color': '#3a2b70',
      '--border-subtle': 'rgba(139, 92, 246, 0.28)',
      '--text-primary': '#f5f3ff',
      '--text-secondary': '#ddd6fe',
      '--text-muted': '#a78bfa',
      '--accent': '#8b5cf6',
      '--accent-hover': '#a78bfa',
      '--accent-soft': 'rgba(139, 92, 246, 0.22)',
      '--accent-text': '#ffffff',
      '--accent-2': '#38bdf8',
      '--accent-3': '#ec4899',
      '--aurora-1': 'rgba(139, 92, 246, 0.3)',
      '--aurora-2': 'rgba(56, 189, 248, 0.2)',
      '--aurora-3': 'rgba(236, 72, 153, 0.2)',
    },
    swatches: ['#0c0818', '#8b5cf6', '#38bdf8', '#ec4899'],
  },
  {
    id: 'solar-amber',
    name: 'Solar Flare',
    group: 'vibrant',
    isLight: false,
    description: 'Obsidian charcoal ignited by amber, gold, and coral energy',
    vars: {
      '--bg-app': '#100c08',
      '--bg-sidebar': '#17110b',
      '--bg-surface': 'rgba(34, 24, 15, 0.82)',
      '--bg-elevated': '#2b1e12',
      '--bg-input': '#100c08',
      '--border-color': '#4a331d',
      '--border-subtle': 'rgba(245, 158, 11, 0.25)',
      '--text-primary': '#fffbeb',
      '--text-secondary': '#fde68a',
      '--text-muted': '#d97706',
      '--accent': '#f59e0b',
      '--accent-hover': '#fbbf24',
      '--accent-soft': 'rgba(245, 158, 11, 0.2)',
      '--accent-text': '#1c1917',
      '--accent-2': '#f97316',
      '--accent-3': '#ef4444',
      '--aurora-1': 'rgba(245, 158, 11, 0.26)',
      '--aurora-2': 'rgba(249, 115, 22, 0.2)',
      '--aurora-3': 'rgba(239, 68, 68, 0.16)',
    },
    swatches: ['#100c08', '#f59e0b', '#f97316', '#ef4444'],
  },
  {
    id: 'crimson-lab',
    name: 'Crimson Lab',
    group: 'vibrant',
    isLight: false,
    description: 'High-contrast dark ruby with sharp rose and copper accents',
    vars: {
      '--bg-app': '#120709',
      '--bg-sidebar': '#1a0a0e',
      '--bg-surface': 'rgba(38, 15, 21, 0.82)',
      '--bg-elevated': '#2f121a',
      '--bg-input': '#120709',
      '--border-color': '#52202d',
      '--border-subtle': 'rgba(244, 63, 94, 0.26)',
      '--text-primary': '#fff1f2',
      '--text-secondary': '#fecdd3',
      '--text-muted': '#fb7185',
      '--accent': '#fb7185',
      '--accent-hover': '#fda4af',
      '--accent-soft': 'rgba(251, 113, 133, 0.2)',
      '--accent-text': '#1f080e',
      '--accent-2': '#f97316',
      '--accent-3': '#c084fc',
      '--aurora-1': 'rgba(244, 63, 94, 0.26)',
      '--aurora-2': 'rgba(249, 115, 22, 0.18)',
      '--aurora-3': 'rgba(192, 132, 252, 0.16)',
    },
    swatches: ['#120709', '#fb7185', '#f97316', '#c084fc'],
  },
  {
    id: 'quantum-cyan',
    name: 'Quantum Prism',
    group: 'vibrant',
    isLight: false,
    description: 'Bright cyan optics layered over royal indigo glass',
    vars: {
      '--bg-app': '#040c18',
      '--bg-sidebar': '#071326',
      '--bg-surface': 'rgba(12, 28, 54, 0.8)',
      '--bg-elevated': '#11254a',
      '--bg-input': '#040c18',
      '--border-color': '#1d3c73',
      '--border-subtle': 'rgba(56, 189, 248, 0.28)',
      '--text-primary': '#f0f9ff',
      '--text-secondary': '#bae6fd',
      '--text-muted': '#7dd3fc',
      '--accent': '#06b6d4',
      '--accent-hover': '#22d3ee',
      '--accent-soft': 'rgba(6, 182, 212, 0.2)',
      '--accent-text': '#082f49',
      '--accent-2': '#818cf8',
      '--accent-3': '#2dd4bf',
      '--aurora-1': 'rgba(6, 182, 212, 0.28)',
      '--aurora-2': 'rgba(129, 140, 248, 0.24)',
      '--aurora-3': 'rgba(45, 212, 191, 0.2)',
    },
    swatches: ['#040c18', '#06b6d4', '#818cf8', '#2dd4bf'],
  },
  {
    id: 'emerald-pulse',
    name: 'Bio-Lab Lime',
    group: 'vibrant',
    isLight: false,
    description: 'Biotech dark jade energized with lime and aqua telemetry',
    vars: {
      '--bg-app': '#06100a',
      '--bg-sidebar': '#0a170f',
      '--bg-surface': 'rgba(15, 34, 22, 0.8)',
      '--bg-elevated': '#142c1d',
      '--bg-input': '#06100a',
      '--border-color': '#234a31',
      '--border-subtle': 'rgba(132, 204, 22, 0.25)',
      '--text-primary': '#f7fee7',
      '--text-secondary': '#d9f99d',
      '--text-muted': '#a3e635',
      '--accent': '#84cc16',
      '--accent-hover': '#a3e635',
      '--accent-soft': 'rgba(132, 204, 22, 0.2)',
      '--accent-text': '#1a2e05',
      '--accent-2': '#10b981',
      '--accent-3': '#06b6d4',
      '--aurora-1': 'rgba(132, 204, 22, 0.24)',
      '--aurora-2': 'rgba(16, 185, 129, 0.22)',
      '--aurora-3': 'rgba(6, 182, 212, 0.16)',
    },
    swatches: ['#06100a', '#84cc16', '#10b981', '#06b6d4'],
  },

  // --- LIGHT THEMES ---
  {
    id: 'paper-light',
    name: 'Academic Paper',
    group: 'light',
    isLight: true,
    description: 'Crisp laboratory white with royal indigo ink and subtle hairlines',
    vars: {
      '--bg-app': '#f8fafc',
      '--bg-sidebar': '#ffffff',
      '--bg-surface': 'rgba(255, 255, 255, 0.92)',
      '--bg-elevated': '#f1f5f9',
      '--bg-input': '#ffffff',
      '--border-color': '#e2e8f0',
      '--border-subtle': 'rgba(148, 163, 184, 0.35)',
      '--text-primary': '#0f172a',
      '--text-secondary': '#334155',
      '--text-muted': '#64748b',
      '--accent': '#2563eb',
      '--accent-hover': '#1d4ed8',
      '--accent-soft': 'rgba(37, 99, 235, 0.12)',
      '--accent-text': '#ffffff',
      '--accent-2': '#0891b2',
      '--accent-3': '#7c3aed',
      '--aurora-1': 'rgba(59, 130, 246, 0.16)',
      '--aurora-2': 'rgba(6, 182, 212, 0.14)',
      '--aurora-3': 'rgba(124, 58, 237, 0.12)',
    },
    swatches: ['#f8fafc', '#ffffff', '#2563eb', '#0891b2'],
  },
  {
    id: 'arctic-frost',
    name: 'Arctic Frost',
    group: 'light',
    isLight: true,
    description: 'Cool crystalline sky canvas with teal and cobalt accents',
    vars: {
      '--bg-app': '#f0f9ff',
      '--bg-sidebar': '#ffffff',
      '--bg-surface': 'rgba(255, 255, 255, 0.88)',
      '--bg-elevated': '#e0f2fe',
      '--bg-input': '#f8fdff',
      '--border-color': '#bae6fd',
      '--border-subtle': 'rgba(14, 165, 233, 0.25)',
      '--text-primary': '#0c4a6e',
      '--text-secondary': '#0369a1',
      '--text-muted': '#0284c7',
      '--accent': '#0284c7',
      '--accent-hover': '#0369a1',
      '--accent-soft': 'rgba(2, 132, 199, 0.12)',
      '--accent-text': '#ffffff',
      '--accent-2': '#0d9488',
      '--accent-3': '#6366f1',
      '--aurora-1': 'rgba(14, 165, 233, 0.18)',
      '--aurora-2': 'rgba(13, 148, 136, 0.14)',
      '--aurora-3': 'rgba(99, 102, 241, 0.12)',
    },
    swatches: ['#f0f9ff', '#e0f2fe', '#0284c7', '#0d9488'],
  },
  {
    id: 'warm-ivory',
    name: 'Warm Research',
    group: 'light',
    isLight: true,
    description: 'Soft sunlit parchment with forest emerald and amber ink',
    vars: {
      '--bg-app': '#faf8f4',
      '--bg-sidebar': '#fdfcfa',
      '--bg-surface': 'rgba(255, 255, 255, 0.9)',
      '--bg-elevated': '#f2ede4',
      '--bg-input': '#ffffff',
      '--border-color': '#e4dccf',
      '--border-subtle': 'rgba(120, 113, 108, 0.24)',
      '--text-primary': '#1c1917',
      '--text-secondary': '#44403c',
      '--text-muted': '#78716c',
      '--accent': '#059669',
      '--accent-hover': '#047857',
      '--accent-soft': 'rgba(5, 150, 105, 0.12)',
      '--accent-text': '#ffffff',
      '--accent-2': '#d97706',
      '--accent-3': '#0d9488',
      '--aurora-1': 'rgba(5, 150, 105, 0.14)',
      '--aurora-2': 'rgba(217, 119, 6, 0.14)',
      '--aurora-3': 'rgba(13, 148, 136, 0.1)',
    },
    swatches: ['#faf8f4', '#f2ede4', '#059669', '#d97706'],
  },
  {
    id: 'sakura-light',
    name: 'Sakura Studio',
    group: 'light',
    isLight: true,
    description: 'Pastel blossom light theme with vibrant rose and plum',
    vars: {
      '--bg-app': '#fff5f7',
      '--bg-sidebar': '#ffffff',
      '--bg-surface': 'rgba(255, 255, 255, 0.9)',
      '--bg-elevated': '#ffe4e9',
      '--bg-input': '#ffffff',
      '--border-color': '#fecdd6',
      '--border-subtle': 'rgba(225, 29, 72, 0.2)',
      '--text-primary': '#4c0519',
      '--text-secondary': '#881337',
      '--text-muted': '#be123c',
      '--accent': '#e11d48',
      '--accent-hover': '#be123c',
      '--accent-soft': 'rgba(225, 29, 72, 0.12)',
      '--accent-text': '#ffffff',
      '--accent-2': '#9333ea',
      '--accent-3': '#f97316',
      '--aurora-1': 'rgba(244, 63, 94, 0.18)',
      '--aurora-2': 'rgba(147, 51, 234, 0.14)',
      '--aurora-3': 'rgba(249, 115, 22, 0.12)',
    },
    swatches: ['#fff5f7', '#ffe4e9', '#e11d48', '#9333ea'],
  },
  {
    id: 'daylight-mint',
    name: 'Mint Prism',
    group: 'light',
    isLight: true,
    description: 'Fresh botanical daylight surface with vivid teal and violet',
    vars: {
      '--bg-app': '#f0fdf9',
      '--bg-sidebar': '#ffffff',
      '--bg-surface': 'rgba(255, 255, 255, 0.9)',
      '--bg-elevated': '#dcfce7',
      '--bg-input': '#ffffff',
      '--border-color': '#bbf7d0',
      '--border-subtle': 'rgba(16, 185, 129, 0.22)',
      '--text-primary': '#064e3b',
      '--text-secondary': '#065f46',
      '--text-muted': '#047857',
      '--accent': '#0d9488',
      '--accent-hover': '#0f766e',
      '--accent-soft': 'rgba(13, 148, 136, 0.14)',
      '--accent-text': '#ffffff',
      '--accent-2': '#2563eb',
      '--accent-3': '#8b5cf6',
      '--aurora-1': 'rgba(13, 148, 136, 0.18)',
      '--aurora-2': 'rgba(37, 99, 235, 0.12)',
      '--aurora-3': 'rgba(139, 92, 246, 0.12)',
    },
    swatches: ['#f0fdf9', '#dcfce7', '#0d9488', '#2563eb'],
  },
];

const BRANDING_KEY = 'nexus_branding_theme_v1';

export const themeService = {
  load(): BrandingConfig {
    try {
      const raw = localStorage.getItem(BRANDING_KEY);
      if (!raw) return DEFAULT_BRANDING;
      const parsed = JSON.parse(raw);
      const merged = { ...DEFAULT_BRANDING, ...parsed };
      if (!merged.siteName || merged.siteName === 'CS & Tech Vault') {
        merged.siteName = DEFAULT_BRANDING.siteName;
      }
      return merged;
    } catch {
      return DEFAULT_BRANDING;
    }
  },

  save(config: BrandingConfig): void {
    try {
      localStorage.setItem(BRANDING_KEY, JSON.stringify(config));
    } catch (e) {
      console.error('Failed to save branding config (file may exceed localStorage quota)', e);
    }
  },

  getTheme(themeId: string): ThemeDefinition {
    return THEMES.find((t) => t.id === themeId) || THEMES[0];
  },

  apply(config: BrandingConfig): void {
    const theme = this.getTheme(config.themeId);
    const root = document.documentElement;
    root.setAttribute('data-theme', theme.id);
    root.setAttribute('data-mode', theme.isLight ? 'light' : 'dark');
    root.setAttribute('data-anim', config.animationMode);

    if (theme.isLight) {
      root.classList.remove('dark');
      root.classList.add('light-theme');
    } else {
      root.classList.add('dark');
      root.classList.remove('light-theme');
    }

    Object.entries(theme.vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    if (config.customAccent) {
      root.style.setProperty('--accent', config.customAccent);
      root.style.setProperty('--accent-hover', config.customAccent);
      root.style.setProperty('--accent-soft', `${config.customAccent}26`);
    }

    const scaleMap = { compact: '14px', default: '15px', comfortable: '16px' };
    root.style.setProperty('--base-font-size', scaleMap[config.fontScale] || '15px');

    const lang: AppLanguage = config.language === 'km' ? 'km' : 'en';
    root.setAttribute('lang', lang);
    root.setAttribute('data-lang', lang);
    root.setAttribute('data-style', config.cardStyle || 'glass');
    root.setAttribute('data-tab-style', config.tabStyle || 'pill');
    root.setAttribute('data-radius', config.cornerRadius || 'rounded');
    root.setAttribute('data-layout', config.layoutMode || 'sidebar');
    root.setAttribute('data-density', config.density || 'comfortable');

    const fontOpt = FONT_OPTIONS.find((f) => f.id === config.fontFamily) || FONT_OPTIONS[0];
    const effectiveFontCss =
      lang === 'km' && fontOpt.script !== 'khmer'
        ? `${fontOpt.css.replace(/'Kantumruy Pro', /g, '')}`.replace(/, (ui-sans-serif|Georgia|monospace)/, ", 'Kantumruy Pro', 'Noto Sans Khmer', $1")
        : fontOpt.css;
    root.style.setProperty('--font-ui', effectiveFontCss);

    const monoOpt = MONO_FONT_OPTIONS.find((m) => m.id === config.monoFont) || MONO_FONT_OPTIONS[0];
    root.style.setProperty('--font-mono', monoOpt.css);

    const radiusOpt = CORNER_RADII.find((r) => r.id === config.cornerRadius) || CORNER_RADII[1];
    root.style.setProperty('--radius-card', radiusOpt.card);
    root.style.setProperty('--radius-control', radiusOpt.control);

    const densityOpt = DENSITY_MODES.find((d) => d.id === config.density) || DENSITY_MODES[1];
    root.style.setProperty('--card-pad', densityOpt.pad);

    if (config.siteName && typeof document !== 'undefined') {
      document.title = config.siteName;
    }
  },
};

export function compressImageToDataUrl(
  file: File,
  maxWidth = 1200,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    // Keep SVG files as-is (tiny and crisp)
    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(ev.target?.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const outType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(outType, quality);
        resolve(dataUrl);
      };
      img.onerror = () => resolve(String(ev.target?.result || ''));
      img.src = String(ev.target?.result || '');
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
