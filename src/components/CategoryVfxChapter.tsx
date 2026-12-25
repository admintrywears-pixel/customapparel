import { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  Paintbrush,
  Plus,
} from 'lucide-react';
import {
  ApparelProduct,
  FITNESS_TRYON_SETS,
  FitnessTryOnSet,
  MainCategory,
  SubCategoryShowcaseItem,
  SwatchColor,
  getColorForItem,
  getProductById,
  getProductsForSubCategory,
} from '../data/catalog';
import { formatUnitPrice } from '../utils/pricingEngine';

export type VfxThemeKind =
  | 'orbital'
  | 'filmstrip'
  | 'coverflow'
  | 'velocity'
  | 'prism';

interface CategoryVfxChapterProps {
  category: MainCategory;
  subItems: SubCategoryShowcaseItem[];
  totalCategoryCount: number;
  theme: VfxThemeKind;
  scrollProgress: number; // 0 .. 1 continuous smooth scroll within this category chapter
  thumbnails: Record<string, string>;
  selectedColors: Record<string, SwatchColor>;
  onFocusSubIndex: (subIdx: number) => void;
  onOpenFullCategory: (mainCategoryId: string, subCategoryId?: string) => void;
  onOpenProduct: (product: ApparelProduct) => void;
  onCustomizeProduct: (product: ApparelProduct) => void;
  registerRef: (el: HTMLElement | null) => void;
}

interface StageContextProps {
  category: MainCategory;
  subItems: SubCategoryShowcaseItem[];
  totalCategoryCount: number;
  scrollProgress: number;
  thumbnails: Record<string, string>;
  selectedColors: Record<string, SwatchColor>;
  onFocusSubIndex: (subIdx: number) => void;
  onOpenFullCategory: (mainCategoryId: string, subCategoryId?: string) => void;
  onOpenProduct: (product: ApparelProduct) => void;
  onCustomizeProduct: (product: ApparelProduct) => void;
}

function getThumbForProduct(
  product: ApparelProduct,
  thumbnails: Record<string, string>,
  selectedColors: Record<string, SwatchColor>
) {
  const color =
    selectedColors[product.id] ?? getColorForItem(product, product.defaultColorId);
  return {
    color,
    src: thumbnails[`${product.id}::${color.id}`] || product.productCrop.sheetUrl,
  };
}

