import { ApparelProduct, SwatchColor } from './catalog';

export type StudioProductId = 'varsity' | 'oversized-tee' | 'sweatshirt';
export type StudioViewId = 'front' | 'back' | 'left' | 'right';

export interface StudioPartDef {
  id: string;
  label: string;
  materialNote: string;
  defaultColor: string;
}

export interface StudioViewDef {
  id: StudioViewId;
  label: string;
  /** Layer z-order from back to front (only parts present on this view) */
  parts: string[];
  shadeUrl: string;
  silhouetteUrl?: string;
  partUrls: Record<string, string>;
  /** Safe print zone box (0..1 normalized) for smart placement guides & presets */
  printZone: { x: number; y: number; w: number; h: number };
}

export interface StudioColorPreset {
  id: string;
  name: string;
  swatches: string[];
  colors: Record<string, string>;
}

export interface StudioProductDef {
  id: StudioProductId;
  name: string;
  subtitle: string;
  fabricSpec: string;
  basePrice: number;
  moq: string;
  views: StudioViewDef[];
  parts: StudioPartDef[];
  presets: StudioColorPreset[];
  bagProduct: ApparelProduct;
}

export interface PlacementPreset {
  id: string;
  label: string;
  x: number; // 0..1 normalized center
  y: number; // 0..1 normalized center
  scale: number; // relative fraction of 800px canvas width
}

export interface StudioPaletteColor {
  name: string;
  hex: string;
}

export const STUDIO_PALETTE: StudioPaletteColor[] = [
  { name: 'Obsidian', hex: '#14171c' },
  { name: 'Jet Black', hex: '#0c0d0f' },
  { name: 'Charcoal', hex: '#393e46' },
  { name: 'Slate Grey', hex: '#64707d' },
  { name: 'Heather', hex: '#b4b8be' },
  { name: 'Cream', hex: '#efe8d8' },
  { name: 'Off White', hex: '#f7f7f4' },
  { name: 'Pure White', hex: '#ffffff' },
  { name: 'Crimson', hex: '#c81e27' },
  { name: 'Scarlet', hex: '#e11d24' },
  { name: 'Burgundy', hex: '#5f1c2b' },
  { name: 'Maroon', hex: '#7c2530' },
  { name: 'Navy', hex: '#182644' },
  { name: 'Midnight', hex: '#1b2a3e' },
  { name: 'Royal Cobalt', hex: '#1d4ed8' },
  { name: 'Sky Blue', hex: '#5a9ed6' },
  { name: 'Petrol Teal', hex: '#13575c' },
  { name: 'Forest Green', hex: '#184734' },
  { name: 'Emerald', hex: '#0b7049' },
  { name: 'Olive', hex: '#555d42' },
  { name: 'Mustard', hex: '#c98e23' },
  { name: 'Gold', hex: '#d8a93c' },
  { name: 'Burnt Orange', hex: '#c65022' },
  { name: 'Plum', hex: '#51224a' },
  { name: 'Sand Tan', hex: '#c6b08d' },
];

