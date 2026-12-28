import {
  ApparelProduct,
  SourceTone,
  SwatchColor,
} from '../data/catalog';

const imageCache = new Map<string, Promise<HTMLImageElement>>();
const resultCache = new Map<string, string>();
const inflightCache = new Map<string, Promise<string>>();

function loadImage(url: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(url);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => resolve(img)).catch(() => resolve(img));
      } else {
        resolve(img);
      }
    };
    img.onerror = (err) => {
      imageCache.delete(url);
      reject(err);
    };
    img.src = url;
  });
  imageCache.set(url, promise);
  return promise;
}

function canvasToUrl(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob));
          } else {
            resolve(canvas.toDataURL('image/png'));
          }
        },
        'image/webp',
        0.96
      );
    } else {
      resolve(canvas.toDataURL('image/png'));
    }
  });
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = ((h % 360) + 360) % 360 / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, hn) * 255),
    Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  ];
}

/**
 * Gradient-aware studio background removal:
 * Samples median neutral studio wall color (immune to corner light stands/softboxes)
 * and flood-fills seamlessly without leaving rectangular cutout edges.
 */
function keyStudioBackdrop(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  options: {
    preserveBottomShadow: boolean;
    tolLow: number;
    tolHigh: number;
    isPortrait: boolean;
  }
) {
  let bgR = 205;
  let bgG = 205;
  let bgB = 202;

  const leftR = new Float32Array(height);
  const leftG = new Float32Array(height);
  const leftB = new Float32Array(height);
  const rightR = new Float32Array(height);
  const rightG = new Float32Array(height);
  const rightB = new Float32Array(height);

  const sampleWallSide = (
    cols: number[],
    outR: Float32Array,
    outG: Float32Array,
    outB: Float32Array
  ) => {
    let lastR = 205;
    let lastG = 204;
    let lastB = 200;

    for (let y = 0; y < height; y++) {
      const rVals: number[] = [];
      const gVals: number[] = [];
      const bVals: number[] = [];

      for (const xf of cols) {
        const sx = Math.min(width - 1, Math.max(0, Math.floor(width * xf)));
        const off = 4 * (y * width + sx);
        const pr = data[off];
        const pg = data[off + 1];
        const pb = data[off + 2];
        const chroma = Math.max(pr, pg, pb) - Math.min(pr, pg, pb);
        const lum = (pr + pg + pb) / 3;
        if (chroma <= 24 && lum >= 115 && lum <= 245) {
          rVals.push(pr);
          gVals.push(pg);
          bVals.push(pb);
        }
      }

      if (rVals.length > 0) {
        rVals.sort((a, b) => a - b);
        gVals.sort((a, b) => a - b);
        bVals.sort((a, b) => a - b);
        const mid = Math.floor(rVals.length / 2);
        lastR = lastR * 0.65 + rVals[mid] * 0.35;
        lastG = lastG * 0.65 + gVals[mid] * 0.35;
        lastB = lastB * 0.65 + bVals[mid] * 0.35;
      }

      outR[y] = lastR;
      outG[y] = lastG;
      outB[y] = lastB;
    }

    for (let y = height - 2; y >= 0; y--) {
      outR[y] = outR[y] * 0.6 + outR[y + 1] * 0.4;
      outG[y] = outG[y] * 0.6 + outG[y + 1] * 0.4;
      outB[y] = outB[y] * 0.6 + outB[y + 1] * 0.4;
    }
  };

  if (options.isPortrait) {
    // Track left & right studio cyclorama brightness independently so asymmetric lighting keys cleanly
    sampleWallSide([0.08, 0.13, 0.18], leftR, leftG, leftB);
    sampleWallSide([0.82, 0.87, 0.92], rightR, rightG, rightB);
  } else {
    const sampleOffsets = [
      4 * (4 * width + 4),
      4 * (4 * width + (width - 5)),
      4 * (Math.floor(height * 0.25) * width + 4),
      4 * (Math.floor(height * 0.25) * width + (width - 5)),
    ];
    bgR = 0;
    bgG = 0;
    bgB = 0;
    for (const off of sampleOffsets) {
      bgR += data[off];
      bgG += data[off + 1];
      bgB += data[off + 2];
    }
    bgR /= sampleOffsets.length;
    bgG /= sampleOffsets.length;
    bgB /= sampleOffsets.length;
  }

  const total = width * height;
  const visited = new Uint8Array(total);
  const bgStrength = new Float32Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const classifyBg = (idx: number, x: number, y: number): number | null => {
    const p = idx * 4;
    if (data[p + 3] < 10) return 0;

    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];

    if (options.isPortrait) {
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const chroma = maxC - minC;
      const lum = (r + g + b) / 3;
      const nx = x / width;
      const ny = y / height;

      // Strip 2px outer edge hairlines & extreme corner studio light rigs
      if (x < 2 || x >= width - 2 || y < 2 || y >= height - 2) {
        return 0;
      }
      if (nx < 0.03 || (nx > 0.89 && ny < 0.24)) {
        return 0;
      }

      // Linearly interpolate studio wall reference from left shadow to right lit wall
      const tx = Math.max(0, Math.min(1, (nx - 0.13) / 0.74));
      const refR = leftR[y] * (1 - tx) + rightR[y] * tx;
      const refG = leftG[y] * (1 - tx) + rightG[y] * tx;
      const refB = leftB[y] * (1 - tx) + rightB[y] * tx;
      const refLum = (refR + refG + refB) / 3;

      const dr = r - refR;
      const dg = g - refG;
      const db = b - refB;
      const diffLum = lum - refLum;
      // Color-tint shift independent of pure lighting brightness falloff
      const tintShift = Math.max(
        Math.abs(dr - diffLum),
        Math.abs(dg - diffLum),
        Math.abs(db - diffLum)
      );

      // Protect bright white garments/sneakers & dark trousers/skin while cleanly
      // keying all neutral studio wall & floor shadow gradients (including leg shadows)
      const inModelCorridor = nx >= 0.22 && nx <= 0.78 && ny >= 0.12;
      const maxBrightShift = inModelCorridor ? 11 : 26;
      const minLum = ny < 0.72 && inModelCorridor ? 118 : 102;

      if (
        chroma <= 22 &&
        tintShift <= 11 &&
        diffLum <= maxBrightShift &&
        diffLum >= -58 &&
        lum >= minLum
      ) {
        const lumPenalty = Math.max(0, -diffLum - 40) / 18;
        const tintPenalty = Math.max(0, tintShift - 6.5) / 4.5;
        const edge = Math.max(lumPenalty, tintPenalty);
        if (edge <= 0) return 0;
        if (edge < 1) return edge;
      }
      return null;
    }

    const dr = r - bgR;
    const dg = g - bgG;
    const db = b - bgB;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    if (dist <= options.tolHigh) {
      const span = Math.max(1, options.tolHigh - options.tolLow);
      return Math.max(0, Math.min(1, (dist - options.tolLow) / span));
    }
    return null;
  };

  const tryPush = (idx: number, x: number, y: number) => {
    if (visited[idx]) return;
    const t = classifyBg(idx, x, y);
    if (t !== null) {
      visited[idx] = 1;
      bgStrength[idx] = t;
      queue[tail++] = idx;
    }
  };

  // Seed all 4 outer borders so floor between calves/ankles cleans out from bottom too
  for (let x = 0; x < width; x++) {
    tryPush(x, x, 0);
    tryPush((height - 1) * width + x, x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    tryPush(y * width, 0, y);
    tryPush(y * width + (width - 1), width - 1, y);
  }

  // Also seed along clean interior studio wall columns so corner studio lamps never block flood-fill
  if (options.isPortrait) {
    const seedCols = [0.09, 0.15, 0.85, 0.91];
    for (const sf of seedCols) {
      const sx = Math.floor(width * sf);
      for (let y = 4; y < height - 4; y += 6) {
        tryPush(y * width + sx, sx, y);
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % width;
    const cy = (cur - cx) / width;

    if (cx > 0) tryPush(cur - 1, cx - 1, cy);
    if (cx < width - 1) tryPush(cur + 1, cx + 1, cy);
    if (cy > 0) tryPush(cur - width, cx, cy - 1);
    if (cy < height - 1) tryPush(cur + width, cx, cy + 1);
  }

  for (let i = 0; i < total; i++) {
    if (visited[i]) {
      data[i * 4 + 3] = Math.round(data[i * 4 + 3] * bgStrength[i]);
    }
  }

  // Ultra-subtle feather only on bottom 2.5% frame edge so sole shadow melts cleanly
  if (options.preserveBottomShadow) {
    const fadeStartY = Math.floor(height * 0.975);
    for (let y = fadeStartY; y < height; y++) {
      const factor = 1 - (y - fadeStartY) / Math.max(1, height - fadeStartY);
      for (let x = 0; x < width; x++) {
        const p = (y * width + x) * 4;
        if (data[p + 3] > 0) {
          data[p + 3] = Math.round(data[p + 3] * factor);
        }
      }
    }
  }
}

function matchesSourceTone(
  h: number,
  s: number,
  l: number,
  tone: SourceTone
): number {
  if (tone === 'blue') {
    if (s < 0.18 || l < 0.06 || l > 0.88) return 0;
    const dist = Math.min(Math.abs(h - 218), 360 - Math.abs(h - 218));
    if (dist > 45) return 0;
    return Math.min(1, (45 - dist) / 18) * Math.min(1, (s - 0.16) / 0.15);
  }
  if (tone === 'purple') {
    if (s < 0.14 || l < 0.08 || l > 0.85) return 0;
    const dist = Math.abs(h - 260);
    if (dist > 44) return 0;
    return Math.min(1, (44 - dist) / 16);
  }
  if (tone === 'olive') {
    if (s < 0.10 || l < 0.08 || l > 0.68) return 0;
    if (h < 50 || h > 165) return 0;
    return 0.92;
  }
  if (tone === 'ivory-red' || tone === 'crimson') {
    if (s < 0.25 || l < 0.08 || l > 0.82) return 0;
    const dist = Math.min(h, 360 - h);
    if (dist > 34) return 0;
    return Math.min(1, (34 - dist) / 12);
  }
  if (tone === 'charcoal' || tone === 'slate' || tone === 'black') {
    if (l < 0.06 || l > 0.78) return 0;
    if (s > 0.22 && h >= 10 && h <= 45) return 0;
    return 0.9;
  }
  if (tone === 'cream') {
    if (l < 0.48 || l > 0.96 || s > 0.35) return 0;
    return 0.88;
  }
  return 0;
}

function applySelectiveRecolor(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  maskRegion: [number, number, number, number],
  sourceTone: SourceTone,
  swatch: SwatchColor
) {
  const x0 = Math.floor(maskRegion[0] * width);
  const y0 = Math.floor(maskRegion[1] * height);
  const x1 = Math.ceil(maskRegion[2] * width);
  const y1 = Math.ceil(maskRegion[3] * height);

  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const p = (y * width + x) * 4;
      if (data[p + 3] < 20) continue;

      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const [h, s, l] = rgbToHsl(r, g, b);
      const weight = matchesSourceTone(h, s, l, sourceTone);
      if (weight <= 0.02) continue;

      const newSat = swatch.isNeutral
        ? swatch.targetSat
        : Math.max(0.22, Math.min(0.92, s * 0.45 + swatch.targetSat * 0.65));
      const newL = Math.max(0.05, Math.min(0.92, l * swatch.lightnessGain));

      const [nr, ng, nb] = hslToRgb(swatch.targetHue, newSat, newL);
      data[p] = Math.round(r * (1 - weight) + nr * weight);
      data[p + 1] = Math.round(g * (1 - weight) + ng * weight);
      data[p + 2] = Math.round(b * (1 - weight) + nb * weight);
    }
  }
}

