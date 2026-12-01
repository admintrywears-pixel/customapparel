export type FitAudience = "Women's" | "Men's" | 'Unisex';

export interface SwatchColor {
  id: string;
  name: string;
  hex: string;
  targetHue: number;
  targetSat: number;
  lightnessGain: number;
  isNeutral?: 'dark' | 'light';
}

export interface LogoPlacement {
  x: number;
  y: number;
  width: number;
}

export type SourceTone =
  | 'blue'
  | 'purple'
  | 'olive'
  | 'charcoal'
  | 'slate'
  | 'black'
  | 'crimson'
  | 'cream'
  | 'ivory-red';

export interface ProductCropSpec {
  sheetUrl: string;
  rect: [number, number, number, number];
  sourceTone: SourceTone;
  recolorDefault?: boolean;
  logoPlacement: LogoPlacement;
}

export interface ModelPhotoSpec {
  imageUrl: string;
  maskRegion: [number, number, number, number];
  sourceTone: SourceTone;
  logoPlacement: LogoPlacement;
}

export interface ApparelProduct {
  id: string;
  name: string;
  subtitle: string;
  fit: FitAudience;
  fabricSpec: string;
  price: number;
  moq: string;
  defaultColorId: string;
  colors: SwatchColor[];
  productCrop: ProductCropSpec;
  modelPhoto?: ModelPhotoSpec;
  mainCategoryId: string;
  subCategoryId: string;
}

export interface SubCategory {
  id: string;
  mainCategoryId: string;
  name: string;
  description: string;
  previewProductId: string;
}

export interface MainCategory {
  id: string;
  indexLabel: string;
  name: string;
  description: string;
  previewProductId: string;
}

export const BRAND_INFO = {
  name: 'Custom Apparel',
  domain: 'customiseapparels.biz',
  logoUrl: '/assets/brand/custom-apparel-logo-2025.png',
  colors: {
    black: '#0f1012',
    red: '#e11d24',
    white: '#ffffff',
  },
};

export const STUDIO_ASSETS = {
  // European Female Model full-body studio looks (7 Women's Hero looks)
  femalePuffer: '/src/assets/images/euro_model_puffer_1796125217944.jpg',
  femaleSatinBomber: '/src/assets/images/euro_female_satin_bomber_1796126823720.jpg',
  femaleWindbreaker: '/src/assets/images/euro_model_windbreaker_1796125804152.jpg',
  femaleHoodie: '/src/assets/images/euro_model_hoodie_1796125218754.jpg',
  femaleCrewneck: '/src/assets/images/euro_model_crewneck_1796125805113.jpg',
  femaleTracksuit: '/src/assets/images/euro_model_tracksuit_1796125220143.jpg',
  femaleBaseball: '/src/assets/images/euro_model_baseball_1796125221076.jpg',

  // European Male Model full-body studio looks (7 Men's Hero looks)
  maleVarsity: '/src/assets/images/ca_model_varsity_1796124750537.jpg',
  maleCargoHoodie: '/src/assets/images/euro_male_cargo_hoodie_1796126820222.jpg',
  malePolo: '/src/assets/images/euro_male_pique_polo_1796126821030.jpg',
  maleAcidTee: '/src/assets/images/ca_model_tee_1796124751652.jpg',
  maleSoccer: '/src/assets/images/euro_male_soccer_1796126821799.jpg',
  maleTracksuit: '/src/assets/images/ca_model_tracksuit_1796124750876.jpg',
  maleBasketball: '/src/assets/images/euro_male_basketball_1796126823080.jpg',

  // Clean 2x2 studio product sheets (5 sheets = 20 distinct garments)
  jacketsQuad: '/src/assets/images/product_jackets_quad_1796124462432.jpg',
  hoodiesTeesQuad: '/src/assets/images/ca_hoodies_tees_quad_1796124751994.jpg',
  sportswearQuad: '/src/assets/images/ca_sportswear_quad_1796124752955.jpg',
  streetwearQuad: '/src/assets/images/ca_streetwear_quad_1796126532822.jpg',
  teamwearQuad: '/src/assets/images/ca_teamwear_quad_1796126532376.jpg',
};

export const BRANDING_METHODS = [
  '3D Embroidery',
  'Chenille Patch',
  'DTF Print',
  'Digital Sublimation',
] as const;

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL'] as const;

const PALETTE_BLUE_START: SwatchColor[] = [
  { id: 'cobalt', name: 'Cobalt Blue', hex: '#1d5ee6', targetHue: 220, targetSat: 0.78, lightnessGain: 1.0 },
  { id: 'brand-red', name: 'Brand Crimson', hex: '#e11d24', targetHue: 358, targetSat: 0.80, lightnessGain: 0.98 },
  { id: 'jet-black', name: 'Jet Black', hex: '#18191c', targetHue: 220, targetSat: 0.06, lightnessGain: 0.40, isNeutral: 'dark' },
  { id: 'violet', name: 'Iris Violet', hex: '#6c4ae2', targetHue: 256, targetSat: 0.68, lightnessGain: 1.04 },
  { id: 'stone', name: 'Warm Stone', hex: '#cfc9be', targetHue: 36, targetSat: 0.18, lightnessGain: 1.55, isNeutral: 'light' },
];

const PALETTE_OLIVE_START: SwatchColor[] = [
  { id: 'olive', name: 'Olive / Cream', hex: '#465239', targetHue: 88, targetSat: 0.36, lightnessGain: 1.0 },
  { id: 'brand-red', name: 'Crimson / Cream', hex: '#c81d25', targetHue: 357, targetSat: 0.74, lightnessGain: 1.04 },
  { id: 'jet-black', name: 'Black / Cream', hex: '#18191c', targetHue: 220, targetSat: 0.06, lightnessGain: 0.68, isNeutral: 'dark' },
  { id: 'cobalt', name: 'Royal / Cream', hex: '#1d4eb8', targetHue: 222, targetSat: 0.72, lightnessGain: 1.05 },
  { id: 'burgundy', name: 'Oxblood / Cream', hex: '#6c222b', targetHue: 350, targetSat: 0.60, lightnessGain: 0.95 },
];