export const STUDIO_PRODUCTS: StudioProductDef[] = [
  {
    id: 'varsity',
    name: 'Custom Varsity Jacket',
    subtitle: 'Melton wool body · Full-grain leather sleeves · 8 customizable parts',
    fabricSpec: '24oz Wool Body / Leather Sleeves',
    basePrice: 28,
    moq: 'MOQ 10 pcs',
    parts: [
      { id: 'body', label: 'Body Panel', materialNote: '24oz Melton Wool', defaultColor: '#182644' },
      { id: 'left_sleeve', label: 'Left Sleeve', materialNote: 'Leather Finish', defaultColor: '#f7f7f4' },
      { id: 'right_sleeve', label: 'Right Sleeve', materialNote: 'Leather Finish', defaultColor: '#f7f7f4' },
      { id: 'trim_base', label: 'Collar, Cuffs & Hem', materialNote: 'Rib-Knit Base', defaultColor: '#c81e27' },
      { id: 'trim_stripe', label: 'Rib Stripes', materialNote: 'Contrast Knit Stripe', defaultColor: '#f7f7f4' },
      { id: 'pockets', label: 'Pocket Welts', materialNote: 'Leather Trim', defaultColor: '#f7f7f4' },
      { id: 'buttons', label: 'Snap Buttons', materialNote: 'Enamel Snaps', defaultColor: '#d8a93c' },
      { id: 'lining', label: 'Inner Lining', materialNote: 'Quilted Satin Neck', defaultColor: '#14171c' },
    ],
    views: [
      {
        id: 'front',
        label: 'Front',
        parts: ['lining', 'body', 'trim_base', 'trim_stripe', 'left_sleeve', 'right_sleeve', 'pockets', 'buttons'],
        shadeUrl: '/assets/customizer/varsity/front/shade.webp?v=2',
        silhouetteUrl: '/assets/customizer/varsity/front/silhouette.png?v=2',
        partUrls: {
          lining: '/assets/customizer/varsity/front/lining.png?v=2',
          body: '/assets/customizer/varsity/front/body.png?v=2',
          trim_base: '/assets/customizer/varsity/front/trim_base.png?v=2',
          trim_stripe: '/assets/customizer/varsity/front/trim_stripe.png?v=2',
          left_sleeve: '/assets/customizer/varsity/front/left_sleeve.png?v=2',
          right_sleeve: '/assets/customizer/varsity/front/right_sleeve.png?v=2',
          pockets: '/assets/customizer/varsity/front/pockets.png?v=2',
          buttons: '/assets/customizer/varsity/front/buttons.png?v=2',
        },
        printZone: { x: 0.28, y: 0.2, w: 0.44, h: 0.48 },
      },
      {
        id: 'back',
        label: 'Back',
        parts: ['body', 'trim_base', 'trim_stripe', 'left_sleeve', 'right_sleeve'],
        shadeUrl: '/assets/customizer/varsity/back/shade.webp?v=2',
        silhouetteUrl: '/assets/customizer/varsity/back/silhouette.png?v=2',
        partUrls: {
          body: '/assets/customizer/varsity/back/body.png?v=2',
          trim_base: '/assets/customizer/varsity/back/trim_base.png?v=2',
          trim_stripe: '/assets/customizer/varsity/back/trim_stripe.png?v=2',
          left_sleeve: '/assets/customizer/varsity/back/left_sleeve.png?v=2',
          right_sleeve: '/assets/customizer/varsity/back/right_sleeve.png?v=2',
        },
        printZone: { x: 0.27, y: 0.18, w: 0.46, h: 0.5 },
      },
      {
        id: 'left',
        label: 'Left Side',
        parts: ['body', 'trim_base', 'trim_stripe', 'left_sleeve', 'pockets', 'buttons'],
        shadeUrl: '/assets/customizer/varsity/left/shade.webp?v=2',
        silhouetteUrl: '/assets/customizer/varsity/left/silhouette.png?v=2',
        partUrls: {
          body: '/assets/customizer/varsity/left/body.png?v=2',
          trim_base: '/assets/customizer/varsity/left/trim_base.png?v=2',
          trim_stripe: '/assets/customizer/varsity/left/trim_stripe.png?v=2',
          left_sleeve: '/assets/customizer/varsity/left/left_sleeve.png?v=2',
          pockets: '/assets/customizer/varsity/left/pockets.png?v=2',
          buttons: '/assets/customizer/varsity/left/buttons.png?v=2',
        },
        printZone: { x: 0.42, y: 0.26, w: 0.2, h: 0.34 },
      },
      {
        id: 'right',
        label: 'Right Side',
        parts: ['body', 'trim_base', 'trim_stripe', 'right_sleeve', 'pockets', 'buttons'],
        shadeUrl: '/assets/customizer/varsity/right/shade.webp?v=2',
        silhouetteUrl: '/assets/customizer/varsity/right/silhouette.png?v=2',
        partUrls: {
          body: '/assets/customizer/varsity/right/body.png?v=2',
          trim_base: '/assets/customizer/varsity/right/trim_base.png?v=2',
          trim_stripe: '/assets/customizer/varsity/right/trim_stripe.png?v=2',
          right_sleeve: '/assets/customizer/varsity/right/right_sleeve.png?v=2',
          pockets: '/assets/customizer/varsity/right/pockets.png?v=2',
          buttons: '/assets/customizer/varsity/right/buttons.png?v=2',
        },
        printZone: { x: 0.38, y: 0.26, w: 0.2, h: 0.34 },
      },
    ],
    presets: [
      {
        id: 'classic-navy',
        name: 'Classic Navy',
        swatches: ['#182644', '#f7f7f4', '#c81e27'],
        colors: {
          body: '#182644',
          left_sleeve: '#f7f7f4',
          right_sleeve: '#f7f7f4',
          trim_base: '#c81e27',
          trim_stripe: '#f7f7f4',
          pockets: '#f7f7f4',
          buttons: '#d8a93c',
          lining: '#14171c',
        },
      },
      {
        id: 'crimson-gold',
        name: 'Crimson Gold',
        swatches: ['#c81e27', '#14171c', '#d8a93c'],
        colors: {
          body: '#c81e27',
          left_sleeve: '#14171c',
          right_sleeve: '#14171c',
          trim_base: '#14171c',
          trim_stripe: '#d8a93c',
          pockets: '#d8a93c',
          buttons: '#d8a93c',
          lining: '#0c0d0f',
        },
      },
      {
        id: 'forest-cream',
        name: 'Forest Cream',
        swatches: ['#184734', '#efe8d8', '#d8a93c'],
        colors: {
          body: '#184734',
          left_sleeve: '#efe8d8',
          right_sleeve: '#efe8d8',
          trim_base: '#184734',
          trim_stripe: '#efe8d8',
          pockets: '#efe8d8',
          buttons: '#d8a93c',
          lining: '#14171c',
        },
      },
      {
        id: 'obsidian',
        name: 'Obsidian Stealth',
        swatches: ['#14171c', '#393e46', '#c81e27'],
        colors: {
          body: '#14171c',
          left_sleeve: '#0c0d0f',
          right_sleeve: '#0c0d0f',
          trim_base: '#14171c',
          trim_stripe: '#c81e27',
          pockets: '#393e46',
          buttons: '#393e46',
          lining: '#0c0d0f',
        },
      },
      {
        id: 'royal-ice',
        name: 'Royal Ice',
        swatches: ['#1d4ed8', '#ffffff', '#5a9ed6'],
        colors: {
          body: '#1d4ed8',
          left_sleeve: '#ffffff',
          right_sleeve: '#ffffff',
          trim_base: '#1d4ed8',
          trim_stripe: '#ffffff',
          pockets: '#ffffff',
          buttons: '#ffffff',
          lining: '#182644',
        },
      },
      {
        id: 'burgundy-tan',
        name: 'Burgundy Sand',
        swatches: ['#5f1c2b', '#c6b08d', '#efe8d8'],
        colors: {
          body: '#5f1c2b',
          left_sleeve: '#c6b08d',
          right_sleeve: '#c6b08d',
          trim_base: '#5f1c2b',
          trim_stripe: '#efe8d8',
          pockets: '#efe8d8',
          buttons: '#d8a93c',
          lining: '#14171c',
        },
      },
    ],
    bagProduct: {
      id: 'studio-custom-varsity',
      name: 'Custom Multi-Part Varsity Jacket',
      subtitle: 'Built in Multi-Part Customizer Studio',
      fit: 'Unisex',
      fabricSpec: '24oz Wool Body / Leather Sleeves',
      price: 28,
      moq: 'MOQ 10 pcs',
      defaultColorId: 'custom',
      colors: [{ id: 'custom', name: 'Custom Multi-Part', hex: '#182644', targetHue: 220, targetSat: 0.5, lightnessGain: 1 }],
      productCrop: {
        sheetUrl: '/assets/products/v2_varsity_emerald_terracotta.webp',
        rect: [0, 0, 1, 1],
        sourceTone: 'blue',
        logoPlacement: { x: 0.5, y: 0.35, width: 0.14 },
      },
      mainCategoryId: 'jackets',
      subCategoryId: 'varsity-jackets',
    },
  },
  {
    id: 'oversized-tee',
    name: 'Oversized Heavyweight Tee',
    subtitle: 'Drop-shoulder boxy silhouette · Front & Back studio views',
    fabricSpec: '280 GSM Combed Ring-Spun Cotton',
    basePrice: 8.5,
    moq: 'MOQ 25 pcs',
    parts: [
      { id: 'body', label: 'Garment Body', materialNote: '280 GSM Heavy Cotton', defaultColor: '#14171c' },
    ],
    views: [
      {
        id: 'front',
        label: 'Front',
        parts: ['body'],
        shadeUrl: '/assets/customizer/oversized-tee/front/shade.webp',
        partUrls: { body: '/assets/customizer/oversized-tee/front/body.png' },
        printZone: { x: 0.27, y: 0.2, w: 0.46, h: 0.55 },
      },
      {
        id: 'back',
        label: 'Back',
        parts: ['body'],
        shadeUrl: '/assets/customizer/oversized-tee/back/shade.webp',
        partUrls: { body: '/assets/customizer/oversized-tee/back/body.png' },
        printZone: { x: 0.27, y: 0.18, w: 0.46, h: 0.57 },
      },
    ],
    presets: [
      { id: 'obsidian', name: 'Obsidian', swatches: ['#14171c'], colors: { body: '#14171c' } },
      { id: 'cream', name: 'Cream', swatches: ['#efe8d8'], colors: { body: '#efe8d8' } },
      { id: 'crimson', name: 'Crimson', swatches: ['#c81e27'], colors: { body: '#c81e27' } },
      { id: 'forest', name: 'Forest', swatches: ['#184734'], colors: { body: '#184734' } },
      { id: 'cobalt', name: 'Cobalt', swatches: ['#1d4ed8'], colors: { body: '#1d4ed8' } },
      { id: 'slate', name: 'Slate', swatches: ['#64707d'], colors: { body: '#64707d' } },
    ],
    bagProduct: {
      id: 'studio-custom-oversized-tee',
      name: 'Custom Oversized Heavyweight Tee',
      subtitle: 'Built in Multi-Part Customizer Studio',
      fit: 'Unisex',
      fabricSpec: '280 GSM Combed Ring-Spun Cotton',
      price: 8.5,
      moq: 'MOQ 25 pcs',
      defaultColorId: 'custom',
      colors: [{ id: 'custom', name: 'Custom Colorway', hex: '#14171c', targetHue: 0, targetSat: 0, lightnessGain: 1 }],
      productCrop: {
        sheetUrl: '/assets/products/casual_05_terracotta_tee.webp',
        rect: [0, 0, 1, 1],
        sourceTone: 'charcoal',
        logoPlacement: { x: 0.5, y: 0.35, width: 0.16 },
      },
      mainCategoryId: 'casual-wear',
      subCategoryId: 't-shirts',
    },
  },
  {
    id: 'sweatshirt',
    name: 'Heavy Crewneck Sweatshirt',
    subtitle: 'Brushed loopback fleece · Front & Back studio views',
    fabricSpec: '420 GSM French Terry Fleece',
    basePrice: 14.5,
    moq: 'MOQ 20 pcs',
    parts: [
      { id: 'body', label: 'Garment Body', materialNote: '420 GSM Brushed Fleece', defaultColor: '#184734' },
    ],
    views: [
      {
        id: 'front',
        label: 'Front',
        parts: ['body'],
        shadeUrl: '/assets/customizer/sweatshirt/front/shade.webp',
        partUrls: { body: '/assets/customizer/sweatshirt/front/body.png' },
        printZone: { x: 0.31, y: 0.2, w: 0.38, h: 0.48 },
      },
      {
        id: 'back',
        label: 'Back',
        parts: ['body'],
        shadeUrl: '/assets/customizer/sweatshirt/back/shade.webp',
        partUrls: { body: '/assets/customizer/sweatshirt/back/body.png' },
        printZone: { x: 0.31, y: 0.18, w: 0.38, h: 0.52 },
      },
    ],
    presets: [
      { id: 'forest', name: 'Forest', swatches: ['#184734'], colors: { body: '#184734' } },
      { id: 'burgundy', name: 'Burgundy', swatches: ['#5f1c2b'], colors: { body: '#5f1c2b' } },
      { id: 'heather', name: 'Heather', swatches: ['#b4b8be'], colors: { body: '#b4b8be' } },
      { id: 'navy', name: 'Navy', swatches: ['#182644'], colors: { body: '#182644' } },
      { id: 'mustard', name: 'Mustard', swatches: ['#c98e23'], colors: { body: '#c98e23' } },
      { id: 'plum', name: 'Plum', swatches: ['#51224a'], colors: { body: '#51224a' } },
    ],
    bagProduct: {
      id: 'studio-custom-sweatshirt',
      name: 'Custom Heavy Crewneck Sweatshirt',
      subtitle: 'Built in Multi-Part Customizer Studio',
      fit: 'Unisex',
      fabricSpec: '420 GSM French Terry Fleece',
      price: 14.5,
      moq: 'MOQ 20 pcs',
      defaultColorId: 'custom',
      colors: [{ id: 'custom', name: 'Custom Colorway', hex: '#184734', targetHue: 150, targetSat: 0.5, lightnessGain: 1 }],
      productCrop: {
        sheetUrl: '/assets/products/casual_09_plum_sweatshirt.webp',
        rect: [0, 0, 1, 1],
        sourceTone: 'olive',
        logoPlacement: { x: 0.5, y: 0.34, width: 0.15 },
      },
      mainCategoryId: 'casual-wear',
      subCategoryId: 'sweatshirts',
    },
  },
];

