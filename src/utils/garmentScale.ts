import { ApparelProduct } from '../data/catalog';

export interface NormalizedBounds {
  x: number; // 0..1 left edge inside source image
  y: number; // 0..1 top edge inside source image
  w: number; // 0..1 width fraction inside source image
  h: number; // 0..1 height fraction inside source image
}

export interface PrintZoneRect {
  left: number; // % of stage width
  top: number; // % of stage height
  width: number; // % of stage width
  height: number; // % of stage height
}

export interface GarmentCalibration {
  garmentLabel: string;
  sizeNote: string;
  dimensionKind: 'chest' | 'waist' | 'fit';
  refAxis: 'height' | 'width';
  refInches: number; // Flat-lay physical dimension (in inches) for Size M
  minPrintInches: number; // Always 1 inch per store policy
  maxPrintInches: number; // Physically valid max width for this garment
  defaultPrintInches: number;
  quickPresets: number[]; // Always starts at 1"
  chestZoomScale: number; // Smart detail zoom for Chest/Focus view
  chestZoomOffsetY: number; // % vertical shift when zoomed into chest/top
  defaultPos: { x: number; y: number }; // % inside stage for newly added layers
  defaultChestPos: { x: number; y: number }; // % inside stage when on chest view
  printZone: PrintZoneRect; // Dashed print-area guide hugging the garment
  bounds: NormalizedBounds;
}

export const MIN_PRINT_INCHES = 1;

export const GARMENT_SIZE_SCALE: Record<string, number> = {
  XS: 0.92,
  S: 0.96,
  M: 1.0,
  L: 1.05,
  XL: 1.1,
  '2XL': 1.16,
};

export const GARMENT_SIZE_LABELS: Record<
  'chest' | 'waist' | 'fit',
  Record<string, string>
> = {
  chest: {
    XS: '36" Chest',
    S: '38" Chest',
    M: '40" Chest',
    L: '42" Chest',
    XL: '44" Chest',
    '2XL': '46" Chest',
  },
  waist: {
    XS: '28" Waist',
    S: '30" Waist',
    M: '32" Waist',
    L: '34" Waist',
    XL: '36" Waist',
    '2XL': '38" Waist',
  },
  fit: {
    XS: 'XS Fit',
    S: 'S Fit',
    M: 'M Fit',
    L: 'L Fit',
    XL: 'XL Fit',
    '2XL': '2XL Fit',
  },
};

export const DEFAULT_BOUNDS: NormalizedBounds = {
  x: 0.1,
  y: 0.08,
  w: 0.8,
  h: 0.84,
};

const boundsCache = new Map<string, NormalizedBounds>();

/**
 * Measures the opaque alpha bounding box inside a cutout image (fast 128px sample).
 */
export function measureOpaqueBounds(imageUrl: string): Promise<NormalizedBounds> {
  if (!imageUrl) return Promise.resolve(DEFAULT_BOUNDS);
  const cached = boundsCache.get(imageUrl);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const sampleMax = 128;
        const scale = Math.min(sampleMax / img.naturalWidth, sampleMax / img.naturalHeight, 1);
        const w = Math.max(8, Math.round(img.naturalWidth * scale));
        const h = Math.max(8, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(DEFAULT_BOUNDS);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;

        let minX = w;
        let minY = h;
        let maxX = -1;
        let maxY = -1;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const off = 4 * (y * w + x);
            const a = data[off + 3];
            if (a > 36) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX <= minX || maxY <= minY) {
          boundsCache.set(imageUrl, DEFAULT_BOUNDS);
          resolve(DEFAULT_BOUNDS);
          return;
        }

        const result: NormalizedBounds = {
          x: minX / w,
          y: minY / h,
          w: (maxX - minX + 1) / w,
          h: (maxY - minY + 1) / h,
        };
        boundsCache.set(imageUrl, result);
        resolve(result);
      } catch {
        resolve(DEFAULT_BOUNDS);
      }
    };
    img.onerror = () => resolve(DEFAULT_BOUNDS);
    img.src = imageUrl;
  });
}

function buildPresets(maxInches: number): number[] {
  const candidates = [1, 2, 3, 4, 6, 8, 10, 12, 14];
  return candidates.filter((v) => v <= maxInches).slice(0, 6);
}

/**
 * Returns real-world physical sizing calibration for any of the 267 catalog products
 * based on subcategory, product title/subtitle (single garment vs 2-piece set vs kit),
 * and measured opaque bounding-box aspect ratio.
 */
