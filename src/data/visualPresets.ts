import bgObsidianMountains from '../assets/images/bg_obsidian_mountains_1798806209279.jpg';
import bgArchitecturalGlass from '../assets/images/bg_architectural_glass_1798806209742.jpg';
import bgEmeraldSilk from '../assets/images/bg_emerald_silk_1798806211636.jpg';
import bgDawnLibrary from '../assets/images/bg_dawn_library_1798806211983.jpg';
import avatarMinimalRobot from '../assets/images/avatar_minimal_robot_1798806210853.jpg';
import avatarSpaceExplorer from '../assets/images/avatar_space_explorer_1798806211382.jpg';
import type { BackgroundFit, ForegroundBlend } from '../services/theme';

export interface VisualPreset {
  id: string;
  name: string;
  category: string;
  src: string;
  kind: 'avatar' | 'logo' | 'background' | 'foreground';
  recommendedOpacity?: number;
  recommendedBlur?: number;
  recommendedFit?: BackgroundFit;
  recommendedBlend?: ForegroundBlend;
}

const svgUrl = (svg: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;

// ============================================================================
// 1. PROFILE AVATAR PRESETS (18 switchable non-personal avatars)
// ============================================================================
export const AVATAR_PRESETS: VisualPreset[] = [
  {
    id: 'av-robot-3d',
    name: 'Ceramic Bot',
    category: 'Studio Art',
    kind: 'avatar',
    src: avatarMinimalRobot,
  },
  {
    id: 'av-astronaut',
    name: 'Star Explorer',
    category: 'Studio Art',
    kind: 'avatar',
    src: avatarSpaceExplorer,
  },
  {
    id: 'av-prism',
    name: 'Cyan Prism',
    category: 'Geometric',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
        <linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#g)"/>
      <polygon points="100,28 164,148 36,148" fill="url(#p)" opacity="0.92"/>
      <polygon points="100,28 164,148 100,126" fill="#ffffff" opacity="0.18"/>
      <polygon points="100,126 164,148 36,148" fill="#0f172a" opacity="0.32"/>
      <circle cx="100" cy="96" r="14" fill="#f8fafc" opacity="0.9"/>
    </svg>`),
  },
  {
    id: 'av-orbit',
    name: 'Solar Orbit',
    category: 'Abstract',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#111827"/><stop offset="100%" stop-color="#09090b"/></linearGradient>
        <linearGradient id="sun" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#f97316"/></linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#bg)"/>
      <circle cx="100" cy="100" r="66" fill="none" stroke="#334155" stroke-width="2" stroke-dasharray="6 6"/>
      <ellipse cx="100" cy="100" rx="72" ry="30" transform="rotate(-24 100 100)" fill="none" stroke="#22d3ee" stroke-width="3" opacity="0.75"/>
      <circle cx="100" cy="100" r="32" fill="url(#sun)"/>
      <circle cx="164" cy="72" r="9" fill="#38bdf8"/>
    </svg>`),
  },
  {
    id: 'av-mountain',
    name: 'Dusk Peaks',
    category: 'Nature',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="60%" stop-color="#4338ca"/><stop offset="100%" stop-color="#fb7185"/></linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#sky)"/>
      <circle cx="136" cy="64" r="22" fill="#fde68a" opacity="0.95"/>
      <polygon points="0,152 62,84 128,152" fill="#1e293b"/>
      <polygon points="74,158 134,74 200,158" fill="#0f172a"/>
      <rect y="150" width="200" height="50" fill="#09090b"/>
      <line x1="20" y1="168" x2="180" y2="168" stroke="#38bdf8" stroke-width="2" opacity="0.45"/>
      <line x1="50" y1="180" x2="150" y2="180" stroke="#fb7185" stroke-width="2" opacity="0.4"/>
    </svg>`),
  },
  {
    id: 'av-owl',
    name: 'Night Scholar',
    category: 'Mascot',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#0b1f1a"/>
      <circle cx="100" cy="100" r="76" fill="#13332a"/>
      <polygon points="56,64 76,34 94,64" fill="#10b981"/>
      <polygon points="144,64 124,34 106,64" fill="#10b981"/>
      <ellipse cx="100" cy="112" rx="54" ry="56" fill="#14532d"/>
      <circle cx="78" cy="96" r="19" fill="#ecfdf5"/>
      <circle cx="122" cy="96" r="19" fill="#ecfdf5"/>
      <circle cx="78" cy="96" r="9" fill="#052e16"/>
      <circle cx="122" cy="96" r="9" fill="#052e16"/>
      <circle cx="81" cy="92" r="3" fill="#ffffff"/>
      <circle cx="125" cy="92" r="3" fill="#ffffff"/>
      <polygon points="90,114 110,114 100,132" fill="#f59e0b"/>
    </svg>`),
  },
  {
    id: 'av-cat',
    name: 'Midnight Cat',
    category: 'Mascot',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#1e1b4b"/>
      <polygon points="48,92 56,36 92,70" fill="#312e81"/>
      <polygon points="152,92 144,36 108,70" fill="#312e81"/>
      <polygon points="58,82 62,50 82,70" fill="#f472b6" opacity="0.6"/>
      <polygon points="142,82 138,50 118,70" fill="#f472b6" opacity="0.6"/>
      <circle cx="100" cy="114" r="56" fill="#0f172a"/>
      <ellipse cx="78" cy="108" rx="9" ry="11" fill="#38bdf8"/>
      <ellipse cx="122" cy="108" rx="9" ry="11" fill="#38bdf8"/>
      <ellipse cx="78" cy="108" rx="4" ry="8" fill="#0f172a"/>
      <ellipse cx="122" cy="108" rx="4" ry="8" fill="#0f172a"/>
      <polygon points="94,126 106,126 100,134" fill="#f472b6"/>
      <line x1="36" y1="126" x2="66" y2="128" stroke="#64748b" stroke-width="2.5"/>
      <line x1="164" y1="126" x2="134" y2="128" stroke="#64748b" stroke-width="2.5"/>
    </svg>`),
  },
  {
    id: 'av-fox',
    name: 'Crystal Fox',
    category: 'Mascot',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#1c1917"/>
      <polygon points="44,44 92,88 52,118" fill="#ea580c"/>
      <polygon points="156,44 108,88 148,118" fill="#ea580c"/>
      <polygon points="52,118 100,82 148,118 100,162" fill="#f97316"/>
      <polygon points="52,118 100,162 82,118" fill="#ffedd5"/>
      <polygon points="148,118 100,162 118,118" fill="#ffedd5"/>
      <circle cx="80" cy="112" r="5" fill="#1c1917"/>
      <circle cx="120" cy="112" r="5" fill="#1c1917"/>
      <circle cx="100" cy="156" r="8" fill="#1c1917"/>
    </svg>`),
  },
  {
    id: 'av-lotus',
    name: 'Golden Lotus',
    category: 'Nature',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs>
        <linearGradient id="lbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#172554"/><stop offset="100%" stop-color="#3b0764"/></linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#lbg)"/>
      <g transform="translate(100 116)">
        <ellipse rx="20" ry="52" fill="#f472b6" opacity="0.88"/>
        <ellipse rx="18" ry="48" transform="rotate(-32)" fill="#fb7185" opacity="0.82"/>
        <ellipse rx="18" ry="48" transform="rotate(32)" fill="#fb7185" opacity="0.82"/>
        <ellipse rx="16" ry="44" transform="rotate(-62)" fill="#c084fc" opacity="0.72"/>
        <ellipse rx="16" ry="44" transform="rotate(62)" fill="#c084fc" opacity="0.72"/>
        <circle cy="8" r="14" fill="#fbbf24"/>
      </g>
    </svg>`),
  },
  {
    id: 'av-wave',
    name: 'Pacific Wave',
    category: 'Nature',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <defs><linearGradient id="wb" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#083344"/><stop offset="100%" stop-color="#0f766e"/></linearGradient></defs>
      <rect width="200" height="200" fill="url(#wb)"/>
      <circle cx="100" cy="100" r="68" fill="#164e63"/>
      <path d="M24,116 Q60,72 100,112 T176,104 L176,180 L24,180 Z" fill="#22d3ee" opacity="0.85"/>
      <path d="M24,136 Q68,98 112,132 T180,126 L180,200 L24,200 Z" fill="#0e7490"/>
      <circle cx="136" cy="64" r="14" fill="#fef3c7"/>
    </svg>`),
  },
  {
    id: 'av-hex',
    name: 'Cyber Core',
    category: 'Geometric',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#09090b"/>
      <polygon points="100,24 166,62 166,138 100,176 34,138 34,62" fill="none" stroke="#10b981" stroke-width="6"/>
      <polygon points="100,48 145,74 145,126 100,152 55,126 55,74" fill="#10b981" opacity="0.22"/>
      <polygon points="100,72 124,86 124,114 100,128 76,114 76,86" fill="#34d399"/>
    </svg>`),
  },
  {
    id: 'av-compass',
    name: 'Wayfinder',
    category: 'Geometric',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#0f172a"/>
      <circle cx="100" cy="100" r="68" fill="none" stroke="#475569" stroke-width="4"/>
      <polygon points="100,34 118,100 100,166 82,100" fill="#38bdf8"/>
      <polygon points="100,34 118,100 100,100" fill="#e0f2fe"/>
      <polygon points="34,100 100,82 166,100 100,118" fill="#64748b" opacity="0.7"/>
      <circle cx="100" cy="100" r="10" fill="#0f172a" stroke="#f8fafc" stroke-width="4"/>
    </svg>`),
  },
  {
    id: 'av-bonsai',
    name: 'Zen Leaf',
    category: 'Nature',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#f5f5f4"/>
      <circle cx="100" cy="100" r="70" fill="#e7e5e4"/>
      <path d="M56,144 C56,78 118,48 148,54 C144,104 116,144 56,144 Z" fill="#059669"/>
      <path d="M56,144 C82,118 112,88 146,56" stroke="#d1fae5" stroke-width="4" fill="none"/>
    </svg>`),
  },
  {
    id: 'av-sound',
    name: 'Pulse Audio',
    category: 'Abstract',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#18181b"/>
      <rect x="34" y="84" width="14" height="32" rx="7" fill="#6366f1"/>
      <rect x="58" y="60" width="14" height="80" rx="7" fill="#8b5cf6"/>
      <rect x="82" y="38" width="14" height="124" rx="7" fill="#ec4899"/>
      <rect x="106" y="54" width="14" height="92" rx="7" fill="#f43f5e"/>
      <rect x="130" y="70" width="14" height="60" rx="7" fill="#f59e0b"/>
      <rect x="154" y="86" width="14" height="28" rx="7" fill="#fbbf24"/>
    </svg>`),
  },
  {
    id: 'av-bauhaus',
    name: 'Bauhaus Grid',
    category: 'Abstract',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#fef3c7"/>
      <rect width="100" height="100" fill="#ef4444"/>
      <circle cx="150" cy="50" r="40" fill="#2563eb"/>
      <polygon points="0,100 100,100 0,200" fill="#111827"/>
      <rect x="100" y="100" width="100" height="100" fill="#f59e0b"/>
      <circle cx="150" cy="150" r="24" fill="#fef3c7"/>
    </svg>`),
  },
  {
    id: 'av-diamond',
    name: 'Emerald Gem',
    category: 'Geometric',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#022c22"/>
      <polygon points="100,26 168,80 100,174 32,80" fill="#10b981"/>
      <polygon points="100,26 134,80 100,174 66,80" fill="#34d399"/>
      <polygon points="32,80 168,80 100,26" fill="#6ee7b7" opacity="0.55"/>
    </svg>`),
  },
  {
    id: 'av-crane',
    name: 'Paper Crane',
    category: 'Minimal',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#0c4a6e"/>
      <polygon points="100,108 164,56 122,126" fill="#f8fafc"/>
      <polygon points="100,108 32,76 86,136" fill="#e0f2fe"/>
      <polygon points="100,108 86,136 122,126 108,162" fill="#38bdf8"/>
      <polygon points="122,126 164,56 176,72" fill="#bae6fd"/>
    </svg>`),
  },
  {
    id: 'av-minimal-rings',
    name: 'Concentric',
    category: 'Minimal',
    kind: 'avatar',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#18181b"/>
      <circle cx="100" cy="100" r="76" fill="none" stroke="#3f3f46" stroke-width="6"/>
      <circle cx="100" cy="100" r="56" fill="none" stroke="#71717a" stroke-width="6"/>
      <circle cx="100" cy="100" r="36" fill="none" stroke="#e4e4e7" stroke-width="6"/>
      <circle cx="100" cy="100" r="16" fill="#22d3ee"/>
    </svg>`),
  },
];