export const PLACEMENT_PRESETS: Record<StudioProductId, Record<StudioViewId, PlacementPreset[]>> = {
  varsity: {
    front: [
      { id: 'left-chest', label: 'Left Chest', x: 0.61, y: 0.32, scale: 0.11 },
      { id: 'right-chest', label: 'Right Chest', x: 0.39, y: 0.32, scale: 0.11 },
      { id: 'center-chest', label: 'Center Chest', x: 0.5, y: 0.34, scale: 0.16 },
      { id: 'lower-right', label: 'Lower Right', x: 0.38, y: 0.56, scale: 0.1 },
    ],
    back: [
      { id: 'upper-back', label: 'Upper Back', x: 0.5, y: 0.25, scale: 0.28 },
      { id: 'center-back', label: 'Center Back', x: 0.5, y: 0.42, scale: 0.32 },
      { id: 'lower-back', label: 'Lower Back', x: 0.5, y: 0.64, scale: 0.24 },
    ],
    left: [
      { id: 'upper-sleeve', label: 'Upper Sleeve', x: 0.54, y: 0.31, scale: 0.13 },
      { id: 'mid-sleeve', label: 'Mid Sleeve', x: 0.52, y: 0.46, scale: 0.12 },
      { id: 'forearm', label: 'Forearm', x: 0.47, y: 0.64, scale: 0.1 },
    ],
    right: [
      { id: 'upper-sleeve', label: 'Upper Sleeve', x: 0.46, y: 0.31, scale: 0.13 },
      { id: 'mid-sleeve', label: 'Mid Sleeve', x: 0.48, y: 0.46, scale: 0.12 },
      { id: 'forearm', label: 'Forearm', x: 0.53, y: 0.64, scale: 0.1 },
    ],
  },
  'oversized-tee': {
    front: [
      { id: 'left-chest', label: 'Left Chest', x: 0.6, y: 0.31, scale: 0.13 },
      { id: 'center-chest', label: 'Center Chest', x: 0.5, y: 0.34, scale: 0.32 },
      { id: 'oversized-print', label: 'Full Print', x: 0.5, y: 0.46, scale: 0.42 },
      { id: 'lower-hem', label: 'Lower Hem', x: 0.5, y: 0.72, scale: 0.22 },
    ],
    back: [
      { id: 'upper-back', label: 'Upper Back', x: 0.5, y: 0.26, scale: 0.34 },
      { id: 'center-back', label: 'Center Back', x: 0.5, y: 0.44, scale: 0.42 },
      { id: 'lower-back', label: 'Lower Back', x: 0.5, y: 0.7, scale: 0.28 },
    ],
    left: [],
    right: [],
  },
  sweatshirt: {
    front: [
      { id: 'left-chest', label: 'Left Chest', x: 0.59, y: 0.31, scale: 0.12 },
      { id: 'center-chest', label: 'Center Chest', x: 0.5, y: 0.34, scale: 0.28 },
      { id: 'mid-front', label: 'Mid Front', x: 0.5, y: 0.48, scale: 0.32 },
    ],
    back: [
      { id: 'upper-back', label: 'Upper Back', x: 0.5, y: 0.26, scale: 0.3 },
      { id: 'center-back', label: 'Center Back', x: 0.5, y: 0.44, scale: 0.34 },
      { id: 'lower-back', label: 'Lower Back', x: 0.5, y: 0.68, scale: 0.24 },
    ],
    left: [],
    right: [],
  },
};