const PALETTE_CHARCOAL_START: SwatchColor[] = [
  { id: 'charcoal', name: 'Washed Charcoal', hex: '#45484f', targetHue: 220, targetSat: 0.06, lightnessGain: 1.0 },
  { id: 'brand-red', name: 'Washed Crimson', hex: '#c82028', targetHue: 357, targetSat: 0.66, lightnessGain: 1.02 },
  { id: 'cobalt', name: 'Washed Cobalt', hex: '#2856b8', targetHue: 220, targetSat: 0.64, lightnessGain: 1.05 },
  { id: 'sage', name: 'Washed Sage', hex: '#5c6e5e', targetHue: 126, targetSat: 0.24, lightnessGain: 1.08 },
  { id: 'sand', name: 'Vintage Stone', hex: '#c4baa8', targetHue: 38, targetSat: 0.20, lightnessGain: 1.48, isNeutral: 'light' },
];

const PALETTE_SLATE_START: SwatchColor[] = [
  { id: 'slate', name: 'Slate / Crimson', hex: '#434952', targetHue: 215, targetSat: 0.12, lightnessGain: 1.0 },
  { id: 'brand-red', name: 'Team Crimson', hex: '#c81d25', targetHue: 357, targetSat: 0.76, lightnessGain: 1.02 },
  { id: 'jet-black', name: 'Stealth Black', hex: '#18191c', targetHue: 220, targetSat: 0.06, lightnessGain: 0.50, isNeutral: 'dark' },
  { id: 'cobalt', name: 'Royal Cobalt', hex: '#1d55cc', targetHue: 220, targetSat: 0.72, lightnessGain: 1.05 },
  { id: 'forest', name: 'Athletic Pine', hex: '#1f5c43', targetHue: 154, targetSat: 0.58, lightnessGain: 0.95 },
];

const PALETTE_IVORY_RED_START: SwatchColor[] = [
  { id: 'ivory-red', name: 'Ivory / Crimson', hex: '#c81d25', targetHue: 357, targetSat: 0.76, lightnessGain: 1.0 },
  { id: 'ivory-black', name: 'Ivory / Jet Black', hex: '#18191c', targetHue: 220, targetSat: 0.06, lightnessGain: 0.42, isNeutral: 'dark' },
  { id: 'ivory-cobalt', name: 'Ivory / Cobalt', hex: '#1d55cc', targetHue: 220, targetSat: 0.74, lightnessGain: 1.02 },
  { id: 'ivory-forest', name: 'Ivory / Pine', hex: '#1e583e', targetHue: 152, targetSat: 0.60, lightnessGain: 0.92 },
  { id: 'ivory-violet', name: 'Ivory / Iris', hex: '#6c4ae2', targetHue: 256, targetSat: 0.68, lightnessGain: 1.04 },
];

