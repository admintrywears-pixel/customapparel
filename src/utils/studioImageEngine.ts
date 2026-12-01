import {
  ApparelProduct,
  BRAND_INFO,
  LogoPlacement,
  SourceTone,
  SwatchColor,
} from '../data/catalog';

const imageCache = new Map<string, Promise<HTMLImageElement>>();
const resultCache = new Map<string, string>();
const inflightCache = new Map<string, Promise<string>>();
let brandLogoPromise: Promise<HTMLCanvasElement | null> | null = null;

function loadImage(url: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(url);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      imageCache.delete(url);
      reject(err);
    };
    img.src = url;
  });
  imageCache.set(url, promise);
  return promise;
}

/**
 * Loads the official Custom Apparel logo and adds a subtle woven-patch white edge
 * so the black + red emblem reads crisply on every garment fabric color.
 */
function loadBrandCrestCanvas(): Promise<HTMLCanvasElement | null> {
  if (brandLogoPromise) return brandLogoPromise;

  brandLogoPromise = loadImage(BRAND_INFO.logoUrl)
    .then((img) => {
      const w = img.naturalWidth || 256;
      const h = img.naturalHeight || 256;
      const pad = 16;
      const canvas = document.createElement('canvas');
      canvas.width = w + pad * 2;
      canvas.height = h + pad * 2;
      const ctx = canvas.getContext('2d')!;

      const tmp = document.createElement('canvas');
      tmp.width = w;
      tmp.height = h;
      const tCtx = tmp.getContext('2d')!;
      tCtx.drawImage(img, 0, 0, w, h);

      const imgData = tCtx.getImageData(0, 0, w, h);
      keyStudioBackdrop(imgData.data, w, h, {
        preserveBottomShadow: false,
        tolLow: 16,
        tolHigh: 52,
        isPortrait: false,
      });
      tCtx.putImageData(imgData, 0, 0);

      // Subtle crisp white patch outline around the black/red emblem
      ctx.save();
      ctx.shadowColor = 'rgba(255, 255, 255, 0.96)';
      ctx.shadowBlur = 4;
      for (let ox = -2; ox <= 2; ox += 2) {
        for (let oy = -2; oy <= 2; oy += 2) {
          ctx.drawImage(tmp, pad + ox, pad + oy);
        }
      }
      ctx.restore();

      ctx.drawImage(tmp, pad, pad);
      return canvas;
    })
    .catch(() => null);

  return brandLogoPromise;
}