export type ClipArtCategory = 'varsity' | 'sports' | 'mascots' | 'badges';

export interface ClipArtItem {
  id: string;
  name: string;
  category: ClipArtCategory;
  /** Returns crisp SVG markup inside 0 0 120 120 viewBox colored dynamically by fill & stroke */
  svgBody: (fill: string, stroke: string) => string;
}

export const CLIP_ART_LIBRARY: ClipArtItem[] = [
  // VARSITY (6)
  {
    id: 'var-a',
    name: 'Letter A',
    category: 'varsity',
    svgBody: (f, s) =>
      `<path d="M60 12 L100 104 H76 L68 84 H52 L44 104 H20 Z M60 40 L55 66 H65 Z" fill="${f}" stroke="${s}" stroke-width="6" stroke-linejoin="round"/>`,
  },
  {
    id: 'var-v',
    name: 'Letter V',
    category: 'varsity',
    svgBody: (f, s) =>
      `<path d="M16 18 H44 L60 72 L76 18 H104 L74 104 H46 Z" fill="${f}" stroke="${s}" stroke-width="6" stroke-linejoin="round"/>`,
  },
  {
    id: 'var-m',
    name: 'Letter M',
    category: 'varsity',
    svgBody: (f, s) =>
      `<path d="M14 104 V18 H38 L60 58 L82 18 H106 V104 H84 V56 L60 92 L36 56 V104 Z" fill="${f}" stroke="${s}" stroke-width="6" stroke-linejoin="round"/>`,
  },
  {
    id: 'var-r',
    name: 'Letter R',
    category: 'varsity',
    svgBody: (f, s) =>
      `<path d="M22 104 V18 H68 C90 18 100 32 100 48 C100 62 92 71 78 75 L102 104 H74 L54 78 H44 V104 Z M44 38 V58 H66 C74 58 78 54 78 48 C78 42 74 38 66 38 Z" fill="${f}" stroke="${s}" stroke-width="6" stroke-linejoin="round"/>`,
  },
  {
    id: 'var-crown',
    name: 'Crown',
    category: 'varsity',
    svgBody: (f, s) =>
      `<path d="M14 88 L22 32 L46 58 L60 22 L74 58 L98 32 L106 88 Z M18 96 H102 V104 H18 Z" fill="${f}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/>`,
  },
  {
    id: 'var-star',
    name: 'Bold Star',
    category: 'varsity',
    svgBody: (f, s) =>
      `<polygon points="60,10 74,44 111,46 82,70 92,106 60,86 28,106 38,70 9,46 46,44" fill="${f}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/>`,
  },

  // SPORTS (6)
  {
    id: 'spt-basketball',
    name: 'Basketball',
    category: 'sports',
    svgBody: (f, s) =>
      `<circle cx="60" cy="60" r="46" fill="${f}" stroke="${s}" stroke-width="6"/><path d="M14 60 H106 M60 14 V106 M27 27 C46 45 46 75 27 93 M93 27 C74 45 74 75 93 93" fill="none" stroke="${s}" stroke-width="5" stroke-linecap="round"/>`,
  },
  {
    id: 'spt-baseball',
    name: 'Baseball',
    category: 'sports',
    svgBody: (f, s) =>
      `<circle cx="60" cy="60" r="46" fill="${f}" stroke="${s}" stroke-width="6"/><path d="M30 22 C44 45 44 75 30 98 M90 22 C76 45 76 75 90 98" fill="none" stroke="${s}" stroke-width="4.5" stroke-dasharray="6 5" stroke-linecap="round"/>`,
  },
  {
    id: 'spt-soccer',
    name: 'Soccer Hex',
    category: 'sports',
    svgBody: (f, s) =>
      `<circle cx="60" cy="60" r="46" fill="${f}" stroke="${s}" stroke-width="6"/><polygon points="60,38 78,51 71,72 49,72 42,51" fill="${s}"/><path d="M60 38 V14 M78 51 L101 44 M71 72 L86 95 M49 72 L34 95 M42 51 L19 44" stroke="${s}" stroke-width="4.5"/>`,
  },
  {
    id: 'spt-trophy',
    name: 'Trophy',
    category: 'sports',
    svgBody: (f, s) =>
      `<path d="M34 18 H86 V48 C86 68 74 78 60 78 C46 78 34 68 34 48 Z M34 28 H16 C16 48 24 58 36 58 M86 28 H104 C104 48 96 58 84 58 M52 78 V94 M68 78 V94 M36 94 H84 V104 H36 Z" fill="${f}" stroke="${s}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`,
  },
  {
    id: 'spt-bolt',
    name: 'Lightning',
    category: 'sports',
    svgBody: (f, s) =>
      `<polygon points="68,10 24,66 56,66 48,110 96,50 64,50" fill="${f}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/>`,
  },
  {
    id: 'spt-target',
    name: 'Crosshair',
    category: 'sports',
    svgBody: (f, s) =>
      `<circle cx="60" cy="60" r="42" fill="none" stroke="${f}" stroke-width="7"/><circle cx="60" cy="60" r="24" fill="none" stroke="${s}" stroke-width="5"/><circle cx="60" cy="60" r="9" fill="${f}"/><path d="M60 8 V24 M60 96 V112 M8 60 H24 M96 60 H112" stroke="${s}" stroke-width="6" stroke-linecap="round"/>`,
  },

  // MASCOTS (6)
  {
    id: 'msc-wings',
    name: 'Wings',
    category: 'mascots',
    svgBody: (f, s) =>
      `<path d="M8 38 C32 30 48 42 54 62 C36 62 22 52 8 38 Z M16 58 C34 52 46 62 52 76 C36 76 24 68 16 58 Z M112 38 C88 30 72 42 66 62 C84 62 98 52 112 38 Z M104 58 C86 52 74 62 68 76 C84 76 96 68 104 58 Z" fill="${f}" stroke="${s}" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="66" r="10" fill="${s}"/>`,
  },
  {
    id: 'msc-flame',
    name: 'Flame',
    category: 'mascots',
    svgBody: (f, s) =>
      `<path d="M62 12 C74 36 96 46 92 76 C90 96 76 108 60 108 C40 108 26 94 26 74 C26 56 38 46 46 32 C46 48 56 50 56 50 C52 34 56 22 62 12 Z" fill="${f}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/><path d="M60 66 C70 76 74 86 68 96 C64 102 54 102 50 96 C44 86 50 76 60 66 Z" fill="${s}"/>`,
  },
  {
    id: 'msc-mountain',
    name: 'Peak',
    category: 'mascots',
    svgBody: (f, s) =>
      `<polygon points="10,98 46,28 70,74 84,48 110,98" fill="${f}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/><polyline points="35,50 46,42 57,52" fill="none" stroke="${s}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'msc-anchor',
    name: 'Anchor',
    category: 'mascots',
    svgBody: (f, s) =>
      `<circle cx="60" cy="24" r="10" fill="none" stroke="${f}" stroke-width="7"/><path d="M60 34 V102 M38 48 H82 M22 72 C22 96 42 104 60 104 C78 104 98 96 98 72" fill="none" stroke="${f}" stroke-width="8" stroke-linecap="round"/><polygon points="22,64 12,78 32,78" fill="${s}"/><polygon points="98,64 88,78 108,78" fill="${s}"/>`,
  },
  {
    id: 'msc-wolf',
    name: 'Wolf Crest',
    category: 'mascots',
    svgBody: (f, s) =>
      `<polygon points="60,108 24,70 18,16 44,36 60,26 76,36 102,16 96,70" fill="${f}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/><polygon points="36,56 50,62 42,68" fill="${s}"/><polygon points="84,56 70,62 78,68" fill="${s}"/><polygon points="52,82 68,82 60,92" fill="${s}"/>`,
  },
  {
    id: 'msc-diamond',
    name: 'Diamond',
    category: 'mascots',
    svgBody: (f, s) =>
      `<polygon points="30,22 90,22 110,48 60,106 10,48" fill="${f}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/><path d="M10 48 H110 M30 22 L44 48 L60 106 M90 22 L76 48 L60 106 M44 48 L60 22 L76 48" fill="none" stroke="${s}" stroke-width="4" stroke-linejoin="round"/>`,
  },

  // BADGES (6)
  {
    id: 'bdg-shield',
    name: 'Club Shield',
    category: 'badges',
    svgBody: (f, s) =>
      `<path d="M60 10 L102 26 V60 C102 86 82 102 60 110 C38 102 18 86 18 60 V26 Z" fill="${f}" stroke="${s}" stroke-width="6" stroke-linejoin="round"/><polygon points="60,36 66,52 84,52 70,62 75,78 60,68 45,78 50,62 36,52 54,52" fill="${s}"/>`,
  },
  {
    id: 'bdg-laurel',
    name: 'Laurel Ring',
    category: 'badges',
    svgBody: (f, s) =>
      `<path d="M36 96 C16 80 14 48 32 28 M84 96 C104 80 106 48 88 28" fill="none" stroke="${f}" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="60" r="24" fill="none" stroke="${s}" stroke-width="5"/><polygon points="60,44 65,55 77,55 67,63 71,74 60,67 49,74 53,63 43,55 55,55" fill="${f}"/>`,
  },
  {
    id: 'bdg-chevron',
    name: 'Rank Chevrons',
    category: 'badges',
    svgBody: (f, s) =>
      `<polyline points="18,46 60,18 102,46" fill="none" stroke="${f}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><polyline points="18,74 60,46 102,74" fill="none" stroke="${s}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><polyline points="18,102 60,74 102,102" fill="none" stroke="${f}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'bdg-ribbon',
    name: 'Winner Ribbon',
    category: 'badges',
    svgBody: (f, s) =>
      `<path d="M12 40 H108 V72 H12 Z M12 72 L24 56 L12 40 M108 72 L96 56 L108 40" fill="${f}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/><circle cx="60" cy="56" r="10" fill="${s}"/>`,
  },
  {
    id: 'bdg-hex',
    name: 'Hex Patch',
    category: 'badges',
    svgBody: (f, s) =>
      `<polygon points="60,10 104,35 104,85 60,110 16,85 16,35" fill="${f}" stroke="${s}" stroke-width="6" stroke-linejoin="round"/><polygon points="60,26 88,43 88,77 60,94 32,77 32,43" fill="none" stroke="${s}" stroke-width="4"/>`,
  },
  {
    id: 'bdg-circle',
    name: 'Varsity Seal',
    category: 'badges',
    svgBody: (f, s) =>
      `<circle cx="60" cy="60" r="46" fill="${f}" stroke="${s}" stroke-width="6"/><circle cx="60" cy="60" r="34" fill="none" stroke="${s}" stroke-width="3.5" stroke-dasharray="6 4"/><polygon points="60,34 67,51 85,51 70,62 76,79 60,69 44,79 50,62 35,51 53,51" fill="${s}"/>`,
  },
];