// ============================================================
// FULL CATALOG
// First 14 products = HERO_PRODUCTS (7 Women's on European Female Model + 7 Men's on European Male Model)
// ============================================================
export const ALL_PRODUCTS: ApparelProduct[] = [
  // 01 - Women's (European Female Model)
  {
    id: 'ca-puffer-women',
    name: 'Signature Quilted Puffer',
    subtitle: 'Ripstop down fill · Custom chest crest',
    fit: "Women's",
    fabricSpec: '100% Recycled Ripstop Nylon',
    price: 68,
    moq: 'MOQ 25 pcs',
    defaultColorId: 'cobalt',
    colors: PALETTE_BLUE_START,
    mainCategoryId: 'outerwear',
    subCategoryId: 'puffer-jackets',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.jacketsQuad,
      rect: [0.02, 0.02, 0.46, 0.46],
      sourceTone: 'blue',
      logoPlacement: { x: 0.62, y: 0.32, width: 0.13 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.femalePuffer,
      maskRegion: [0.30, 0.21, 0.70, 0.54],
      sourceTone: 'blue',
      logoPlacement: { x: 0.562, y: 0.31, width: 0.048 },
    },
  },
  // 02 - Men's (European Male Model)
  {
    id: 'ca-varsity-men',
    name: 'Wool Varsity Letterman',
    subtitle: 'Melton wool · Leather sleeves · Crest',
    fit: "Men's",
    fabricSpec: '24oz Melton Wool + Cowhide Sleeves',
    price: 96,
    moq: 'MOQ 20 pcs',
    defaultColorId: 'olive',
    colors: PALETTE_OLIVE_START,
    mainCategoryId: 'outerwear',
    subCategoryId: 'varsity-jackets',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.jacketsQuad,
      rect: [0.52, 0.52, 0.46, 0.46],
      sourceTone: 'olive',
      logoPlacement: { x: 0.61, y: 0.33, width: 0.13 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.maleVarsity,
      maskRegion: [0.33, 0.19, 0.67, 0.52],
      sourceTone: 'olive',
      logoPlacement: { x: 0.564, y: 0.295, width: 0.048 },
    },
  },
  // 03 - Women's (European Female Model)
  {
    id: 'ca-crimson-satin-bomber',
    name: "Women's Crimson Satin Bomber",
    subtitle: 'Striped rib trim · Snap button front',
    fit: "Women's",
    fabricSpec: 'Heavyweight Glossy Nylon Satin',
    price: 86,
    moq: 'MOQ 20 pcs',
    defaultColorId: 'brand-red',
    colors: [PALETTE_BLUE_START[1], PALETTE_BLUE_START[2], PALETTE_BLUE_START[0], PALETTE_OLIVE_START[0]],
    mainCategoryId: 'outerwear',
    subCategoryId: 'varsity-jackets',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.teamwearQuad,
      rect: [0.52, 0.52, 0.46, 0.46],
      sourceTone: 'crimson',
      logoPlacement: { x: 0.61, y: 0.34, width: 0.12 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.femaleSatinBomber,
      maskRegion: [0.30, 0.19, 0.70, 0.53],
      sourceTone: 'crimson',
      logoPlacement: { x: 0.564, y: 0.31, width: 0.048 },
    },
  },
  // 04 - Men's (European Male Model)
  {
    id: 'ca-cargo-hoodie-men',
    name: "Men's Tactical Cargo Hoodie",
    subtitle: 'Utility chest pocket · Heavy fleece',
    fit: "Men's",
    fabricSpec: '440 GSM Heavy Brushed Fleece',
    price: 56,
    moq: 'MOQ 25 pcs',
    defaultColorId: 'black',
    colors: [
      { id: 'black', name: 'Matte Black', hex: '#18191c', targetHue: 220, targetSat: 0.06, lightnessGain: 1.0, isNeutral: 'dark' },
      PALETTE_BLUE_START[1],
      PALETTE_BLUE_START[0],
      PALETTE_OLIVE_START[0],
    ],
    mainCategoryId: 'hoodies-sweatshirts',
    subCategoryId: 'pullover-hoodies',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.streetwearQuad,
      rect: [0.02, 0.02, 0.46, 0.46],
      sourceTone: 'black',
      logoPlacement: { x: 0.38, y: 0.35, width: 0.12 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.maleCargoHoodie,
      maskRegion: [0.30, 0.18, 0.70, 0.54],
      sourceTone: 'black',
      logoPlacement: { x: 0.44, y: 0.305, width: 0.048 },
    },
  },
  // 05 - Women's (European Female Model)
  {
    id: 'ca-windbreaker-shell',
    name: 'Storm Windbreaker Coat',
    subtitle: '3-layer storm shell · Taped seams',
    fit: "Women's",
    fabricSpec: '3L Breathable Storm Membrane',
    price: 74,
    moq: 'MOQ 25 pcs',
    defaultColorId: 'cobalt',
    colors: PALETTE_BLUE_START,
    mainCategoryId: 'outerwear',
    subCategoryId: 'windbreakers',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.jacketsQuad,
      rect: [0.52, 0.02, 0.46, 0.46],
      sourceTone: 'blue',
      logoPlacement: { x: 0.62, y: 0.34, width: 0.13 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.femaleWindbreaker,
      maskRegion: [0.30, 0.18, 0.70, 0.53],
      sourceTone: 'blue',
      logoPlacement: { x: 0.562, y: 0.31, width: 0.048 },
    },
  },
  // 06 - Men's (European Male Model)
  {
    id: 'ca-pique-polo-men',
    name: "Men's Tipped Pique Polo",
    subtitle: 'Red collar tipping · Embroidered crest',
    fit: "Men's",
    fabricSpec: '230 GSM Combed Pique Cotton',
    price: 32,
    moq: 'MOQ 40 pcs',
    defaultColorId: 'black',
    colors: [
      { id: 'black', name: 'Jet Black', hex: '#18191c', targetHue: 220, targetSat: 0.06, lightnessGain: 1.0, isNeutral: 'dark' },
      PALETTE_BLUE_START[1],
      PALETTE_BLUE_START[0],
      PALETTE_BLUE_START[4],
    ],
    mainCategoryId: 'tshirts-casual',
    subCategoryId: 'essential-tees',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.streetwearQuad,
      rect: [0.02, 0.52, 0.46, 0.46],
      sourceTone: 'black',
      logoPlacement: { x: 0.62, y: 0.34, width: 0.12 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.malePolo,
      maskRegion: [0.31, 0.18, 0.69, 0.53],
      sourceTone: 'black',
      logoPlacement: { x: 0.564, y: 0.295, width: 0.048 },
    },
  },
  // 07 - Women's (European Female Model)
  {
    id: 'ca-pullover-hoodie',
    name: 'Heavy Fleece Hoodie',
    subtitle: '420 GSM French terry · Brand patch',
    fit: "Women's",
    fabricSpec: '420 GSM Organic French Terry',
    price: 48,
    moq: 'MOQ 30 pcs',
    defaultColorId: 'cobalt',
    colors: PALETTE_BLUE_START,
    mainCategoryId: 'hoodies-sweatshirts',
    subCategoryId: 'pullover-hoodies',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.hoodiesTeesQuad,
      rect: [0.02, 0.02, 0.46, 0.46],
      sourceTone: 'blue',
      logoPlacement: { x: 0.61, y: 0.34, width: 0.13 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.femaleHoodie,
      maskRegion: [0.30, 0.19, 0.70, 0.55],
      sourceTone: 'blue',
      logoPlacement: { x: 0.562, y: 0.305, width: 0.048 },
    },
  },
  // 08 - Men's (European Male Model)
  {
    id: 'ca-acid-tee',
    name: 'Acid-Wash Boxy Tee',
    subtitle: '280 GSM vintage cotton · DTF emblem',
    fit: "Men's",
    fabricSpec: '280 GSM Combed Ring-Spun Cotton',
    price: 28,
    moq: 'MOQ 50 pcs',
    defaultColorId: 'charcoal',
    colors: PALETTE_CHARCOAL_START,
    mainCategoryId: 'tshirts-casual',
    subCategoryId: 'acid-wash-tees',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.hoodiesTeesQuad,
      rect: [0.02, 0.52, 0.46, 0.46],
      sourceTone: 'charcoal',
      logoPlacement: { x: 0.61, y: 0.32, width: 0.13 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.maleAcidTee,
      maskRegion: [0.29, 0.20, 0.71, 0.55],
      sourceTone: 'charcoal',
      logoPlacement: { x: 0.562, y: 0.295, width: 0.048 },
    },
  },
  // 09 - Women's (European Female Model)
  {
    id: 'ca-crewneck-sweatshirt',
    name: 'Drop-Shoulder Crewneck',
    subtitle: 'Ribbed side gussets · Embroidered',
    fit: "Women's",
    fabricSpec: '400 GSM Heavy Loopback Fleece',
    price: 44,
    moq: 'MOQ 30 pcs',
    defaultColorId: 'olive',
    colors: PALETTE_OLIVE_START,
    mainCategoryId: 'hoodies-sweatshirts',
    subCategoryId: 'crewnecks',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.hoodiesTeesQuad,
      rect: [0.52, 0.52, 0.46, 0.46],
      sourceTone: 'olive',
      logoPlacement: { x: 0.61, y: 0.33, width: 0.13 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.femaleCrewneck,
      maskRegion: [0.31, 0.19, 0.69, 0.53],
      sourceTone: 'olive',
      logoPlacement: { x: 0.562, y: 0.295, width: 0.048 },
    },
  },
  // 10 - Men's (European Male Model)
  {
    id: 'ca-crimson-soccer-men',
    name: "Men's Crimson Soccer Kit Jersey",
    subtitle: 'Dry-fit V-neck · Sublimated panels',
    fit: "Men's",
    fabricSpec: '175 GSM Breathable Micro-Mesh',
    price: 38,
    moq: 'MOQ 15 pcs',
    defaultColorId: 'brand-red',
    colors: [PALETTE_BLUE_START[1], PALETTE_BLUE_START[0], PALETTE_BLUE_START[2], PALETTE_OLIVE_START[0]],
    mainCategoryId: 'uniforms',
    subCategoryId: 'basketball-uniforms',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.teamwearQuad,
      rect: [0.02, 0.02, 0.46, 0.46],
      sourceTone: 'crimson',
      logoPlacement: { x: 0.61, y: 0.34, width: 0.12 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.maleSoccer,
      maskRegion: [0.30, 0.19, 0.70, 0.54],
      sourceTone: 'crimson',
      logoPlacement: { x: 0.564, y: 0.305, width: 0.048 },
    },
  },
  // 11 - Women's (European Female Model)
  {
    id: 'ca-pro-tracksuit',
    name: 'Pro Zip Tracksuit Set',
    subtitle: 'Poly-interlock · Contrast piping trim',
    fit: "Women's",
    fabricSpec: '260 GSM Breathable Poly-Interlock',
    price: 78,
    moq: 'MOQ 25 sets',
    defaultColorId: 'slate',
    colors: PALETTE_SLATE_START,
    mainCategoryId: 'sportswear',
    subCategoryId: 'tracksuits',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.sportswearQuad,
      rect: [0.02, 0.02, 0.46, 0.46],
      sourceTone: 'slate',
      logoPlacement: { x: 0.61, y: 0.33, width: 0.12 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.femaleTracksuit,
      maskRegion: [0.30, 0.18, 0.70, 0.87],
      sourceTone: 'slate',
      logoPlacement: { x: 0.562, y: 0.295, width: 0.048 },
    },
  },
  // 12 - Men's (European Male Model)
  {
    id: 'ca-mens-tracksuit',
    name: "Men's Pro Training Tracksuit",
    subtitle: 'Tapered ankle zip · Team crest',
    fit: "Men's",
    fabricSpec: '270 GSM Double-Knit Interlock',
    price: 82,
    moq: 'MOQ 25 sets',
    defaultColorId: 'slate',
    colors: PALETTE_SLATE_START,
    mainCategoryId: 'sportswear',
    subCategoryId: 'tracksuits',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.sportswearQuad,
      rect: [0.02, 0.02, 0.46, 0.46],
      sourceTone: 'slate',
      logoPlacement: { x: 0.61, y: 0.33, width: 0.12 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.maleTracksuit,
      maskRegion: [0.30, 0.18, 0.70, 0.87],
      sourceTone: 'slate',
      logoPlacement: { x: 0.562, y: 0.295, width: 0.048 },
    },
  },
  // 13 - Women's (European Female Model)
  {
    id: 'ca-womens-baseball',
    name: "Women's Classic Softball Jersey",
    subtitle: 'Tailored raglan sleeve · Twill logo',
    fit: "Women's",
    fabricSpec: '215 GSM Breathable Pin-Mesh',
    price: 44,
    moq: 'MOQ 20 pcs',
    defaultColorId: 'ivory-red',
    colors: PALETTE_IVORY_RED_START,
    mainCategoryId: 'uniforms',
    subCategoryId: 'baseball-uniforms',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.sportswearQuad,
      rect: [0.52, 0.52, 0.46, 0.46],
      sourceTone: 'ivory-red',
      logoPlacement: { x: 0.61, y: 0.34, width: 0.12 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.femaleBaseball,
      maskRegion: [0.31, 0.18, 0.69, 0.51],
      sourceTone: 'ivory-red',
      logoPlacement: { x: 0.562, y: 0.295, width: 0.048 },
    },
  },
  // 14 - Men's (European Male Model)
  {
    id: 'ca-basketball-jersey',
    name: 'Sublimated Basketball Kit',
    subtitle: 'Pro breathable mesh · Team crest',
    fit: "Men's",
    fabricSpec: '190 GSM Micro-Perforated Mesh',
    price: 42,
    moq: 'MOQ 15 sets',
    defaultColorId: 'cobalt',
    colors: PALETTE_BLUE_START,
    mainCategoryId: 'uniforms',
    subCategoryId: 'basketball-uniforms',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.sportswearQuad,
      rect: [0.52, 0.02, 0.46, 0.46],
      sourceTone: 'blue',
      logoPlacement: { x: 0.50, y: 0.34, width: 0.16 },
    },
    modelPhoto: {
      imageUrl: STUDIO_ASSETS.maleBasketball,
      maskRegion: [0.35, 0.19, 0.65, 0.53],
      sourceTone: 'blue',
      logoPlacement: { x: 0.558, y: 0.30, width: 0.048 },
    },
  },

  // --- ADDITIONAL GALLERY PRODUCTS ACROSS MAIN & SUB CATEGORIES ---
  {
    id: 'ca-puffer-vest-women',
    name: "Women's Cropped Puffer Gilet",
    subtitle: 'Quilted sleeveless shell · Stand collar',
    fit: "Women's",
    fabricSpec: '100% Matte Ripstop Down-Fill',
    price: 54,
    moq: 'MOQ 25 pcs',
    defaultColorId: 'brand-red',
    colors: [PALETTE_BLUE_START[1], PALETTE_BLUE_START[2], PALETTE_BLUE_START[0], PALETTE_BLUE_START[4]],
    mainCategoryId: 'outerwear',
    subCategoryId: 'puffer-jackets',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.streetwearQuad,
      rect: [0.52, 0.02, 0.46, 0.46],
      sourceTone: 'crimson',
      logoPlacement: { x: 0.62, y: 0.35, width: 0.12 },
    },
  },
  {
    id: 'ca-mens-puffer-crimson',
    name: "Men's Alpine Down Puffer",
    subtitle: 'High-loft insulated baffles · Red crest',
    fit: "Men's",
    fabricSpec: 'Water-Repellent Matte Nylon',
    price: 72,
    moq: 'MOQ 25 pcs',
    defaultColorId: 'brand-red',
    colors: [PALETTE_BLUE_START[1], PALETTE_BLUE_START[2], PALETTE_BLUE_START[0], PALETTE_BLUE_START[3], PALETTE_BLUE_START[4]],
    mainCategoryId: 'outerwear',
    subCategoryId: 'puffer-jackets',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.jacketsQuad,
      rect: [0.02, 0.02, 0.46, 0.46],
      sourceTone: 'blue',
      recolorDefault: true,
      logoPlacement: { x: 0.62, y: 0.32, width: 0.13 },
    },
  },
  {
    id: 'ca-satin-varsity',
    name: 'Satin Team Bomber Jacket',
    subtitle: 'Quilted satin lining · Snap front',
    fit: 'Unisex',
    fabricSpec: 'Heavyweight Glossy Nylon Satin',
    price: 84,
    moq: 'MOQ 20 pcs',
    defaultColorId: 'jet-black',
    colors: [PALETTE_OLIVE_START[2], PALETTE_OLIVE_START[1], PALETTE_OLIVE_START[0], PALETTE_OLIVE_START[3]],
    mainCategoryId: 'outerwear',
    subCategoryId: 'varsity-jackets',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.jacketsQuad,
      rect: [0.52, 0.52, 0.46, 0.46],
      sourceTone: 'olive',
      recolorDefault: true,
      logoPlacement: { x: 0.61, y: 0.33, width: 0.13 },
    },
  },
  {
    id: 'ca-rain-parka',
    name: 'Insulated Storm Parka',
    subtitle: 'Faux-fur hood trim · Extended hem',
    fit: "Women's",
    fabricSpec: 'Weatherproof Micro-Twill Shell',
    price: 92,
    moq: 'MOQ 20 pcs',
    defaultColorId: 'violet',
    colors: [
      { id: 'violet', name: 'Iris Violet', hex: '#6c4ae2', targetHue: 256, targetSat: 0.68, lightnessGain: 1.0 },
      PALETTE_BLUE_START[1],
      PALETTE_BLUE_START[2],
      PALETTE_BLUE_START[0],
    ],
    mainCategoryId: 'outerwear',
    subCategoryId: 'windbreakers',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.jacketsQuad,
      rect: [0.02, 0.51, 0.46, 0.48],
      sourceTone: 'purple',
      logoPlacement: { x: 0.60, y: 0.35, width: 0.13 },
    },
  },
  {
    id: 'ca-zip-fleece-hoodie',
    name: 'Full-Zip Heavy Fleece Hoodie',
    subtitle: 'Metal two-way zip · Kangaroo pockets',
    fit: "Men's",
    fabricSpec: '440 GSM Brushed Cotton Fleece',
    price: 54,
    moq: 'MOQ 30 pcs',
    defaultColorId: 'charcoal',
    colors: PALETTE_CHARCOAL_START,
    mainCategoryId: 'hoodies-sweatshirts',
    subCategoryId: 'zip-hoodies',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.hoodiesTeesQuad,
      rect: [0.52, 0.02, 0.46, 0.46],
      sourceTone: 'charcoal',
      logoPlacement: { x: 0.61, y: 0.34, width: 0.12 },
    },
  },
  {
    id: 'ca-halfzip-fleece-women',
    name: "Women's Half-Zip Fleece Pullover",
    subtitle: 'Contrast crimson zip · Plush sherpa',
    fit: "Women's",
    fabricSpec: '380 GSM Brushed Polar Fleece',
    price: 50,
    moq: 'MOQ 25 pcs',
    defaultColorId: 'stone',
    colors: [
      { id: 'stone', name: 'Warm Ivory', hex: '#eae6dc', targetHue: 38, targetSat: 0.14, lightnessGain: 1.0, isNeutral: 'light' },
      PALETTE_BLUE_START[1],
      PALETTE_BLUE_START[2],
      PALETTE_BLUE_START[0],
    ],
    mainCategoryId: 'hoodies-sweatshirts',
    subCategoryId: 'zip-hoodies',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.streetwearQuad,
      rect: [0.52, 0.52, 0.46, 0.46],
      sourceTone: 'cream',
      logoPlacement: { x: 0.63, y: 0.38, width: 0.12 },
    },
  },
  {
    id: 'ca-blanket-hoodie',
    name: 'Oversized Blanket Hoodie',
    subtitle: 'Sherpa-lined lounge fit · Custom crest',
    fit: "Women's",
    fabricSpec: '380 GSM Plush Sherpa Fleece',
    price: 58,
    moq: 'MOQ 25 pcs',
    defaultColorId: 'brand-red',
    colors: [PALETTE_BLUE_START[1], PALETTE_BLUE_START[0], PALETTE_BLUE_START[2], PALETTE_BLUE_START[4]],
    mainCategoryId: 'hoodies-sweatshirts',
    subCategoryId: 'pullover-hoodies',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.hoodiesTeesQuad,
      rect: [0.02, 0.02, 0.46, 0.46],
      sourceTone: 'blue',
      recolorDefault: true,
      logoPlacement: { x: 0.61, y: 0.34, width: 0.13 },
    },
  },
  {
    id: 'ca-mens-heavy-crew',
    name: "Men's Boxy Street Crewneck",
    subtitle: 'Heavy ribbed cuffs · 3D crest',
    fit: "Men's",
    fabricSpec: '420 GSM Loopback Terry',
    price: 46,
    moq: 'MOQ 30 pcs',
    defaultColorId: 'jet-black',
    colors: [PALETTE_OLIVE_START[2], PALETTE_OLIVE_START[1], PALETTE_OLIVE_START[0], PALETTE_OLIVE_START[3]],
    mainCategoryId: 'hoodies-sweatshirts',
    subCategoryId: 'crewnecks',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.hoodiesTeesQuad,
      rect: [0.52, 0.52, 0.46, 0.46],
      sourceTone: 'olive',
      recolorDefault: true,
      logoPlacement: { x: 0.61, y: 0.33, width: 0.13 },
    },
  },
  {
    id: 'ca-essential-tee',
    name: 'Essential Combed Cotton Tee',
    subtitle: 'Pre-shrunk heavyweight · Private label',
    fit: 'Unisex',
    fabricSpec: '240 GSM 100% Combed Cotton',
    price: 22,
    moq: 'MOQ 50 pcs',
    defaultColorId: 'brand-red',
    colors: [PALETTE_CHARCOAL_START[1], PALETTE_CHARCOAL_START[0], PALETTE_CHARCOAL_START[2], PALETTE_CHARCOAL_START[4]],
    mainCategoryId: 'tshirts-casual',
    subCategoryId: 'essential-tees',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.hoodiesTeesQuad,
      rect: [0.02, 0.52, 0.46, 0.46],
      sourceTone: 'charcoal',
      recolorDefault: true,
      logoPlacement: { x: 0.61, y: 0.32, width: 0.13 },
    },
  },
  {
    id: 'ca-womens-acid-tee',
    name: "Women's Vintage Acid Tee",
    subtitle: 'Mineral enzyme wash · Soft hand',
    fit: "Women's",
    fabricSpec: '260 GSM Combed Ring-Spun',
    price: 27,
    moq: 'MOQ 40 pcs',
    defaultColorId: 'brand-red',
    colors: [PALETTE_CHARCOAL_START[1], PALETTE_CHARCOAL_START[0], PALETTE_CHARCOAL_START[3], PALETTE_CHARCOAL_START[4]],
    mainCategoryId: 'tshirts-casual',
    subCategoryId: 'acid-wash-tees',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.hoodiesTeesQuad,
      rect: [0.02, 0.52, 0.46, 0.46],
      sourceTone: 'charcoal',
      recolorDefault: true,
      logoPlacement: { x: 0.61, y: 0.32, width: 0.13 },
    },
  },
  {
    id: 'ca-womens-crop-tee',
    name: "Women's Studio Boxy Crop Tee",
    subtitle: 'Garment-dyed cotton · Brand crest',
    fit: "Women's",
    fabricSpec: '250 GSM Soft-Wash Jersey',
    price: 26,
    moq: 'MOQ 40 pcs',
    defaultColorId: 'sand',
    colors: [PALETTE_CHARCOAL_START[4], PALETTE_CHARCOAL_START[1], PALETTE_CHARCOAL_START[0], PALETTE_CHARCOAL_START[2]],
    mainCategoryId: 'tshirts-casual',
    subCategoryId: 'crop-tops',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.hoodiesTeesQuad,
      rect: [0.02, 0.52, 0.46, 0.46],
      sourceTone: 'charcoal',
      recolorDefault: true,
      logoPlacement: { x: 0.61, y: 0.32, width: 0.13 },
    },
  },
  {
    id: 'ca-compression-top',
    name: 'Pro Compression Long-Sleeve',
    subtitle: '4-way stretch · Flatlock seams',
    fit: "Men's",
    fabricSpec: '230 GSM Nylon-Spandex Blend',
    price: 36,
    moq: 'MOQ 30 pcs',
    defaultColorId: 'black',
    colors: [
      { id: 'black', name: 'Matte Black', hex: '#18191c', targetHue: 220, targetSat: 0.06, lightnessGain: 1.0, isNeutral: 'dark' },
      PALETTE_SLATE_START[1],
      PALETTE_SLATE_START[3],
      PALETTE_SLATE_START[4],
    ],
    mainCategoryId: 'sportswear',
    subCategoryId: 'compression-wear',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.sportswearQuad,
      rect: [0.02, 0.52, 0.46, 0.46],
      sourceTone: 'black',
      logoPlacement: { x: 0.60, y: 0.32, width: 0.12 },
    },
  },
  {
    id: 'ca-fleece-joggers-men',
    name: "Men's Tapered Tech Joggers",
    subtitle: 'Heavyweight fleece · Ribbed cuffs',
    fit: "Men's",
    fabricSpec: '360 GSM Tech Cotton Fleece',
    price: 44,
    moq: 'MOQ 30 pcs',
    defaultColorId: 'black',
    colors: [
      { id: 'black', name: 'Jet Black', hex: '#18191c', targetHue: 220, targetSat: 0.06, lightnessGain: 1.0, isNeutral: 'dark' },
      PALETTE_CHARCOAL_START[0],
      PALETTE_BLUE_START[1],
    ],
    mainCategoryId: 'sportswear',
    subCategoryId: 'tracksuits',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.teamwearQuad,
      rect: [0.02, 0.52, 0.46, 0.46],
      sourceTone: 'black',
      logoPlacement: { x: 0.64, y: 0.24, width: 0.10 },
    },
  },
  {
    id: 'ca-piped-fitness-women',
    name: "Women's Sculpt Piped Fitness Jacket",
    subtitle: 'Contrast red piping · Compression fit',
    fit: "Women's",
    fabricSpec: '250 GSM Nylon-Spandex Active Knit',
    price: 58,
    moq: 'MOQ 25 pcs',
    defaultColorId: 'black',
    colors: [
      { id: 'black', name: 'Black / Crimson', hex: '#18191c', targetHue: 220, targetSat: 0.06, lightnessGain: 1.0, isNeutral: 'dark' },
      PALETTE_BLUE_START[1],
      PALETTE_BLUE_START[0],
    ],
    mainCategoryId: 'fitness',
    subCategoryId: 'warm-up-wear',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.teamwearQuad,
      rect: [0.52, 0.02, 0.46, 0.46],
      sourceTone: 'black',
      logoPlacement: { x: 0.61, y: 0.34, width: 0.11 },
    },
  },
  {
    id: 'ca-active-seamless-top',
    name: "Women's Sculpt Training Top",
    subtitle: 'Sweat-wicking stretch · Chest logo',
    fit: "Women's",
    fabricSpec: '240 GSM Seamless Active Knit',
    price: 38,
    moq: 'MOQ 30 pcs',
    defaultColorId: 'brand-red',
    colors: [PALETTE_SLATE_START[1], PALETTE_SLATE_START[2], PALETTE_SLATE_START[3], PALETTE_SLATE_START[4]],
    mainCategoryId: 'fitness',
    subCategoryId: 'gym-sets',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.sportswearQuad,
      rect: [0.02, 0.52, 0.46, 0.46],
      sourceTone: 'black',
      recolorDefault: true,
      logoPlacement: { x: 0.60, y: 0.32, width: 0.12 },
    },
  },
  {
    id: 'ca-baseball-jersey',
    name: 'Baseball Raglan Jersey',
    subtitle: 'Button-front · Tackle-twill crest',
    fit: "Men's",
    fabricSpec: '220 GSM Pro Pin-Dot Mesh',
    price: 46,
    moq: 'MOQ 20 pcs',
    defaultColorId: 'ivory-red',
    colors: PALETTE_IVORY_RED_START,
    mainCategoryId: 'uniforms',
    subCategoryId: 'baseball-uniforms',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.sportswearQuad,
      rect: [0.52, 0.52, 0.46, 0.46],
      sourceTone: 'ivory-red',
      logoPlacement: { x: 0.61, y: 0.34, width: 0.12 },
    },
  },
  {
    id: 'ca-womens-cobalt-track',
    name: "Women's Royal Track Jacket",
    subtitle: 'Full-zip funnel neck · Red trim',
    fit: "Women's",
    fabricSpec: '260 GSM Double-Knit Poly',
    price: 76,
    moq: 'MOQ 25 pcs',
    defaultColorId: 'cobalt',
    colors: [PALETTE_SLATE_START[3], PALETTE_SLATE_START[1], PALETTE_SLATE_START[2], PALETTE_SLATE_START[4]],
    mainCategoryId: 'sportswear',
    subCategoryId: 'tracksuits',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.sportswearQuad,
      rect: [0.02, 0.02, 0.46, 0.46],
      sourceTone: 'slate',
      recolorDefault: true,
      logoPlacement: { x: 0.61, y: 0.33, width: 0.12 },
    },
  },
  {
    id: 'ca-fitness-warm-jacket',
    name: 'Studio Warm-Up Zip Jacket',
    subtitle: 'Sculpted athletic cut · Piping trim',
    fit: "Women's",
    fabricSpec: '250 GSM Stretch Double-Knit',
    price: 62,
    moq: 'MOQ 25 pcs',
    defaultColorId: 'brand-red',
    colors: [PALETTE_SLATE_START[1], PALETTE_SLATE_START[2], PALETTE_SLATE_START[0], PALETTE_SLATE_START[3]],
    mainCategoryId: 'fitness',
    subCategoryId: 'warm-up-wear',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.sportswearQuad,
      rect: [0.02, 0.02, 0.46, 0.46],
      sourceTone: 'slate',
      recolorDefault: true,
      logoPlacement: { x: 0.61, y: 0.33, width: 0.12 },
    },
  },
  {
    id: 'ca-mens-fitness-comp',
    name: "Men's Pine Compression Top",
    subtitle: 'Breathable athletic compression · Crest',
    fit: "Men's",
    fabricSpec: '230 GSM Nylon-Spandex Knit',
    price: 36,
    moq: 'MOQ 30 pcs',
    defaultColorId: 'forest',
    colors: [PALETTE_SLATE_START[4], PALETTE_SLATE_START[1], PALETTE_SLATE_START[2], PALETTE_SLATE_START[3]],
    mainCategoryId: 'fitness',
    subCategoryId: 'gym-sets',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.sportswearQuad,
      rect: [0.02, 0.52, 0.46, 0.46],
      sourceTone: 'black',
      recolorDefault: true,
      logoPlacement: { x: 0.60, y: 0.32, width: 0.12 },
    },
  },
  {
    id: 'ca-womens-studio-halfzip',
    name: "Women's Studio Cool-Down Half-Zip",
    subtitle: 'Plush brushed fleece · Red collar zip',
    fit: "Women's",
    fabricSpec: '360 GSM Soft Polar Fleece',
    price: 52,
    moq: 'MOQ 25 pcs',
    defaultColorId: 'stone',
    colors: [
      { id: 'stone', name: 'Warm Ivory', hex: '#eae6dc', targetHue: 38, targetSat: 0.14, lightnessGain: 1.0, isNeutral: 'light' },
      PALETTE_BLUE_START[1],
      PALETTE_BLUE_START[2],
    ],
    mainCategoryId: 'fitness',
    subCategoryId: 'warm-up-wear',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.streetwearQuad,
      rect: [0.52, 0.52, 0.46, 0.46],
      sourceTone: 'cream',
      logoPlacement: { x: 0.63, y: 0.38, width: 0.12 },
    },
  },
  {
    id: 'ca-club-cobalt-soccer',
    name: 'Custom Club Team Jersey',
    subtitle: 'Lightweight dry-fit · Sublimated',
    fit: 'Unisex',
    fabricSpec: '175 GSM Moisture-Wicking Interlock',
    price: 39,
    moq: 'MOQ 15 sets',
    defaultColorId: 'cobalt',
    colors: [PALETTE_BLUE_START[0], PALETTE_BLUE_START[1], PALETTE_BLUE_START[2], PALETTE_OLIVE_START[0]],
    mainCategoryId: 'uniforms',
    subCategoryId: 'basketball-uniforms',
    productCrop: {
      sheetUrl: STUDIO_ASSETS.teamwearQuad,
      rect: [0.02, 0.02, 0.46, 0.46],
      sourceTone: 'crimson',
      recolorDefault: true,
      logoPlacement: { x: 0.61, y: 0.34, width: 0.12 },
    },
  },
];

