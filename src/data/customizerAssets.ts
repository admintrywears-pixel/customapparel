export type DesignCategoryId = 'usa-uk' | 'sports-varsity' | 'ready-logos';

export interface CustomizerFont {
  id: string;
  label: string;
  category: string;
  value: string;
}

export interface CustomizerInkColor {
  id: string;
  name: string;
  hex: string;
}

export interface DesignAsset {
  id: string;
  categoryId: DesignCategoryId;
  title: string;
  defaultPrimary: string;
  defaultAccent: string;
  renderSvg: (primary: string, accent: string) => string;
}

export interface DesignCategory {
  id: DesignCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// 16 Popular US & UK Apparel Fonts (Varsity, Streetwear, Gothic, Script, Luxury Serif, Tech)
export const CUSTOMIZER_FONTS: CustomizerFont[] = [
  { id: 'bebas', label: 'Bebas Varsity', category: 'Sports', value: "'Bebas Neue', Impact, sans-serif" },
  { id: 'anton', label: 'Anton Block', category: 'Street', value: "'Anton', Impact, sans-serif" },
  { id: 'archivo', label: 'Archivo Black', category: 'Bold', value: "'Archivo Black', sans-serif" },
  { id: 'oswald', label: 'Oswald Club', category: 'Athletic', value: "'Oswald', sans-serif" },
  { id: 'blackops', label: 'Black Ops', category: 'Stencil', value: "'Black Ops One', Impact, sans-serif" },
  { id: 'gothic', label: 'Old English', category: 'Gothic', value: "'UnifrakturMaguntia', Georgia, serif" },
  { id: 'marker', label: 'Marker Tag', category: 'Street', value: "'Permanent Marker', cursive" },
  { id: 'righteous', label: 'Retro Pop', category: 'Vintage', value: "'Righteous', sans-serif" },
  { id: 'lobster', label: 'Lobster Script', category: 'Script', value: "'Lobster', cursive" },
  { id: 'pacifico', label: 'Pacifico', category: 'Script', value: "'Pacifico', cursive" },
  { id: 'cinzel', label: 'Cinzel Royal', category: 'Luxury', value: "'Cinzel', Georgia, serif" },
  { id: 'playfair', label: 'Playfair Serif', category: 'Editorial', value: "'Playfair Display', Georgia, serif" },
  { id: 'outfit', label: 'Outfit Modern', category: 'Clean', value: "'Outfit', sans-serif" },
  { id: 'jakarta', label: 'Plus Jakarta', category: 'Clean', value: "'Plus Jakarta Sans', sans-serif" },
  { id: 'impact', label: 'Athletic Impact', category: 'Sports', value: "Impact, 'Arial Black', sans-serif" },
  { id: 'mono', label: 'Tech Mono', category: 'Tech', value: "'Courier New', monospace" },
];

// 12 Apparel DTF Ink & Foil Swatches
export const CUSTOMIZER_INK_COLORS: CustomizerInkColor[] = [
  { id: 'black', name: 'Jet Black', hex: '#0f1012' },
  { id: 'white', name: 'Pure White', hex: '#ffffff' },
  { id: 'crimson', name: 'Crimson Red', hex: '#dc2626' },
  { id: 'gold', name: 'Champagne Gold', hex: '#d4a017' },
  { id: 'navy', name: 'Royal Navy', hex: '#1e3a8a' },
  { id: 'cobalt', name: 'Cobalt Blue', hex: '#2563eb' },
  { id: 'emerald', name: 'Emerald Green', hex: '#047857' },
  { id: 'amber', name: 'Burnt Orange', hex: '#ea580c' },
  { id: 'purple', name: 'Royal Purple', hex: '#6d28d9' },
  { id: 'rose', name: 'Dusty Rose', hex: '#be185d' },
  { id: 'cream', name: 'Vintage Cream', hex: '#efe6d5' },
  { id: 'silver', name: 'Chrome Silver', hex: '#a1a1aa' },
];

export const DESIGN_CATEGORIES: DesignCategory[] = [
  {
    id: 'usa-uk',
    label: 'USA & UK Heritage',
    shortLabel: 'USA & UK',
    description: 'Popular American & British emblems, crests, shields, and skyline icons.',
  },
  {
    id: 'sports-varsity',
    label: 'Sports & Varsity',
    shortLabel: 'Sports',
    description: 'Athletic club shields, trophies, varsity numbers, gym, and racing badges.',
  },
  {
    id: 'ready-logos',
    label: 'Ready-Made Logos',
    shortLabel: 'Logos',
    description: 'Clean, ready-to-brand logo marks if you do not have your own logo yet.',
  },
];

// 3 Categories × 10 Crisp, Recolorable Vector Designs = 30 Total
export const DESIGN_ASSETS: DesignAsset[] = [
  // =========================================================
  // CATEGORY 1: USA & UK HERITAGE (10 DESIGNS)
  // =========================================================
  {
    id: 'usa-flag-shield',
    categoryId: 'usa-uk',
    title: 'USA Stars Shield',
    defaultPrimary: '#1e3a8a',
    defaultAccent: '#dc2626',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 190">
      <path d="M90 12 L158 34 V96 C158 138 128 166 90 178 C52 166 22 138 22 96 V34 Z" fill="#ffffff" stroke="${p}" stroke-width="8"/>
      <clipPath id="s"><path d="M90 22 L148 41 V95 C148 131 122 156 90 167 C58 156 32 131 32 95 V41 Z"/></clipPath>
      <g clip-path="url(#s)">
        <rect x="28" y="20" width="124" height="150" fill="#ffffff"/>
        <rect x="28" y="20" width="124" height="15" fill="${a}"/>
        <rect x="28" y="50" width="124" height="15" fill="${a}"/>
        <rect x="28" y="80" width="124" height="15" fill="${a}"/>
        <rect x="28" y="110" width="124" height="15" fill="${a}"/>
        <rect x="28" y="140" width="124" height="15" fill="${a}"/>
        <rect x="28" y="20" width="66" height="75" fill="${p}"/>
        <circle cx="44" cy="36" r="4" fill="#ffffff"/><circle cx="62" cy="36" r="4" fill="#ffffff"/><circle cx="80" cy="36" r="4" fill="#ffffff"/>
        <circle cx="53" cy="54" r="4" fill="#ffffff"/><circle cx="71" cy="54" r="4" fill="#ffffff"/>
        <circle cx="44" cy="72" r="4" fill="#ffffff"/><circle cx="62" cy="72" r="4" fill="#ffffff"/><circle cx="80" cy="72" r="4" fill="#ffffff"/>
      </g>
    </svg>`,
  },
  {
    id: 'usa-eagle-crest',
    categoryId: 'usa-uk',
    title: 'Eagle Wings Crest',
    defaultPrimary: '#0f1012',
    defaultAccent: '#d4a017',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 150">
      <path d="M110 72 L24 30 L34 52 L16 54 L40 74 L26 84 L58 92 L50 106 L88 102 L110 124 L132 102 L170 106 L162 92 L194 84 L180 74 L204 54 L186 52 L196 30 Z" fill="${p}"/>
      <path d="M110 20 C122 20 128 32 124 44 L134 48 L120 56 L110 92 L100 56 L86 48 L96 44 C92 32 98 20 110 20 Z" fill="${a}"/>
      <polygon points="110,64 114,74 124,74 116,80 119,90 110,84 101,90 104,80 96,74 106,74" fill="#ffffff"/>
    </svg>`,
  },
  {
    id: 'usa-route-66',
    categoryId: 'usa-uk',
    title: 'Route 66 Highway',
    defaultPrimary: '#0f1012',
    defaultAccent: '#dc2626',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 190">
      <path d="M36 18 L90 30 L144 18 L158 50 C148 76 164 118 140 148 C122 168 104 172 90 180 C76 172 58 168 40 148 C16 118 32 76 22 50 Z" fill="#ffffff" stroke="${p}" stroke-width="9" stroke-linejoin="round"/>
      <line x1="31" y1="68" x2="149" y2="68" stroke="${p}" stroke-width="5"/>
      <text x="90" y="56" text-anchor="middle" fill="${a}" font-family="Arial Black, sans-serif" font-size="22" font-weight="900" letter-spacing="2">US 66</text>
      <text x="90" y="138" text-anchor="middle" fill="${p}" font-family="Impact, Arial Black, sans-serif" font-size="68" font-weight="900">66</text>
    </svg>`,
  },
  {
    id: 'usa-liberty-star',
    categoryId: 'usa-uk',
    title: 'Liberty Star Seal',
    defaultPrimary: '#1e3a8a',
    defaultAccent: '#d4a017',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <circle cx="90" cy="90" r="78" fill="${p}" stroke="${a}" stroke-width="7"/>
      <circle cx="90" cy="90" r="64" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="6 5"/>
      <polygon points="90,30 106,72 150,74 115,101 128,144 90,118 52,144 65,101 30,74 74,72" fill="${a}"/>
      <circle cx="90" cy="92" r="14" fill="${p}"/>
      <polygon points="90,82 93,90 101,90 95,95 97,102 90,97 83,102 85,95 79,90 87,90" fill="#ffffff"/>
    </svg>`,
  },
  {
    id: 'usa-nyc-skyline',
    categoryId: 'usa-uk',
    title: 'NYC Skyline Stamp',
    defaultPrimary: '#0f1012',
    defaultAccent: '#dc2626',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 140">
      <rect x="10" y="10" width="200" height="120" rx="12" fill="none" stroke="${p}" stroke-width="6"/>
      <path d="M26 96 V66 H40 V96 M46 96 V50 H58 V40 H62 V50 H66 V96 M74 96 V70 H92 V96 M100 96 V34 L106 20 L112 34 V96 M120 96 V58 H138 V96 M146 96 V46 H162 V96 M170 96 V68 H194 V96" fill="${p}"/>
      <line x1="20" y1="96" x2="200" y2="96" stroke="${a}" stroke-width="4"/>
      <text x="110" y="119" text-anchor="middle" fill="${p}" font-family="Arial Black, sans-serif" font-size="16" font-weight="900" letter-spacing="5">NEW YORK</text>
    </svg>`,
  },
  {
    id: 'uk-union-shield',
    categoryId: 'usa-uk',
    title: 'Union Jack Shield',
    defaultPrimary: '#1e3a8a',
    defaultAccent: '#dc2626',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 190">
      <path d="M90 12 L158 34 V96 C158 138 128 166 90 178 C52 166 22 138 22 96 V34 Z" fill="${p}" stroke="#0f1012" stroke-width="6"/>
      <clipPath id="uj"><path d="M90 18 L151 38 V95 C151 132 124 159 90 170 C56 159 29 132 29 95 V38 Z"/></clipPath>
      <g clip-path="url(#uj)">
        <rect x="20" y="10" width="140" height="170" fill="${p}"/>
        <line x1="20" y1="20" x2="160" y2="170" stroke="#ffffff" stroke-width="26"/>
        <line x1="160" y1="20" x2="20" y2="170" stroke="#ffffff" stroke-width="26"/>
        <line x1="20" y1="20" x2="160" y2="170" stroke="${a}" stroke-width="11"/>
        <line x1="160" y1="20" x2="20" y2="170" stroke="${a}" stroke-width="11"/>
        <rect x="74" y="10" width="32" height="170" fill="#ffffff"/>
        <rect x="20" y="76" width="140" height="32" fill="#ffffff"/>
        <rect x="81" y="10" width="18" height="170" fill="${a}"/>
        <rect x="20" y="83" width="140" height="18" fill="${a}"/>
      </g>
    </svg>`,
  },
  {
    id: 'uk-royal-crown',
    categoryId: 'usa-uk',
    title: 'British Royal Crown',
    defaultPrimary: '#0f1012',
    defaultAccent: '#d4a017',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 150">
      <line x1="95" y1="14" x2="95" y2="34" stroke="${a}" stroke-width="6" stroke-linecap="round"/>
      <line x1="85" y1="23" x2="105" y2="23" stroke="${a}" stroke-width="6" stroke-linecap="round"/>
      <path d="M30 106 L18 52 L60 72 L95 36 L130 72 L172 52 L160 106 Z" fill="${p}" stroke="${a}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="18" cy="48" r="7" fill="${a}"/>
      <circle cx="172" cy="48" r="7" fill="${a}"/>
      <circle cx="95" cy="86" r="8" fill="${a}"/>
      <circle cx="62" cy="88" r="6" fill="#ffffff"/>
      <circle cx="128" cy="88" r="6" fill="#ffffff"/>
      <rect x="28" y="114" width="134" height="16" rx="6" fill="${a}"/>
    </svg>`,
  },
  {
    id: 'uk-big-ben',
    categoryId: 'usa-uk',
    title: 'London Big Ben',
    defaultPrimary: '#0f1012',
    defaultAccent: '#dc2626',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 190">
      <circle cx="90" cy="94" r="78" fill="none" stroke="${p}" stroke-width="6"/>
      <polygon points="90,14 102,48 78,48" fill="${p}"/>
      <rect x="74" y="48" width="32" height="14" fill="${a}"/>
      <rect x="68" y="62" width="44" height="44" fill="${p}"/>
      <circle cx="90" cy="84" r="14" fill="#ffffff"/>
      <line x1="90" y1="84" x2="90" y2="74" stroke="${p}" stroke-width="3" stroke-linecap="round"/>
      <line x1="90" y1="84" x2="98" y2="88" stroke="${p}" stroke-width="3" stroke-linecap="round"/>
      <rect x="72" y="106" width="36" height="40" fill="${p}"/>
      <text x="90" y="164" text-anchor="middle" fill="${a}" font-family="Arial Black, sans-serif" font-size="14" font-weight="900" letter-spacing="4">LONDON</text>
    </svg>`,
  },
  {
    id: 'uk-tudor-rose',
    categoryId: 'usa-uk',
    title: 'Classic Tudor Rose',
    defaultPrimary: '#dc2626',
    defaultAccent: '#0f1012',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <g fill="${p}" stroke="${a}" stroke-width="4">
        <circle cx="90" cy="48" r="24"/><circle cx="130" cy="77" r="24"/>
        <circle cx="115" cy="124" r="24"/><circle cx="65" cy="124" r="24"/><circle cx="50" cy="77" r="24"/>
      </g>
      <g fill="#ffffff" stroke="${a}" stroke-width="3">
        <circle cx="90" cy="64" r="14"/><circle cx="114" cy="82" r="14"/>
        <circle cx="105" cy="110" r="14"/><circle cx="75" cy="110" r="14"/><circle cx="66" cy="82" r="14"/>
      </g>
      <circle cx="90" cy="90" r="16" fill="#d4a017" stroke="${a}" stroke-width="3"/>
    </svg>`,
  },
  {
    id: 'uk-heritage-anchor',
    categoryId: 'usa-uk',
    title: 'Atlantic Anchor Crest',
    defaultPrimary: '#0f1012',
    defaultAccent: '#d4a017',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <circle cx="90" cy="34" r="16" fill="none" stroke="${a}" stroke-width="7"/>
      <line x1="90" y1="50" x2="90" y2="148" stroke="${p}" stroke-width="11" stroke-linecap="round"/>
      <line x1="56" y1="74" x2="124" y2="74" stroke="${p}" stroke-width="10" stroke-linecap="round"/>
      <path d="M38 112 C38 148 142 148 142 112" fill="none" stroke="${p}" stroke-width="11" stroke-linecap="round"/>
      <polygon points="38,98 22,120 48,120" fill="${a}"/>
      <polygon points="142,98 158,120 132,120" fill="${a}"/>
    </svg>`,
  },

  // =========================================================
  // CATEGORY 2: SPORTS & VARSITY (10 DESIGNS)
  // =========================================================
  {
    id: 'spt-varsity-shield',
    categoryId: 'sports-varsity',
    title: 'Varsity Club Shield',
    defaultPrimary: '#0f1012',
    defaultAccent: '#dc2626',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 185">
      <path d="M90 12 L156 36 V92 C156 134 126 162 90 174 C54 162 24 134 24 92 V36 Z" fill="${p}" stroke="${a}" stroke-width="8"/>
      <path d="M90 26 L142 45 V90 C142 123 118 146 90 156 C62 146 38 123 38 90 V45 Z" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="6 4"/>
      <text x="90" y="106" text-anchor="middle" fill="#ffffff" font-family="Impact, Arial Black, sans-serif" font-size="64" font-weight="900">V</text>
      <text x="90" y="132" text-anchor="middle" fill="${a}" font-family="Arial Black, sans-serif" font-size="13" font-weight="900" letter-spacing="3">VARSITY</text>
    </svg>`,
  },
  {
    id: 'spt-trophy-cup',
    categoryId: 'sports-varsity',
    title: 'Champion Trophy',
    defaultPrimary: '#d4a017',
    defaultAccent: '#0f1012',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <path d="M50 34 H130 V74 C130 100 112 118 90 118 C68 118 50 100 50 74 Z" fill="${p}" stroke="${a}" stroke-width="6"/>
      <path d="M50 44 H32 C32 70 40 82 54 84" fill="none" stroke="${a}" stroke-width="6" stroke-linecap="round"/>
      <path d="M130 44 H148 C148 70 140 82 126 84" fill="none" stroke="${a}" stroke-width="6" stroke-linecap="round"/>
      <rect x="80" y="118" width="20" height="24" fill="${p}" stroke="${a}" stroke-width="5"/>
      <rect x="54" y="142" width="72" height="18" rx="4" fill="${a}"/>
      <polygon points="90,54 95,67 109,68 98,77 101,91 90,83 79,91 82,77 71,68 85,67" fill="#ffffff"/>
    </svg>`,
  },
  {
    id: 'spt-basketball',
    categoryId: 'sports-varsity',
    title: 'Pro Basketball',
    defaultPrimary: '#ea580c',
    defaultAccent: '#0f1012',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <circle cx="90" cy="90" r="74" fill="${p}" stroke="${a}" stroke-width="7"/>
      <line x1="90" y1="16" x2="90" y2="164" stroke="${a}" stroke-width="6"/>
      <line x1="16" y1="90" x2="164" y2="90" stroke="${a}" stroke-width="6"/>
      <path d="M36 38 C64 70 64 110 36 142" fill="none" stroke="${a}" stroke-width="6"/>
      <path d="M144 38 C116 70 116 110 144 142" fill="none" stroke="${a}" stroke-width="6"/>
    </svg>`,
  },
  {
    id: 'spt-soccer-crest',
    categoryId: 'sports-varsity',
    title: 'Football Club Crest',
    defaultPrimary: '#0f1012',
    defaultAccent: '#d4a017',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <circle cx="90" cy="90" r="74" fill="#ffffff" stroke="${p}" stroke-width="8"/>
      <polygon points="90,54 118,74 108,108 72,108 62,74" fill="${p}"/>
      <line x1="90" y1="16" x2="90" y2="54" stroke="${a}" stroke-width="6"/>
      <line x1="158" y1="68" x2="118" y2="74" stroke="${a}" stroke-width="6"/>
      <line x1="134" y1="146" x2="108" y2="108" stroke="${a}" stroke-width="6"/>
      <line x1="46" y1="146" x2="72" y2="108" stroke="${a}" stroke-width="6"/>
      <line x1="22" y1="68" x2="62" y2="74" stroke="${a}" stroke-width="6"/>
    </svg>`,
  },
  {
    id: 'spt-baseball-crossed',
    categoryId: 'sports-varsity',
    title: 'Crossed Bats & Ball',
    defaultPrimary: '#0f1012',
    defaultAccent: '#dc2626',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <line x1="30" y1="150" x2="152" y2="28" stroke="${p}" stroke-width="14" stroke-linecap="round"/>
      <line x1="150" y1="150" x2="28" y2="28" stroke="${p}" stroke-width="14" stroke-linecap="round"/>
      <circle cx="90" cy="90" r="34" fill="#ffffff" stroke="${p}" stroke-width="6"/>
      <path d="M70 64 C84 80 84 100 70 116" fill="none" stroke="${a}" stroke-width="4" stroke-dasharray="5 3"/>
      <path d="M110 64 C96 80 96 100 110 116" fill="none" stroke="${a}" stroke-width="4" stroke-dasharray="5 3"/>
    </svg>`,
  },
  {
    id: 'spt-boxing-gloves',
    categoryId: 'sports-varsity',
    title: 'Fight Club Gloves',
    defaultPrimary: '#dc2626',
    defaultAccent: '#0f1012',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 160">
      <path d="M36 90 C22 60 36 28 66 28 C82 28 90 42 88 58 C88 74 78 92 64 98 Z" fill="${p}" stroke="${a}" stroke-width="5"/>
      <rect x="40" y="96" width="28" height="28" rx="4" fill="${a}" transform="rotate(-14 54 110)"/>
      <path d="M144 90 C158 60 144 28 114 28 C98 28 90 42 92 58 C92 74 102 92 116 98 Z" fill="${p}" stroke="${a}" stroke-width="5"/>
      <rect x="112" y="96" width="28" height="28" rx="4" fill="${a}" transform="rotate(14 126 110)"/>
      <text x="90" y="148" text-anchor="middle" fill="${a}" font-family="Arial Black, sans-serif" font-size="16" font-weight="900" letter-spacing="4">BOXING</text>
    </svg>`,
  },
  {
    id: 'spt-barbell-gym',
    categoryId: 'sports-varsity',
    title: 'Heavyweight Barbell',
    defaultPrimary: '#0f1012',
    defaultAccent: '#dc2626',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 120">
      <rect x="16" y="42" width="16" height="36" rx="3" fill="${a}"/>
      <rect x="34" y="24" width="22" height="72" rx="4" fill="${p}"/>
      <rect x="56" y="52" width="108" height="16" fill="${p}"/>
      <rect x="164" y="24" width="22" height="72" rx="4" fill="${p}"/>
      <rect x="188" y="42" width="16" height="36" rx="3" fill="${a}"/>
      <circle cx="110" cy="60" r="14" fill="${a}"/>
    </svg>`,
  },
  {
    id: 'spt-lightning-bolt',
    categoryId: 'sports-varsity',
    title: 'Velocity Bolt',
    defaultPrimary: '#d4a017',
    defaultAccent: '#0f1012',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 190">
      <polygon points="98,14 28,104 78,104 60,176 132,80 82,80" fill="${p}" stroke="${a}" stroke-width="8" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'spt-racing-flags',
    categoryId: 'sports-varsity',
    title: 'Checkered Race Flags',
    defaultPrimary: '#0f1012',
    defaultAccent: '#dc2626',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160">
      <line x1="40" y1="142" x2="108" y2="26" stroke="${a}" stroke-width="6" stroke-linecap="round"/>
      <line x1="160" y1="142" x2="92" y2="26" stroke="${a}" stroke-width="6" stroke-linecap="round"/>
      <g transform="rotate(-30 62 56)">
        <rect x="24" y="28" width="60" height="40" fill="#ffffff" stroke="${p}" stroke-width="3"/>
        <rect x="24" y="28" width="15" height="13" fill="${p}"/><rect x="54" y="28" width="15" height="13" fill="${p}"/>
        <rect x="39" y="41" width="15" height="13" fill="${p}"/><rect x="69" y="41" width="15" height="13" fill="${p}"/>
        <rect x="24" y="54" width="15" height="14" fill="${p}"/><rect x="54" y="54" width="15" height="14" fill="${p}"/>
      </g>
      <g transform="rotate(30 138 56)">
        <rect x="116" y="28" width="60" height="40" fill="#ffffff" stroke="${p}" stroke-width="3"/>
        <rect x="116" y="28" width="15" height="13" fill="${p}"/><rect x="146" y="28" width="15" height="13" fill="${p}"/>
        <rect x="131" y="41" width="15" height="13" fill="${p}"/><rect x="161" y="41" width="15" height="13" fill="${p}"/>
        <rect x="116" y="54" width="15" height="14" fill="${p}"/><rect x="146" y="54" width="15" height="14" fill="${p}"/>
      </g>
    </svg>`,
  },
  {
    id: 'spt-speed-wings',
    categoryId: 'sports-varsity',
    title: 'Speed Wing Emblem',
    defaultPrimary: '#0f1012',
    defaultAccent: '#dc2626',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 120">
      <path d="M10 24 L94 56 L110 74 L24 44 Z M22 52 L92 74 L104 88 L36 68 Z M40 78 L90 92 L98 102 L52 90 Z" fill="${p}"/>
      <path d="M210 24 L126 56 L110 74 L196 44 Z M198 52 L128 74 L116 88 L184 68 Z M180 78 L130 92 L122 102 L168 90 Z" fill="${p}"/>
      <circle cx="110" cy="64" r="24" fill="${a}" stroke="#ffffff" stroke-width="4"/>
      <polygon points="110,48 115,60 127,61 118,69 120,81 110,74 100,81 102,69 93,61 105,60" fill="#ffffff"/>
    </svg>`,
  },

  // =========================================================
  // CATEGORY 3: READY-MADE BRAND LOGOS (10 DESIGNS)
  // =========================================================
  {
    id: 'log-apex-peak',
    categoryId: 'ready-logos',
    title: 'Apex Peak Mark',
    defaultPrimary: '#0f1012',
    defaultAccent: '#d4a017',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150">
      <polygon points="90,18 158,118 128,118 90,62 52,118 22,118" fill="${p}"/>
      <polygon points="90,78 114,118 66,118" fill="${a}"/>
      <text x="90" y="140" text-anchor="middle" fill="${p}" font-family="Arial Black, sans-serif" font-size="16" font-weight="900" letter-spacing="6">APEX</text>
    </svg>`,
  },
  {
    id: 'log-crowned-hex',
    categoryId: 'ready-logos',
    title: 'Crowned Hex Logo',
    defaultPrimary: '#0f1012',
    defaultAccent: '#d4a017',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <polygon points="90,14 156,52 156,128 90,166 24,128 24,52" fill="${p}" stroke="${a}" stroke-width="7"/>
      <path d="M58 106 L52 68 L74 84 L90 58 L106 84 L128 68 L122 106 Z" fill="${a}"/>
      <rect x="58" y="114" width="64" height="10" rx="3" fill="#ffffff"/>
    </svg>`,
  },
  {
    id: 'log-phoenix-rise',
    categoryId: 'ready-logos',
    title: 'Phoenix Rise Mark',
    defaultPrimary: '#dc2626',
    defaultAccent: '#0f1012',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 170">
      <path d="M90 18 C72 52 118 64 90 112 C126 98 152 68 142 36 C126 52 112 46 90 18 Z" fill="${p}"/>
      <path d="M90 18 C64 46 50 52 38 36 C28 68 54 98 90 112 C62 72 96 58 90 18 Z" fill="${a}"/>
      <polygon points="90,122 118,150 90,142 62,150" fill="${p}"/>
    </svg>`,
  },
  {
    id: 'log-wolf-geo',
    categoryId: 'ready-logos',
    title: 'Wolf Geometric',
    defaultPrimary: '#0f1012',
    defaultAccent: '#dc2626',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <polygon points="40,22 64,62 90,50 116,62 140,22 150,86 124,136 90,162 56,136 30,86" fill="${p}"/>
      <polygon points="62,88 78,94 68,104" fill="${a}"/>
      <polygon points="118,88 102,94 112,104" fill="${a}"/>
      <polygon points="90,108 104,126 90,136 76,126" fill="#ffffff"/>
    </svg>`,
  },
  {
    id: 'log-laurel-wreath',
    categoryId: 'ready-logos',
    title: 'Prestige Laurel',
    defaultPrimary: '#0f1012',
    defaultAccent: '#d4a017',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 170">
      <path d="M56 132 C22 104 24 54 62 28" fill="none" stroke="${p}" stroke-width="6" stroke-linecap="round"/>
      <path d="M124 132 C158 104 156 54 118 28" fill="none" stroke="${p}" stroke-width="6" stroke-linecap="round"/>
      <g fill="${a}">
        <ellipse cx="38" cy="54" rx="10" ry="5" transform="rotate(-35 38 54)"/>
        <ellipse cx="30" cy="80" rx="10" ry="5" transform="rotate(-10 30 80)"/>
        <ellipse cx="36" cy="108" rx="10" ry="5" transform="rotate(20 36 108)"/>
        <ellipse cx="142" cy="54" rx="10" ry="5" transform="rotate(35 142 54)"/>
        <ellipse cx="150" cy="80" rx="10" ry="5" transform="rotate(10 150 80)"/>
        <ellipse cx="144" cy="108" rx="10" ry="5" transform="rotate(-20 144 108)"/>
      </g>
      <polygon points="90,54 98,74 120,76 103,90 108,112 90,100 72,112 77,90 60,76 82,74" fill="${p}"/>
    </svg>`,
  },
  {
    id: 'log-compass-north',
    categoryId: 'ready-logos',
    title: 'True North Compass',
    defaultPrimary: '#0f1012',
    defaultAccent: '#d4a017',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <circle cx="90" cy="90" r="68" fill="none" stroke="${p}" stroke-width="6"/>
      <polygon points="90,18 106,82 162,90 106,98 90,162 74,98 18,90 74,82" fill="${p}"/>
      <polygon points="90,18 100,84 90,90 80,84" fill="${a}"/>
      <circle cx="90" cy="90" r="10" fill="#ffffff" stroke="${p}" stroke-width="3"/>
    </svg>`,
  },
  {
    id: 'log-diamond-luxe',
    categoryId: 'ready-logos',
    title: 'Luxe Diamond Cut',
    defaultPrimary: '#0f1012',
    defaultAccent: '#d4a017',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150">
      <polygon points="48,26 132,26 162,62 90,136 18,62" fill="${p}" stroke="${a}" stroke-width="6" stroke-linejoin="round"/>
      <line x1="18" y1="62" x2="162" y2="62" stroke="${a}" stroke-width="5"/>
      <polyline points="48,26 68,62 90,136 112,62 132,26" fill="none" stroke="#ffffff" stroke-width="3"/>
    </svg>`,
  },
  {
    id: 'log-horizon-wave',
    categoryId: 'ready-logos',
    title: 'Horizon Wave Mark',
    defaultPrimary: '#0f1012',
    defaultAccent: '#2563eb',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 160">
      <circle cx="90" cy="76" r="60" fill="none" stroke="${p}" stroke-width="7"/>
      <path d="M36 86 C56 58 76 110 96 80 C116 50 132 98 148 76" fill="none" stroke="${a}" stroke-width="10" stroke-linecap="round"/>
      <path d="M40 108 C62 84 82 126 104 100 C122 80 136 112 146 98" fill="none" stroke="${p}" stroke-width="6" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'log-monogram-shield',
    categoryId: 'ready-logos',
    title: 'Minimal Brand Crest',
    defaultPrimary: '#0f1012',
    defaultAccent: '#dc2626',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <rect x="26" y="26" width="128" height="128" rx="18" fill="${p}" transform="rotate(45 90 90)"/>
      <rect x="38" y="38" width="104" height="104" rx="12" fill="none" stroke="${a}" stroke-width="4" transform="rotate(45 90 90)"/>
      <polygon points="90,54 120,118 102,118 90,90 78,118 60,118" fill="#ffffff"/>
      <circle cx="90" cy="112" r="7" fill="${a}"/>
    </svg>`,
  },
  {
    id: 'log-globe-grid',
    categoryId: 'ready-logos',
    title: 'Global Studio Globe',
    defaultPrimary: '#0f1012',
    defaultAccent: '#2563eb',
    renderSvg: (p, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <circle cx="90" cy="90" r="68" fill="none" stroke="${p}" stroke-width="7"/>
      <ellipse cx="90" cy="90" rx="34" ry="68" fill="none" stroke="${a}" stroke-width="5"/>
      <line x1="22" y1="90" x2="158" y2="90" stroke="${p}" stroke-width="5"/>
      <path d="M32 58 Q90 72 148 58" fill="none" stroke="${p}" stroke-width="4"/>
      <path d="M32 122 Q90 108 148 122" fill="none" stroke="${p}" stroke-width="4"/>
    </svg>`,
  },
];