export type OverlayKind = 'logo' | 'clipart' | 'text';

export interface StudioOverlay {
  id: string;
  viewId: StudioViewId;
  kind: OverlayKind;
  label: string;
  visible: boolean;
  /** Normalized center position (0..1 of 800px stage) */
  x: number;
  y: number;
  /** Normalized width as fraction of 800px stage */
  scale: number;
  rotation: number; // degrees
  opacity: number; // 0.15..1
  flipX?: boolean;
  // Logo-specific
  imageUrl?: string;
  aspectRatio?: number; // w / h
  removeWhiteBg?: boolean;
  // ClipArt-specific
  clipArtId?: string;
  fillColor?: string;
  strokeColor?: string;
  // Text-specific
  text?: string;
  fontFamily?: 'Outfit' | 'Plus Jakarta Sans' | 'Impact';
  textColor?: string;
  textStrokeColor?: string;
  textStrokeWidth?: number; // 0..10
  letterSpacing?: number; // -2..14
  curveAmount?: number; // -100..100 (arched varsity lettering!)
  uppercase?: boolean;
}

export function getStudioProduct(id: StudioProductId): StudioProductDef {
  return STUDIO_PRODUCTS.find((p) => p.id === id) ?? STUDIO_PRODUCTS[0];
}

export function getDefaultPartColors(product: StudioProductDef): Record<string, string> {
  const map: Record<string, string> = {};
  for (const part of product.parts) {
    map[part.id] = part.defaultColor;
  }
  return map;
}

export function makeCustomBagSwatch(product: StudioProductDef, partColors: Record<string, string>): SwatchColor {
  const primaryHex = partColors.body ?? product.parts[0]?.defaultColor ?? '#182644';
  return {
    id: `custom-${Date.now()}`,
    name: product.parts.length > 1 ? 'Multi-Part Custom' : primaryHex.toUpperCase(),
    hex: primaryHex,
    targetHue: 0,
    targetSat: 0,
    lightnessGain: 1,
  };
}