// The 14 Hero Scroll-Driven Products (7 Women's on European Female Model + 7 Men's on European Male Model)
export const HERO_PRODUCTS: ApparelProduct[] = ALL_PRODUCTS.slice(0, 14);

export const MAIN_CATEGORIES: MainCategory[] = [
  {
    id: 'outerwear',
    indexLabel: '01',
    name: 'Outerwear & Jackets',
    description: 'Quilted puffers, wool varsity letterman jackets, satin bombers, and storm windbreakers.',
    previewProductId: 'ca-puffer-women',
  },
  {
    id: 'hoodies-sweatshirts',
    indexLabel: '02',
    name: 'Hoodies & Sweatshirts',
    description: 'Heavyweight 440 GSM cargo hoodies, French terry pullovers, zip hoodies, and crewnecks.',
    previewProductId: 'ca-cargo-hoodie-men',
  },
  {
    id: 'tshirts-casual',
    indexLabel: '03',
    name: 'T-Shirts & Casual Wear',
    description: 'Tipped pique polos, acid-wash boxy streetwear tees, and studio cropped fits.',
    previewProductId: 'ca-pique-polo-men',
  },
  {
    id: 'sportswear',
    indexLabel: '04',
    name: 'Performance Sportswear',
    description: 'Full-zip poly-interlock tracksuits, tapered joggers, and 4-way stretch compression tops.',
    previewProductId: 'ca-pro-tracksuit',
  },
  {
    id: 'fitness',
    indexLabel: '05',
    name: 'Fitness & Activewear',
    description: 'Piped sculpting gym jackets and seamless activewear with custom branding.',
    previewProductId: 'ca-piped-fitness-women',
  },
  {
    id: 'uniforms',
    indexLabel: '06',
    name: 'Team Uniforms',
    description: 'Sublimated soccer & basketball kits and tackle-twill baseball & softball jerseys.',
    previewProductId: 'ca-crimson-soccer-men',
  },
];