export function getGarmentCalibration(
  product: ApparelProduct,
  bounds: NormalizedBounds = DEFAULT_BOUNDS
): GarmentCalibration {
  const sub = product.subCategoryId;
  const text = `${product.name} ${product.subtitle}`.toLowerCase();
  const aspect = bounds.h > 0.01 ? bounds.w / bounds.h : 1;

  // Helpers to identify mixed single vs set products inside the same category
  const mentionsSet = /\b(set|kit|suit|duo|uniform|combo|2-piece|4-piece|3-piece)\b/.test(text);
  const mentionsTopAndBottom =
    /\b(shirt\s*&\s*short|tee\s*&\s*.*short|hoodie\s*&\s*.*pant|hoodie\s*&\s*.*cargo|crop\s*.*\s*&\s*.*short|leggings?\s*&\s*.*bra|bra\s*&\s*.*legging|tracksuit|judo\s*gi|judo\s*suit)\b/.test(
      text
    ) || /\+\s*(?:[\w-]+\s+){0,3}(?:shorts?|pants?|joggers?)\b/.test(text);
  const mentionsBag = /\b(bag|tote|duffel|holdall|weekender)\b/.test(text);
  const mentionsWinterKit =
    mentionsBag && /\b(kit|scarf|gloves|beanie|4-piece)\b/.test(text);
  const isSideBySide = aspect >= 0.92;

  // Base defaults (single top/jacket ~27–28" shoulder-to-hem)
  let garmentLabel = 'Single Top';
  let dimensionKind: 'chest' | 'waist' | 'fit' = 'chest';
  let refAxis: 'height' | 'width' = 'height';
  let refInches = 28;
  let maxPrintInches = 14;
  let defaultPrintInches = 4;
  let chestZoomScale = 1.48;
  let chestZoomOffsetY = 9;
  let defaultYFrac = 0.34; // Fraction from bbox top

  if (sub === 'motorbike-suits') {
    garmentLabel = 'Full-Body Moto Suit';
    refInches = 62; // Shoulder-to-ankle flat lay
    maxPrintInches = 14;
    defaultPrintInches = 4;
    chestZoomScale = 2.15;
    chestZoomOffsetY = 24;
    defaultYFrac = 0.24;
  } else if (sub === 'yoga-leggings') {
    garmentLabel = 'Yoga Leggings';
    dimensionKind = 'waist';
    refInches = 38; // Waist-to-ankle
    maxPrintInches = 10;
    defaultPrintInches = 3;
    chestZoomScale = 1.7;
    chestZoomOffsetY = 18;
    defaultYFrac = 0.28;
  } else if (sub === 'pants-trousers') {
    garmentLabel = /\bjogger/i.test(text) ? 'Joggers' : 'Pants / Trousers';
    dimensionKind = 'waist';
    refInches = 40; // Waist-to-ankle
    maxPrintInches = 10;
    defaultPrintInches = 3;
    chestZoomScale = 1.7;
    chestZoomOffsetY = 18;
    defaultYFrac = 0.28;
  } else if (sub === 'cap-beanie') {
    dimensionKind = 'fit';
    if (mentionsWinterKit) {
      garmentLabel = 'Winter Accessory Kit';
      refAxis = 'width';
      refInches = 32; // Flat-lay spread with duffel bag + scarf + gloves + beanie
      maxPrintInches = 12;
      defaultPrintInches = 3.5;
      chestZoomScale = 1.55;
      chestZoomOffsetY = 6;
      defaultYFrac = 0.56;
    } else if (mentionsBag) {
      garmentLabel = 'Duffel / Tote Bag';
      refAxis = 'width';
      refInches = 19; // Standard weekender/tote width
      maxPrintInches = 10;
      defaultPrintInches = 4;
      chestZoomScale = 1.4;
      chestZoomOffsetY = 4;
      defaultYFrac = 0.55;
    } else if (/\bscarf\b/.test(text)) {
      garmentLabel = 'Scarf & Beanie Set';
      refAxis = 'width';
      refInches = 22;
      maxPrintInches = 8;
      defaultPrintInches = 2.5;
      chestZoomScale = 1.45;
      chestZoomOffsetY = 4;
      defaultYFrac = 0.5;
    } else {
      garmentLabel = /\bcap\b/i.test(text) ? '6-Panel Cap' : 'Knit Beanie';
      refInches = 9; // Crown-to-cuff / cap height
      maxPrintInches = 4.5;
      defaultPrintInches = 2;
      chestZoomScale = 1.25;
      chestZoomOffsetY = 0;
      defaultYFrac = 0.58;
    }
  } else if (sub === 'sports-bras') {
    if (mentionsTopAndBottom || aspect < 0.88) {
      garmentLabel = 'Leggings & Bra Set';
      refInches = 44; // Bra + legging stacked
      maxPrintInches = 10;
      defaultPrintInches = 3;
      chestZoomScale = 1.9;
      chestZoomOffsetY = 20;
      defaultYFrac = 0.2;
    } else {
      garmentLabel = 'Sports Bra';
      refInches = 13.5; // Shoulder-strap to bottom band
      maxPrintInches = 8;
      defaultPrintInches = 3;
      chestZoomScale = 1.3;
      chestZoomOffsetY = 2;
      defaultYFrac = 0.55;
    }
  } else if (sub === 'sublimation-tops') {
    if (/\bcrop\b/.test(text)) {
      garmentLabel = 'Sublimation Crop Top';
      refInches = 18;
      maxPrintInches = 10;
      defaultPrintInches = 3.5;
      chestZoomScale = 1.45;
      chestZoomOffsetY = 8;
      defaultYFrac = 0.42;
    } else if (/\btank\b/.test(text)) {
      garmentLabel = 'Sublimation Tank';
      refInches = 28;
      maxPrintInches = 12;
      defaultPrintInches = 4;
      chestZoomScale = 1.65;
      chestZoomOffsetY = 12;
      defaultYFrac = 0.36;
    } else if (/\brash|half-?zip|quarter-?zip|1\/4-?zip|compression\b/.test(text)) {
      garmentLabel = 'Sublimation Compression Top';
      refInches = 28;
      maxPrintInches = 12;
      defaultPrintInches = 4;
      chestZoomScale = 1.65;
      chestZoomOffsetY = 12;
      defaultYFrac = 0.34;
    } else {
      garmentLabel = 'Sublimation Training Top';
      refInches = 29;
      maxPrintInches = 13;
      defaultPrintInches = 4;
      chestZoomScale = 1.65;
      chestZoomOffsetY = 12;
      defaultYFrac = 0.34;
    }
  } else if (sub === 'shorts') {
    if (mentionsTopAndBottom || mentionsSet || /crop/.test(text)) {
      garmentLabel = 'Crop & Short Set';
      refInches = 38; // Crop top + short stacked
      maxPrintInches = 12;
      defaultPrintInches = 3.5;
      chestZoomScale = 1.75;
      chestZoomOffsetY = 18;
      defaultYFrac = 0.28;
    } else {
      garmentLabel = 'Shorts';
      dimensionKind = 'waist';
      refInches = 19; // Waist-to-hem
      maxPrintInches = 8;
      defaultPrintInches = 3;
      chestZoomScale = 1.35;
      chestZoomOffsetY = 4;
      defaultYFrac = 0.52;
    }
  } else if (sub === 't-shirts') {
    if (mentionsTopAndBottom || mentionsSet || aspect < 0.9) {
      garmentLabel = 'Shirt & Short Set';
      if (isSideBySide) {
        refAxis = 'width';
        refInches = 40;
      } else {
        refInches = 44; // Tee + chino short stacked
      }
      maxPrintInches = 12;
      defaultPrintInches = 4;
      chestZoomScale = 1.85;
      chestZoomOffsetY = 20;
      defaultYFrac = 0.27;
    } else {
      garmentLabel = 'Single T-Shirt';
      refInches = 28; // Shoulder-to-hem
      maxPrintInches = 14;
      defaultPrintInches = 4;
      chestZoomScale = 1.48;
      chestZoomOffsetY = 9;
      defaultYFrac = 0.36;
    }
  } else if (sub === 'hoodies') {
    if (mentionsTopAndBottom || mentionsSet || product.id === 'ca-hoodie-pant' || aspect < 0.78) {
      garmentLabel = 'Hoodie & Pant Set';
      if (isSideBySide) {
        refAxis = 'width';
        refInches = 42;
      } else {
        refInches = 54; // Hoodie + jogger/cargo stacked
      }
      maxPrintInches = 12;
      defaultPrintInches = 4;
      chestZoomScale = 1.95;
      chestZoomOffsetY = 22;
      defaultYFrac = 0.26;
    } else {
      garmentLabel = 'Single Hoodie';
      refInches = 28;
      maxPrintInches = 14;
      defaultPrintInches = 4;
      chestZoomScale = 1.48;
      chestZoomOffsetY = 8;
      defaultYFrac = 0.38;
    }
  } else if (sub === 'tracksuits' || sub === 'sports-wear-suits') {
    const singleBottom =
      /\bjoggers?\b|\bpants?\b/.test(text) &&
      !/\b(top|jacket|suit|tracksuit|set)\b/.test(text);
    const singleTop =
      /\b(top|jacket)\b/.test(text) &&
      !/\b(pant|jogger|suit|tracksuit|set|short)\b/.test(text);
    if (singleBottom) {
      garmentLabel = 'Training Joggers';
      dimensionKind = 'waist';
      refInches = 40;
      maxPrintInches = 10;
      defaultPrintInches = 3;
      chestZoomScale = 1.7;
      chestZoomOffsetY = 18;
      defaultYFrac = 0.28;
    } else if (singleTop) {
      garmentLabel = 'Track Jacket';
      refInches = 27;
      maxPrintInches = 14;
      defaultPrintInches = 4;
      chestZoomScale = 1.48;
      chestZoomOffsetY = 9;
      defaultYFrac = 0.36;
    } else {
      garmentLabel = sub === 'tracksuits' ? 'Tracksuit Set' : 'Sportswear Suit';
      if (isSideBySide) {
        refAxis = 'width';
        refInches = 42;
        defaultYFrac = 0.34;
      } else {
        refInches = 52;
        defaultYFrac = 0.25;
      }
      maxPrintInches = 12;
      defaultPrintInches = 4;
      chestZoomScale = 1.9;
      chestZoomOffsetY = 20;
    }
  } else if (sub === 'judo-suits') {
    garmentLabel = 'Judo Gi Suit';
    if (isSideBySide) {
      refAxis = 'width';
      refInches = 44;
    } else {
      refInches = 54;
    }
    maxPrintInches = 14;
    defaultPrintInches = 4;
    chestZoomScale = 1.85;
    chestZoomOffsetY = 18;
    defaultYFrac = 0.3;
  } else if (sub === 'soccer-sets' || sub === 'basketball-uniforms' || sub === 'baseball-uniforms') {
    const titleLower = product.name.toLowerCase();
    const isSingleJersey =
      !/\b(set|kit|uniform)\b/.test(titleLower) &&
      /\b(jersey|shirt|singlet)\b/.test(titleLower);
    if (isSingleJersey) {
      garmentLabel =
        sub === 'baseball-uniforms'
          ? 'Baseball Jersey'
          : sub === 'basketball-uniforms'
          ? 'Basketball Singlet'
          : 'Soccer Jersey';
      refInches = 29;
      maxPrintInches = 14;
      defaultPrintInches = 4;
      chestZoomScale = 1.48;
      chestZoomOffsetY = 9;
      defaultYFrac = 0.36;
    } else {
      garmentLabel =
        sub === 'baseball-uniforms'
          ? 'Baseball Uniform Kit'
          : sub === 'basketball-uniforms'
          ? 'Basketball Kit'
          : 'Soccer Uniform Kit';
      if (isSideBySide) {
        refAxis = 'width';
        refInches = 40;
      } else {
        refInches = 44;
      }
      maxPrintInches = 12;
      defaultPrintInches = 4;
      chestZoomScale = 1.8;
      chestZoomOffsetY = 18;
      defaultYFrac = 0.28;
    }
  } else if (sub === 'tank-tops') {
    garmentLabel = 'Tank Top';
    refInches = 27;
    maxPrintInches = 12;
    defaultPrintInches = 4;
    chestZoomScale = 1.48;
    chestZoomOffsetY = 10;
    defaultYFrac = 0.36;
  } else if (sub === 'polo-shirts') {
    garmentLabel = 'Polo Shirt';
    refInches = 28;
    maxPrintInches = 14;
    defaultPrintInches = 3.5;
    chestZoomScale = 1.5;
    chestZoomOffsetY = 10;
    defaultYFrac = 0.37;
  } else if (sub === 'sweatshirts') {
    garmentLabel = 'Crewneck Sweatshirt';
    refInches = 27;
    maxPrintInches = 14;
    defaultPrintInches = 4;
    chestZoomScale = 1.48;
    chestZoomOffsetY = 8;
    defaultYFrac = 0.36;
  } else {
    // All jacket subcategories: varsity, bomber, denim, leather, puffer, windbreaker, satin-varsity, varsity-team
    garmentLabel = 'Jacket / Outerwear';
    refInches = 27;
    maxPrintInches = 14;
    defaultPrintInches = 4;
    chestZoomScale = 1.5;
    chestZoomOffsetY = 9;
    defaultYFrac = 0.37;
  }

  // Compute smart print-area dashed box inside stage coordinates (stage image sits inside ~p-6 = 5% padding)
  const padFrac = 0.047; // p-6 (24px) on 510px stage
  const drawScale = 1 - padFrac * 2;
  const imgX = padFrac + bounds.x * drawScale;
  const imgY = padFrac + bounds.y * drawScale;
  const imgW = bounds.w * drawScale;
  const imgH = bounds.h * drawScale;

  const zonePadX = Math.max(0.02, imgW * 0.14);
  const zoneTopFrac = sub === 'motorbike-suits' ? 0.12 : 0.14;
  const zoneBotFrac = sub === 'motorbike-suits' ? 0.52 : 0.12;
  const zoneLeft = Math.max(4, Math.min(40, (imgX + zonePadX) * 100));
  const zoneWidth = Math.max(18, Math.min(92 - zoneLeft, (imgW - zonePadX * 2) * 100));
  const zoneTop = Math.max(4, Math.min(60, (imgY + imgH * zoneTopFrac) * 100));
  const zoneHeight = Math.max(
    18,
    Math.min(94 - zoneTop, imgH * (1 - zoneTopFrac - zoneBotFrac) * 100)
  );

  const defaultX = Math.round((imgX + imgW * 0.5) * 100);
  const defaultY = Math.round((imgY + imgH * defaultYFrac) * 100);

  const sizeNote =
    refAxis === 'width'
      ? `~${refInches}" wide flat-lay`
      : `~${refInches}" tall flat-lay`;

  return {
    garmentLabel,
    sizeNote,
    dimensionKind,
    refAxis,
    refInches,
    minPrintInches: MIN_PRINT_INCHES,
    maxPrintInches,
    defaultPrintInches: Math.min(maxPrintInches, Math.max(MIN_PRINT_INCHES, defaultPrintInches)),
    quickPresets: buildPresets(maxPrintInches),
    chestZoomScale,
    chestZoomOffsetY,
    defaultPos: { x: defaultX, y: defaultY },
    defaultChestPos: { x: 50, y: 46 },
    printZone: {
      left: Number(zoneLeft.toFixed(1)),
      top: Number(zoneTop.toFixed(1)),
      width: Number(zoneWidth.toFixed(1)),
      height: Number(zoneHeight.toFixed(1)),
    },
    bounds,
  };
}