/* ============================================================================
   01. JACKETS — DARK STEEL 3D ORBITAL ATELIER
   Frameless giant jackets orbiting on metallic pedestals above a 3D grid floor
============================================================================ */
function JacketsOrbitalStage({
  category,
  subItems,
  totalCategoryCount,
  scrollProgress,
  thumbnails,
  selectedColors,
  onFocusSubIndex,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
}: StageContextProps) {
  const maxIdx = Math.max(0, subItems.length - 1);
  const floatIndex = scrollProgress * maxIdx;
  const activeIdx = Math.min(maxIdx, Math.max(0, Math.round(floatIndex)));
  const activeEntry = subItems[activeIdx] ?? subItems[0];
  if (!activeEntry) return null;

  return (
    <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#090a0d] text-white pt-[118px] sm:pt-[124px] lg:pt-[126px] pb-3 sm:pb-5 px-3.5 sm:px-8 lg:px-10">
      {/* 3D Perspective Red Grid Floor */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[-14%] h-[58%] opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(225,29,36,0.42) 1px, transparent 1px), linear-gradient(to bottom, rgba(225,29,36,0.42) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          transform: `perspective(680px) rotateX(68deg) translate3d(0, ${scrollProgress * 110}px, 0)`,
        }}
        aria-hidden="true"
      />
      {/* Rotating Precision Orbital Ring */}
      <div
        className="pointer-events-none absolute left-1/2 top-[53%] h-[250px] w-[250px] sm:h-[420px] sm:w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#e11d24]/30"
        style={{
          transform: `translate(-50%, -50%) rotate(${scrollProgress * 140}deg)`,
        }}
        aria-hidden="true"
      />

      {/* Top Architectural Header */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-2 sm:gap-4 border-b border-white/10 pb-2.5 sm:pb-3.5">
        <div className="min-w-0">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#e11d24] truncate">
            01 · Outerwear Atelier · {subItems.length} Silhouettes
          </p>
          <h3 className="mt-0.5 font-display text-xl sm:text-4xl font-extrabold tracking-tight text-white">
            {category.name}
          </h3>
        </div>

        {/* Sub-category selector segmented strip (single-line horizontal scroll on mobile) */}
        <div className="flex w-full sm:w-auto flex-nowrap sm:flex-wrap items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-white/[0.06] p-1">
          {subItems.map((entry, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={entry.subCategory.id}
                type="button"
                onClick={() => onFocusSubIndex(idx)}
                className={`rounded-md px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#e11d24] text-white'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {entry.subCategory.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Center Frameless 3D Orbital Garment Carousel */}
      <div className="relative z-20 flex flex-1 items-center justify-center min-h-0 perspective-[1600px]">
        <button
          type="button"
          onClick={() => onFocusSubIndex(Math.max(0, activeIdx - 1))}
          disabled={activeIdx === 0}
          aria-label="Previous jacket silhouette"
          className="absolute left-0 sm:left-3 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white hover:bg-[#e11d24] hover:border-[#e11d24] disabled:opacity-25 transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => onFocusSubIndex(Math.min(maxIdx, activeIdx + 1))}
          disabled={activeIdx === maxIdx}
          aria-label="Next jacket silhouette"
          className="absolute right-0 sm:right-3 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white hover:bg-[#e11d24] hover:border-[#e11d24] disabled:opacity-25 transition-colors cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="relative flex h-[280px] sm:h-[420px] w-full items-center justify-center [transform-style:preserve-3d]">
          {subItems.map((entry, idx) => {
            const d = idx - floatIndex;
            const absD = Math.abs(d);
            if (absD > 2.85) return null;
            const angle = d * 0.56;
            const x = Math.sin(angle) * 510;
            const z = (Math.cos(angle) - 1) * 320;
            const y = absD * 16;
            const rotateY = d * -22;
            const scale = Math.max(0.68, 1.04 - absD * 0.14);
            const opacity = absD > 2.2 ? Math.max(0, 1 - (absD - 2.2) / 0.65) : 1;
            const brightness = Math.max(0.7, 1 - absD * 0.12);
            const isCentered = idx === activeIdx;
            const { src } = getThumbForProduct(entry.product, thumbnails, selectedColors);

            return (
              <div
                key={entry.subCategory.id}
                style={{
                  transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  filter: `brightness(${brightness})`,
                  zIndex: 30 - Math.round(absD * 6),
                }}
                className="absolute flex flex-col items-center will-change-transform"
              >
                {/* Solid Full-Background Editorial Studio Plate (zero white edge, zero ghosting) */}
                <button
                  type="button"
                  onClick={() =>
                    isCentered ? onOpenProduct(entry.product) : onFocusSubIndex(idx)
                  }
                  aria-label={
                    isCentered
                      ? `Open ${entry.product.name}`
                      : `Focus ${entry.subCategory.name}`
                  }
                  className={`group relative flex h-[250px] sm:h-[330px] w-[210px] sm:w-[285px] flex-col justify-between overflow-hidden rounded-2xl border bg-[radial-gradient(circle_at_50%_34%,#ffffff_0%,#f5f3ee_66%,#e6e2d9_100%)] p-3 sm:p-3.5 text-left transition-shadow duration-300 cursor-pointer [backface-visibility:hidden] focus:outline-none ${
                    isCentered
                      ? 'border-white/70 shadow-[0_32px_75px_rgba(0,0,0,0.78),0_0_48px_rgba(225,29,36,0.28)]'
                      : 'border-white/20 shadow-[0_22px_50px_rgba(0,0,0,0.62)]'
                  }`}
                >
                  {/* Top Micro Index Strip */}
                  <div className="flex w-full items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.16em]">
                    <span className="font-mono text-[#e11d24] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate text-zinc-500">
                      {entry.subCategory.name}
                    </span>
                  </div>

                  {/* Seamless Studio Product Frame */}
                  <div className="relative my-1.5 flex flex-1 w-full items-center justify-center overflow-hidden min-h-0">
                    <img
                      src={src}
                      alt={`${entry.subCategory.name} — ${entry.product.name}`}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="h-full w-full object-contain p-1 transition-transform duration-300 group-hover:scale-105 select-none"
                    />
                  </div>

                  {/* Bottom Subtle Studio Accent Line */}
                  <div className="flex w-full items-center justify-between border-t border-black/10 pt-2">
                    <p className="truncate font-display text-xs sm:text-sm font-extrabold text-[#0f1012]">
                      {entry.product.name}
                    </p>
                    <span
                      className={`ml-2 h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                        isCentered ? 'bg-[#e11d24]' : 'bg-black/20'
                      }`}
                    />
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Clean Spec & Action Bar */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2 sm:gap-3 border-t border-white/10 pt-2.5 sm:pt-3.5">
        <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs text-zinc-400 min-w-0">
          <span className="font-mono font-bold text-white tabular-nums shrink-0">
            {String(activeIdx + 1).padStart(2, '0')} / {String(subItems.length).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-zinc-200 font-semibold truncate">{activeEntry.product.fabricSpec}</span>
          <span aria-hidden="true">·</span>
          <span className="font-bold text-white tabular-nums shrink-0">
            {formatUnitPrice(activeEntry.product.price)}
          </span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">{activeEntry.product.moq}</span>
        </div>

        <div className="flex w-full sm:w-auto items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => onOpenProduct(activeEntry.product)}
            className="rounded-lg border border-white/25 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white hover:bg-white hover:text-[#0f1012] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open
          </button>
          <button
            type="button"
            onClick={() => onCustomizeProduct(activeEntry.product)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Paintbrush className="h-3.5 w-3.5 text-[#e11d24]" />
            <span>Customize</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenFullCategory(category.id, 'all')}
            className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg bg-[#e11d24] px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-bold text-white hover:bg-[#c0141b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>All ({totalCategoryCount})</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   02. CASUAL WEAR — SWISS EDITORIAL ARCHWAY & INDEX SPLIT STAGE
   Left: Interactive 9-Sub-Category Typographic Index · Right: Archway Lookbook Track
============================================================================ */
function CasualLookbookStage({
  category,
  subItems,
  totalCategoryCount,
  scrollProgress,
  thumbnails,
  selectedColors,
  onFocusSubIndex,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
}: StageContextProps) {
  const maxIdx = Math.max(0, subItems.length - 1);
  const floatIndex = scrollProgress * maxIdx;
  const activeIdx = Math.min(maxIdx, Math.max(0, Math.round(floatIndex)));
  const activeEntry = subItems[activeIdx] ?? subItems[0];
  if (!activeEntry) return null;

  return (
    <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#f2f0ec] text-[#0f1012] pt-[118px] sm:pt-[124px] lg:pt-[126px] pb-3 sm:pb-5 px-3.5 sm:px-8 lg:px-10">
      {/* Top Editorial Header */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl items-end justify-between gap-2 sm:gap-4 border-b border-black/10 pb-2.5 sm:pb-3">
        <div className="min-w-0">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#e11d24] truncate">
            02 · Everyday Essentials · {subItems.length} Categories
          </p>
          <h3 className="mt-0.5 font-display text-xl sm:text-4xl font-extrabold tracking-tight">
            {category.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => onOpenFullCategory(category.id, 'all')}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0f1012] px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-bold text-white hover:bg-[#e11d24] transition-colors whitespace-nowrap cursor-pointer"
        >
          <span className="sm:hidden">All ({totalCategoryCount})</span>
          <span className="hidden sm:inline">Open Full Category ({totalCategoryCount})</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Main Split Editorial Workspace */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 py-4 lg:grid-cols-12 min-h-0 items-center">
        {/* RIGHT COLUMN (4 cols): All 9 Casual Sub-Categories Editorial Index */}
        <div className="hidden lg:flex lg:col-span-4 lg:order-2 flex-col divide-y divide-black/10 border-y border-black/10">
          {subItems.map((entry, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={entry.subCategory.id}
                type="button"
                onClick={() => onFocusSubIndex(idx)}
                className={`group flex items-center justify-between py-2 px-2 text-left transition-colors cursor-pointer ${
                  active ? 'bg-white' : 'hover:bg-white/60'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono text-xs font-bold tabular-nums ${
                      active ? 'text-[#e11d24]' : 'text-zinc-400'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`truncate font-display text-sm font-bold ${
                      active ? 'text-[#0f1012]' : 'text-zinc-600 group-hover:text-[#0f1012]'
                    }`}
                  >
                    {entry.subCategory.name}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* LEFT COLUMN (8 cols): Kinetic Archway Lookbook Wave (Scrolls Left -> Right) */}
        <div className="relative lg:col-span-8 lg:order-1 flex h-[285px] sm:h-[430px] items-center justify-center overflow-hidden">
          <button
            type="button"
            onClick={() => onFocusSubIndex(Math.max(0, activeIdx - 1))}
            disabled={activeIdx === 0}
            aria-label="Previous casual category"
            className="lg:hidden absolute left-0.5 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-black/15 bg-white/92 text-[#0f1012] disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onFocusSubIndex(Math.min(maxIdx, activeIdx + 1))}
            disabled={activeIdx === maxIdx}
            aria-label="Next casual category"
            className="lg:hidden absolute right-0.5 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-black/15 bg-white/92 text-[#0f1012] disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          {subItems.map((entry, idx) => {
            const d = idx - floatIndex;
            const absD = Math.abs(d);
            if (absD > 2.65) return null;

            const x = -d * 248;
            const y = Math.sin(-d * 1.1) * 28;
            const rotate = -d * 3.2;
            const scale = Math.max(0.74, 1.03 - absD * 0.13);
            const opacity = absD > 2.0 ? Math.max(0, 1 - (absD - 2.0) / 0.65) : 1;
            const brightness = Math.max(0.84, 1 - absD * 0.08);
            const isCentered = idx === activeIdx;
            const { src } = getThumbForProduct(entry.product, thumbnails, selectedColors);

            // Alternating archway silhouette (graceful arch curve without pinching narrow cards)
            const frameShape =
              idx % 2 === 0
                ? 'rounded-t-[105px] sm:rounded-t-[148px] rounded-b-2xl'
                : 'rounded-2xl';

            return (
              <div
                key={entry.subCategory.id}
                style={{
                  transform: `translate3d(${x}px, ${y}px, 0) rotate(${rotate}deg) scale(${scale})`,
                  opacity,
                  filter: `brightness(${brightness})`,
                  zIndex: 30 - Math.round(absD * 6),
                }}
                className="absolute flex flex-col items-center will-change-transform"
              >
                <button
                  type="button"
                  onClick={() =>
                    isCentered ? onOpenProduct(entry.product) : onFocusSubIndex(idx)
                  }
                  className={`group relative flex h-[250px] sm:h-[325px] w-[205px] sm:w-[270px] flex-col items-center justify-between overflow-hidden border bg-[radial-gradient(circle_at_50%_34%,#ffffff_0%,#f5f3ee_66%,#e6e2d9_100%)] pt-5 pb-3.5 px-3.5 sm:pt-7 sm:pb-5 sm:px-5 transition-shadow cursor-pointer ${frameShape} ${
                    isCentered
                      ? 'border-[#0f1012]/30 shadow-[0_28px_60px_rgba(15,16,18,0.18)]'
                      : 'border-black/10 shadow-md'
                  }`}
                >
                  <span className="font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.2em] text-[#e11d24] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <div className="my-1.5 sm:my-2 flex flex-1 w-full items-center justify-center min-h-0">
                    <img
                      src={src}
                      alt={`${entry.subCategory.name} — ${entry.product.name}`}
                      referrerPolicy="no-referrer"
                      className="h-full max-h-[195px] w-full object-contain transition-transform duration-300 group-hover:scale-105 select-none"
                    />
                  </div>

                  <div className="w-full text-center">
                    <p className="truncate font-display text-sm font-extrabold text-[#0f1012]">
                      {entry.product.name}
                    </p>
                    <p className="text-xs text-zinc-500 tabular-nums">
                      {entry.totalSubCount}{' '}
                      {entry.totalSubCount === 1 ? 'style' : 'styles'}
                    </p>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls for Active Casual Item */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2 sm:gap-3 border-t border-black/10 pt-2.5 sm:pt-3">
        <div className="flex items-center gap-2 text-[11px] sm:text-xs text-zinc-600 min-w-0">
          <span className="font-bold text-[#0f1012] shrink-0">{activeEntry.subCategory.name}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{activeEntry.product.fabricSpec}</span>
        </div>

        <div className="flex w-full sm:w-auto items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => onOpenProduct(activeEntry.product)}
            className="rounded-lg border border-black/20 bg-white px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-[#0f1012] hover:bg-[#0f1012] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open
          </button>
          <button
            type="button"
            onClick={() => onCustomizeProduct(activeEntry.product)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f1012] px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white hover:bg-[#e11d24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Paintbrush className="h-3.5 w-3.5" />
            <span>Customize</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenFullCategory(category.id, activeEntry.subCategory.id)}
            className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1 rounded-lg bg-[#e11d24] px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white hover:bg-[#c0141b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Browse {activeEntry.subCategory.name}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   03. FITNESS APPAREL — 13-LOOK SCROLL-DRIVEN WOMEN MODEL TRY-ON STUDIO
   Center: Standing women fitness model changing 10 Bra + Legging sets
   & 3 Full-Dye Sublimation Top + Legging sets on scroll
============================================================================ */
function FitnessMonolithStage({
  category,
  totalCategoryCount,
  scrollProgress,
  thumbnails,
  selectedColors,
  onFocusSubIndex,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
}: StageContextProps) {
  const leftSets = FITNESS_TRYON_SETS.slice(0, 7);
  const rightSets = FITNESS_TRYON_SETS.slice(7, 13);
  const maxIdx = Math.max(0, FITNESS_TRYON_SETS.length - 1);
  const floatIndex = scrollProgress * maxIdx;
  const activeIdx = Math.min(maxIdx, Math.max(0, Math.round(floatIndex)));
  const activeSet = FITNESS_TRYON_SETS[activeIdx] ?? FITNESS_TRYON_SETS[0];
  const activeTop = getProductById(activeSet.braId);
  const activeLegging = getProductById(activeSet.leggingId);
  const fmtIdx = (n: number) => String(n).padStart(2, '0');

  const renderLookList = (
    sets: FitnessTryOnSet[],
    title: string,
    subCatId: string,
    startIndex: number
  ) => (
    <div className="hidden lg:flex lg:col-span-4 flex-col gap-1.5 min-h-0">
      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#e11d24]">
          {title} ({sets.length})
        </span>
        <button
          type="button"
          onClick={() => onOpenFullCategory(category.id, subCatId)}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-300 hover:text-white transition-colors cursor-pointer"
        >
          <span>View All</span>
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <div className="flex flex-col gap-1">
        {sets.map((setItem, idx) => {
          const globalIdx = startIndex + idx;
          const isCurrent = globalIdx === activeIdx;
          const isSub = Boolean(setItem.isSublimation);
          const top = getProductById(setItem.braId);
          const leg = getProductById(setItem.leggingId);
          const topSrc = top ? getThumbForProduct(top, thumbnails, selectedColors).src : '';
          const legSrc = leg ? getThumbForProduct(leg, thumbnails, selectedColors).src : '';
          const primaryProduct = isSub ? (top ?? leg) : (leg ?? top);
          const setPrice = (top?.price ?? 0) + (leg?.price ?? 0);

          return (
            <div
              key={setItem.id}
              className={`group flex items-center gap-2 rounded-xl border px-2 py-1.5 transition-all ${
                isCurrent
                  ? isSub
                    ? 'border-[#d4a017] bg-white/[0.09] shadow-[0_8px_24px_rgba(212,160,23,0.2)]'
                    : 'border-[#e11d24] bg-white/[0.08] shadow-[0_8px_24px_rgba(225,29,36,0.18)]'
                  : isSub
                  ? 'border-[#d4a017]/30 bg-[#d4a017]/[0.04] opacity-85 hover:opacity-100 hover:border-[#d4a017]/60'
                  : 'border-white/10 bg-white/[0.02] opacity-75 hover:opacity-100 hover:border-white/25'
              }`}
            >
              <button
                type="button"
                onClick={() => onFocusSubIndex(globalIdx)}
                className="flex h-10 shrink-0 items-center gap-0.5 rounded-lg bg-[radial-gradient(circle_at_50%_40%,#ffffff_0%,#f2efe8_100%)] px-1 py-0.5 cursor-pointer"
                aria-label={`Try on ${setItem.label}`}
              >
                {topSrc && (
                  <img
                    src={topSrc}
                    alt={top?.name ?? 'Gym top'}
                    referrerPolicy="no-referrer"
                    className="h-8 w-7 object-contain"
                  />
                )}
                {legSrc && (
                  <img
                    src={legSrc}
                    alt={leg?.name ?? 'Gym leggings'}
                    referrerPolicy="no-referrer"
                    className="h-8 w-6 object-contain"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => onFocusSubIndex(globalIdx)}
                className="min-w-0 flex-1 text-left cursor-pointer"
              >
                <p
                  className={`truncate font-display text-[11.5px] font-bold leading-tight ${
                    isCurrent ? 'text-white' : isSub ? 'text-[#f5c542]' : 'text-zinc-200'
                  }`}
                >
                  {setItem.label.replace(/^Look \d+ · /, '')}
                </p>
                <p className="truncate text-[10px] text-zinc-400">
                  <span className={`font-bold tabular-nums ${isSub ? 'text-[#f5c542]' : 'text-white'}`}>
                    {formatUnitPrice(setPrice)}
                  </span>{' '}
                  set · {isSub ? 'Sublimation Top' : leg?.fabricSpec.split(' ').slice(0, 2).join(' ') ?? 'Gym Knit'}
                </p>
              </button>

              {primaryProduct && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(primaryProduct)}
                    className="rounded-md border border-white/20 px-2 py-1 text-[10px] font-bold text-white hover:bg-white hover:text-[#0f1012] transition-colors cursor-pointer"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => onCustomizeProduct(primaryProduct)}
                    title={`Customize ${primaryProduct.name}`}
                    aria-label={`Customize ${primaryProduct.name}`}
                    className="flex h-6 w-6 items-center justify-center rounded-md bg-[#e11d24] text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
                  >
                    <Paintbrush className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#111215] text-white pt-[116px] sm:pt-[122px] lg:pt-[124px] pb-3 sm:pb-4 px-3.5 sm:px-8 lg:px-10">
      {/* Header */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-2 sm:gap-3 border-b border-white/10 pb-2 sm:pb-2.5">
        <div className="min-w-0">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#e11d24] truncate">
            03 · Scroll Try-On · 10 Bra Sets &amp; 3 Sublimation Tops
          </p>
          <h3 className="mt-0.5 font-display text-xl sm:text-4xl font-extrabold tracking-tight">
            {category.name}
          </h3>
        </div>

        <div className="flex w-full sm:w-auto items-center gap-2 min-w-0">
          <div className="flex flex-1 sm:flex-initial flex-nowrap items-center gap-0.5 overflow-x-auto no-scrollbar rounded-lg bg-white/[0.06] p-1">
            {FITNESS_TRYON_SETS.map((setItem, idx) => (
              <button
                key={setItem.id}
                type="button"
                title={setItem.label}
                onClick={() => onFocusSubIndex(idx)}
                className={`rounded-md px-1.5 sm:px-2 py-1 text-[10px] font-bold transition-colors shrink-0 cursor-pointer tabular-nums ${
                  activeIdx === idx
                    ? setItem.isSublimation
                      ? 'bg-[#d4a017] text-[#0f1012]'
                      : 'bg-[#e11d24] text-white'
                    : setItem.isSublimation
                    ? 'text-[#f5c542] hover:bg-[#d4a017]/20'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {fmtIdx(idx + 1)}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onOpenFullCategory(category.id, 'all')}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#e11d24] px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white hover:bg-[#c0141b] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5" />
            <span className="sm:hidden">({totalCategoryCount})</span>
            <span className="hidden sm:inline">Open Full Category ({totalCategoryCount})</span>
          </button>
        </div>
      </div>

      {/* Main 3-Column Try-On Arena */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-4 sm:gap-5 py-2 lg:grid-cols-12 min-h-0 items-center">
        {/* Left: Looks 01–07 */}
        {renderLookList(leftSets, 'Gym Sets 01–07', 'sports-bras', 0)}

        {/* Center: Standing Athletic Woman Model (10 Bra Sets + 3 Sublimation Tops) */}
        <div className="relative lg:col-span-4 flex h-full min-h-[210px] max-h-[540px] flex-col items-center justify-center">
          {/* Warm Studio Spotlight Halo behind Standing Model */}
          <div
            className={`pointer-events-none absolute top-1/2 left-1/2 h-[330px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[85px] transition-colors duration-300 ${
              activeSet.isSublimation ? 'bg-[#d4a017]/25' : 'bg-[#e11d24]/20'
            }`}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute bottom-3 h-8 w-44 rounded-full bg-white/15 blur-xl"
            aria-hidden="true"
          />

          {/* Prev/Next Touch Controls */}
          <button
            type="button"
            onClick={() => onFocusSubIndex(Math.max(0, activeIdx - 1))}
            disabled={activeIdx === 0}
            aria-label="Previous gym look"
            className="absolute left-0 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:bg-[#e11d24] disabled:opacity-25 cursor-pointer lg:hidden"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onFocusSubIndex(Math.min(maxIdx, activeIdx + 1))}
            disabled={activeIdx === maxIdx}
            aria-label="Next gym look"
            className="absolute right-0 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:bg-[#e11d24] disabled:opacity-25 cursor-pointer lg:hidden"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* 13 Standing Women Models — Arched Studio Portrait Reel (intact sneakers, zero white edges) */}
          <div
            className={`relative h-full w-full max-w-[355px] flex-1 min-h-0 overflow-hidden rounded-t-[190px] rounded-b-3xl border bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#f5f3ee_66%,#e6e2d9_100%)] shadow-[0_32px_80px_rgba(0,0,0,0.7)] transition-colors ${
              activeSet.isSublimation ? 'border-[#d4a017]/55' : 'border-white/25'
            }`}
          >
            {FITNESS_TRYON_SETS.map((setItem, idx) => {
              const d = idx - floatIndex;
              if (Math.abs(d) > 1.05) return null;
              const xPct = d * 100;
              return (
                <div
                  key={setItem.id}
                  style={{
                    transform: `translate3d(${xPct}%, 0, 0)`,
                    zIndex: Math.abs(d) < 0.5 ? 20 : 10,
                  }}
                  className="pointer-events-none absolute inset-0 flex items-end justify-center bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#f5f3ee_66%,#e6e2d9_100%)] px-3 pt-4 pb-2 will-change-transform"
                >
                  <div
                    className="pointer-events-none absolute inset-x-10 bottom-3 h-5 rounded-full bg-black/10 blur-md"
                    aria-hidden="true"
                  />
                  <img
                    src={setItem.modelUrl}
                    alt={`${setItem.label} — ${setItem.subtitle}`}
                    referrerPolicy="no-referrer"
                    className="relative z-10 h-full w-full max-w-[325px] object-contain object-bottom select-none"
                  />
                </div>
              );
            })}
            <span
              className={`pointer-events-none absolute left-1/2 top-4 z-30 -translate-x-1/2 rounded-full px-3 py-0.5 font-mono text-[10px] font-bold tracking-[0.18em] tabular-nums whitespace-nowrap ${
                activeSet.isSublimation
                  ? 'bg-[#0f1012]/90 border border-[#d4a017]/60 text-[#f5c542]'
                  : 'bg-[#0f1012]/88 text-white'
              }`}
            >
              {fmtIdx(activeIdx + 1)} / {fmtIdx(FITNESS_TRYON_SETS.length)}
              {activeSet.isSublimation ? ' · SUBLIMATION' : ''}
            </span>
          </div>
        </div>

        {/* Right: Looks 08–10 + 3 Sublimation Tops (11–13) */}
        {renderLookList(rightSets, 'Sets 08–10 & Sublimation 11–13', 'sublimation-tops', 7)}
      </div>

      {/* Bottom Active Outfit Summary & Quick Actions (Mobile & Desktop) */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-2.5 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`font-mono font-bold tabular-nums ${
              activeSet.isSublimation ? 'text-[#f5c542]' : 'text-[#e11d24]'
            }`}
          >
            {fmtIdx(activeIdx + 1)} / {fmtIdx(FITNESS_TRYON_SETS.length)}
          </span>
          <span className="font-bold text-white truncate">{activeSet.label}</span>
          <span className="hidden sm:inline text-zinc-400 truncate">
            · {activeSet.subtitle}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {activeTop && (
            <button
              type="button"
              onClick={() => onOpenProduct(activeTop)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                activeSet.isSublimation
                  ? 'border-[#d4a017]/60 text-[#f5c542] hover:bg-[#d4a017] hover:text-[#0f1012]'
                  : 'border-white/25 text-white hover:bg-white hover:text-[#0f1012]'
              }`}
            >
              {activeSet.isSublimation ? 'Open Top' : 'Open Bra'}
            </button>
          )}
          {activeLegging && (
            <button
              type="button"
              onClick={() => onOpenProduct(activeLegging)}
              className="rounded-lg border border-white/25 px-3 py-1.5 text-xs font-bold text-white hover:bg-white hover:text-[#0f1012] transition-colors cursor-pointer"
            >
              Open Leggings
            </button>
          )}
          {(activeSet.isSublimation ? activeTop : activeLegging) && (
            <button
              type="button"
              onClick={() => onCustomizeProduct((activeSet.isSublimation ? activeTop : activeLegging)!)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#e11d24] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
            >
              <Paintbrush className="h-3.5 w-3.5" />
              <span>Customize</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   04. SPORTSWEAR — FULL-BLEED MATCH-DAY ARENA BROADCAST
   Each sport wipes in its own live stadium/arena photo with chamfered locker frame
   & bold scoreboard typography — completely distinct from every other section
============================================================================ */
interface SportArenaTheme {
  bgUrl: string;
  venue: string;
  leagueTag: string;
  accent: string;
  accentGlow: string;
  headlineNote: string;
}

const SPORT_ARENA_MAP: Record<string, SportArenaTheme> = {
  'sports-wear-suits': {
    bgUrl: '/assets/arenas/track_stadium.webp',
    venue: 'Olympic Running Track · Twilight Arena',
    leagueTag: 'TRACK & TRAINING',
    accent: '#ef4444',
    accentGlow: 'rgba(239, 68, 68, 0.35)',
    headlineNote: 'Warm-up poly-interlock suits built for speed & travel squads.',
  },
  'judo-suits': {
    bgUrl: '/assets/arenas/judo_dojo.webp',
    venue: 'Championship Tatami Dojo · Kyoto Hall',
    leagueTag: 'MARTIAL ARTS & GRAPPLING',
    accent: '#f59e0b',
    accentGlow: 'rgba(245, 158, 11, 0.35)',
    headlineNote: 'Heavyweight pearl-weave gis reinforced for tournament grip.',
  },
  'baseball-uniforms': {
    bgUrl: '/assets/arenas/baseball_diamond.webp',
    venue: 'Floodlit Night Diamond · Infield Deck',
    leagueTag: 'DIAMOND & BASEBALL',
    accent: '#38bdf8',
    accentGlow: 'rgba(56, 189, 248, 0.35)',
    headlineNote: 'Full-button raglan & piped jerseys engineered for night games.',
  },
  'basketball-uniforms': {
    bgUrl: '/assets/arenas/basketball_court.webp',
    venue: 'Pro Hardwood Arena · Center Court',
    leagueTag: 'HARDWOOD & HOOPS',
    accent: '#fb923c',
    accentGlow: 'rgba(251, 146, 60, 0.35)',
    headlineNote: 'Pinhole aero-mesh tanks & game shorts made for fast breaks.',
  },
  'soccer-sets': {
    bgUrl: '/assets/arenas/soccer_pitch.webp',
    venue: 'European Night Pitch · Touchline Lights',
    leagueTag: 'FOOTBALL & PITCH',
    accent: '#34d399',
    accentGlow: 'rgba(52, 211, 153, 0.35)',
    headlineNote: 'Sublimated dry-fit match kits ready for club crests & numbers.',
  },
};

const DEFAULT_ARENA: SportArenaTheme = SPORT_ARENA_MAP['soccer-sets'];

function SportswearStadiumStage({
  category,
  subItems,
  totalCategoryCount,
  scrollProgress,
  thumbnails,
  selectedColors,
  onFocusSubIndex,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
}: StageContextProps) {
  const [selectedKitBySub, setSelectedKitBySub] = useState<Record<string, string>>({});

  const maxIdx = Math.max(0, subItems.length - 1);
  const floatIndex = scrollProgress * maxIdx;
  const activeIdx = Math.min(maxIdx, Math.max(0, Math.round(floatIndex)));
  const activeEntry = subItems[activeIdx] ?? subItems[0];
  if (!activeEntry) return null;

  const activeArena = SPORT_ARENA_MAP[activeEntry.subCategory.id] ?? DEFAULT_ARENA;
  const activeSubKits = getProductsForSubCategory(activeEntry.subCategory.id);
  const activeKitOverrideId = selectedKitBySub[activeEntry.subCategory.id];
  const activeProduct =
    activeSubKits.find((p) => p.id === activeKitOverrideId) ?? activeEntry.product;

  return (
    <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#06070a] text-white pt-[116px] sm:pt-[122px] lg:pt-[124px] pb-3 sm:pb-4 px-3.5 sm:px-8 lg:px-10">
      {/* FULL-BLEED SPORT-SPECIFIC ARENA PHOTOGRAPH LAYERS (Diagonal Shutter Wipe on Scroll!) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {subItems.map((entry, idx) => {
          const arena = SPORT_ARENA_MAP[entry.subCategory.id] ?? DEFAULT_ARENA;
          const d = floatIndex - idx; // 0 when centered, >0 as we scroll past
          // Only render nearby layers for silky 60fps
          if (idx > Math.ceil(floatIndex) + 1 || idx < Math.floor(floatIndex) - 1) {
            return null;
          }
          // Current and previous layers sit under; next layer diagonal-wipes cleanly across!
          const isIncoming = d < 0 && d >= -1;
          const reveal = isIncoming ? Math.max(0, Math.min(1, 1 + d)) : 1;
          const edgeTop = (1 - reveal) * 116;
          const edgeBot = Math.max(0, edgeTop - 16);
          const zoom = 1.07 - Math.max(0, 1 - Math.abs(d)) * 0.05;
          const panX = Math.max(-1, Math.min(1, d)) * -24;

          return (
            <div
              key={entry.subCategory.id}
              style={{
                zIndex: idx,
                clipPath:
                  idx === 0 || !isIncoming
                    ? 'none'
                    : `polygon(${edgeTop}% 0%, 100% 0%, 100% 100%, ${edgeBot}% 100%)`,
              }}
              className="absolute inset-0 will-change-[clip-path]"
            >
              <img
                src={arena.bgUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center will-change-transform"
                style={{
                  transform: `translate3d(${panX}px, 0, 0) scale(${zoom})`,
                }}
              />
            </div>
          );
        })}

        {/* Dramatic Broadcast Vignette & Directional Readability Scrim */}
        <div
          className="absolute inset-0 z-10"
          style={{
            background:
              'linear-gradient(105deg, rgba(6,7,10,0.92) 0%, rgba(6,7,10,0.72) 44%, rgba(6,7,10,0.34) 76%, rgba(6,7,10,0.72) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 top-0 z-10 h-36"
          style={{
            background:
              'linear-gradient(to bottom, rgba(6,7,10,0.88) 0%, rgba(6,7,10,0) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 z-10 h-28"
          style={{
            background:
              'linear-gradient(to top, rgba(6,7,10,0.92) 0%, rgba(6,7,10,0) 100%)',
          }}
        />
      </div>

      {/* Top Match-Day Broadcast Channel Bar */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2 sm:gap-3 border-b border-white/20 pb-2 sm:pb-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <span
            className="inline-block h-5 sm:h-6 w-1.5 -skew-x-12 shrink-0"
            style={{ backgroundColor: activeArena.accent }}
          />
          <div className="min-w-0">
            <p className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-zinc-300 truncate">
              04 · Match-Day Broadcast · {category.name}
            </p>
            <p
              className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] truncate"
              style={{ color: activeArena.accent }}
            >
              {activeArena.venue}
            </p>
          </div>
        </div>

        {/* Angular Sport Channel Tabs (single-line horizontal scroll on mobile) */}
        <div className="flex w-full sm:w-auto flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 px-1">
          {subItems.map((entry, idx) => {
            const arena = SPORT_ARENA_MAP[entry.subCategory.id] ?? DEFAULT_ARENA;
            const isActive = idx === activeIdx;
            return (
              <button
                key={entry.subCategory.id}
                type="button"
                onClick={() => onFocusSubIndex(idx)}
                className={`relative shrink-0 px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer -skew-x-12 border ${
                  isActive
                    ? 'border-white bg-white text-[#090a0d] shadow-lg'
                    : 'border-white/20 bg-black/50 text-zinc-200 hover:bg-black/75 hover:border-white/45'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 skew-x-12">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: arena.accent }}
                  />
                  {entry.subCategory.name.replace(' Uniforms', '').replace(' Sets', '')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Asymmetric Broadcast Arena Workspace */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-2.5 sm:gap-6 py-2 sm:py-3 lg:grid-cols-12 min-h-0 items-center content-center">
        {/* Giant Rising Jersey Number Watermark Behind Text */}
        <div
          className="pointer-events-none absolute -left-4 top-1/2 -translate-y-1/2 font-display text-[130px] sm:text-[290px] font-black italic leading-none text-white/[0.06] select-none will-change-transform"
          style={{
            transform: `translate3d(${(floatIndex - activeIdx) * -60}px, -50%, 0)`,
          }}
          aria-hidden="true"
        >
          0{activeIdx + 1}
        </div>

        {/* LEFT (7 cols): Bold Sports Broadcast Scoreboard & Live Alternate Kit Picker */}
        <div className="relative z-10 order-2 lg:order-1 lg:col-span-7 flex flex-col justify-center gap-2 sm:gap-4 min-w-0">
          <div className="flex flex-col gap-0.5 sm:gap-1.5">
            <div className="flex items-center gap-2 sm:gap-3 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] sm:tracking-[0.22em]">
              <span style={{ color: activeArena.accent }}>
                {activeArena.leagueTag}
              </span>
              <span className="text-white/30">//</span>
              <span className="text-zinc-200 tabular-nums">
                {activeEntry.totalSubCount} {activeEntry.totalSubCount === 1 ? 'KIT' : 'KITS'}
              </span>
            </div>

            <h3 className="font-display text-2xl sm:text-5xl lg:text-6xl font-black uppercase italic leading-[0.94] tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
              {activeEntry.subCategory.name}
            </h3>

            <p className="hidden sm:block mt-1 max-w-xl text-sm sm:text-base font-medium text-zinc-200">
              {activeArena.headlineNote}
            </p>
          </div>

          {/* Hairline-Ruled Pro Telemetry / Spec Strip */}
          <div className="grid max-w-xl grid-cols-3 divide-x divide-white/20 border-y border-white/20 bg-black/45 backdrop-blur-sm">
            <div className="px-2 py-1.5 sm:px-3.5 sm:py-2.5 min-w-0">
              <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-zinc-400">
                Fit
              </p>
              <p className="mt-0.5 truncate font-display text-[11px] sm:text-sm font-extrabold text-white">
                {activeProduct.fit}
              </p>
            </div>
            <div className="px-2 py-1.5 sm:px-3.5 sm:py-2.5 min-w-0">
              <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-zinc-400">
                Fabric
              </p>
              <p className="mt-0.5 truncate font-display text-[11px] sm:text-sm font-extrabold text-zinc-100">
                {activeProduct.fabricSpec}
              </p>
            </div>
            <div className="px-2 py-1.5 sm:px-3.5 sm:py-2.5 min-w-0">
              <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-zinc-400">
                Rate
              </p>
              <p className="mt-0.5 truncate font-display text-[11px] sm:text-sm font-extrabold text-zinc-100 tabular-nums">
                {formatUnitPrice(activeProduct.price)} · {activeProduct.moq}
              </p>
            </div>
          </div>

          {/* Alternate Jerseys Selector Inside This Sport's Arena */}
          {activeSubKits.length > 1 && (
            <div className="flex flex-col gap-1 sm:gap-1.5">
              <span className="hidden sm:inline font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300">
                Switch Kit In This Sport
              </span>
              <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5">
                {activeSubKits.map((kit) => {
                  const isSel = kit.id === activeProduct.id;
                  const kitThumb = getThumbForProduct(kit, thumbnails, selectedColors).src;
                  return (
                    <button
                      key={kit.id}
                      type="button"
                      onClick={() =>
                        setSelectedKitBySub((prev) => ({
                          ...prev,
                          [activeEntry.subCategory.id]: kit.id,
                        }))
                      }
                      style={{
                        borderColor: isSel ? activeArena.accent : 'rgba(255,255,255,0.2)',
                      }}
                      className={`group flex shrink-0 items-center gap-1.5 sm:gap-2 border-2 bg-black/55 pr-2 sm:pr-3 pl-1 sm:pl-1.5 py-0.5 sm:py-1 backdrop-blur-sm transition-all cursor-pointer ${
                        isSel ? 'scale-[1.02] bg-black/80' : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center bg-[#f4f2ec] p-0.5 sm:p-1">
                        <img
                          src={kitThumb}
                          alt={kit.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain select-none"
                        />
                      </span>
                      <span className="text-left">
                        <span className="block max-w-[92px] sm:max-w-[120px] truncate text-[10px] sm:text-[11px] font-bold text-white">
                          {kit.name.split(' ').slice(0, 2).join(' ')}
                        </span>
                        <span className="hidden sm:block font-mono text-[10px] text-zinc-300">
                          {kit.fit}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-0.5 sm:pt-1">
            <button
              type="button"
              onClick={() => onOpenProduct(activeProduct)}
              className="-skew-x-12 border border-white/60 bg-black/45 px-3.5 sm:px-5 py-1.5 sm:py-2.5 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur-sm hover:bg-white hover:text-[#090a0d] transition-colors cursor-pointer"
            >
              <span className="inline-block skew-x-12">Specs</span>
            </button>
            <button
              type="button"
              onClick={() => onCustomizeProduct(activeProduct)}
              style={{ backgroundColor: activeArena.accent }}
              className="-skew-x-12 px-3.5 sm:px-5 py-1.5 sm:py-2.5 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-[#090a0d] hover:brightness-110 transition-all cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 skew-x-12">
                <Paintbrush className="h-3.5 w-3.5" />
                Add Logo
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenFullCategory(category.id, activeEntry.subCategory.id)
              }
              className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-1.5 sm:py-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-white underline underline-offset-4 hover:text-zinc-200 cursor-pointer"
            >
              <span>All {totalCategoryCount} Kits</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* RIGHT (5 cols): Sharp Chamfered-Corner Metallic Locker Showcase Box (Vertical Tunnel Drop!) */}
        <div className="relative z-10 order-1 lg:order-2 lg:col-span-5 flex h-[210px] sm:h-[340px] lg:h-[430px] items-center justify-center">
          {/* Sport-Tinted Ambient Halo Behind Locker Box */}
          <div
            className="pointer-events-none absolute inset-6 blur-[65px] transition-colors duration-300"
            style={{ backgroundColor: activeArena.accentGlow }}
            aria-hidden="true"
          />

          {/* Prev/Next Quick Controls */}
          <button
            type="button"
            onClick={() => onFocusSubIndex(Math.max(0, activeIdx - 1))}
            disabled={activeIdx === 0}
            aria-label="Previous sport"
            className="absolute -left-2 sm:left-0 z-30 flex h-9 w-9 items-center justify-center border border-white/35 bg-black/70 text-white hover:bg-white hover:text-[#090a0d] disabled:opacity-25 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onFocusSubIndex(Math.min(maxIdx, activeIdx + 1))}
            disabled={activeIdx === maxIdx}
            aria-label="Next sport"
            className="absolute -right-2 sm:right-0 z-30 flex h-9 w-9 items-center justify-center border border-white/35 bg-black/70 text-white hover:bg-white hover:text-[#090a0d] disabled:opacity-25 transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Angular Chamfered Jersey Drop Window (NOT rounded like other sections!) */}
          <div
            className="relative h-full w-full max-w-[360px] overflow-hidden border-2 bg-[radial-gradient(circle_at_50%_34%,#ffffff_0%,#f5f3ee_66%,#e6e2d9_100%)] shadow-[0_32px_90px_rgba(0,0,0,0.82)] transition-colors duration-300"
            style={{
              borderColor: activeArena.accent,
              clipPath:
                'polygon(24px 0, 100% 0, 100% calc(100% - 24px), calc(100% - 24px) 100%, 0 100%, 0 24px)',
            }}
          >
            {subItems.map((entry, idx) => {
              const d = idx - floatIndex;
              if (Math.abs(d) > 1.05) return null;
              const arena = SPORT_ARENA_MAP[entry.subCategory.id] ?? DEFAULT_ARENA;
              const overrideId = selectedKitBySub[entry.subCategory.id];
              const subKits = getProductsForSubCategory(entry.subCategory.id);
              const prod = subKits.find((p) => p.id === overrideId) ?? entry.product;
              const { src } = getThumbForProduct(prod, thumbnails, selectedColors);
              const yPct = d * 100;

              return (
                <button
                  key={entry.subCategory.id}
                  type="button"
                  onClick={() => onOpenProduct(prod)}
                  style={{
                    transform: `translate3d(0, ${yPct}%, 0)`,
                    zIndex: Math.abs(d) < 0.5 ? 20 : 10,
                  }}
                  aria-label={`Inspect ${prod.name}`}
                  className="group absolute inset-0 flex flex-col justify-between bg-[radial-gradient(circle_at_50%_34%,#ffffff_0%,#f5f3ee_66%,#e6e2d9_100%)] p-5 text-left will-change-transform cursor-pointer focus:outline-none"
                >
                  {/* Top Locker Tag Strip */}
                  <div className="flex w-full items-center justify-between border-b border-black/10 pb-2.5">
                    <span
                      className="px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-[0.18em] text-[#090a0d]"
                      style={{ backgroundColor: arena.accent }}
                    >
                      LOCKER 0{idx + 1}
                    </span>
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                      {entry.subCategory.name}
                    </span>
                  </div>

                  {/* Seamless Studio Kit Photo (zero white edges, zero halo) */}
                  <div className="my-2 flex flex-1 w-full items-center justify-center min-h-0">
                    <img
                      src={src}
                      alt={`${entry.subCategory.name} — ${prod.name}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain p-1 transition-transform duration-300 group-hover:scale-105 select-none"
                    />
                  </div>

                  {/* Bottom Pro Kit Nameplate */}
                  <div className="flex w-full items-end justify-between gap-2 border-t border-black/10 pt-2.5">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm sm:text-base font-black uppercase italic text-[#0f1012]">
                        {prod.name}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                        Click to inspect full specs
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Scoreboard Progress Ticker */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl items-center gap-4 border-t border-white/20 pt-2.5">
        <span
          className="font-mono text-xs font-black tracking-widest tabular-nums shrink-0"
          style={{ color: activeArena.accent }}
        >
          0{activeIdx + 1} / 0{subItems.length}
        </span>

        <div className="relative h-1.5 flex-1 overflow-hidden bg-white/15">
          <div
            className="h-full origin-left will-change-transform transition-colors duration-200"
            style={{
              backgroundColor: activeArena.accent,
              transform: `scaleX(${Math.max(0.08, scrollProgress)})`,
            }}
          />
        </div>

        <span className="hidden sm:inline font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300 shrink-0">
          Scroll to switch stadium &amp; kit
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
   05. READY TO SHIP — ARCHITECTURAL BLUEPRINT SCISSOR STAGE (3 RISING PAIRS)
   Light drafting grid · 6 unique jackets in 3 staggered upward-scrolling pairs
   As you scroll, Pair 01 glides up → Pair 02 rises up → Pair 03 rises up
============================================================================ */
function ReadyToShipDraftingStage({
  category,
  subItems,
  totalCategoryCount,
  scrollProgress,
  thumbnails,
  selectedColors,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
}: StageContextProps) {
  const first = subItems[0];
  const second = subItems[1] ?? subItems[0];
  if (!first || !second) return null;

  const firstStock = getProductsForSubCategory(first.subCategory.id);
  const secondStock = getProductsForSubCategory(second.subCategory.id);

  const pickItem = (
    list: ApparelProduct[],
    fallback: ApparelProduct,
    idx: number
  ): ApparelProduct => {
    if (list.length === 0) return fallback;
    return list[idx % list.length] ?? fallback;
  };

  // 3 distinct pairs (6 completely different jackets: 3 Satin Varsity + 3 Varsity Team)
  const waves = [
    {
      index: '01',
      label: 'Wave 01',
      left: pickItem(firstStock, first.product, 0),
      right: pickItem(secondStock, second.product, 0),
    },
    {
      index: '02',
      label: 'Wave 02',
      left: pickItem(firstStock, first.product, 1),
      right: pickItem(secondStock, second.product, 1),
    },
    {
      index: '03',
      label: 'Wave 03',
      left: pickItem(firstStock, first.product, 2),
      right: pickItem(secondStock, second.product, 2),
    },
  ];

  const maxWave = waves.length - 1;
  const waveFloat = scrollProgress * maxWave; // 0 -> 2 continuous
  const activeWaveIdx = Math.min(maxWave, Math.max(0, Math.round(waveFloat)));

  const scrollToWave = (idx: number) => {
    const el = document.getElementById(`division-${category.id}`);
    if (!el) return;
    const span = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetP = idx / Math.max(1, maxWave);
    window.scrollTo({ top: el.offsetTop + targetP * span, behavior: 'smooth' });
  };

  const renderPlinth = (
    entry: SubCategoryShowcaseItem,
    featuredProduct: ApparelProduct,
    allSubStock: ApparelProduct[],
    scissorY: number,
    isActive: boolean,
    waveBadge: string
  ) => {
    const { src } = getThumbForProduct(featuredProduct, thumbnails, selectedColors);
    // Show 5 crisp mini swatches per card starting around the featured jacket
    const featuredIdx = Math.max(
      0,
      allSubStock.findIndex((p) => p.id === featuredProduct.id)
    );
    const previewStrip = allSubStock.slice(0, 10);

    return (
      <div
        style={{ transform: `translate3d(0, ${scissorY}px, 0)` }}
        className={`relative flex flex-col justify-between border bg-white p-3 sm:p-5 ${
          isActive
            ? 'border-[#0f1012] shadow-[0_24px_56px_rgba(15,16,18,0.14)]'
            : 'border-black/15 shadow-[0_12px_28px_rgba(15,16,18,0.08)]'
        }`}
      >
        {/* Architectural Drafting Corner Crosshairs */}
        <Plus className="pointer-events-none absolute -top-2 -left-2 h-4 w-4 text-[#e11d24]" />
        <Plus className="pointer-events-none absolute -bottom-2 -right-2 h-4 w-4 text-[#0f1012]" />

        <div className="flex items-start justify-between gap-2 border-b border-black/10 pb-2.5">
          <div className="min-w-0">
            <p className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#e11d24]">
              In-Stock · {waveBadge} · {entry.totalSubCount} Express Blanks
            </p>
            <h4 className="mt-0.5 truncate font-display text-base sm:text-xl font-extrabold text-[#0f1012]">
              {entry.subCategory.name}
            </h4>
          </div>
          <button
            type="button"
            onClick={() => onOpenFullCategory(category.id, entry.subCategory.id)}
            className="text-xs font-bold text-[#0f1012] underline decoration-[#e11d24] underline-offset-4 hover:text-[#e11d24] cursor-pointer shrink-0 whitespace-nowrap"
          >
            All {entry.totalSubCount} Blanks
          </button>
        </div>

        {/* Clean Garment on Studio Alabaster Plate with Animated Logo Placement Reticle */}
        <button
          type="button"
          onClick={() => onOpenProduct(featuredProduct)}
          className="group relative my-2 flex h-[150px] sm:h-[205px] lg:h-[235px] w-full items-center justify-center overflow-hidden rounded-xl border border-black/10 bg-[radial-gradient(circle_at_50%_34%,#ffffff_0%,#f5f3ee_68%,#e7e3da_100%)] p-2.5 sm:p-3 cursor-pointer focus:outline-none"
          aria-label={`Open ${featuredProduct.name}`}
        >
          <img
            src={src}
            alt={featuredProduct.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 select-none"
          />
          <span
            style={{
              transform: `scale(${0.92 + Math.sin(scrollProgress * Math.PI * 2) * 0.1})`,
            }}
            className="pointer-events-none absolute left-[54%] top-[28%] h-9 w-9 border border-dashed border-[#e11d24]/70"
            aria-hidden="true"
          />
        </button>

        {/* Bottom Spec + Quick Row of Express Blanks */}
        <div className="flex flex-col gap-2.5 border-t border-black/10 pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-display text-xs sm:text-sm font-extrabold text-[#0f1012]">
                {featuredProduct.name}
              </p>
              <p className="text-[11px] sm:text-xs text-zinc-500 tabular-nums">
                <span className="font-bold text-[#0f1012]">{formatUnitPrice(featuredProduct.price)}</span> · No MOQ · Ready Stock
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenProduct(featuredProduct)}
                className="border border-[#0f1012] px-2.5 py-1.5 text-xs font-bold text-[#0f1012] hover:bg-[#0f1012] hover:text-white transition-colors cursor-pointer"
              >
                Open
              </button>
              <button
                type="button"
                onClick={() => onCustomizeProduct(featuredProduct)}
                className="bg-[#e11d24] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#c0141b] transition-colors cursor-pointer whitespace-nowrap"
              >
                Add Logo
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {previewStrip.map((item, sIdx) => {
              const itemThumb = getThumbForProduct(item, thumbnails, selectedColors).src;
              const isCurrent = sIdx === featuredIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenProduct(item)}
                  title={item.name}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center border bg-[#f7f6f3] p-0.5 transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[#e11d24] ring-1 ring-[#e11d24]/40'
                      : 'border-black/10 hover:border-[#e11d24]'
                  }`}
                >
                  <img
                    src={itemThumb}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#f6f5f2] text-[#0f1012] pt-[116px] sm:pt-[122px] lg:pt-[124px] pb-3 sm:pb-4 px-3.5 sm:px-8 lg:px-10"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(15,16,18,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,16,18,0.045) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }}
    >
      {/* Header with Wave 01 / 02 / 03 Selector */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-2 sm:gap-3 border-b border-black/15 pb-2 sm:pb-2.5">
        <div className="min-w-0">
          <p className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#e11d24] truncate">
            05 · Fast-Dispatch Blank Stock · Zero MOQ
          </p>
          <h3 className="mt-0.5 font-display text-xl sm:text-4xl font-extrabold tracking-tight truncate">
            {category.name}
          </h3>
        </div>
        <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-2">
          <div className="flex items-center gap-0.5 rounded-lg border border-black/15 bg-white p-0.5">
            {waves.map((w, idx) => (
              <button
                key={w.index}
                type="button"
                onClick={() => scrollToWave(idx)}
                className={`rounded-md px-2.5 py-1 text-xs font-bold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                  activeWaveIdx === idx
                    ? 'bg-[#e11d24] text-white'
                    : 'text-[#0f1012] hover:bg-zinc-100'
                }`}
              >
                {w.index}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onOpenFullCategory(category.id, 'all')}
            className="inline-flex items-center gap-1.5 bg-[#0f1012] px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-bold text-white hover:bg-[#e11d24] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Layers className="h-3.5 w-3.5" />
            <span className="sm:hidden">All ({totalCategoryCount})</span>
            <span className="hidden sm:inline">Open Full Category ({totalCategoryCount})</span>
          </button>
        </div>
      </div>

      {/* Stacked Rising Waves Viewport — Pair 01 → Pair 02 → Pair 03 glide upward seamlessly */}
      <div className="relative z-20 mx-auto w-full max-w-7xl flex-1 min-h-0 overflow-hidden my-2">
        {waves.map((w, idx) => {
          const d = idx - waveFloat; // 0 = centered, -1 = risen above, +1 = waiting below
          if (Math.abs(d) > 1.35) return null;

          // Smooth vertical rise: each wave travels from +108% (below) → 0% (center) → -108% (above)
          const translateYPct = d * 108;
          // Opposing left/right drafting scissor offset adds lively physical feel while rising
          const scissorLeft = d * -22;
          const scissorRight = d * 22;
          const opacity = Math.max(0, Math.min(1, 1.18 - Math.abs(d) * 0.85));
          const scale = 1 - Math.min(0.06, Math.abs(d) * 0.05);

          return (
            <div
              key={w.index}
              style={{
                transform: `translate3d(0, ${translateYPct}%, 0) scale(${scale})`,
                opacity,
                zIndex: Math.abs(d) < 0.5 ? 25 : 15,
              }}
              className="absolute inset-0 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 items-center px-1 py-2 will-change-[transform,opacity]"
            >
              {renderPlinth(
                first,
                w.left,
                firstStock,
                scissorLeft,
                idx === activeWaveIdx,
                `LOOK ${w.index}`
              )}
              <div className="hidden md:block">
                {renderPlinth(
                  second,
                  w.right,
                  secondStock,
                  scissorRight,
                  idx === activeWaveIdx,
                  `LOOK ${w.index}`
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Summary & Scroll Indicator */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-3 border-t border-black/15 pt-2 sm:pt-2.5 text-[11px] sm:text-xs text-zinc-600">
        <span className="truncate">
          <span className="sm:hidden">Scroll for more · tap <strong className="text-[#0f1012]">Add Logo</strong></span>
          <span className="hidden sm:inline">Scroll down to reveal more ready-to-ship blanks · click <strong className="text-[#0f1012]">Add Logo</strong> to customize.</span>
        </span>
        <span className="font-mono font-bold text-[#0f1012] tabular-nums whitespace-nowrap shrink-0">
          Pair 0{activeWaveIdx + 1} / 0{waves.length}
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
   MAIN ROUTER COMPONENT — Dispatches 5 Completely Different Section Architectures
============================================================================ */
export function CategoryVfxChapter({
  category,
  subItems,
  totalCategoryCount,
  theme,
  scrollProgress,
  thumbnails,
  selectedColors,
  onFocusSubIndex,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
  registerRef,
}: CategoryVfxChapterProps) {
  const runwayHeightClass =
    theme === 'coverflow'
      ? 'h-[620vh]'
      : theme === 'prism'
      ? 'h-[360vh]'
      : subItems.length <= 2
      ? 'h-[175vh]'
      : subItems.length === 3
      ? 'h-[225vh]'
      : subItems.length <= 6
      ? 'h-[310vh]'
      : 'h-[405vh]';

  const contextProps: StageContextProps = {
    category,
    subItems,
    totalCategoryCount,
    scrollProgress,
    thumbnails,
    selectedColors,
    onFocusSubIndex,
    onOpenFullCategory,
    onOpenProduct,
    onCustomizeProduct,
  };

  return (
    <article
      id={`division-${category.id}`}
      ref={registerRef}
      aria-label={`${category.name} showcase section`}
      className={`relative ${runwayHeightClass} w-full select-none`}
    >
      {theme === 'orbital' && <JacketsOrbitalStage {...contextProps} />}
      {theme === 'filmstrip' && <CasualLookbookStage {...contextProps} />}
      {theme === 'coverflow' && <FitnessMonolithStage {...contextProps} />}
      {theme === 'velocity' && <SportswearStadiumStage {...contextProps} />}
      {theme === 'prism' && <ReadyToShipDraftingStage {...contextProps} />}
    </article>
  );
}
