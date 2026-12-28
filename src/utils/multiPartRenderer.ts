import {
  CLIP_ART_LIBRARY,
  StudioOverlay,
  StudioProductDef,
  StudioViewDef,
} from '../data/customizerStudio';

export const STAGE_PX = 800;

const imgCache = new Map<string, Promise<HTMLImageElement>>();
const maskAlphaCache = new Map<string, Uint8ClampedArray>();
const processedLogoCache = new Map<string, HTMLCanvasElement>();

export function loadStudioImage(url: string): Promise<HTMLImageElement> {
  const existing = imgCache.get(url);
  if (existing) return existing;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => {
      imgCache.delete(url);
      reject(e);
    };
    img.src = url;
  });
  imgCache.set(url, p);
  return p;
}

function getOrBuildMaskAlpha(url: string, img: HTMLImageElement): Uint8ClampedArray {
  const hit = maskAlphaCache.get(url);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = STAGE_PX;
  c.height = STAGE_PX;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return new Uint8ClampedArray(STAGE_PX * STAGE_PX);
  ctx.drawImage(img, 0, 0, STAGE_PX, STAGE_PX);
  const data = ctx.getImageData(0, 0, STAGE_PX, STAGE_PX).data;
  const alphas = new Uint8ClampedArray(STAGE_PX * STAGE_PX);
  for (let i = 0; i < alphas.length; i++) {
    alphas[i] = data[i * 4 + 3];
  }
  maskAlphaCache.set(url, alphas);
  return alphas;
}

/** Hit-test normalized coordinates (0..1) against the active view's top-most visible garment part */
export async function hitTestGarmentPart(
  view: StudioViewDef,
  nx: number,
  ny: number
): Promise<string | null> {
  const px = Math.floor(nx * STAGE_PX);
  const py = Math.floor(ny * STAGE_PX);
  if (px < 0 || py < 0 || px >= STAGE_PX || py >= STAGE_PX) return null;
  const idx = py * STAGE_PX + px;

  // Check from front-most layer to back-most layer
  for (let i = view.parts.length - 1; i >= 0; i--) {
    const partId = view.parts[i];
    const url = view.partUrls[partId];
    if (!url) continue;
    try {
      const img = await loadStudioImage(url);
      const alphas = getOrBuildMaskAlpha(url, img);
      if (alphas[idx] > 40) return partId;
    } catch {
      // ignore missing mask
    }
  }
  return null;
}