/**
 * Renders background-free European female model portrait with selective garment recolor + Custom Apparel chest logo.
 */
export async function renderStudioModelPortrait(
  item: ApparelProduct,
  swatch: SwatchColor
): Promise<string> {
  if (!item.modelPhoto) {
    return renderProductCutout(item, swatch);
  }

  const key = `ca_euro_model_v13::${item.id}::${swatch.id}`;
  const cached = resultCache.get(key);
  if (cached) return cached;

  const existingInflight = inflightCache.get(key);
  if (existingInflight) return existingInflight;

  const promise = (async () => {
    try {
      const img = await loadImage(item.modelPhoto!.imageUrl);

      const targetH = 1440;
      const targetW = Math.round((img.naturalWidth / img.naturalHeight) * targetH);

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const modelUrlLower = item.modelPhoto!.imageUrl.toLowerCase();
      const isPreCutPng = modelUrlLower.endsWith('.png') || modelUrlLower.endsWith('.webp');
      const needsRecolor = swatch.id !== item.defaultColorId;

      if (!isPreCutPng || needsRecolor) {
        const imgData = ctx.getImageData(0, 0, targetW, targetH);
        if (!isPreCutPng) {
          keyStudioBackdrop(imgData.data, targetW, targetH, {
            preserveBottomShadow: true,
            tolLow: 18,
            tolHigh: 52,
            isPortrait: true,
          });
        }

        if (needsRecolor) {
          applySelectiveRecolor(
            imgData.data,
            targetW,
            targetH,
            item.modelPhoto!.maskRegion,
            item.modelPhoto!.sourceTone,
            swatch
          );
        }
        ctx.putImageData(imgData, 0, 0);
      }

      const outUrl = await canvasToUrl(canvas);
      resultCache.set(key, outUrl);
      return outUrl;
    } catch {
      return item.modelPhoto!.imageUrl;
    } finally {
      inflightCache.delete(key);
    }
  })();

  inflightCache.set(key, promise);
  return promise;
}