// ============================================================================
// 2. LOGO / BRAND MARK PRESETS (16 crisp vector emblems)
// ============================================================================
export const LOGO_PRESETS: VisualPreset[] = [
  {
    id: 'logo-cube',
    name: 'Isometric Cube',
    category: 'Tech',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#0f172a"/>
      <polygon points="60,20 96,40 96,80 60,100 24,80 24,40" fill="#06b6d4" opacity="0.2"/>
      <polygon points="60,20 96,40 60,60 24,40" fill="#22d3ee"/>
      <polygon points="24,40 60,60 60,100 24,80" fill="#0284c7"/>
      <polygon points="96,40 60,60 60,100 96,80" fill="#38bdf8"/>
    </svg>`),
  },
  {
    id: 'logo-hex',
    name: 'Hex Matrix',
    category: 'Tech',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#052e16"/>
      <polygon points="60,18 96,39 96,81 60,102 24,81 24,39" fill="none" stroke="#34d399" stroke-width="7"/>
      <circle cx="60" cy="60" r="16" fill="#10b981"/>
      <circle cx="60" cy="34" r="5" fill="#d1fae5"/>
      <circle cx="82" cy="73" r="5" fill="#d1fae5"/>
      <circle cx="38" cy="73" r="5" fill="#d1fae5"/>
    </svg>`),
  },
  {
    id: 'logo-orbit',
    name: 'Orbital Atom',
    category: 'Science',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#1e1b4b"/>
      <ellipse cx="60" cy="60" rx="40" ry="15" transform="rotate(30 60 60)" fill="none" stroke="#818cf8" stroke-width="5"/>
      <ellipse cx="60" cy="60" rx="40" ry="15" transform="rotate(-30 60 60)" fill="none" stroke="#38bdf8" stroke-width="5"/>
      <ellipse cx="60" cy="60" rx="40" ry="15" transform="rotate(90 60 60)" fill="none" stroke="#c084fc" stroke-width="4" opacity="0.7"/>
      <circle cx="60" cy="60" r="9" fill="#f8fafc"/>
    </svg>`),
  },
  {
    id: 'logo-bolt',
    name: 'Flash Volt',
    category: 'Modern',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><linearGradient id="lb" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#ea580c"/></linearGradient></defs>
      <rect width="120" height="120" rx="26" fill="url(#lb)"/>
      <polygon points="68,18 30,66 58,66 52,102 90,54 62,54" fill="#fffbeb"/>
    </svg>`),
  },
  {
    id: 'logo-shield',
    name: 'Vault Shield',
    category: 'Security',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#18181b"/>
      <path d="M60,18 L96,32 V60 C96,82 78,96 60,104 C42,96 24,82 24,60 V32 Z" fill="none" stroke="#10b981" stroke-width="7"/>
      <path d="M46,60 L56,70 L76,48" fill="none" stroke="#34d399" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`),
  },
  {
    id: 'logo-infinity',
    name: 'Infinity Loop',
    category: 'Modern',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><linearGradient id="inf" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#22d3ee"/><stop offset="50%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs>
      <rect width="120" height="120" rx="26" fill="#09090b"/>
      <path d="M38,60 C38,44 54,44 60,60 C66,76 82,76 82,60 C82,44 66,44 60,60 C54,76 38,76 38,60 Z" fill="none" stroke="url(#inf)" stroke-width="9" stroke-linecap="round"/>
    </svg>`),
  },
  {
    id: 'logo-terminal',
    name: 'Code Prompt',
    category: 'Tech',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#020617"/>
      <rect x="16" y="22" width="88" height="76" rx="12" fill="none" stroke="#334155" stroke-width="5"/>
      <polyline points="34,46 50,60 34,74" fill="none" stroke="#22c55e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="60" y1="74" x2="84" y2="74" stroke="#f8fafc" stroke-width="7" stroke-linecap="round"/>
    </svg>`),
  },
  {
    id: 'logo-diamond',
    name: 'Royal Gem',
    category: 'Minimal',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#4c0519"/>
      <polygon points="60,18 98,60 60,102 22,60" fill="none" stroke="#fb7185" stroke-width="7"/>
      <polygon points="60,34 82,60 60,86 38,60" fill="#f43f5e"/>
    </svg>`),
  },
  {
    id: 'logo-peak',
    name: 'Summit Peak',
    category: 'Minimal',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#f8fafc"/>
      <polygon points="20,90 54,30 88,90" fill="#0f172a"/>
      <polygon points="56,90 78,48 102,90" fill="#2563eb"/>
    </svg>`),
  },
  {
    id: 'logo-spire',
    name: 'Heritage Spire',
    category: 'Heritage',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#271a06"/>
      <path d="M60,16 L68,38 L76,48 L76,92 H44 V48 L52,38 Z" fill="#f59e0b"/>
      <path d="M36,52 L44,58 V92 H26 V64 Z" fill="#d97706"/>
      <path d="M84,52 L94,64 V92 H76 V58 Z" fill="#d97706"/>
      <rect x="20" y="92" width="80" height="8" rx="3" fill="#fde68a"/>
    </svg>`),
  },
  {
    id: 'logo-neural',
    name: 'Neural Mesh',
    category: 'Science',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#0f172a"/>
      <g stroke="#38bdf8" stroke-width="4" opacity="0.8">
        <line x1="34" y1="36" x2="86" y2="36"/><line x1="34" y1="36" x2="60" y2="86"/>
        <line x1="86" y1="36" x2="60" y2="86"/><line x1="60" y1="36" x2="60" y2="86"/>
      </g>
      <circle cx="34" cy="36" r="10" fill="#22d3ee"/>
      <circle cx="86" cy="36" r="10" fill="#a855f7"/>
      <circle cx="60" cy="86" r="11" fill="#34d399"/>
      <circle cx="60" cy="36" r="7" fill="#f8fafc"/>
    </svg>`),
  },
  {
    id: 'logo-sun',
    name: 'Aperture Sun',
    category: 'Modern',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#1c1917"/>
      <circle cx="60" cy="60" r="22" fill="#fbbf24"/>
      <g stroke="#fbbf24" stroke-width="6" stroke-linecap="round">
        <line x1="60" y1="18" x2="60" y2="28"/><line x1="60" y1="92" x2="60" y2="102"/>
        <line x1="18" y1="60" x2="28" y2="60"/><line x1="92" y1="60" x2="102" y2="60"/>
        <line x1="30" y1="30" x2="37" y2="37"/><line x1="83" y1="83" x2="90" y2="90"/>
        <line x1="90" y1="30" x2="83" y2="37"/><line x1="37" y1="83" x2="30" y2="90"/>
      </g>
    </svg>`),
  },
  {
    id: 'logo-star',
    name: 'North Star',
    category: 'Minimal',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#111827"/>
      <path d="M60,16 L69,51 L104,60 L69,69 L60,104 L51,69 L16,60 L51,51 Z" fill="#f8fafc"/>
      <circle cx="60" cy="60" r="8" fill="#22d3ee"/>
    </svg>`),
  },
  {
    id: 'logo-wave',
    name: 'Flow Wave',
    category: 'Modern',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><linearGradient id="lw" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs>
      <rect width="120" height="120" rx="26" fill="url(#lw)"/>
      <path d="M22,66 Q42,36 60,60 T98,52" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>
      <path d="M22,82 Q42,52 60,76 T98,68" fill="none" stroke="#cffafe" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
    </svg>`),
  },
  {
    id: 'logo-mono',
    name: 'Minimal Monogram',
    category: 'Minimal',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#fafafa"/>
      <rect x="20" y="20" width="80" height="80" rx="16" fill="none" stroke="#09090b" stroke-width="8"/>
      <circle cx="60" cy="60" r="18" fill="#09090b"/>
      <circle cx="72" cy="48" r="7" fill="#fafafa"/>
    </svg>`),
  },
  {
    id: 'logo-rocket',
    name: 'Horizon Vector',
    category: 'Tech',
    kind: 'logo',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="26" fill="#1e1b4b"/>
      <polygon points="60,18 86,88 60,72 34,88" fill="#a855f7"/>
      <polygon points="60,18 86,88 60,72" fill="#e9d5ff" opacity="0.45"/>
      <line x1="28" y1="98" x2="92" y2="98" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>
    </svg>`),
  },
];

