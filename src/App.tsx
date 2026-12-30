import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomControlDock } from './components/BottomControlDock';
import { BagLineItem, OutfitBagDrawer } from './components/OutfitBagDrawer';
import { ProductCarousel } from './components/ProductCarousel';
import {
  CustomDesignExport,
  ProductCustomizerModal,
} from './components/ProductCustomizerModal';
import { ExtendedShowcaseSections } from './components/ExtendedShowcaseSections';
import { HomeMultiPartStudio } from './components/HomeMultiPartStudio';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductGallerySection } from './components/ProductGallerySection';
import {
  CameraFocusMode,
  RealisticTryOnStage,
} from './components/RealisticTryOnStage';
import { ShopCatalogModal } from './components/ShopCatalogModal';
import { AboutUsPage } from './components/AboutUsPage';
import { ScrollInfoPage } from './components/ScrollInfoPage';
import { PretaggedQuoteProduct } from './components/QuoteInquiryForm';
import {
  FreeSignupModal,
  MemberAccount,
  loadActiveMember,
} from './components/FreeSignupModal';
import { SiteFooter } from './components/SiteFooter';
import {
  CatalogSpecialFilter,
  TopCategoryBar,
} from './components/TopCategoryBar';
import {
  ALL_PRODUCTS,
  ApparelProduct,
  BRANDING_METHODS,
  HERO_PRODUCTS,
  MANUFACTURING_PROCESS_BANNER,
  SwatchColor,
  getColorForItem,
} from './data/catalog';
import { SitePageId } from './data/sitePages';
import { renderProductCutout, renderStudioModelPortrait } from './utils/studioImageEngine';