function getClipArtCanvas(
  clipArtId: string,
  fillColor: string,
  strokeColor: string
): Promise<HTMLCanvasElement> {
  const key = `clip::${clipArtId}::${fillColor}::${strokeColor}`;
  const cached = processedLogoCache.get(key);
  if (cached) return Promise.resolve(cached);

  const item = CLIP_ART_LIBRARY.find((c) => c.id === clipArtId);
  if (!item) return Promise.reject(new Error('Unknown clip art'));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="360" height="360">${item.svgBody(
    fillColor,
    strokeColor
  )}</svg>`;
  const blobUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return loadStudioImage(blobUrl).then((img) => {
    const c = document.createElement('canvas');
    c.width = 360;
    c.height = 360;
    const ctx = c.getContext('2d');
    ctx?.drawImage(img, 0, 0, 360, 360);
    processedLogoCache.set(key, c);
    return c;
  });
}

function getLogoCanvas(imageUrl: string, removeWhiteBg: boolean): Promise<HTMLCanvasElement> {
  const key = `logo::${imageUrl.slice(0, 80)}::${imageUrl.length}::${removeWhiteBg ? 1 : 0}`;
  const cached = processedLogoCache.get(key);
  if (cached) return Promise.resolve(cached);

  return loadStudioImage(imageUrl).then((img) => {
    const maxDim = 640;
    const ratio = img.width / Math.max(1, img.height);
    const w = ratio >= 1 ? maxDim : Math.max(1, Math.round(maxDim * ratio));
    const h = ratio >= 1 ? Math.max(1, Math.round(maxDim / ratio)) : maxDim;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: removeWhiteBg });
    if (!ctx) return c;
    ctx.drawImage(img, 0, 0, w, h);

    if (removeWhiteBg) {
      try {
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        // Soft white/off-white background knock-out for uploaded JPEGs
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          const mn = Math.min(r, g, b);
          const mx = Math.max(r, g, b);
          const sat = mx - mn;
          if (mn > 228 && sat < 24) {
            d[i + 3] = 0;
          } else if (mn > 205 && sat < 20) {
            d[i + 3] = Math.round(d[i + 3] * ((228 - mn) / 23));
          }
        }
        ctx.putImageData(imgData, 0, 0);
      } catch {
        // tainted canvas safety fallback
      }
    }

    processedLogoCache.set(key, c);
    return c;
  });
}

function drawCurvedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontPx: number,
  fontFamily: string,
  fillColor: string,
  strokeColor: string,
  strokeWidth: number,
  letterSpacing: number,
  curveAmount: number
) {
  ctx.font = `800 ${fontPx}px "${fontFamily}", "Outfit", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * letterSpacing;

  if (Math.abs(curveAmount) < 4) {
    let cursorX = -totalWidth / 2;
    for (let i = 0; i < chars.length; i++) {
      const cx = cursorX + widths[i] / 2;
      if (strokeWidth > 0) {
        ctx.lineWidth = strokeWidth * (fontPx / 32);
        ctx.strokeStyle = strokeColor;
        ctx.strokeText(chars[i], cx, 0);
      }
      ctx.fillStyle = fillColor;
      ctx.fillText(chars[i], cx, 0);
      cursorX += widths[i] + letterSpacing;
    }
    return;
  }

  // Real arched athletic varsity lettering along a smooth circular arc
  const sign = curveAmount >= 0 ? 1 : -1;
  const strength = Math.abs(curveAmount) / 100; // 0.04..1
  const radius = Math.max(totalWidth * 0.56, (totalWidth * 1.45) / Math.max(0.18, strength));
  const totalAngle = totalWidth / radius;
  let angleCursor = -totalAngle / 2;

  for (let i = 0; i < chars.length; i++) {
    const advance = widths[i] + (i < chars.length - 1 ? letterSpacing : 0);
    const charCenterAngle = angleCursor + (widths[i] / 2) / radius;
    const x = radius * Math.sin(charCenterAngle);
    const y = sign * (radius * (1 - Math.cos(charCenterAngle)) - (totalAngle * radius * 0.08));

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sign * charCenterAngle);
    if (strokeWidth > 0) {
      ctx.lineWidth = strokeWidth * (fontPx / 32);
      ctx.strokeStyle = strokeColor;
      ctx.strokeText(chars[i], 0, 0);
    }
    ctx.fillStyle = fillColor;
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();

    angleCursor += advance / radius;
  }
}

export interface RenderViewOptions {
  view: StudioViewDef;
  partColors: Record<string, string>;
  overlays: StudioOverlay[];
  /** Optional subtle highlight color glow for hovered part id */
  highlightedPartId?: string | null;
  /** Optional transparent background for PNG export (default light studio grey) */
  backgroundColor?: string | null;
  /** Draw subtle print zone guide during drag/selection */
  showGuide?: boolean;
  /** Selected overlay id to draw crisp selection box & resize handle (skipped during export!) */
  selectedOverlayId?: string | null;
}

export interface OverlayBoundingBox {
  id: string;
  cx: number;
  cy: number;
  w: number;
  h: number;
  rotation: number;
}

export function estimateOverlayBox(ov: StudioOverlay): OverlayBoundingBox {
  const cx = ov.x * STAGE_PX;
  const cy = ov.y * STAGE_PX;
  const w = Math.max(28, ov.scale * STAGE_PX);
  let h = w;
  if (ov.kind === 'logo') {
    const ratio = ov.aspectRatio && ov.aspectRatio > 0.1 ? ov.aspectRatio : 1;
    h = Math.max(24, w / ratio);
  } else if (ov.kind === 'text') {
    const textLen = Math.max(2, (ov.text ?? 'TEAM').length);
    h = Math.max(36, (w / Math.max(2.4, textLen * 0.56)) * 1.45);
  }
  return { id: ov.id, cx, cy, w, h, rotation: ov.rotation };
}