/**
 * Renders background-free product cutout. Stamps the Custom Apparel brand logo on storefront
 * cards/modals by default, or leaves the garment 100% blank when `includeBrandLogo: false`
 * (e.g. inside the Customizer Studio so visitors can upload and test their own logo cleanly).
 */
export async function renderProductCutout(
  item: ApparelProduct,
  swatch: SwatchColor,
  options: { includeBrandLogo?: boolean; side?: 'front' | 'back' } = {}
): Promise<string> {
  const useBack = options.side === 'back' && Boolean(item.productCrop.backSheetUrl);
  const sourceUrl = useBack ? item.productCrop.backSheetUrl! : item.productCrop.sheetUrl;
  const key = `ca_prod_card_v10::${item.id}::${swatch.id}::${useBack ? 'back' : 'front'}`;
  const cached = resultCache.get(key);
  if (cached) return cached;

  const existingInflight = inflightCache.get(key);
  if (existingInflight) return existingInflight;

  const promise = (async () => {
    try {
      const img = await loadImage(sourceUrl);

      const [rx, ry, rw, rh] = useBack ? [0, 0, 1, 1] : item.productCrop.rect;
      const sx = Math.floor(rx * img.naturalWidth);
      const sy = Math.floor(ry * img.naturalHeight);
      const sw = Math.floor(rw * img.naturalWidth);
      const sh = Math.floor(rh * img.naturalHeight);

      const outSize = 1024;
      const scale = Math.min(outSize / sw, outSize / sh);
      const dw = Math.round(sw * scale);
      const dh = Math.round(sh * scale);

      const canvas = document.createElement('canvas');
      canvas.width = dw;
      canvas.height = dh;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);

      const sheetUrlLower = sourceUrl.toLowerCase();
      const isPreCutPng =
        (sheetUrlLower.endsWith('.png') || sheetUrlLower.endsWith('.webp')) &&
        rx <= 0.01 &&
        ry <= 0.01 &&
        rw >= 0.99 &&
        rh >= 0.99;
      const needsRecolor =
        swatch.id !== item.defaultColorId || Boolean(item.productCrop.recolorDefault);

      if (!isPreCutPng || needsRecolor) {
        const imgData = ctx.getImageData(0, 0, dw, dh);
        if (!isPreCutPng) {
          keyStudioBackdrop(imgData.data, dw, dh, {
            preserveBottomShadow: false,
            tolLow: 18,
            tolHigh: 52,
            isPortrait: false,
          });
        }

        if (needsRecolor) {
          applySelectiveRecolor(
            imgData.data,
            dw,
            dh,
            [0.02, 0.02, 0.98, 0.98],
            item.productCrop.sourceTone,
            swatch
          );
        }
        ctx.putImageData(imgData, 0, 0);
      }

      const outUrl = await canvasToUrl(canvas);
      resultCache.set(key, outUrl);
      return outUrl;
    } catch {
      return '';
    } finally {
      inflightCache.delete(key);
    }
  })();

  inflightCache.set(key, promise);
  return promise;
}