// ============================================================================
// 3. BACKGROUND WALLPAPER PRESETS (16 rich dark, vibrant, and light backdrops)
// ============================================================================
export const BACKGROUND_PRESETS: VisualPreset[] = [
  {
    id: 'bg-mountains',
    name: 'Aurora Peaks',
    category: 'Photo',
    kind: 'background',
    src: bgObsidianMountains,
    recommendedOpacity: 0.45,
    recommendedBlur: 0,
    recommendedFit: 'cover',
  },
  {
    id: 'bg-glass',
    name: 'Smoked Glass',
    category: 'Photo',
    kind: 'background',
    src: bgArchitecturalGlass,
    recommendedOpacity: 0.4,
    recommendedBlur: 2,
    recommendedFit: 'cover',
  },
  {
    id: 'bg-silk',
    name: 'Emerald Silk',
    category: 'Photo',
    kind: 'background',
    src: bgEmeraldSilk,
    recommendedOpacity: 0.45,
    recommendedBlur: 0,
    recommendedFit: 'cover',
  },
  {
    id: 'bg-courtyard',
    name: 'Sunlit Courtyard',
    category: 'Light',
    kind: 'background',
    src: bgDawnLibrary,
    recommendedOpacity: 0.35,
    recommendedBlur: 2,
    recommendedFit: 'cover',
  },
  {
    id: 'bg-topo-dark',
    name: 'Topographic Lines',
    category: 'Vector',
    kind: 'background',
    recommendedOpacity: 0.35,
    recommendedBlur: 0,
    recommendedFit: 'cover',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <rect width="1200" height="720" fill="#090d16"/>
      <g fill="none" stroke="#22d3ee" stroke-width="1.4" opacity="0.32">
        <path d="M-80,140 C160,60 320,280 560,180 C800,80 960,260 1280,120"/>
        <path d="M-80,220 C180,130 340,350 600,240 C860,130 980,330 1280,190"/>
        <path d="M-80,300 C200,210 360,420 620,310 C880,200 1000,400 1280,270"/>
        <path d="M-80,380 C220,290 380,490 640,380 C900,270 1020,470 1280,350"/>
        <path d="M-80,470 C240,370 400,560 660,450 C920,340 1040,550 1280,430"/>
        <path d="M-80,560 C260,460 420,630 680,520 C940,410 1060,630 1280,520"/>
      </g>
      <circle cx="960" cy="180" r="240" fill="#10b981" opacity="0.08"/>
    </svg>`),
  },
  {
    id: 'bg-mesh-aurora',
    name: 'Indigo Aurora',
    category: 'Gradient',
    kind: 'background',
    recommendedOpacity: 0.55,
    recommendedBlur: 6,
    recommendedFit: 'cover',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <radialGradient id="a1" cx="20%" cy="20%" r="55%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.75"/><stop offset="100%" stop-color="#0f172a" stop-opacity="0"/></radialGradient>
        <radialGradient id="a2" cx="85%" cy="25%" r="55%"><stop offset="0%" stop-color="#a855f7" stop-opacity="0.7"/><stop offset="100%" stop-color="#0f172a" stop-opacity="0"/></radialGradient>
        <radialGradient id="a3" cx="55%" cy="90%" r="55%"><stop offset="0%" stop-color="#10b981" stop-opacity="0.6"/><stop offset="100%" stop-color="#0f172a" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="1200" height="720" fill="#090b16"/>
      <rect width="1200" height="720" fill="url(#a1)"/>
      <rect width="1200" height="720" fill="url(#a2)"/>
      <rect width="1200" height="720" fill="url(#a3)"/>
    </svg>`),
  },
  {
    id: 'bg-solar-dusk',
    name: 'Solar Horizon',
    category: 'Gradient',
    kind: 'background',
    recommendedOpacity: 0.45,
    recommendedBlur: 4,
    recommendedFit: 'cover',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <linearGradient id="sd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1c0d1f"/><stop offset="50%" stop-color="#7c2d12"/><stop offset="100%" stop-color="#d97706"/></linearGradient>
      </defs>
      <rect width="1200" height="720" fill="url(#sd)"/>
      <circle cx="880" cy="460" r="220" fill="#fbbf24" opacity="0.28"/>
      <path d="M0,560 Q300,440 600,520 T1200,460 L1200,720 L0,720 Z" fill="#0f0a0e" opacity="0.8"/>
    </svg>`),
  },
  {
    id: 'bg-blueprint',
    name: 'Architect Grid',
    category: 'Vector',
    kind: 'background',
    recommendedOpacity: 0.3,
    recommendedBlur: 0,
    recommendedFit: 'repeat',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#0a1628"/>
      <path d="M0,30 H120 M0,60 H120 M0,90 H120 M30,0 V120 M60,0 V120 M90,0 V120" stroke="#38bdf8" stroke-width="0.6" opacity="0.2"/>
      <path d="M0,0 H120 M0,0 V120" stroke="#7dd3fc" stroke-width="1.1" opacity="0.4"/>
    </svg>`),
  },
  {
    id: 'bg-carbon-hex',
    name: 'Carbon Hex',
    category: 'Vector',
    kind: 'background',
    recommendedOpacity: 0.35,
    recommendedBlur: 0,
    recommendedFit: 'repeat',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="84" viewBox="0 0 96 84">
      <rect width="96" height="84" fill="#09090b"/>
      <polygon points="24,2 72,2 94,42 72,82 24,82 2,42" fill="none" stroke="#52525b" stroke-width="1.2" opacity="0.45"/>
      <polygon points="32,16 64,16 78,42 64,68 32,68 18,42" fill="#27272a" opacity="0.25"/>
    </svg>`),
  },
  {
    id: 'bg-deep-ocean',
    name: 'Abyssal Waves',
    category: 'Gradient',
    kind: 'background',
    recommendedOpacity: 0.5,
    recommendedBlur: 2,
    recommendedFit: 'cover',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs><linearGradient id="oc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#04151f"/><stop offset="100%" stop-color="#0f3d4c"/></linearGradient></defs>
      <rect width="1200" height="720" fill="url(#oc)"/>
      <path d="M0,440 Q280,320 600,440 T1200,380 L1200,720 L0,720 Z" fill="#14b8a6" opacity="0.16"/>
      <path d="M0,520 Q340,420 680,530 T1200,480 L1200,720 L0,720 Z" fill="#06b6d4" opacity="0.18"/>
      <path d="M0,600 Q300,540 640,610 T1200,570 L1200,720 L0,720 Z" fill="#020617" opacity="0.5"/>
    </svg>`),
  },
  {
    id: 'bg-sakura',
    name: 'Sakura Silk',
    category: 'Light',
    kind: 'background',
    recommendedOpacity: 0.45,
    recommendedBlur: 4,
    recommendedFit: 'cover',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <radialGradient id="sk1" cx="25%" cy="20%" r="60%"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="100%" stop-color="#fff1f2" stop-opacity="0"/></radialGradient>
        <radialGradient id="sk2" cx="80%" cy="80%" r="60%"><stop offset="0%" stop-color="#ddd6fe"/><stop offset="100%" stop-color="#fff1f2" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="1200" height="720" fill="#fff5f7"/>
      <rect width="1200" height="720" fill="url(#sk1)"/>
      <rect width="1200" height="720" fill="url(#sk2)"/>
    </svg>`),
  },
  {
    id: 'bg-iso-cubes',
    name: 'Isometric Slate',
    category: 'Vector',
    kind: 'background',
    recommendedOpacity: 0.28,
    recommendedBlur: 0,
    recommendedFit: 'repeat',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="104" viewBox="0 0 120 104">
      <rect width="120" height="104" fill="#0b1020"/>
      <polygon points="60,0 120,26 60,52 0,26" fill="#1e293b" opacity="0.55"/>
      <polygon points="0,26 60,52 60,104 0,78" fill="#0f172a" opacity="0.7"/>
      <polygon points="120,26 60,52 60,104 120,78" fill="#334155" opacity="0.45"/>
      <path d="M60,0 L120,26 L120,78 L60,104 L0,78 L0,26 Z" fill="none" stroke="#64748b" stroke-width="0.9" opacity="0.35"/>
    </svg>`),
  },
  {
    id: 'bg-forest-mist',
    name: 'Pine Horizon',
    category: 'Gradient',
    kind: 'background',
    recommendedOpacity: 0.45,
    recommendedBlur: 2,
    recommendedFit: 'cover',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs><linearGradient id="fm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#052e16"/><stop offset="65%" stop-color="#064e3b"/><stop offset="100%" stop-color="#022c22"/></linearGradient></defs>
      <rect width="1200" height="720" fill="url(#fm)"/>
      <circle cx="280" cy="180" r="240" fill="#34d399" opacity="0.14"/>
      <path d="M0,480 L180,380 L380,460 L620,340 L860,440 L1080,360 L1200,420 L1200,720 L0,720 Z" fill="#021f17" opacity="0.75"/>
    </svg>`),
  },
  {
    id: 'bg-sand-dunes',
    name: 'Warm Dunes',
    category: 'Light',
    kind: 'background',
    recommendedOpacity: 0.4,
    recommendedBlur: 2,
    recommendedFit: 'cover',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <rect width="1200" height="720" fill="#faf6ef"/>
      <path d="M0,360 Q320,260 660,360 T1200,320 L1200,720 L0,720 Z" fill="#f0e6d2"/>
      <path d="M0,490 Q360,390 700,490 T1200,450 L1200,720 L0,720 Z" fill="#e2d2b5"/>
    </svg>`),
  },
  {
    id: 'bg-nebula-glow',
    name: 'Nebula Veil',
    category: 'Gradient',
    kind: 'background',
    recommendedOpacity: 0.5,
    recommendedBlur: 8,
    recommendedFit: 'cover',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <radialGradient id="n1" cx="70%" cy="30%" r="55%"><stop offset="0%" stop-color="#c026d3" stop-opacity="0.65"/><stop offset="100%" stop-color="#090514" stop-opacity="0"/></radialGradient>
        <radialGradient id="n2" cx="25%" cy="75%" r="55%"><stop offset="0%" stop-color="#2563eb" stop-opacity="0.65"/><stop offset="100%" stop-color="#090514" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="1200" height="720" fill="#090514"/>
      <rect width="1200" height="720" fill="url(#n1)"/>
      <rect width="1200" height="720" fill="url(#n2)"/>
    </svg>`),
  },
  {
    id: 'bg-paper-dots',
    name: 'Minimal Dot Paper',
    category: 'Light',
    kind: 'background',
    recommendedOpacity: 0.45,
    recommendedBlur: 0,
    recommendedFit: 'repeat',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <rect width="32" height="32" fill="#f8fafc"/>
      <circle cx="16" cy="16" r="1.4" fill="#94a3b8" opacity="0.55"/>
    </svg>`),
  },
];

