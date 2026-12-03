import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomControlDock } from './components/BottomControlDock';
import { BagLineItem, OutfitBagDrawer } from './components/OutfitBagDrawer';
import { ProductCarousel } from './components/ProductCarousel';
import {
  CustomDesignExport,
  ProductCustomizerModal,
} from './components/ProductCustomizerModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductGallerySection } from './components/ProductGallerySection';
import {
  CameraFocusMode,
  RealisticTryOnStage,
} from './components/RealisticTryOnStage';
import { TopCategoryBar } from './components/TopCategoryBar';
import {
  ALL_PRODUCTS,
  ApparelProduct,
  BRANDING_METHODS,
  BRAND_INFO,
  HERO_PRODUCTS,
  SwatchColor,
  getColorForItem,
} from './data/catalog';
import { renderProductCutout, renderStudioModelPortrait } from './utils/studioImageEngine';

export default function App() {
  const heroSectionRef = useRef<HTMLElement | null>(null);

  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<'hero' | 'gallery'>('hero');
  const [cameraMode, setCameraMode] = useState<CameraFocusMode>('full');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  // Remember chosen colorway per product ID across Hero & Gallery
  const [selectedColors, setSelectedColors] = useState<Record<string, SwatchColor>>(() => {
    const initial: Record<string, SwatchColor> = {};
    for (const item of ALL_PRODUCTS) {
      initial[item.id] = getColorForItem(item, item.defaultColorId);
    }
    return initial;
  });

  // Cached branded studio product cutouts keyed by `${item.id}::${color.id}`
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});

  // Modal, Customizer & Bag state
  const [inspectedProduct, setInspectedProduct] = useState<ApparelProduct | null>(null);
  const [customizedProduct, setCustomizedProduct] = useState<ApparelProduct | null>(null);
  const [bagItems, setBagItems] = useState<BagLineItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const activeHeroProduct: ApparelProduct =
    HERO_PRODUCTS[activeHeroIndex] ?? HERO_PRODUCTS[0];
  const activeHeroColor: SwatchColor =
    selectedColors[activeHeroProduct.id] ?? activeHeroProduct.colors[0];

  // Prioritize Hero cutouts first, then batch remaining Gallery cutouts cleanly so UI never stalls
  useEffect(() => {
    let cancelled = false;

    const loadQueue = async () => {
      const heroIds = new Set(HERO_PRODUCTS.map((h) => h.id));
      const ordered = [
        ...HERO_PRODUCTS,
        ...ALL_PRODUCTS.filter((p) => !heroIds.has(p.id)),
      ];

      for (let i = 0; i < ordered.length; i += 3) {
        if (cancelled) return;
        const batch = ordered.slice(i, i + 3);
        const entries = await Promise.all(
          batch.map(async (item) => {
            const color = getColorForItem(item, item.defaultColorId);
            const url = await renderProductCutout(item, color);
            return [`${item.id}::${color.id}`, url] as const;
          })
        );
        if (cancelled) return;
        setThumbnails((prev) => {
          const next = { ...prev };
          for (const [k, v] of entries) {
            if (v) next[k] = v;
          }
          return next;
        });
        // Yield briefly to keep scroll & model painting snappy
        await new Promise((r) => window.setTimeout(r, 24));
      }
    };

    void loadQueue();
    return () => {
      cancelled = true;
    };
  }, []);

  // Pre-warm only the immediately adjacent Hero look after active look paints
  useEffect(() => {
    const nextIdx = (activeHeroIndex + 1) % HERO_PRODUCTS.length;
    const nextItem = HERO_PRODUCTS[nextIdx];
    const nextColor =
      selectedColors[nextItem.id] ?? getColorForItem(nextItem, nextItem.defaultColorId);
    const timer = window.setTimeout(() => {
      void renderStudioModelPortrait(nextItem, nextColor);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [activeHeroIndex, selectedColors]);

  const ensureProductCutout = useCallback(
    (item: ApparelProduct, color: SwatchColor) => {
      const key = `${item.id}::${color.id}`;
      renderProductCutout(item, color).then((url) => {
        setThumbnails((prev) => (prev[key] ? prev : { ...prev, [key]: url }));
      });
    },
    []
  );

  // Scroll-driven Hero: maps scroll progress across 640vh runway smoothly through all 10 Hero products
  // Only after product 10/10 does the page scroll into the Product Gallery section below.
  useEffect(() => {
    let rafId = 0;

    const syncFromScroll = () => {
      const el = heroSectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const scrollableSpan = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolledInHero = Math.max(0, Math.min(scrollableSpan, -rect.top));
      const progress = scrolledInHero / scrollableSpan;

      setHeroScrollProgress(progress);

      const nextIndex = Math.min(
        HERO_PRODUCTS.length - 1,
        Math.max(0, Math.floor(progress * HERO_PRODUCTS.length * 0.9999))
      );

      setActiveHeroIndex((prev) => (prev === nextIndex ? prev : nextIndex));

      const inGallery = rect.bottom <= window.innerHeight * 0.6;
      setActiveSection(inGallery ? 'gallery' : 'hero');
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncFromScroll);
    };

    syncFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Scroll smoothly to a given Hero product stop so wheel scroll & click controls stay locked together
  const scrollToHeroIndex = useCallback((targetIndex: number) => {
    const clamped =
      ((targetIndex % HERO_PRODUCTS.length) + HERO_PRODUCTS.length) %
      HERO_PRODUCTS.length;
    setActiveHeroIndex(clamped);

    const el = heroSectionRef.current;
    if (!el) return;
    const scrollableSpan = Math.max(1, el.offsetHeight - window.innerHeight);
    // Target center of that product's scroll slice so it sits squarely inside its step
    const sliceMidProgress = (clamped + 0.5) / HERO_PRODUCTS.length;
    const targetScrollY =
      clamped === 0
        ? el.offsetTop
        : clamped === HERO_PRODUCTS.length - 1
        ? el.offsetTop + scrollableSpan - 4
        : el.offsetTop + sliceMidProgress * scrollableSpan;

    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  }, []);

  const handleStepHeroIndex = useCallback(
    (delta: number) => {
      scrollToHeroIndex(activeHeroIndex + delta);
    },
    [activeHeroIndex, scrollToHeroIndex]
  );

  const handleNavigateSection = useCallback((section: 'hero' | 'gallery') => {
    if (section === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document
        .getElementById('product-gallery')
        ?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleTryOnHeroFromModal = useCallback(
    (product: ApparelProduct, color: SwatchColor) => {
      setSelectedColors((prev) => ({ ...prev, [product.id]: color }));
      ensureProductCutout(product, color);
      const heroIdx = HERO_PRODUCTS.findIndex((p) => p.id === product.id);
      if (heroIdx >= 0) {
        scrollToHeroIndex(heroIdx);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [ensureProductCutout, scrollToHeroIndex]
  );

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setParallax({ x: -nx, y: -ny });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (bagOpen || inspectedProduct || customizedProduct) return;
      if (activeSection !== 'hero') return;
      if (e.key === 'ArrowLeft') handleStepHeroIndex(-1);
      if (e.key === 'ArrowRight') handleStepHeroIndex(1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bagOpen, inspectedProduct, customizedProduct, activeSection, handleStepHeroIndex]);

  const addPieceToBag = useCallback(
    (payload: {
      item: ApparelProduct;
      color: SwatchColor;
      size?: string;
      brandingMethod?: string;
      quantity?: number;
      unitPrice?: number;
      customPreviewUrl?: string;
      customSummary?: string;
    }) => {
      const size = payload.size ?? 'M';
      const brandingMethod = payload.brandingMethod ?? BRANDING_METHODS[0];
      const quantity = payload.quantity ?? 1;
      const customTag = payload.customSummary ? `::${Date.now()}` : '';
      const key = `${payload.item.id}::${payload.color.id}::${size}::${brandingMethod}${customTag}`;

      ensureProductCutout(payload.item, payload.color);
      setBagItems((prev) => {
        if (!payload.customSummary) {
          const existing = prev.find((entry) => entry.key === key);
          if (existing) {
            return prev.map((entry) =>
              entry.key === key
                ? { ...entry, quantity: entry.quantity + quantity }
                : entry
            );
          }
        }
        return [
          ...prev,
          {
            key,
            item: payload.item,
            color: payload.color,
            size,
            brandingMethod,
            quantity,
            unitPrice: payload.unitPrice,
            customPreviewUrl: payload.customPreviewUrl,
            customSummary: payload.customSummary,
          },
        ];
      });
    },
    [ensureProductCutout]
  );

  const handleAddCustomToBag = useCallback(
    (payload: CustomDesignExport) => {
      addPieceToBag(payload);
    },
    [addPieceToBag]
  );

  const handleAddActiveToBag = useCallback(() => {
    addPieceToBag({ item: activeHeroProduct, color: activeHeroColor });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  }, [activeHeroProduct, activeHeroColor, addPieceToBag]);

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((entry) =>
          entry.key === key
            ? { ...entry, quantity: Math.max(0, entry.quantity + delta) }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const handleRemoveBagItem = useCallback((key: string) => {
    setBagItems((prev) => prev.filter((entry) => entry.key !== key));
  }, []);

  const handleClearBag = useCallback(() => {
    setBagItems([]);
  }, []);

  const bagCount = bagItems.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <div className="min-h-screen w-full bg-[#efeeec] text-[#0f1012]">
      {/* Fixed Minimal 3-Zone Top Header */}
      <TopCategoryBar
        activeSection={activeSection}
        onNavigateSection={handleNavigateSection}
        onResetView={() => {
          setCameraMode('full');
          setParallax({ x: 0, y: 0 });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
      />

      {/* SCROLL-DRIVEN TRY-ON HERO (820vh runway -> sticky 100vh stage cycling 14 Male & Female looks before Gallery) */}
      <section
        id="tryon-hero"
        ref={heroSectionRef}
        onMouseMove={handleMouseMove}
        aria-label="Scroll-driven Custom Apparel virtual try-on"
        className="relative h-[820vh] w-full select-none"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden studio-backdrop">
          {/* Studio Floor Cyclorama Gradient */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[36vh] studio-floor-horizon"
            aria-hidden="true"
          />

          {/* Top Scroll Runway Progress Line */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-50 h-[3px] bg-black/5"
            aria-hidden="true"
          >
            <div
              className="h-full bg-[#e11d24] transition-[width] duration-150 ease-out"
              style={{ width: `${Math.round(heroScrollProgress * 100)}%` }}
            />
          </div>

          {/* Giant Studio Wall Typography ("CUSTOM" + "APPAREL" underneath) behind European Female Model */}
          <div
            className="pointer-events-none absolute inset-x-0 top-[11%] sm:top-[12%] z-0 flex flex-col items-center justify-center overflow-hidden transition-transform duration-300 ease-out"
            style={{
              transform: `translate3d(${parallax.x * -6}px, ${parallax.y * -4}px, 0)`,
            }}
            aria-hidden="true"
          >
            <span className="font-display text-[clamp(5.2rem,16vw,14.5rem)] font-extrabold leading-[0.84] tracking-[-0.04em] text-white drop-shadow-[0_12px_32px_rgba(15,16,18,0.04)]">
              CUSTOM
            </span>
            <span className="mt-1 sm:mt-2 font-display text-[clamp(3.0rem,9.2vw,8.2rem)] font-extrabold leading-[0.9] tracking-[0.04em] text-[#e11d24] drop-shadow-[0_10px_28px_rgba(225,29,36,0.12)]">
              APPAREL
            </span>
          </div>

          {/* Scroll-Progress Vertical Indicator Rail on Left Edge (10 stops: 5 Women's + 5 Men's) */}
          <div
            className="pointer-events-auto absolute left-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-1.5 xl:flex"
            aria-label="Hero garment scroll stops"
          >
            {HERO_PRODUCTS.map((p, idx) => {
              const active = idx === activeHeroIndex;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => scrollToHeroIndex(idx)}
                  title={`${String(idx + 1).padStart(2, '0')} · ${p.name} (${p.fit})`}
                  aria-label={`Jump to ${p.name}`}
                  className={`transition-all cursor-pointer rounded-full ${
                    active
                      ? 'h-6 w-1.5 bg-[#e11d24]'
                      : 'h-2 w-1.5 bg-[#0f1012]/25 hover:bg-[#0f1012]/65'
                  }`}
                />
              );
            })}
          </div>

          {/* Photorealistic European Female Model Stage (wears whichever of the 10 products is scrolled onto) */}
          <RealisticTryOnStage
            activeItem={activeHeroProduct}
            activeColor={activeHeroColor}
            cameraMode={cameraMode}
            parallaxOffset={parallax}
          />

          {/* Flanking Curved Wing Carousel */}
          <ProductCarousel
            items={HERO_PRODUCTS}
            activeIndex={activeHeroIndex}
            selectedColors={selectedColors}
            thumbnails={thumbnails}
            onStepIndex={handleStepHeroIndex}
            onSelectIndex={(idx) => scrollToHeroIndex(idx)}
          />

          {/* Bottom Floating Control Capsule */}
          <BottomControlDock
            activeItem={activeHeroProduct}
            activeIndex={activeHeroIndex}
            totalHeroCount={HERO_PRODUCTS.length}
            cameraMode={cameraMode}
            onToggleCameraMode={() =>
              setCameraMode((prev) => (prev === 'full' ? 'focus' : 'full'))
            }
            onInspectProduct={() => setInspectedProduct(activeHeroProduct)}
            onCustomizeProduct={() => setCustomizedProduct(activeHeroProduct)}
            onAddActiveToBag={handleAddActiveToBag}
            onJumpToGallery={() => handleNavigateSection('gallery')}
            justAdded={justAdded}
          />
        </div>
      </section>

      {/* BELOW HERO: UNIQUE ARCHITECTURAL PRODUCT GALLERY (Main -> Sub -> Products -> Modal) */}
      <ProductGallerySection
        thumbnails={thumbnails}
        selectedColors={selectedColors}
        onOpenProduct={(product) => setInspectedProduct(product)}
        onCustomizeProduct={(product) => setCustomizedProduct(product)}
      />

      {/* Brand Footer */}
      <footer className="bg-[#0f1012] border-t border-white/10 text-zinc-400">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-5 py-8 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_INFO.logoUrl}
              alt={BRAND_INFO.name}
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain"
            />
            <span className="font-display text-sm font-bold text-white">
              CUSTOM <span className="text-[#e11d24]">APPAREL</span>
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            {BRAND_INFO.domain} · Custom Outerwear, Fleece, Streetwear &amp; Performance Manufacturing
          </p>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={inspectedProduct}
        initialColor={
          inspectedProduct
            ? selectedColors[inspectedProduct.id] ??
              getColorForItem(inspectedProduct, inspectedProduct.defaultColorId)
            : undefined
        }
        onClose={() => setInspectedProduct(null)}
        onAddToBag={addPieceToBag}
        onTryOnHero={handleTryOnHeroFromModal}
        onOpenCustomizer={(product) => {
          setInspectedProduct(null);
          setCustomizedProduct(product);
        }}
      />

      {/* Interactive Product Customizer Studio (Text, Logo Upload, Graphic Designs, Layers, Export) */}
      <ProductCustomizerModal
        product={customizedProduct}
        initialColor={
          customizedProduct
            ? selectedColors[customizedProduct.id] ??
              getColorForItem(customizedProduct, customizedProduct.defaultColorId)
            : undefined
        }
        onClose={() => setCustomizedProduct(null)}
        onAddCustomToBag={handleAddCustomToBag}
      />

      {/* Slide-Over Custom Apparel Bag Drawer */}
      <OutfitBagDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        activeHeroProduct={activeHeroProduct}
        activeHeroColor={activeHeroColor}
        bagItems={bagItems}
        thumbnails={thumbnails}
        onAddActiveHeroLook={handleAddActiveToBag}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveBagItem}
        onClearBag={handleClearBag}
      />
    </div>
  );
}