export const SUB_CATEGORIES: SubCategory[] = [
  {
    id: 'puffer-jackets',
    mainCategoryId: 'outerwear',
    name: 'Puffer Jackets & Gilets',
    description: "Men's & Women's insulated ripstop puffers and cropped gilets with custom crest.",
    previewProductId: 'ca-puffer-women',
  },
  {
    id: 'varsity-jackets',
    mainCategoryId: 'outerwear',
    name: 'Varsity & Satin Bombers',
    description: 'Melton wool bodies, leather sleeves, and glossy satin team bombers.',
    previewProductId: 'ca-crimson-satin-bomber',
  },
  {
    id: 'windbreakers',
    mainCategoryId: 'outerwear',
    name: 'Windbreakers & Rain Coats',
    description: '3-layer waterproof membranes and insulated storm parkas.',
    previewProductId: 'ca-windbreaker-shell',
  },
  {
    id: 'pullover-hoodies',
    mainCategoryId: 'hoodies-sweatshirts',
    name: 'Cargo & Pullover Hoodies',
    description: 'Utility cargo pocket hoodies, heavy French terry, and sherpa lounge hoodies.',
    previewProductId: 'ca-cargo-hoodie-men',
  },
  {
    id: 'zip-hoodies',
    mainCategoryId: 'hoodies-sweatshirts',
    name: 'Zip & Half-Zip Fleece',
    description: 'Heavy brushed fleece full-zips and contrast half-zip pullovers.',
    previewProductId: 'ca-halfzip-fleece-women',
  },
  {
    id: 'crewnecks',
    mainCategoryId: 'hoodies-sweatshirts',
    name: 'Crewneck Sweatshirts',
    description: 'Boxy drop-shoulder crewnecks ready for embroidery or chenille.',
    previewProductId: 'ca-crewneck-sweatshirt',
  },
  {
    id: 'acid-wash-tees',
    mainCategoryId: 'tshirts-casual',
    name: 'Acid-Wash Street Tees',
    description: '280 GSM vintage mineral-washed boxy streetwear tees.',
    previewProductId: 'ca-acid-tee',
  },
  {
    id: 'essential-tees',
    mainCategoryId: 'tshirts-casual',
    name: 'Polos & Essential Tees',
    description: 'Tipped pique cotton polos and pre-shrunk combed cotton blanks.',
    previewProductId: 'ca-pique-polo-men',
  },
  {
    id: 'crop-tops',
    mainCategoryId: 'tshirts-casual',
    name: "Women's Crop Tops",
    description: 'Garment-dyed studio cropped tees tailored for active lifestyle lines.',
    previewProductId: 'ca-womens-crop-tee',
  },
  {
    id: 'tracksuits',
    mainCategoryId: 'sportswear',
    name: 'Pro Tracksuits & Joggers',
    description: 'Matched full-zip jackets and tapered tech fleece joggers.',
    previewProductId: 'ca-pro-tracksuit',
  },
  {
    id: 'compression-wear',
    mainCategoryId: 'sportswear',
    name: 'Compression Training',
    description: '4-way stretch technical base layers engineered for peak output.',
    previewProductId: 'ca-compression-top',
  },
  {
    id: 'gym-sets',
    mainCategoryId: 'fitness',
    name: 'Seamless Training Tops',
    description: 'Sweat-wicking activewear sculpted for studio and gym training.',
    previewProductId: 'ca-active-seamless-top',
  },
  {
    id: 'warm-up-wear',
    mainCategoryId: 'fitness',
    name: 'Studio Warm-Up Layers',
    description: 'Piped sculpting athletic zip jackets for studio & gym sessions.',
    previewProductId: 'ca-piped-fitness-women',
  },
  {
    id: 'baseball-uniforms',
    mainCategoryId: 'uniforms',
    name: 'Baseball & Softball Jerseys',
    description: 'Classic button-front raglan jerseys with tackle-twill crests.',
    previewProductId: 'ca-womens-baseball',
  },
  {
    id: 'basketball-uniforms',
    mainCategoryId: 'uniforms',
    name: 'Soccer & Basketball Kits',
    description: 'Full-sublimation breathable mesh uniforms for leagues and clubs.',
    previewProductId: 'ca-crimson-soccer-men',
  },
];

export function getColorForItem(item: ApparelProduct, colorId: string): SwatchColor {
  return item.colors.find((c) => c.id === colorId) ?? item.colors[0];
}

export function getSubCategoriesForMain(mainCategoryId: string): SubCategory[] {
  return SUB_CATEGORIES.filter((sub) => sub.mainCategoryId === mainCategoryId);
}

export function getProductsForSubCategory(subCategoryId: string): ApparelProduct[] {
  return ALL_PRODUCTS.filter((p) => p.subCategoryId === subCategoryId);
}

export function getProductById(id: string): ApparelProduct | undefined {
  return ALL_PRODUCTS.find((p) => p.id === id);
}

export function getShowcaseProductsForCategory(mainCategoryId: string): ApparelProduct[] {
  const list = ALL_PRODUCTS.filter((p) => p.mainCategoryId === mainCategoryId);
  if (list.length >= 5) return list.slice(0, 5);
  const padded = [...list];
  while (padded.length < 5 && list.length > 0) {
    padded.push(list[padded.length % list.length]);
  }
  return padded;
}

