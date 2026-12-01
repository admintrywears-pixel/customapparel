import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ApparelProduct,
  MainCategory,
  SubCategory,
  SwatchColor,
  getColorForItem,
} from '../data/catalog';

export type VfxThemeKind =
  | 'orbital'
  | 'filmstrip'
  | 'coverflow'
  | 'velocity'
  | 'prism'
  | 'stadium';

interface CategoryVfxChapterProps {
  category: MainCategory;
  subCategories: SubCategory[];
  products: ApparelProduct[]; // Always 5 items
  theme: VfxThemeKind;
  floatIndex: number; // Continuous 0.0 .. 4.0 from chapter scroll
  activeIndex: number; // Discrete 0 .. 4
  scrollProgress: number; // 0 .. 1
  thumbnails: Record<string, string>;
  selectedColors: Record<string, SwatchColor>;
  onStepSlide: (targetIdx: number) => void;
  onSelectColorForProduct: (product: ApparelProduct, swatch: SwatchColor) => void;
  onOpenProduct: (product: ApparelProduct) => void;
  registerRef: (el: HTMLElement | null) => void;
  hidden?: boolean;
}

export function CategoryVfxChapter({
  category,
  subCategories,
  products,
  theme,
  floatIndex,
  activeIndex,
  scrollProgress,
  thumbnails,
  selectedColors,
  onStepSlide,
  onSelectColorForProduct,
  onOpenProduct,
  registerRef,
  hidden = false,
}: CategoryVfxChapterProps) {
  const activeProduct = products[activeIndex] ?? products[0];
  const activeColor =
    selectedColors[activeProduct.id] ??
    getColorForItem(activeProduct, activeProduct.defaultColorId);

  const getThumb = (p: ApparelProduct) => {
    const c = selectedColors[p.id] ?? getColorForItem(p, p.defaultColorId);
    return thumbnails[`${p.id}::${c.id}`];
  };

  const isDarkTheme =
    theme === 'orbital' ||
    theme === 'coverflow' ||
    theme === 'velocity' ||
    theme === 'stadium';

  // Jump to first product matching a clicked Sub-Category
  const handleJumpToSubCategory = (sub: SubCategory) => {
    const foundIdx = products.findIndex((p) => p.subCategoryId === sub.id);
    onStepSlide(foundIdx >= 0 ? foundIdx : 0);
  };

  // Theme-specific outer backdrop & accent colors
  const backdropClass =
    theme === 'orbital'
      ? 'bg-[#090a0d] text-white'
      : theme === 'filmstrip'
      ? 'bg-[#efeeec] text-[#0f1012]'
      : theme === 'coverflow'
      ? 'bg-[#0f1012] text-white'
      : theme === 'velocity'
      ? 'bg-gradient-to-br from-[#170608] via-[#6e0b11] to-[#0f1012] text-white'
      : theme === 'prism'
      ? 'bg-gradient-to-b from-[#deddd9] to-[#f4f3f0] text-[#0f1012]'
      : 'bg-[#060709] text-white';

  // Render the 5-product interactive VFX visual stage tailored to each category
  const renderVfxStage = () => {
    // ----------------------------------------------------------
    // VFX 01: 3D ORBITAL DEPTH TUNNEL (Outerwear & Jackets)
    // ----------------------------------------------------------
    if (theme === 'orbital') {
      return (
        <div className="relative flex h-full w-full items-center justify-center perspective-[1400px]">
          {/* Perspective Crimson Floor Grid */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-[-10%] h-[55%] opacity-40"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(225,29,36,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(225,29,36,0.35) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
              transform: `perspective(600px) rotateX(68deg) translateY(${scrollProgress * 60}px)`,
            }}
            aria-hidden="true"
          />

          {/* Giant counter-sliding watermark */}
          <div
            className="pointer-events-none absolute inset-x-0 top-[22%] flex justify-center whitespace-nowrap font-display text-[clamp(4.5rem,14vw,11.5rem)] font-extrabold tracking-tighter text-white/[0.045]"
            style={{
              transform: `translate3d(${(0.5 - scrollProgress) * 220}px, 0, 0)`,
            }}
            aria-hidden="true"
          >
            OUTERWEAR DIVISION
          </div>

          {products.map((product, idx) => {
            const delta = idx - floatIndex;
            const absD = Math.abs(delta);
            const tx = delta * 255;
            const tz = -absD * 220;
            const ry = delta * -24;
            const scale = Math.max(0.58, 1 - absD * 0.16);
            const opacity = Math.max(0.15, 1 - absD * 0.34);
            const zIndex = Math.round(50 - absD * 10);
            const thumb = getThumb(product);
            const isActive = idx === activeIndex;

            return (
              <button
                key={`${product.id}-orb-${idx}`}
                type="button"
                onClick={() => (isActive ? onOpenProduct(product) : onStepSlide(idx))}
                style={{
                  transform: `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                }}
                className={`group absolute flex w-[230px] sm:w-[270px] flex-col items-center rounded-2xl border p-5 transition-[border-color,box-shadow] duration-200 cursor-pointer ${
                  isActive
                    ? 'border-[#e11d24] bg-zinc-900/95 shadow-[0_0_55px_rgba(225,29,36,0.28)]'
                    : 'border-white/12 bg-zinc-900/70 hover:border-white/35'
                }`}
              >
                <div className="flex h-[200px] sm:h-[235px] w-full items-center justify-center rounded-xl bg-white/95 p-3">
                  {thumb && (
                    <img
                      src={thumb}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_14px_20px_rgba(0,0,0,0.22)]"
                    />
                  )}
                </div>
                <div className="mt-3 w-full text-left">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span>{product.fit}</span>
                    <span className="font-bold text-[#e11d24] tabular-nums">
                      0{idx + 1} / 05
                    </span>
                  </div>
                  <p className="mt-1 truncate font-display text-sm font-extrabold text-white">
                    {product.name}
                  </p>
                  <p className="mt-0.5 text-xs font-bold tabular-nums text-zinc-300">
                    ${product.price} · {product.moq}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      );
    }

    // ----------------------------------------------------------
    // VFX 02: KINETIC DIAGONAL FILMSTRIP + PARALLAX RIBBONS (Hoodies)
    // ----------------------------------------------------------
    if (theme === 'filmstrip') {
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
          {/* Dual counter-scrolling typographic ribbons */}
          <div
            className="pointer-events-none absolute top-[18%] whitespace-nowrap font-display text-[clamp(3.8rem,10vw,8.5rem)] font-extrabold tracking-tight text-[#0f1012]/[0.06]"
            style={{
              transform: `translate3d(${(0.5 - scrollProgress) * 320}px, 0, 0)`,
            }}
            aria-hidden="true"
          >
            440 GSM HEAVY FLEECE · FRENCH TERRY · CUSTOM APPAREL
          </div>
          <div
            className="pointer-events-none absolute bottom-[14%] whitespace-nowrap font-display text-[clamp(3.8rem,10vw,8.5rem)] font-extrabold tracking-tight text-[#e11d24]/[0.08]"
            style={{
              transform: `translate3d(${(scrollProgress - 0.5) * 320}px, 0, 0)`,
            }}
            aria-hidden="true"
          >
            CARGO HOODIES · FULL-ZIP · CREWNECKS · SHERPA
          </div>

          {/* Diagonal angled filmstrip rail */}
          {products.map((product, idx) => {
            const delta = idx - floatIndex;
            const absD = Math.abs(delta);
            const tx = delta * 290;
            const ty = delta * -44; // Diagonal slope!
            const rotZ = delta * -3.5;
            const scale = Math.max(0.72, 1.04 - absD * 0.16);
            const opacity = Math.max(0.22, 1 - absD * 0.30);
            const zIndex = Math.round(50 - absD * 10);
            const thumb = getThumb(product);
            const isActive = idx === activeIndex;

            return (
              <button
                key={`${product.id}-film-${idx}`}
                type="button"
                onClick={() => (isActive ? onOpenProduct(product) : onStepSlide(idx))}
                style={{
                  transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rotZ}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                }}
                className={`group absolute flex w-[235px] sm:w-[275px] flex-col items-center rounded-2xl border p-5 transition-shadow duration-200 cursor-pointer ${
                  isActive
                    ? 'border-[#0f1012] bg-white shadow-[0_26px_60px_rgba(15,16,18,0.16)]'
                    : 'border-[#0f1012]/12 bg-white/85 hover:border-[#e11d24]'
                }`}
              >
                <div className="flex w-full items-center justify-between text-[11px] font-bold">
                  <span className="text-[#e11d24] tabular-nums">#{String(idx + 1).padStart(2, '0')}</span>
                  <span className="text-zinc-500">{product.fit}</span>
                </div>
                <div className="my-3 flex h-[195px] sm:h-[230px] w-full items-center justify-center">
                  {thumb && (
                    <img
                      src={thumb}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_14px_22px_rgba(15,16,18,0.14)]"
                    />
                  )}
                </div>
                <div className="w-full text-left border-t border-zinc-200 pt-2.5">
                  <p className="truncate font-display text-sm font-extrabold text-[#0f1012]">
                    {product.name}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-600 tabular-nums">
                    ${product.price} · {product.fabricSpec}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      );
    }

    // ----------------------------------------------------------
    // VFX 03: 3D COVERFLOW FLIP DECK (T-Shirts & Casual Wear)
    // ----------------------------------------------------------
    if (theme === 'coverflow') {
      return (
        <div className="relative flex h-full w-full items-center justify-center perspective-[1500px]">
          {/* Crisp high-contrast crimson spotlight band */}
          <div
            className="pointer-events-none absolute h-[280px] w-[280px] sm:h-[360px] sm:w-[360px] rounded-full bg-[#e11d24]/20 blur-[90px]"
            style={{
              transform: `scale(${0.9 + Math.sin(scrollProgress * Math.PI) * 0.25})`,
            }}
            aria-hidden="true"
          />

          {products.map((product, idx) => {
            const delta = idx - floatIndex;
            const absD = Math.abs(delta);
            const clamped = Math.max(-1, Math.min(1, delta));
            const tx = delta * 210 + clamped * 55;
            const ry = clamped * -46;
            const rz = clamped * 4;
            const tz = -absD * 130;
            const scale = Math.max(0.68, 1.06 - absD * 0.17);
            const opacity = Math.max(0.18, 1 - absD * 0.28);
            const zIndex = Math.round(60 - absD * 10);
            const thumb = getThumb(product);
            const isActive = idx === activeIndex;

            return (
              <button
                key={`${product.id}-cf-${idx}`}
                type="button"
                onClick={() => (isActive ? onOpenProduct(product) : onStepSlide(idx))}
                style={{
                  transform: `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                }}
                className={`group absolute flex w-[235px] sm:w-[280px] flex-col items-center rounded-2xl border p-5 cursor-pointer ${
                  isActive
                    ? 'border-[#e11d24] bg-white text-[#0f1012] shadow-[0_28px_70px_rgba(225,29,36,0.30)]'
                    : 'border-white/15 bg-zinc-900/90 text-white hover:border-white/40'
                }`}
              >
                <div
                  className={`flex h-[200px] sm:h-[235px] w-full items-center justify-center rounded-xl p-3 ${
                    isActive ? 'bg-[#f4f3f0]' : 'bg-white/95'
                  }`}
                >
                  {thumb && (
                    <img
                      src={thumb}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_14px_20px_rgba(15,16,18,0.16)]"
                    />
                  )}
                </div>
                <div className="mt-3 w-full text-left">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={isActive ? 'text-zinc-500' : 'text-zinc-400'}>
                      {product.fit} · {product.moq}
                    </span>
                    <span className="font-bold text-[#e11d24] tabular-nums">
                      ${product.price}
                    </span>
                  </div>
                  <p className="mt-1 truncate font-display text-sm font-extrabold">
                    {product.name}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      );
    }

    // ----------------------------------------------------------
    // VFX 04: DIAGONAL VELOCITY VECTOR & SHOCKWAVE (Performance Sportswear)
    // ----------------------------------------------------------
    if (theme === 'velocity') {
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
          {/* Skewed kinetic speed stripes tied to scroll */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-32deg, transparent, transparent 34px, rgba(255,255,255,0.22) 34px, rgba(255,255,255,0.22) 36px)',
              transform: `translate3d(${(scrollProgress - 0.5) * 180}px, ${(0.5 - scrollProgress) * 90}px, 0)`,
            }}
            aria-hidden="true"
          />

          {/* Scroll-driven concentric velocity rings behind center garment */}
          <div
            className="pointer-events-none absolute h-[340px] w-[340px] rounded-full border border-white/20"
            style={{
              transform: `scale(${0.85 + (scrollProgress * 2.5 % 0.45)})`,
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute h-[470px] w-[470px] rounded-full border border-[#e11d24]/45"
            style={{
              transform: `scale(${1.08 - (scrollProgress * 2.5 % 0.28)})`,
            }}
            aria-hidden="true"
          />

          {products.map((product, idx) => {
            const delta = idx - floatIndex;
            const absD = Math.abs(delta);
            const tx = delta * 240;
            const ty = delta * 78; // Steep athletic launch vector
            const skewX = delta * -6;
            const scale = Math.max(0.65, 1.08 - absD * 0.20);
            const opacity = Math.max(0.14, 1 - absD * 0.36);
            const zIndex = Math.round(50 - absD * 10);
            const thumb = getThumb(product);
            const isActive = idx === activeIndex;

            return (
              <button
                key={`${product.id}-vel-${idx}`}
                type="button"
                onClick={() => (isActive ? onOpenProduct(product) : onStepSlide(idx))}
                style={{
                  transform: `translate3d(${tx}px, ${ty}px, 0) skewX(${skewX}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                }}
                className={`group absolute flex w-[235px] sm:w-[275px] flex-col items-center rounded-2xl border p-5 cursor-pointer ${
                  isActive
                    ? 'border-white bg-[#0f1012]/95 shadow-[0_24px_65px_rgba(0,0,0,0.45)]'
                    : 'border-white/20 bg-black/55 hover:border-white/55'
                }`}
              >
                <div className="flex h-[200px] sm:h-[235px] w-full items-center justify-center rounded-xl bg-white p-3">
                  {thumb && (
                    <img
                      src={thumb}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_14px_22px_rgba(15,16,18,0.18)]"
                    />
                  )}
                </div>
                <div className="mt-3 w-full text-left">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span>{product.fit}</span>
                    <span className="font-bold text-[#e11d24] tabular-nums">
                      ${product.price}
                    </span>
                  </div>
                  <p className="mt-1 truncate font-display text-sm font-extrabold text-white">
                    {product.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                    {product.fabricSpec}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      );
    }

    // ----------------------------------------------------------
    // VFX 05: ARCHITECTURAL VERTICAL SHUTTER WIPE & GLASS PRISM (Fitness)
    // ----------------------------------------------------------
    if (theme === 'prism') {
      const localFrac = floatIndex - Math.floor(floatIndex);
      const nextIdx = Math.min(products.length - 1, Math.floor(floatIndex) + 1);
      const baseIdx = Math.floor(floatIndex);
      const baseProd = products[baseIdx] ?? products[0];
      const nextProd = products[nextIdx] ?? products[0];
      const baseThumb = getThumb(baseProd);
      const nextThumb = getThumb(nextProd);
      const wipePct = Math.round(localFrac * 100);
      const tiltX = (localFrac - 0.5) * 10;

      return (
        <div className="relative flex h-full w-full max-w-6xl items-center justify-center gap-8 px-4">
          {/* Left: Vertical Architectural 5-Slot Selector Stack */}
          <div className="hidden lg:flex flex-col gap-2.5 w-[280px] shrink-0">
            {products.map((p, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={`${p.id}-prism-list-${idx}`}
                  type="button"
                  onClick={() => onStepSlide(idx)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#e11d24] bg-[#0f1012] text-white translate-x-2 shadow-lg'
                      : 'border-[#0f1012]/12 bg-white/80 text-[#0f1012] hover:bg-white'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-extrabold">{p.name}</p>
                    <p className={`text-[11px] ${active ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      {p.fit} · {p.moq}
                    </p>
                  </div>
                  <span className="font-display text-xs font-extrabold text-[#e11d24] tabular-nums shrink-0">
                    ${p.price}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Center: Tilting Glass Prism Frame with Scroll-Scrubbed Shutter Wipe */}
          <div
            onClick={() => onOpenProduct(activeProduct)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenProduct(activeProduct);
              }
            }}
            style={{
              transform: `perspective(1200px) rotateX(${tiltX}deg)`,
            }}
            className="group relative flex h-[370px] sm:h-[420px] w-full max-w-[400px] flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-[#0f1012] bg-white p-6 shadow-[0_30px_70px_rgba(15,16,18,0.16)] cursor-pointer"
          >
            <div className="relative h-[260px] sm:h-[300px] w-full flex items-center justify-center">
              {baseThumb && (
                <img
                  src={baseThumb}
                  alt={baseProd.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain drop-shadow-[0_14px_22px_rgba(15,16,18,0.12)]"
                />
              )}
              {nextIdx !== baseIdx && nextThumb && (
                <img
                  src={nextThumb}
                  alt={nextProd.name}
                  referrerPolicy="no-referrer"
                  style={{ clipPath: `inset(0 0 ${100 - wipePct}% 0)` }}
                  className="absolute inset-0 h-full w-full object-contain bg-white drop-shadow-[0_14px_22px_rgba(15,16,18,0.12)]"
                />
              )}

              {/* Scroll-scrubbed Crimson shutter bar */}
              {nextIdx !== baseIdx && localFrac > 0.02 && localFrac < 0.98 && (
                <div
                  className="pointer-events-none absolute inset-x-4 h-[3px] bg-[#e11d24] shadow-[0_0_16px_rgba(225,29,36,0.9)]"
                  style={{ top: `${wipePct}%` }}
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="mt-3 flex w-full items-center justify-between border-t border-zinc-200 pt-3 text-left">
              <div className="min-w-0">
                <p className="truncate font-display text-base font-extrabold text-[#0f1012]">
                  {activeProduct.name}
                </p>
                <p className="text-xs text-zinc-500">
                  {activeProduct.fit} · {activeProduct.fabricSpec}
                </p>
              </div>
              <span className="font-display text-lg font-extrabold text-[#e11d24] tabular-nums shrink-0">
                ${activeProduct.price}
              </span>
            </div>
          </div>
        </div>
      );
    }

    // ----------------------------------------------------------
    // VFX 06: 360° ARENA SPOTLIGHT ORBIT (Team Uniforms)
    // ----------------------------------------------------------
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden perspective-[1400px]">
        {/* Dual overhead volumetric arena light cones */}
        <div
          className="pointer-events-none absolute -top-24 left-1/4 h-[520px] w-[260px] -rotate-12 bg-gradient-to-b from-white/14 via-white/4 to-transparent blur-xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-24 right-1/4 h-[520px] w-[260px] rotate-12 bg-gradient-to-b from-[#e11d24]/25 via-[#e11d24]/5 to-transparent blur-xl"
          aria-hidden="true"
        />

        {products.map((product, idx) => {
          const angle = ((idx - floatIndex) * Math.PI) / 2.6;
          const tx = Math.sin(angle) * 340;
          const tz = (Math.cos(angle) - 1) * 240;
          const ty = (1 - Math.cos(angle)) * 28;
          const scale = Math.max(0.58, 0.72 + Math.cos(angle) * 0.32);
          const opacity = Math.max(0.18, 0.35 + Math.cos(angle) * 0.65);
          const zIndex = Math.round(50 + Math.cos(angle) * 30);
          const thumb = getThumb(product);
          const isActive = idx === activeIndex;

          return (
            <button
              key={`${product.id}-arena-${idx}`}
              type="button"
              onClick={() => (isActive ? onOpenProduct(product) : onStepSlide(idx))}
              style={{
                transform: `translate3d(${tx}px, ${ty}px, ${tz}px) scale(${scale})`,
                opacity,
                zIndex,
              }}
              className={`group absolute flex w-[230px] sm:w-[270px] flex-col items-center rounded-2xl border p-5 cursor-pointer ${
                isActive
                  ? 'border-[#e11d24] bg-zinc-900 shadow-[0_0_70px_rgba(225,29,36,0.34)]'
                  : 'border-white/12 bg-zinc-950/85 hover:border-white/40'
              }`}
            >
              <div className="flex h-[200px] sm:h-[235px] w-full items-center justify-center rounded-xl bg-white p-3">
                {thumb && (
                  <img
                    src={thumb}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_14px_22px_rgba(0,0,0,0.22)]"
                  />
                )}
              </div>
              <div className="mt-3 w-full text-left">
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>{product.fit}</span>
                  <span className="font-bold text-[#e11d24] tabular-nums">
                    ${product.price}
                  </span>
                </div>
                <p className="mt-1 truncate font-display text-sm font-extrabold text-white">
                  {product.name}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-400">{product.moq}</p>
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <article
      id={`division-${category.id}`}
      ref={registerRef}
      aria-hidden={hidden || undefined}
      aria-label={`${category.name} scroll VFX gallery`}
      className={`relative h-[360vh] w-full select-none ${hidden ? 'hidden' : ''}`}
    >
      <div
        className={`sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden pt-[124px] pb-5 px-5 sm:px-8 ${backdropClass}`}
      >
        {/* Top Row inside Stage: Division Title + Sub-Categories Interactive Strip */}
        <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#e11d24]">
              Division {category.indexLabel} · 5 Showcase Styles
            </p>
            <h3 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
              {category.name}
            </h3>
          </div>

          {/* Sub-Categories Switcher inside this Division */}
          <div className="flex flex-wrap items-center gap-1.5">
            {subCategories.map((sub) => {
              const isSubActive = activeProduct.subCategoryId === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleJumpToSubCategory(sub)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isSubActive
                      ? 'bg-[#e11d24] text-white'
                      : isDarkTheme
                      ? 'border border-white/15 bg-white/10 text-zinc-200 hover:bg-white/20'
                      : 'border border-[#0f1012]/15 bg-white/85 text-[#0f1012] hover:bg-white'
                  }`}
                >
                  {sub.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Center VFX Stage (Each category has its own distinct VFX scroll animation) */}
        <div className="relative z-20 flex flex-1 items-center justify-center min-h-0">
          {renderVfxStage()}
        </div>

        {/* Bottom Interactive Controls: 5-Slide Counter + Color Swatches + Inspect CTA */}
        <div className="relative z-30 mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-current/10 px-4 py-2.5 bg-white/95 text-[#0f1012] shadow-[0_12px_36px_rgba(15,16,18,0.16)]">
          {/* Step arrows + 5 Product Dots */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onStepSlide(Math.max(0, activeIndex - 1))}
              aria-label="Previous item in division"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0f1012]/15 text-[#0f1012] hover:bg-[#0f1012] hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {products.map((p, idx) => (
                <button
                  key={`${p.id}-dot-${idx}`}
                  type="button"
                  onClick={() => onStepSlide(idx)}
                  aria-label={`View ${p.name}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex
                      ? 'w-7 bg-[#e11d24]'
                      : 'w-2 bg-zinc-300 hover:bg-zinc-500'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => onStepSlide(Math.min(products.length - 1, activeIndex + 1))}
              aria-label="Next item in division"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0f1012]/15 text-[#0f1012] hover:bg-[#e11d24] hover:text-white hover:border-[#e11d24] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <span className="ml-1 text-xs font-bold tabular-nums text-[#0f1012]">
              0{activeIndex + 1} / 05
            </span>
          </div>

          {/* Active Product Color Swatches */}
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-500 mr-1 truncate max-w-[140px]">
              {activeProduct.name}
            </span>
            {activeProduct.colors.map((swatch) => {
              const selected = swatch.id === activeColor.id;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  aria-label={swatch.name}
                  title={swatch.name}
                  onClick={() => onSelectColorForProduct(activeProduct, swatch)}
                  className={`h-4 w-4 rounded-full cursor-pointer transition-transform ${
                    selected
                      ? 'scale-110 ring-2 ring-[#e11d24] ring-offset-1 ring-offset-white'
                      : 'border border-black/20 hover:scale-110'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>

          {/* Open Detail Modal CTA */}
          <button
            type="button"
            onClick={() => onOpenProduct(activeProduct)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#e11d24] px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#c0141b] cursor-pointer"
          >
            <span>Open Product · ${activeProduct.price}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