export default function App() {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroStickyStageRef = useRef<HTMLDivElement | null>(null);
  const heroProgressBarRef = useRef<HTMLDivElement | null>(null);
  const carouselUpdaterRef = useRef<((floatIndex: number) => void) | null>(null);
  const targetHeroProgressRef = useRef(0);
  const smoothHeroProgressRef = useRef(0);

  const VALID_PAGES: SitePageId[] = [
    'home',
    'about',
    'why-us',
    'contact',
    'delivery',
    'refund',
    'service-policy',
    'privacy',
    'terms',
    'complaints',
    'track-order',
  ];

  const [activePage, setActivePage] = useState<SitePageId>(() => {
    const hash = window.location.hash.replace(/^#\/?/, '') as SitePageId;
    return VALID_PAGES.includes(hash) ? hash : 'home';
  });
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [activeSection, setActiveSection] = useState<'hero' | 'gallery'>('hero');
  const [cameraMode, setCameraMode] = useState<CameraFocusMode>('full');

  // Storefront Mega-Menu Catalog Modal state
  const [shopCatalogOpen, setShopCatalogOpen] = useState(false);
  const [selectedMainCategoryId, setSelectedMainCategoryId] = useState<string>('jackets');
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<string>('all');
  const [specialFilter, setSpecialFilter] = useState<CatalogSpecialFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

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
  const [pretaggedQuoteProduct, setPretaggedQuoteProduct] =
    useState<PretaggedQuoteProduct | null>(null);
  const [activeMember, setActiveMember] = useState<MemberAccount | null>(() =>
    loadActiveMember()
  );
  const [signupModalOpen, setSignupModalOpen] = useState(false);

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

  // Progressively pre-warm all 14 Hero model portraits right after initial paint so scroll swaps are 0ms
  useEffect(() => {
    let cancelled = false;
    const warmAllPortraits = async () => {
      // Wait briefly for initial look + cutouts to paint cleanly first
      await new Promise((r) => window.setTimeout(r, 140));
      for (const item of HERO_PRODUCTS) {
        if (cancelled) return;
        const color = getColorForItem(item, item.defaultColorId);
        await renderStudioModelPortrait(item, color);
        if (cancelled) return;
        await new Promise((r) => window.setTimeout(r, 32));
      }
    };
    void warmAllPortraits();
    return () => {
      cancelled = true;
    };
  }, []);

  // Also pre-warm adjacent Hero portraits if user switches swatches
  useEffect(() => {
    const offsets = [1, -1];
    const timers = offsets.map((offset, idx) => {
      const targetIdx =
        ((activeHeroIndex + offset) % HERO_PRODUCTS.length + HERO_PRODUCTS.length) %
        HERO_PRODUCTS.length;
      const item = HERO_PRODUCTS[targetIdx];
      const color =
        selectedColors[item.id] ?? getColorForItem(item, item.defaultColorId);
      return window.setTimeout(() => {
        void renderStudioModelPortrait(item, color);
      }, 90 * (idx + 1));
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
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

  // Scroll-driven Hero with damped RAF loop driving continuous carousel glide + progress bar
  useEffect(() => {
    let rafId = 0;
    let animating = false;
    const maxIdx = HERO_PRODUCTS.length - 1;

    const applyVisuals = (p: number) => {
      if (heroProgressBarRef.current) {
        heroProgressBarRef.current.style.transform = `scaleX(${p})`;
      }
      const floatIdx = p * maxIdx;
      carouselUpdaterRef.current?.(floatIdx);

      const nextIndex = Math.min(maxIdx, Math.max(0, Math.round(floatIdx)));
      setActiveHeroIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    };

    const readScrollTarget = () => {
      const el = heroSectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const scrollableSpan = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolledInHero = Math.max(0, Math.min(scrollableSpan, -rect.top));
      targetHeroProgressRef.current = scrolledInHero / scrollableSpan;

      const nextSection = rect.bottom <= window.innerHeight * 0.6 ? 'gallery' : 'hero';
      setActiveSection((prev) => (prev === nextSection ? prev : nextSection));
    };

    const tick = () => {
      const cur = smoothHeroProgressRef.current;
      const target = targetHeroProgressRef.current;
      const diff = target - cur;

      if (Math.abs(diff) > 0.00025) {
        // Gentle exponential damping smooths stepped wheel ticks & caps fast spikes
        const next = cur + diff * 0.16;
        smoothHeroProgressRef.current = next;
        applyVisuals(next);
        rafId = requestAnimationFrame(tick);
      } else {
        smoothHeroProgressRef.current = target;
        applyVisuals(target);
        animating = false;
      }
    };

    const onScroll = () => {
      readScrollTarget();
      if (!animating) {
        animating = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    readScrollTarget();
    smoothHeroProgressRef.current = targetHeroProgressRef.current;
    applyVisuals(smoothHeroProgressRef.current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [activePage]);

  // Scroll smoothly to a given Hero product stop so click controls align squarely on integer stop k
  const scrollToHeroIndex = useCallback((targetIndex: number) => {
    const maxIdx = HERO_PRODUCTS.length - 1;
    const clamped =
      ((targetIndex % HERO_PRODUCTS.length) + HERO_PRODUCTS.length) %
      HERO_PRODUCTS.length;
    setActiveHeroIndex(clamped);

    const el = heroSectionRef.current;
    if (!el) return;
    const scrollableSpan = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetProgress = clamped / Math.max(1, maxIdx);
    const targetScrollY = el.offsetTop + targetProgress * scrollableSpan;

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
      setActivePage('home');
      setShopCatalogOpen(false);
      setSelectedColors((prev) => ({ ...prev, [product.id]: color }));
      ensureProductCutout(product, color);
      const heroIdx = HERO_PRODUCTS.findIndex((p) => p.id === product.id);
      window.setTimeout(() => {
        if (heroIdx >= 0) {
          scrollToHeroIndex(heroIdx);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 20);
    },
    [ensureProductCutout, scrollToHeroIndex]
  );

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const stage = heroStickyStageRef.current;
    if (!stage) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    stage.style.setProperty('--hero-px', (-nx).toFixed(3));
    stage.style.setProperty('--hero-py', (-ny).toFixed(3));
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
      dtfCost?: number;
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
            dtfCost: payload.dtfCost,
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

  const handleSelectCategory = useCallback(
    (mainCategoryId: string, subCategoryId = 'all') => {
      setSpecialFilter('all');
      setSelectedMainCategoryId(mainCategoryId);
      setSelectedSubCategoryId(subCategoryId);
      setShopCatalogOpen(true);
    },
    []
  );

  const handleSelectSpecialOffer = useCallback(() => {
    setSpecialFilter('special-offer');
    setSelectedMainCategoryId('all');
    setSelectedSubCategoryId('all');
    setShopCatalogOpen(true);
  }, []);

  const handleSelectWholesale = useCallback(() => {
    setSpecialFilter('all');
    setSelectedMainCategoryId('all');
    setSelectedSubCategoryId('all');
    setShopCatalogOpen(true);
  }, []);

  const handleToggleWishlistView = useCallback(() => {
    setSpecialFilter('wishlist');
    setSelectedMainCategoryId('all');
    setSelectedSubCategoryId('all');
    setShopCatalogOpen(true);
  }, []);

  const handleToggleWishlist = useCallback((productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const handleClearCatalogFilters = useCallback(() => {
    setSpecialFilter('all');
    setSelectedMainCategoryId('all');
    setSelectedSubCategoryId('all');
    setSearchQuery('');
  }, []);

  const handleNavigatePage = useCallback((page: SitePageId) => {
    setShopCatalogOpen(false);
    setActivePage(page);
    const nextHash = page === 'home' ? '' : `#/${page}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash || window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleTagProductForQuote = useCallback(
    (payload: PretaggedQuoteProduct) => {
      setPretaggedQuoteProduct(payload);
      setInspectedProduct(null);
      setShopCatalogOpen(false);
      handleNavigatePage('contact');
    },
    [handleNavigatePage]
  );

  useEffect(() => {
    const onPopState = () => {
      const hash = window.location.hash.replace(/^#\/?/, '') as SitePageId;
      const next: SitePageId = (
        [
          'home',
          'about',
          'why-us',
          'contact',
          'delivery',
          'refund',
          'service-policy',
          'privacy',
          'terms',
          'complaints',
          'track-order',
        ] as SitePageId[]
      ).includes(hash)
        ? hash
        : 'home';
      setActivePage(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const bagCount = bagItems.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <div className="min-h-screen w-full bg-[#efeeec] text-[#0f1012]">
      {/* Fixed Storefront Mega-Menu Header matching Store Layout */}
      <TopCategoryBar
        activePage={activePage}
        activeSection={activeSection}
        selectedMainCategoryId={selectedMainCategoryId}
        selectedSubCategoryId={selectedSubCategoryId}
        specialFilter={specialFilter}
        searchQuery={searchQuery}
        wishlistCount={wishlistIds.length}
        bagCount={bagCount}
        onSelectHome={() => handleNavigatePage('home')}
        onSelectAbout={() => handleNavigatePage('about')}
        onSelectCategory={handleSelectCategory}
        onSelectSpecialOffer={handleSelectSpecialOffer}
        onSelectWholesale={handleSelectWholesale}
        onToggleWishlistView={handleToggleWishlistView}
        onSearchChange={(q) => setSearchQuery(q)}
        onSearchSubmit={() => {
          setSpecialFilter('all');
          setSelectedMainCategoryId('all');
          setSelectedSubCategoryId('all');
          setShopCatalogOpen(true);
        }}
        onOpenBag={() => setBagOpen(true)}
        activeMember={activeMember}
        onOpenAccount={() => setSignupModalOpen(true)}
        onResetView={() => {
          setCameraMode('full');
          heroStickyStageRef.current?.style.setProperty('--hero-px', '0');
          heroStickyStageRef.current?.style.setProperty('--hero-py', '0');
          handleNavigatePage('home');
        }}
      />

      {activePage === 'about' ? (
        <AboutUsPage
          onBrowseCatalog={handleSelectWholesale}
          onGoHome={() => handleNavigatePage('home')}
          onNavigatePage={handleNavigatePage}
          onSelectCategory={(mainId) => handleSelectCategory(mainId, 'all')}
        />
      ) : activePage !== 'home' ? (
        <ScrollInfoPage
          pageId={activePage}
          onNavigatePage={handleNavigatePage}
          onSelectCategory={(mainId) => handleSelectCategory(mainId, 'all')}
          onBrowseCatalog={handleSelectWholesale}
          bagItems={bagItems}
          thumbnails={thumbnails}
          pretaggedQuoteProduct={pretaggedQuoteProduct}
          onConsumePretaggedQuoteProduct={() => setPretaggedQuoteProduct(null)}
        />
      ) : (
        <>
      {/* SCROLL-DRIVEN TRY-ON HERO (380vh runway across all 10 custom apparel looks) */}
      <section
        id="tryon-hero"
        ref={heroSectionRef}
        onMouseMove={handleMouseMove}
        aria-label="Scroll-driven Custom Apparel virtual try-on"
        className="relative h-[380vh] w-full select-none"
      >
        <div
          ref={heroStickyStageRef}
          className="sticky top-0 h-[100dvh] w-full overflow-hidden studio-backdrop"
        >
          {/* Studio Floor Cyclorama Gradient */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[36vh] studio-floor-horizon"
            aria-hidden="true"
          />

          {/* Top Scroll Runway Progress Line (GPU scaleX driven via ref) */}
          <div
            className="pointer-events-none absolute inset-x-0 top-[60px] sm:top-[66px] z-30 h-[3px] bg-black/5"
            aria-hidden="true"
          >
            <div
              ref={heroProgressBarRef}
              className="h-full w-full origin-left bg-[#e11d24] will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          {/* Slim Hero Top Process Ribbon: YOUR BRAND, YOUR DESIGN */}
          <div className="pointer-events-none absolute inset-x-0 top-[68px] sm:top-[76px] z-20 flex justify-center px-2.5 sm:px-3">
            <div className="pointer-events-auto flex max-w-full sm:max-w-6xl items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar rounded-full border border-black/10 bg-white/85 px-2.5 sm:px-3.5 py-1 sm:py-1.5 shadow-[0_6px_22px_rgba(15,16,18,0.06)] backdrop-blur-md">
              <span className="shrink-0 rounded-full bg-[#e11d24] px-2 sm:px-2.5 py-0.5 font-display text-[9px] sm:text-[10px] font-extrabold tracking-[0.12em] text-white uppercase">
                {MANUFACTURING_PROCESS_BANNER.headline}
              </span>
              <div className="flex shrink-0 items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold tracking-wide text-[#0f1012]/80">
                {MANUFACTURING_PROCESS_BANNER.steps.map((step, i) => (
                  <span key={step} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span>{step}</span>
                    {i < MANUFACTURING_PROCESS_BANNER.steps.length - 1 && (
                      <span className="text-[#e11d24] font-bold" aria-hidden="true">→</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Giant Studio Wall Typography ("CUSTOM" + "APPAREL" underneath) behind Model */}
          <div
            className="pointer-events-none absolute inset-x-0 top-[15%] sm:top-[18.5%] z-0 flex flex-col items-center justify-center overflow-hidden transition-transform duration-300 ease-out will-change-transform"
            style={{
              transform:
                'translate3d(calc(var(--hero-px, 0) * -6px), calc(var(--hero-py, 0) * -4px), 0)',
            }}
            aria-hidden="true"
          >
            <span className="font-display text-[clamp(3.6rem,16vw,13.2rem)] font-extrabold leading-[0.84] tracking-[-0.04em] text-white drop-shadow-[0_12px_32px_rgba(15,16,18,0.04)]">
              CUSTOM
            </span>
            <span className="mt-1 sm:mt-2 font-display text-[clamp(2.1rem,9.2vw,7.5rem)] font-extrabold leading-[0.9] tracking-[0.04em] text-[#e11d24] drop-shadow-[0_10px_28px_rgba(225,29,36,0.12)]">
              APPAREL
            </span>
          </div>

          {/* Scroll-Progress Vertical Indicator Rail on Left Edge */}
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

          {/* Photorealistic European Model Stage */}
          <RealisticTryOnStage
            activeItem={activeHeroProduct}
            activeColor={activeHeroColor}
            cameraMode={cameraMode}
          />

          {/* Continuous Curved Wing Carousel */}
          <ProductCarousel
            items={HERO_PRODUCTS}
            activeIndex={activeHeroIndex}
            selectedColors={selectedColors}
            thumbnails={thumbnails}
            registerUpdater={(fn) => {
              carouselUpdaterRef.current = fn;
            }}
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
            onCustomizeProduct={() =>
              document
                .getElementById('custom-studio')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            onAddActiveToBag={handleAddActiveToBag}
            onJumpToGallery={() => handleNavigateSection('gallery')}
            justAdded={justAdded}
          />
        </div>
      </section>

      {/* DEDICATED BANNER: YOUR BRAND, YOUR DESIGN (Actual 8-Step Manufacturing Pipeline) */}
      <section
        aria-label="Your Brand Your Design Manufacturing Process"
        className="relative w-full overflow-hidden border-y border-white/10 bg-[#0f1012] px-4 py-12 text-white sm:px-8 sm:py-16"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            background:
              'radial-gradient(circle at 20% 0%, rgba(225,29,36,0.22), transparent 52%), radial-gradient(circle at 85% 100%, rgba(255,255,255,0.08), transparent 48%)',
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#e11d24] uppercase">
                ACTUAL IN-HOUSE MANUFACTURING PROCESS
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
                {MANUFACTURING_PROCESS_BANNER.headline}
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base md:text-right">
              {MANUFACTURING_PROCESS_BANNER.differentiator}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:flex lg:items-stretch lg:justify-between lg:gap-1.5">
            {MANUFACTURING_PROCESS_BANNER.steps.map((step, idx) => (
              <div key={step} className="flex items-center gap-1.5 lg:flex-1">
                <div className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 transition-colors hover:border-[#e11d24]/50 hover:bg-white/[0.07]">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e11d24] font-mono text-[11px] font-bold text-white">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-display text-xs font-bold tracking-wide text-white sm:text-sm">
                    {step}
                  </span>
                </div>
                {idx < MANUFACTURING_PROCESS_BANNER.steps.length - 1 && (
                  <span
                    className="hidden shrink-0 font-bold text-[#e11d24] lg:inline"
                    aria-hidden="true"
                  >
                    →
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE MULTI-PART CUSTOMIZER STUDIO (Varsity 8-Part · Oversized Tee · Sweatshirt) */}
      <HomeMultiPartStudio
        onAddCustomToBag={addPieceToBag}
        isUnlocked={Boolean(activeMember)}
        onRequestSignup={() => setSignupModalOpen(true)}
      />

      {/* BELOW HERO: 5 SHOP-MENU MATCHED SCROLL CHAPTERS (1 featured product each + Open Full Category) */}
      <ProductGallerySection
        thumbnails={thumbnails}
        selectedColors={selectedColors}
        onOpenFullCategory={handleSelectCategory}
        onOpenProduct={(product) => setInspectedProduct(product)}
        onCustomizeProduct={(product) => setCustomizedProduct(product)}
      />

      {/* EXTENDED TRENDING RUNWAY: 5 NEW DISTINCT SCROLL-DRIVEN SECTIONS WITH STANDING MODELS + ALL PRODUCTS */}
      <ExtendedShowcaseSections
        thumbnails={thumbnails}
        selectedColors={selectedColors}
        onOpenFullCategory={handleSelectCategory}
        onOpenProduct={(product) => setInspectedProduct(product)}
        onCustomizeProduct={(product) => setCustomizedProduct(product)}
      />

      {/* Full Brand Footer linking all categories, company pages, policies & offices */}
      <SiteFooter
        onNavigatePage={handleNavigatePage}
        onSelectCategory={(mainId) => handleSelectCategory(mainId, 'all')}
        onSelectWholesale={handleSelectWholesale}
      />
        </>
      )}

      {/* SHOP MENU OVERLAY: All 5 Main Categories, 22 Sub-Categories & 44 Transparent PNG Products */}
      <ShopCatalogModal
        open={shopCatalogOpen}
        thumbnails={thumbnails}
        selectedColors={selectedColors}
        selectedMainCategoryId={selectedMainCategoryId}
        selectedSubCategoryId={selectedSubCategoryId}
        specialFilter={specialFilter}
        searchQuery={searchQuery}
        wishlistIds={wishlistIds}
        onClose={() => setShopCatalogOpen(false)}
        onSelectCategory={handleSelectCategory}
        onClearFilters={handleClearCatalogFilters}
        onSearchChange={(q) => setSearchQuery(q)}
        onToggleWishlist={handleToggleWishlist}
        onOpenProduct={(product) => setInspectedProduct(product)}
        onCustomizeProduct={(product) => setCustomizedProduct(product)}
        isUnlocked={Boolean(activeMember)}
        onRequestSignup={() => setSignupModalOpen(true)}
      />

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
        onTagForQuote={handleTagProductForQuote}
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
        isUnlocked={Boolean(activeMember)}
        onRequestSignup={() => setSignupModalOpen(true)}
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
        onRequestQuote={() => handleNavigatePage('contact')}
      />

      {/* Free Account Sign-Up / Sign-In Modal (Unlocks All Catalog Products) */}
      <FreeSignupModal
        open={signupModalOpen}
        activeMember={activeMember}
        onClose={() => setSignupModalOpen(false)}
        onAuthChange={(member) => setActiveMember(member)}
      />
    </div>
  );
}
