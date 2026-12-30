import { SITE_BRAND } from '../data/brandConfig';

let cachedLogoPromise: Promise<HTMLImageElement> | null = null;

function loadWatermarkLogo(): Promise<HTMLImageElement> {
  if (cachedLogoPromise) return cachedLogoPromise;
  cachedLogoPromise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      cachedLogoPromise = null;
      reject(err);
    };
    img.src = SITE_BRAND.logoLightUrl;
  });
  return cachedLogoPromise;
}

/**
 * Draws a subtle diagonal Custom Apparel logo watermark across a canvas.
 * Tuned to stay visibly branded while never overpowering garment folds,
 * colors, or customer artwork.
 */
export async function drawWatermarkOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opacity = 0.13
): Promise<void> {
  let logo: HTMLImageElement;
  try {
    logo = await loadWatermarkLogo();
  } catch {
    return;
  }

  const ratio = logo.naturalWidth / Math.max(1, logo.naturalHeight);
  const logoW = Math.max(110, Math.round(width * 0.24));
  const logoH = Math.round(logoW / ratio);
  const stepX = Math.round(logoW * 1.65);
  const stepY = Math.round(logoH * 2.55);

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = opacity;
  ctx.translate(width / 2, height / 2);
  ctx.rotate((-24 * Math.PI) / 180);

  const diag = Math.hypot(width, height) * 0.72;
  let rowIndex = 0;
  for (let y = -diag; y <= diag; y += stepY) {
    const xOffset = rowIndex % 2 === 0 ? 0 : Math.round(stepX / 2);
    for (let x = -diag; x <= diag; x += stepX) {
      ctx.drawImage(logo, x + xOffset - logoW / 2, y - logoH / 2, logoW, logoH);
    }
    rowIndex++;
  }

  ctx.restore();
}