// ============================================================================
// 4. FOREGROUND OVERLAY PRESETS (12 atmospheric layers)
// ============================================================================
export const FOREGROUND_PRESETS: VisualPreset[] = [
  {
    id: 'fg-soft-bokeh',
    name: 'Soft Bokeh',
    category: 'Glow',
    kind: 'foreground',
    recommendedOpacity: 0.22,
    recommendedBlend: 'screen',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <radialGradient id="b1"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.65"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
        <radialGradient id="b2"><stop offset="0%" stop-color="#a855f7" stop-opacity="0.6"/><stop offset="100%" stop-color="#a855f7" stop-opacity="0"/></radialGradient>
        <radialGradient id="b3"><stop offset="0%" stop-color="#34d399" stop-opacity="0.55"/><stop offset="100%" stop-color="#34d399" stop-opacity="0"/></radialGradient>
      </defs>
      <circle cx="180" cy="140" r="180" fill="url(#b1)"/>
      <circle cx="1020" cy="200" r="220" fill="url(#b2)"/>
      <circle cx="720" cy="600" r="200" fill="url(#b3)"/>
      <circle cx="340" cy="540" r="90" fill="url(#b2)"/>
      <circle cx="900" cy="480" r="70" fill="url(#b1)"/>
    </svg>`),
  },
  {
    id: 'fg-grain',
    name: 'Film Grain',
    category: 'Texture',
    kind: 'foreground',
    recommendedOpacity: 0.14,
    recommendedBlend: 'overlay',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/></filter>
      <rect width="100%" height="100%" filter="url(#n)" opacity="0.85"/>
    </svg>`),
  },
  {
    id: 'fg-vignette',
    name: 'Cinema Vignette',
    category: 'Frame',
    kind: 'foreground',
    recommendedOpacity: 0.4,
    recommendedBlend: 'multiply',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <radialGradient id="vig" cx="50%" cy="50%" r="68%">
          <stop offset="55%" stop-color="#000000" stop-opacity="0"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.95"/>
        </radialGradient>
      </defs>
      <rect width="1200" height="720" fill="url(#vig)"/>
    </svg>`),
  },
  {
    id: 'fg-dot-matrix',
    name: 'Dot Matrix',
    category: 'Pattern',
    kind: 'foreground',
    recommendedOpacity: 0.18,
    recommendedBlend: 'screen',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <pattern id="dm" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="14" cy="14" r="1.3" fill="#e2e8f0" opacity="0.7"/>
        </pattern>
      </defs>
      <rect width="1200" height="720" fill="url(#dm)"/>
    </svg>`),
  },
  {
    id: 'fg-blueprint',
    name: 'Fine Grid',
    category: 'Pattern',
    kind: 'foreground',
    recommendedOpacity: 0.14,
    recommendedBlend: 'screen',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <pattern id="fgd" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M60,0 L0,0 0,60" fill="none" stroke="#bae6fd" stroke-width="0.9" opacity="0.75"/>
        </pattern>
      </defs>
      <rect width="1200" height="720" fill="url(#fgd)"/>
    </svg>`),
  },
  {
    id: 'fg-scanlines',
    name: 'Studio Scanlines',
    category: 'Texture',
    kind: 'foreground',
    recommendedOpacity: 0.16,
    recommendedBlend: 'overlay',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <pattern id="sc" width="8" height="6" patternUnits="userSpaceOnUse">
          <rect width="8" height="2" fill="#000000" opacity="0.55"/>
        </pattern>
      </defs>
      <rect width="1200" height="720" fill="url(#sc)"/>
    </svg>`),
  },
  {
    id: 'fg-prism-leak',
    name: 'Prism Light Leak',
    category: 'Glow',
    kind: 'foreground',
    recommendedOpacity: 0.24,
    recommendedBlend: 'screen',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <linearGradient id="pl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f43f5e" stop-opacity="0.7"/>
          <stop offset="28%" stop-color="#f59e0b" stop-opacity="0.35"/>
          <stop offset="55%" stop-color="#000000" stop-opacity="0"/>
          <stop offset="80%" stop-color="#22d3ee" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.65"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="720" fill="url(#pl)"/>
    </svg>`),
  },
  {
    id: 'fg-corner-brackets',
    name: 'Viewfinder Frame',
    category: 'Frame',
    kind: 'foreground',
    recommendedOpacity: 0.28,
    recommendedBlend: 'screen',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <g fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="square">
        <path d="M24,68 V24 H68"/>
        <path d="M1132,24 H1176 V68"/>
        <path d="M24,652 V696 H68"/>
        <path d="M1132,696 H1176 V652"/>
      </g>
    </svg>`),
  },
  {
    id: 'fg-diagonal-rain',
    name: 'Diagonal Mist',
    category: 'Texture',
    kind: 'foreground',
    recommendedOpacity: 0.14,
    recommendedBlend: 'screen',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <pattern id="dr" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
          <line x1="0" y1="0" x2="0" y2="28" stroke="#cbd5e1" stroke-width="1" opacity="0.55"/>
          <line x1="32" y1="22" x2="32" y2="56" stroke="#bae6fd" stroke-width="0.9" opacity="0.4"/>
        </pattern>
      </defs>
      <rect width="1200" height="720" fill="url(#dr)"/>
    </svg>`),
  },
  {
    id: 'fg-corner-glow',
    name: 'Top Horizon Glow',
    category: 'Glow',
    kind: 'foreground',
    recommendedOpacity: 0.22,
    recommendedBlend: 'screen',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <radialGradient id="tg" cx="50%" cy="0%" r="70%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.7"/>
          <stop offset="55%" stop-color="#0ea5e9" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1200" height="720" fill="url(#tg)"/>
    </svg>`),
  },
  {
    id: 'fg-dust',
    name: 'Starlight Dust',
    category: 'Glow',
    kind: 'foreground',
    recommendedOpacity: 0.26,
    recommendedBlend: 'screen',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <g fill="#f8fafc">
        <circle cx="95" cy="110" r="1.5" opacity="0.7"/><circle cx="260" cy="80" r="1.2" opacity="0.5"/>
        <circle cx="430" cy="180" r="1.8" opacity="0.65"/><circle cx="620" cy="95" r="1.3" opacity="0.5"/>
        <circle cx="790" cy="160" r="1.7" opacity="0.7"/><circle cx="980" cy="90" r="1.4" opacity="0.6"/>
        <circle cx="1110" cy="210" r="1.9" opacity="0.6"/><circle cx="150" cy="360" r="1.4" opacity="0.5"/>
        <circle cx="380" cy="420" r="1.6" opacity="0.65"/><circle cx="560" cy="320" r="1.1" opacity="0.45"/>
        <circle cx="840" cy="390" r="1.5" opacity="0.6"/><circle cx="1050" cy="440" r="1.8" opacity="0.7"/>
        <circle cx="210" cy="610" r="1.7" opacity="0.6"/><circle cx="490" cy="590" r="1.3" opacity="0.5"/>
        <circle cx="720" cy="650" r="1.6" opacity="0.65"/><circle cx="930" cy="600" r="1.4" opacity="0.55"/>
        <circle cx="1130" cy="630" r="1.5" opacity="0.6"/>
      </g>
    </svg>`),
  },
  {
    id: 'fg-circuit',
    name: 'Circuit Corners',
    category: 'Pattern',
    kind: 'foreground',
    recommendedOpacity: 0.2,
    recommendedBlend: 'screen',
    src: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <g fill="none" stroke="#22d3ee" stroke-width="1.6" opacity="0.7">
        <path d="M0,120 H90 L130,80 H210"/><circle cx="214" cy="80" r="4"/>
        <path d="M0,160 H60 L100,120 H150"/><circle cx="154" cy="120" r="3.5"/>
        <path d="M1200,590 H1100 L1060,630 H970"/><circle cx="966" cy="630" r="4"/>
        <path d="M1200,550 H1130 L1090,590 H1020"/><circle cx="1016" cy="590" r="3.5"/>
      </g>
    </svg>`),
  },
];

export const pickRandomPreset = <T extends VisualPreset>(list: T[]): T =>
  list[Math.floor(Math.random() * list.length)];