// Reusable scratch offscreen canvases for 60fps smooth redraws
let tintScratch: HTMLCanvasElement | null = null;
let garmentScratch: HTMLCanvasElement | null = null;
let shadeScratch: HTMLCanvasElement | null = null;

function ensureScratch() {
  if (!tintScratch) {
    tintScratch = document.createElement('canvas');
    tintScratch.width = STAGE_PX;
    tintScratch.height = STAGE_PX;
  }
  if (!garmentScratch) {
    garmentScratch = document.createElement('canvas');
    garmentScratch.width = STAGE_PX;
    garmentScratch.height = STAGE_PX;
  }
  if (!shadeScratch) {
    shadeScratch = document.createElement('canvas');
    shadeScratch.width = STAGE_PX;
    shadeScratch.height = STAGE_PX;
  }
  return { tintScratch, garmentScratch, shadeScratch };
}

export async function renderStudioView(
  ctx: CanvasRenderingContext2D,
  options: RenderViewOptions
): Promise<OverlayBoundingBox[]> {
  const {
    view,
    partColors,
    overlays,
    highlightedPartId,
    backgroundColor = null,
    showGuide = false,
    selectedOverlayId = null,
  } = options;

  const { tintScratch: tintC, garmentScratch: garmC, shadeScratch: shdC } = ensureScratch();
  const tintCtx = tintC.getContext('2d')!;
  const garmCtx = garmC.getContext('2d')!;
  const shdCtx = shdC.getContext('2d')!;

  // Preload all masks, shading & optional master silhouette in parallel
  const [shadeImg, silImg, ...partImgs] = await Promise.all([
    loadStudioImage(view.shadeUrl),
    view.silhouetteUrl ? loadStudioImage(view.silhouetteUrl) : Promise.resolve(null),
    ...view.parts.map((pid) => loadStudioImage(view.partUrls[pid])),
  ]);

  // 1) Composite flat colored parts onto garmC (underlap-bleed masks guarantee zero seam gaps!)
  garmCtx.globalCompositeOperation = 'source-over';
  garmCtx.clearRect(0, 0, STAGE_PX, STAGE_PX);

  for (let i = 0; i < view.parts.length; i++) {
    const pid = view.parts[i];
    const maskImg = partImgs[i];
    const hex = partColors[pid] ?? '#182644';

    tintCtx.globalCompositeOperation = 'source-over';
    tintCtx.clearRect(0, 0, STAGE_PX, STAGE_PX);
    tintCtx.drawImage(maskImg, 0, 0, STAGE_PX, STAGE_PX);
    tintCtx.globalCompositeOperation = 'source-in';
    tintCtx.fillStyle = hex;
    tintCtx.fillRect(0, 0, STAGE_PX, STAGE_PX);

    // Subtle luminous highlight when hovering a part name in the right panel
    if (highlightedPartId === pid) {
      tintCtx.fillStyle = 'rgba(225, 29, 36, 0.22)';
      tintCtx.fillRect(0, 0, STAGE_PX, STAGE_PX);
    }

    garmCtx.drawImage(tintC, 0, 0);
  }

  // Clamp cleanly to exact master silhouette when provided (razor-sharp outer edge, zero bleed)
  if (silImg) {
    garmCtx.globalCompositeOperation = 'destination-in';
    garmCtx.drawImage(silImg, 0, 0, STAGE_PX, STAGE_PX);
    garmCtx.globalCompositeOperation = 'source-over';
  }

  // 2) Multiply photorealistic per-part shading strictly inside garment silhouette!
  shdCtx.globalCompositeOperation = 'source-over';
  shdCtx.clearRect(0, 0, STAGE_PX, STAGE_PX);
  shdCtx.drawImage(garmC, 0, 0);
  shdCtx.globalCompositeOperation = 'multiply';
  shdCtx.drawImage(shadeImg, 0, 0, STAGE_PX, STAGE_PX);
  // Restore exact crisp alpha so outside stays 100% transparent
  shdCtx.globalCompositeOperation = 'destination-in';
  shdCtx.drawImage(silImg ?? garmC, 0, 0, STAGE_PX, STAGE_PX);

  // 3) Paint final canvas
  ctx.save();
  ctx.clearRect(0, 0, STAGE_PX, STAGE_PX);

  if (backgroundColor) {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, STAGE_PX, STAGE_PX);
  }

  // Grounded soft ambient studio drop shadow beneath garment
  ctx.save();
  ctx.shadowColor = 'rgba(15, 16, 18, 0.16)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 16;
  ctx.drawImage(shdC, 0, 0);
  ctx.restore();

  // Optional smart print-zone guide when dragging
  if (showGuide) {
    const z = view.printZone;
    ctx.save();
    ctx.strokeStyle = 'rgba(225, 29, 36, 0.52)';
    ctx.lineWidth = 1.75;
    ctx.setLineDash([7, 6]);
    ctx.strokeRect(z.x * STAGE_PX, z.y * STAGE_PX, z.w * STAGE_PX, z.h * STAGE_PX);
    // Center X hairline
    ctx.beginPath();
    ctx.moveTo(STAGE_PX / 2, z.y * STAGE_PX - 12);
    ctx.lineTo(STAGE_PX / 2, (z.y + z.h) * STAGE_PX + 12);
    ctx.stroke();
    ctx.restore();
  }

  // 4) Render logos, clip art, and lettering clipped cleanly to garment silhouette!
  const activeOverlays = overlays.filter((o) => o.viewId === view.id && o.visible);
  const boxes: OverlayBoundingBox[] = [];

  // Draw overlays onto an intermediate canvas, clipped lightly to garment bounds so artwork hugs the apparel realistically
  const overlayLayer = tintC;
  const oCtx = tintCtx;
  oCtx.globalCompositeOperation = 'source-over';
  oCtx.clearRect(0, 0, STAGE_PX, STAGE_PX);

  for (const ov of activeOverlays) {
    const box = estimateOverlayBox(ov);
    boxes.push(box);

    oCtx.save();
    oCtx.translate(box.cx, box.cy);
    oCtx.rotate((ov.rotation * Math.PI) / 180);
    oCtx.scale(ov.flipX ? -1 : 1, 1);
    oCtx.globalAlpha = ov.opacity;

    if (ov.kind === 'logo' && ov.imageUrl) {
      try {
        const lc = await getLogoCanvas(ov.imageUrl, Boolean(ov.removeWhiteBg));
        oCtx.drawImage(lc, -box.w / 2, -box.h / 2, box.w, box.h);
      } catch {
        // skip broken logo
      }
    } else if (ov.kind === 'clipart' && ov.clipArtId) {
      try {
        const cc = await getClipArtCanvas(
          ov.clipArtId,
          ov.fillColor ?? '#e11d24',
          ov.strokeColor ?? '#ffffff'
        );
        oCtx.drawImage(cc, -box.w / 2, -box.h / 2, box.w, box.h);
      } catch {
        // skip
      }
    } else if (ov.kind === 'text') {
      const displayStr = ov.uppercase ? (ov.text ?? 'TEAM').toUpperCase() : ov.text ?? 'TEAM';
      const fontPx = Math.max(16, Math.round(box.h * 0.72));
      drawCurvedText(
        oCtx,
        displayStr,
        fontPx,
        ov.fontFamily ?? 'Outfit',
        ov.textColor ?? '#ffffff',
        ov.textStrokeColor ?? '#0f1012',
        ov.textStrokeWidth ?? 2,
        ov.letterSpacing ?? 2,
        ov.curveAmount ?? 0
      );
    }

    oCtx.restore();
  }

  // Blend subtle garment fabric sheen over artwork (keeps prints integrated into wool/cotton folds!)
  if (activeOverlays.length > 0) {
    oCtx.globalCompositeOperation = 'destination-in';
    oCtx.drawImage(garmC, 0, 0);
    oCtx.globalCompositeOperation = 'source-over';
    ctx.drawImage(overlayLayer, 0, 0);

    // Subtle fabric fold multiply pass over artwork at low alpha for studio realism
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.24;
    ctx.drawImage(shadeImg, 0, 0, STAGE_PX, STAGE_PX);
    ctx.restore();
  }

  // 5) Draw interactive selection frame on active overlay (only in editor mode, never in exported PNG)
  if (selectedOverlayId) {
    const selBox = boxes.find((b) => b.id === selectedOverlayId);
    if (selBox) {
      ctx.save();
      ctx.translate(selBox.cx, selBox.cy);
      ctx.rotate((selBox.rotation * Math.PI) / 180);
      ctx.strokeStyle = '#e11d24';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(-selBox.w / 2 - 4, -selBox.h / 2 - 4, selBox.w + 8, selBox.h + 8);
      ctx.setLineDash([]);

      // Bottom-right crisp resize handle
      const hx = selBox.w / 2 + 4;
      const hy = selBox.h / 2 + 4;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e11d24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(hx, hy, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
  return boxes;
}

/** Exports a single-view PNG data URL cleanly with no selection boxes or guides */
export async function exportViewPngDataUrl(
  view: StudioViewDef,
  partColors: Record<string, string>,
  overlays: StudioOverlay[],
  backgroundColor: string | null = '#f3f2f0'
): Promise<string> {
  const c = document.createElement('canvas');
  c.width = STAGE_PX;
  c.height = STAGE_PX;
  const ctx = c.getContext('2d')!;
  await renderStudioView(ctx, {
    view,
    partColors,
    overlays,
    backgroundColor,
    showGuide: false,
    selectedOverlayId: null,
  });
  return c.toDataURL('image/png');
}

/** Exports a combined showroom Proof Sheet PNG showing ALL views side-by-side */
export async function exportAllViewsProofSheet(
  product: StudioProductDef,
  partColors: Record<string, string>,
  overlays: StudioOverlay[]
): Promise<string> {
  const count = product.views.length;
  const tile = 600;
  const pad = 28;
  const headerH = 96;
  const cols = count === 4 ? 2 : 2;
  const rows = Math.ceil(count / cols);
  const w = cols * tile + (cols + 1) * pad;
  const h = headerH + rows * (tile + 40) + (rows + 1) * pad;

  const sheet = document.createElement('canvas');
  sheet.width = w;
  sheet.height = h;
  const sCtx = sheet.getContext('2d')!;

  sCtx.fillStyle = '#f3f2f0';
  sCtx.fillRect(0, 0, w, h);

  // Clean header bar
  sCtx.fillStyle = '#0f1012';
  sCtx.fillRect(0, 0, w, headerH);
  sCtx.fillStyle = '#ffffff';
  sCtx.font = '800 30px "Outfit", sans-serif';
  sCtx.fillText(product.name.toUpperCase(), pad, 44);
  sCtx.fillStyle = '#d4d4d8';
  sCtx.font = '500 16px "Plus Jakarta Sans", sans-serif';
  const summary = product.parts
    .map((p) => `${p.label}: ${(partColors[p.id] ?? p.defaultColor).toUpperCase()}`)
    .slice(0, 4)
    .join('  ·  ');
  sCtx.fillText(summary, pad, 74);

  const tmp = document.createElement('canvas');
  tmp.width = STAGE_PX;
  tmp.height = STAGE_PX;
  const tCtx = tmp.getContext('2d')!;

  for (let i = 0; i < count; i++) {
    const view = product.views[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = pad + col * (tile + pad);
    const y = headerH + pad + row * (tile + 40 + pad);

    sCtx.fillStyle = '#ffffff';
    sCtx.fillRect(x, y, tile, tile);

    await renderStudioView(tCtx, {
      view,
      partColors,
      overlays,
      backgroundColor: '#ffffff',
      showGuide: false,
      selectedOverlayId: null,
    });
    sCtx.drawImage(tmp, x, y, tile, tile);

    sCtx.fillStyle = '#0f1012';
    sCtx.font = '700 16px "Outfit", sans-serif';
    sCtx.fillText(view.label.toUpperCase(), x + 6, y + tile + 26);
  }

  return sheet.toDataURL('image/png');
}
