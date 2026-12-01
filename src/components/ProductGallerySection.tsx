import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ApparelProduct,
  BRAND_INFO,
  MAIN_CATEGORIES,
  SwatchColor,
  getShowcaseProductsForCategory,
  getSubCategoriesForMain,
} from '../data/catalog';
import { CategoryVfxChapter, VfxThemeKind } from './CategoryVfxChapter';

interface ProductGallerySectionProps {
  thumbnails: Record<string, string>;
  selectedColors: Record<string, SwatchColor>;
  onSelectColorForProduct: (product: ApparelProduct, color: SwatchColor) => void;
  onOpenProduct: (product: ApparelProduct) => void;
}

const CHAPTER_THEMES: VfxThemeKind[] = [
  'orbital',   // 01 Outerwear & Jackets
  'filmstrip', // 02 Hoodies & Sweatshirts
  'coverflow', // 03 T-Shirts & Casual Wear
  'velocity',  // 04 Performance Sportswear
  'prism',     // 05 Fitness & Activewear
  'stadium',   // 06 Team Uniforms
];

const VISIBLE_CHAPTER_COUNT = 2;

export function ProductGallerySection({
  thumbnails,
  selectedColors,
  onSelectColorForProduct,
  onOpenProduct,
}: ProductGallerySectionProps) {
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);
  const [chapterProgresses, setChapterProgresses] = useState<number[]>(() =>
    MAIN_CATEGORIES.map(() => 0)
  );

  // Precompute 5 showcase products and sub-categories per division
  const divisionsData = useMemo(
    () =>
      MAIN_CATEGORIES.map((category, idx) => ({
        category,
        theme: CHAPTER_THEMES[idx] ?? 'orbital',
        subCategories: getSubCategoriesForMain(category.id),
        products: getShowcaseProductsForCategory(category.id),
      })),
    []
  );

  // Track continuous scroll progress across visible sticky VFX chapters
  useEffect(() => {
    let rafId = 0;

    const updateChapters = () => {
      const vh = window.innerHeight || 900;
      const nextProgresses: number[] = [];
      let currentBestIdx = 0;

      divisionsData.forEach((_, idx) => {
        if (idx >= VISIBLE_CHAPTER_COUNT) {
          nextProgresses.push(0);
          return;
        }
        const el = chapterRefs.current[idx];
        if (!el) {
          nextProgresses.push(0);
          return;
        }
        const rect = el.getBoundingClientRect();
        const span = Math.max(1, el.offsetHeight - vh);
        const scrolled = Math.max(0, Math.min(span, -rect.top));
        const p = scrolled / span;
        nextProgresses.push(p);

        if (rect.top <= vh * 0.45 && rect.bottom >= vh * 0.35) {
          currentBestIdx = idx;
        } else if (rect.top <= vh * 0.45) {
          currentBestIdx = idx;
        }
      });

      setChapterProgresses(nextProgresses);
      setActiveCategoryIdx(currentBestIdx);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateChapters);
    };

    updateChapters();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [divisionsData]);

  // Smooth scroll directly to a category chapter using document coordinates
  const scrollToCategory = useCallback((catIdx: number) => {
    if (catIdx >= VISIBLE_CHAPTER_COUNT) return;
    const el = chapterRefs.current[catIdx];
    if (!el) return;
    const docTop = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: docTop + 4, behavior: 'smooth' });
  }, []);

  // Smooth scroll to a specific product slide (0..4) inside a category chapter
  const scrollToCategorySlide = useCallback((catIdx: number, slideIdx: number) => {
    if (catIdx >= VISIBLE_CHAPTER_COUNT) return;
    const el = chapterRefs.current[catIdx];
    if (!el) return;
    const vh = window.innerHeight || 900;
    const span = Math.max(1, el.offsetHeight - vh);
    const docTop = el.getBoundingClientRect().top + window.scrollY;
    const clamped = Math.max(0, Math.min(4, slideIdx));
    const targetProgress = clamped / 4;
    const targetY =
      clamped === 0
        ? docTop + 4
        : clamped === 4
        ? docTop + span - 4
        : docTop + targetProgress * span;

    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

  return (
    <section
      id="product-gallery"
      aria-label="Custom Apparel VFX Scroll Categories"
      className="relative z-20 bg-[#090a0d]"
    >
      {/* Compact Intro Banner introducing the visible Scrollable Divisions */}
      <div className="bg-[#0f1012] text-white border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e11d24]">
              {BRAND_INFO.domain} · Scroll-Driven VFX Catalog
            </p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
              {VISIBLE_CHAPTER_COUNT} DIVISIONS ·{' '}
              <span className="text-[#e11d24]">{VISIBLE_CHAPTER_COUNT * 5} LOOKS</span>
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-zinc-300 leading-relaxed">
            Keep scrolling through each division below: every category transforms with its
            own 3D VFX scroll stage across 5 signature garments before advancing to the next.
          </p>
        </div>
      </div>

      {/* Sticky Category Menu Bar (Tracks active visible category & allows one-click scroll jump) */}
      <div className="sticky top-[62px] sm:top-[68px] z-[35] border-y border-white/10 bg-[#0f1012]/95 text-white shadow-[0_10px_28px_rgba(0,0,0,0.35)]">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-8">
          {divisionsData.map((div, idx) => {
            const isHidden = idx >= VISIBLE_CHAPTER_COUNT;
            const active = idx === activeCategoryIdx;
            const p = chapterProgresses[idx] ?? 0;
            const slideNum = Math.min(5, Math.max(1, Math.round(p * 4) + 1));

            return (
              <button
                key={div.category.id}
                type="button"
                onClick={() => scrollToCategory(idx)}
                className={`relative shrink-0 overflow-hidden rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  isHidden ? 'hidden ' : ''
                }${
                  active
                    ? 'bg-[#e11d24] text-white'
                    : 'bg-white/10 text-zinc-300 hover:bg-white/20 hover:text-white'
                }`}
              >
                <span>
                  {div.category.indexLabel} · {div.category.name}
                </span>
                {active && (
                  <span className="ml-1.5 text-[10px] text-white/85 tabular-nums">
                    ({slideNum}/5)
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category VFX Chapters (all 6 kept intact; divisions 03-06 hidden below without deletion) */}
      {divisionsData.map((div, idx) => {
        const p = chapterProgresses[idx] ?? 0;
        const floatIndex = p * 4; // 0.0 .. 4.0 across the 5 products
        const activeIndex = Math.min(4, Math.max(0, Math.round(floatIndex)));

        return (
          <CategoryVfxChapter
            key={div.category.id}
            category={div.category}
            subCategories={div.subCategories}
            products={div.products}
            theme={div.theme}
            floatIndex={floatIndex}
            activeIndex={activeIndex}
            scrollProgress={p}
            thumbnails={thumbnails}
            selectedColors={selectedColors}
            hidden={idx >= VISIBLE_CHAPTER_COUNT}
            onStepSlide={(slideIdx) => scrollToCategorySlide(idx, slideIdx)}
            onSelectColorForProduct={onSelectColorForProduct}
            onOpenProduct={onOpenProduct}
            registerRef={(el) => {
              chapterRefs.current[idx] = el;
            }}
          />
        );
      })}
    </section>
  );
}
