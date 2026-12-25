import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ApparelProduct,
  BRAND_INFO,
  ALL_PRODUCTS,
  FITNESS_TRYON_SETS,
  MAIN_CATEGORIES,
  SUB_CATEGORIES,
  SwatchColor,
  getProductsForMainCategory,
  getSubCategoryShowcaseItems,
} from '../data/catalog';
import { CategoryVfxChapter, VfxThemeKind } from './CategoryVfxChapter';

interface ProductGallerySectionProps {
  thumbnails: Record<string, string>;
  selectedColors: Record<string, SwatchColor>;
  onOpenFullCategory: (mainCategoryId: string, subCategoryId?: string) => void;
  onOpenProduct: (product: ApparelProduct) => void;
  onCustomizeProduct: (product: ApparelProduct) => void;
}

const CHAPTER_THEMES: VfxThemeKind[] = [
  'orbital',   // 01 JACKETS (6 sub-categories: 3D Orbital Carousel)
  'filmstrip', // 02 CASUAL WEAR (9 sub-categories: Swiss Archway Lookbook)
  'coverflow', // 03 FITNESS APPAREL (10 Real Working Gym Bra + Legging Model Looks)
  'velocity',  // 04 SPORTSWEAR (3 sub-categories: Diagonal Velocity Tunnel)
  'prism',     // 05 READY TO SHIP (2 sub-categories: Architectural Drafting Scissor)
];