function stampBrandLogo(
  ctx: CanvasRenderingContext2D,
  crestCanvas: HTMLCanvasElement | null,
  targetW: number,
  targetH: number,
  placement: LogoPlacement
) {
  if (!crestCanvas) return;
  const logoW = Math.max(18, Math.round(targetW * placement.width));
  const aspect = crestCanvas.height / crestCanvas.width;
  const logoH = Math.round(logoW * aspect);
  const dx = Math.round(targetW * placement.x - logoW / 2);
  const dy = Math.round(targetH * placement.y - logoH / 2);

  ctx.save();
  ctx.globalAlpha = 0.96;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1;
  ctx.drawImage(crestCanvas, dx, dy, logoW, logoH);
  ctx.restore();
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
 * Removes neutral/bright studio cyclorama gradients cleanly without leaving rectangular box edges.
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
  const sampleOffsets = [
    4 * (4 * width + 4),
    4 * (4 * width + (width - 5)),
    4 * (Math.floor(height * 0.25) * width + 4),
    4 * (Math.floor(height * 0.25) * width + (width - 5)),
  ];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  for (const off of sampleOffsets) {
    bgR += data[off];
    bgG += data[off + 1];
    bgB += data[off + 2];
  }
  bgR /= sampleOffsets.length;
  bgG /= sampleOffsets.length;
  bgB /= sampleOffsets.length;

  const total = width * height;
  const visited = new Uint8Array(total);
  const bgStrength = new Float32Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const maxFloodY = options.preserveBottomShadow
    ? Math.floor(height * 0.97)
    : height;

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

      // Cleanly remove outer margins (protects against studio softbox corners)
      if (nx < 0.22 || nx > 0.78) {
        return 0;
      }

      // Protect white sneakers & central body silhouette
      const inShoeZone = ny > 0.85 && nx > 0.37 && nx < 0.63;
      if (inShoeZone && lum > 195) return null;

      const dr = r - bgR;
      const dg = g - bgG;
      const db = b - bgB;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);

      // Floor horizon region at bottom outside narrow ankle/shoe silhouette
      const inOuterFloor = ny > 0.79 && (nx < 0.39 || nx > 0.61);
      if (inOuterFloor && chroma <= 28 && lum >= 92) {
        return 0;
      }

      // Main studio cyclorama wall: handles studio vignette smoothly
      if (chroma <= 22 && lum >= 164) {
        if (dist <= 52) return 0;
        if (dist <= 74) return (dist - 52) / 22;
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

  for (let x = 0; x < width; x++) {
    tryPush(x, x, 0);
    if (!options.preserveBottomShadow) {
      tryPush((height - 1) * width + x, x, height - 1);
    }
  }
  for (let y = 0; y < maxFloodY; y++) {
    tryPush(y * width, 0, y);
    tryPush(y * width + (width - 1), width - 1, y);
  }

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % width;
    const cy = (cur - cx) / width;

    if (cx > 0) tryPush(cur - 1, cx - 1, cy);
    if (cx < width - 1) tryPush(cur + 1, cx + 1, cy);
    if (cy > 0) tryPush(cur - width, cx, cy - 1);
    if (cy < maxFloodY - 1) tryPush(cur + width, cx, cy + 1);
  }

  for (let i = 0; i < total; i++) {
    if (visited[i]) {
      data[i * 4 + 3] = Math.round(data[i * 4 + 3] * bgStrength[i]);
    }
  }

  if (options.preserveBottomShadow) {
    const fadeStartY = Math.floor(height * 0.80);
    for (let y = fadeStartY; y < height; y++) {
      const vy = (y - fadeStartY) / Math.max(1, height - 1 - fadeStartY);
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        const p = idx * 4;
        if (data[p + 3] === 0) continue;
        const edgeDist = Math.abs(x / width - 0.5) * 2;
        if (edgeDist > 0.24 || vy > 0.85) {
          const factor = Math.max(
            0,
            1 - Math.max((edgeDist - 0.24) * 3.4, (vy - 0.82) * 5.5)
          );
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

  const key = `ca_euro_model_v3::${item.id}::${swatch.id}`;
  const cached = resultCache.get(key);
  if (cached) return cached;

  const existingInflight = inflightCache.get(key);
  if (existingInflight) return existingInflight;

  const promise = (async () => {
    try {
      const [img, crest] = await Promise.all([
        loadImage(item.modelPhoto!.imageUrl),
        loadBrandCrestCanvas(),
      ]);

      const targetH = 920;
      const targetW = Math.round((img.naturalWidth / img.naturalHeight) * targetH);

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const imgData = ctx.getImageData(0, 0, targetW, targetH);
      keyStudioBackdrop(imgData.data, targetW, targetH, {
        preserveBottomShadow: true,
        tolLow: 18,
        tolHigh: 52,
        isPortrait: true,
      });

      if (swatch.id !== item.defaultColorId) {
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
      stampBrandLogo(ctx, crest, targetW, targetH, item.modelPhoto!.logoPlacement);

      const outUrl = canvas.toDataURL('image/png');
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
 * Renders background-free product cutout with Custom Apparel logo stamped directly on every product.
 */
export async function renderProductCutout(
  item: ApparelProduct,
  swatch: SwatchColor
): Promise<string> {
  const key = `ca_prod_card_v3::${item.id}::${swatch.id}`;
  const cached = resultCache.get(key);
  if (cached) return cached;

  const existingInflight = inflightCache.get(key);
  if (existingInflight) return existingInflight;

  const promise = (async () => {
    try {
      const [img, crest] = await Promise.all([
        loadImage(item.productCrop.sheetUrl),
        loadBrandCrestCanvas(),
      ]);

      const [rx, ry, rw, rh] = item.productCrop.rect;
      const sx = Math.floor(rx * img.naturalWidth);
      const sy = Math.floor(ry * img.naturalHeight);
      const sw = Math.floor(rw * img.naturalWidth);
      const sh = Math.floor(rh * img.naturalHeight);

      const outSize = 320;
      const scale = Math.min(outSize / sw, outSize / sh);
      const dw = Math.round(sw * scale);
      const dh = Math.round(sh * scale);

      const canvas = document.createElement('canvas');
      canvas.width = dw;
      canvas.height = dh;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);

      const imgData = ctx.getImageData(0, 0, dw, dh);
      keyStudioBackdrop(imgData.data, dw, dh, {
        preserveBottomShadow: false,
        tolLow: 18,
        tolHigh: 52,
        isPortrait: false,
      });

      if (swatch.id !== item.defaultColorId || item.productCrop.recolorDefault) {
        applySelectiveRecolor(
          imgData.data,
          dw,
          dh,
          [0.05, 0.05, 0.95, 0.95],
          item.productCrop.sourceTone,
          swatch
        );
      }

      ctx.putImageData(imgData, 0, 0);
      stampBrandLogo(ctx, crest, dw, dh, item.productCrop.logoPlacement);

      const outUrl = canvas.toDataURL('image/png');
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