/**
 * Computes exact pixels-per-real-inch for a rendered garment image inside a square stage
 * of side `stagePx`, honoring garment padding, image aspect ratio, size scale (XS..2XL),
 * and active view zoom (e.g. Chest Detail View).
 */
export function computePixelsPerInch(params: {
  calibration: GarmentCalibration;
  stagePx: number;
  stagePaddingPx: number;
  sizeCode: string;
  viewZoom: number;
  naturalWidth?: number;
  naturalHeight?: number;
}): number {
  const {
    calibration,
    stagePx,
    stagePaddingPx,
    sizeCode,
    viewZoom,
    naturalWidth = 1024,
    naturalHeight = 1024,
  } = params;

  const avail = Math.max(60, stagePx - stagePaddingPx * 2);
  const fitScale = Math.min(avail / naturalWidth, avail / naturalHeight);
  const drawnW = naturalWidth * fitScale;
  const drawnH = naturalHeight * fitScale;

  const sizeMult = GARMENT_SIZE_SCALE[sizeCode] ?? 1.0;
  const effectiveRefInches = calibration.refInches * sizeMult;

  const refPx =
    calibration.refAxis === 'height'
      ? calibration.bounds.h * drawnH
      : calibration.bounds.w * drawnW;

  const rawPxPerInch = (refPx / effectiveRefInches) * viewZoom;
  // Guard against degenerate tiny values
  return Math.max(3, rawPxPerInch);
}