export function ProductGallerySection({
  thumbnails,
  selectedColors,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
}: ProductGallerySectionProps) {
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);
  const [chapterProgresses, setChapterProgresses] = useState<number[]>(() =>
    MAIN_CATEGORIES.map(() => 0)
  );

  // Each category carries 1 representative product per Sub-Category inside that Shop Menu category
  const divisionsData = useMemo(
    () =>
      MAIN_CATEGORIES.map((category, idx) => {
        const subItems = getSubCategoryShowcaseItems(category.id);
        const totalCategoryCount = getProductsForMainCategory(category.id).length;
        return {
          category,
          theme: CHAPTER_THEMES[idx] ?? 'orbital',
          subItems,
          totalCategoryCount,
        };
      }),
    []
  );

  const targetProgressesRef = useRef<number[]>(MAIN_CATEGORIES.map(() => 0));
  const smoothProgressesRef = useRef<number[]>(MAIN_CATEGORIES.map(() => 0));

  useEffect(() => {
    let rafId = 0;
    let animating = false;

    const readTargets = () => {
      const vh = window.innerHeight || 900;
      let currentBestIdx = 0;

      divisionsData.forEach((_, idx) => {
        const el = chapterRefs.current[idx];
        if (!el) {
          targetProgressesRef.current[idx] = 0;
          return;
        }
        const rect = el.getBoundingClientRect();
        const span = Math.max(1, el.offsetHeight - vh);
        const scrolled = Math.max(0, Math.min(span, -rect.top));
        targetProgressesRef.current[idx] = scrolled / span;

        if (rect.top <= vh * 0.45) {
          currentBestIdx = idx;
        }
      });

      setActiveCategoryIdx((prev) => (prev === currentBestIdx ? prev : currentBestIdx));
    };

    const tick = () => {
      let maxDelta = 0;
      const next = [...smoothProgressesRef.current];

      for (let i = 0; i < divisionsData.length; i++) {
        const cur = next[i] ?? 0;
        const target = targetProgressesRef.current[i] ?? 0;
        const diff = target - cur;
        if (Math.abs(diff) > 0.00025) {
          next[i] = cur + diff * 0.12;
          maxDelta = Math.max(maxDelta, Math.abs(diff));
        } else {
          next[i] = target;
        }
      }

      smoothProgressesRef.current = next;
      setChapterProgresses(next);

      if (maxDelta > 0.0003) {
        rafId = requestAnimationFrame(tick);
      } else {
        animating = false;
      }
    };

    const onScroll = () => {
      readTargets();
      if (!animating) {
        animating = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    readTargets();
    smoothProgressesRef.current = [...targetProgressesRef.current];
    setChapterProgresses([...smoothProgressesRef.current]);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [divisionsData]);

  const scrollToCategory = useCallback((catIdx: number) => {
    const el = chapterRefs.current[catIdx];
    if (!el) return;
    const docTop = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: docTop + 4, behavior: 'smooth' });
  }, []);

  const scrollToStepInChapter = useCallback(
    (catIdx: number, stepIdx: number, stepCount: number) => {
      const el = chapterRefs.current[catIdx];
      if (!el) return;
      const vh = window.innerHeight || 900;
      const span = Math.max(1, el.offsetHeight - vh);
      const docTop = el.getBoundingClientRect().top + window.scrollY;
      const targetProgress = stepCount > 1 ? stepIdx / (stepCount - 1) : 0;
      window.scrollTo({
        top: docTop + targetProgress * span,
        behavior: 'smooth',
      });
    },
    []
  );

  return (
    <section
      id="product-gallery"
      aria-label="Shop Menu Sub-Categories Scroll Showcase"
      className="relative z-20 bg-[#090a0d]"
    >
      {/* Intro Banner */}
      <div className="bg-[#0f1012] text-white border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] sm:tracking-[0.18em] text-[#e11d24]">
              <span className="lowercase">{BRAND_INFO.domain}</span>{' '}
              <span className="uppercase">
                · {MAIN_CATEGORIES.length} Categories · {SUB_CATEGORIES.length} Sub-Categories
              </span>
            </p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
              EVERY SUB-CATEGORY{' '}
              <span className="text-[#e11d24]">IN MOTION</span>
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-zinc-300 leading-relaxed">
            Scroll through each division to preview every sub-category in 3D, or hit{' '}
            <strong className="text-white">Open Full Category</strong> to unlock all{' '}
            {ALL_PRODUCTS.length} styles.
          </p>
        </div>
      </div>

      {/* Sticky 5-Category Navigation Bar */}
      <div className="sticky top-[60px] sm:top-[66px] z-[35] border-t border-white/10 border-b border-[#d4a017]/40 bg-[#0f1012]/95 text-white shadow-[0_10px_28px_rgba(0,0,0,0.35)]">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto no-scrollbar px-4 py-2.5 sm:px-8">
          {divisionsData.map((div, idx) => {
            const active = idx === activeCategoryIdx;
            return (
              <button
                key={div.category.id}
                type="button"
                onClick={() => scrollToCategory(idx)}
                className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#e11d24] text-white'
                    : 'bg-white/10 text-zinc-300 hover:bg-white/20 hover:text-white'
                }`}
              >
                {div.category.indexLabel} · {div.category.shortName} ({div.subItems.length})
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onOpenFullCategory('all', 'all')}
            className="ml-auto shrink-0 rounded-full border border-[#d4a017]/75 bg-[#d4a017]/15 px-3.5 py-1.5 text-xs font-bold text-[#f5c542] hover:bg-[#d4a017] hover:text-[#0f1012] transition-colors cursor-pointer"
          >
            Browse All {ALL_PRODUCTS.length} Products
          </button>
        </div>
      </div>

      {/* 5 Scroll Chapters: 1 Product per Sub-Category + Fitness Virtual Try-On */}
      {divisionsData.map((div, idx) => {
        const totalSteps =
          div.theme === 'coverflow' ? FITNESS_TRYON_SETS.length : div.subItems.length;
        return (
          <CategoryVfxChapter
            key={div.category.id}
            category={div.category}
            subItems={div.subItems}
            totalCategoryCount={div.totalCategoryCount}
            theme={div.theme}
            scrollProgress={chapterProgresses[idx] ?? 0}
            thumbnails={thumbnails}
            selectedColors={selectedColors}
            onFocusSubIndex={(subIdx) =>
              scrollToStepInChapter(idx, subIdx, totalSteps)
            }
            onOpenFullCategory={onOpenFullCategory}
            onOpenProduct={onOpenProduct}
            onCustomizeProduct={onCustomizeProduct}
            registerRef={(el) => {
              chapterRefs.current[idx] = el;
            }}
          />
        );
      })}
    </section>
  );
}
