import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Heart,
  Lock,
  Paintbrush,
  Search,
  SlidersHorizontal,
  Tag,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  ALL_PRODUCTS,
  ApparelProduct,
  MAIN_CATEGORIES,
  SwatchColor,
  getColorForItem,
  getProductById,
  getSubCategoriesForMain,
} from '../data/catalog';
import { calculateBulkQuote, formatUnitPrice } from '../utils/pricingEngine';
import { CatalogSpecialFilter } from './TopCategoryBar';

interface ShopCatalogModalProps {
  open: boolean;
  thumbnails: Record<string, string>;
  selectedColors: Record<string, SwatchColor>;
  selectedMainCategoryId: string;
  selectedSubCategoryId: string;
  specialFilter: CatalogSpecialFilter;
  searchQuery: string;
  wishlistIds: string[];
  onClose: () => void;
  onSelectCategory: (mainCategoryId: string, subCategoryId?: string) => void;
  onClearFilters: () => void;
  onSearchChange: (q: string) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: ApparelProduct) => void;
  onCustomizeProduct: (product: ApparelProduct) => void;
  isUnlocked?: boolean;
  onRequestSignup?: () => void;
}

export function ShopCatalogModal({
  open,
  thumbnails,
  selectedColors,
  selectedMainCategoryId,
  selectedSubCategoryId,
  specialFilter,
  searchQuery,
  wishlistIds,
  onClose,
  onSelectCategory,
  onClearFilters,
  onSearchChange,
  onToggleWishlist,
  onOpenProduct,
  onCustomizeProduct,
  isUnlocked = false,
  onRequestSignup,
}: ShopCatalogModalProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const gridScrollRef = useRef<HTMLDivElement | null>(null);

  // Lock background landing-page scroll while full-page catalog is active
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileFiltersOpen) {
          setMobileFiltersOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onEsc);
    };
  }, [open, onClose, mobileFiltersOpen]);

  // Reset product grid scroll to top when switching category / filter / search
  useEffect(() => {
    if (!open) return;
    gridScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [open, selectedMainCategoryId, selectedSubCategoryId, specialFilter, searchQuery]);

  if (!open) return null;

  const activeMainCat =
    MAIN_CATEGORIES.find((c) => c.id === selectedMainCategoryId) ?? null;

  const activeSubCategories = activeMainCat
    ? getSubCategoriesForMain(activeMainCat.id)
    : [];

  const activeSubCat =
    activeSubCategories.find((s) => s.id === selectedSubCategoryId) ?? null;

  const allSubMap = new Map<string, string>();
  for (const main of MAIN_CATEGORIES) {
    for (const sub of getSubCategoriesForMain(main.id)) {
      allSubMap.set(sub.id, sub.name);
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = ALL_PRODUCTS.filter((item) => {
    if (specialFilter === 'special-offer' && !item.isSpecialOffer) return false;
    if (specialFilter === 'wishlist' && !wishlistIds.includes(item.id)) return false;

    if (selectedMainCategoryId !== 'all') {
      if (item.mainCategoryId !== selectedMainCategoryId) return false;
      if (selectedSubCategoryId !== 'all' && item.subCategoryId !== selectedSubCategoryId) {
        return false;
      }
    }

    if (normalizedQuery) {
      const hay =
        `${item.name} ${item.subtitle} ${item.fabricSpec} ${item.mainCategoryId} ${item.subCategoryId}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }

    return true;
  });

  const headingTitle =
    specialFilter === 'wishlist'
      ? 'Saved Wishlist'
      : specialFilter === 'special-offer'
      ? 'Special Offers'
      : activeSubCat
      ? activeSubCat.name
      : activeMainCat
      ? activeMainCat.shortName
      : 'All Products';

  const headingDesc =
    specialFilter === 'wishlist'
      ? 'Your saved blank garments ready for branding or DTF customization.'
      : specialFilter === 'special-offer'
      ? 'Limited wholesale deals across outerwear, fitness, sportswear & team stock.'
      : activeSubCat
      ? activeSubCat.description
      : activeMainCat
      ? activeMainCat.description
      : 'Browse all 5 categories and 25 sub-categories from the left sidebar.';

  const hasActiveFilter =
    specialFilter !== 'all' ||
    Boolean(normalizedQuery) ||
    selectedMainCategoryId !== 'all';

  const renderSidebarContent = (isMobileDrawer = false) => (
    <div className="flex h-full flex-col">
      {/* Sidebar Header (mobile drawer close) */}
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3.5 shrink-0">
        <span className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-[#0f1012]">
          Categories &amp; Filter
        </span>
        {isMobileDrawer ? (
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            aria-label="Close categories sidebar"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 text-[#0f1012] hover:bg-[#e11d24] hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          hasActiveFilter && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-[11px] font-bold text-[#e11d24] hover:underline cursor-pointer"
            >
              Reset
            </button>
          )
        )}
      </div>

      {/* Inline Search */}
      <div className="border-b border-zinc-200 p-3.5 shrink-0">
        <div className="flex items-center gap-2 rounded-lg border border-zinc-300 bg-[#fafaf9] px-3 py-2 focus-within:border-[#e11d24] focus-within:bg-white transition-colors">
          <Search className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search styles, fabrics..."
            aria-label="Filter shop catalog"
            className="w-full bg-transparent text-xs text-[#0f1012] placeholder:text-zinc-400 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="text-zinc-400 hover:text-[#0f1012] cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Category & Nested Sub-Category Tree */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {/* All Products */}
        <button
          type="button"
          onClick={() => {
            onSelectCategory('all', 'all');
            if (isMobileDrawer) setMobileFiltersOpen(false);
          }}
          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
            selectedMainCategoryId === 'all' && specialFilter === 'all'
              ? 'bg-[#0f1012] text-white'
              : 'text-[#0f1012] hover:bg-zinc-100'
          }`}
        >
          <span>All Products</span>
          <span
            className={`tabular-nums text-[11px] font-bold ${
              selectedMainCategoryId === 'all' && specialFilter === 'all'
                ? 'text-zinc-300'
                : 'text-zinc-500'
            }`}
          >
            {ALL_PRODUCTS.length}
          </span>
        </button>

        {/* 5 Main Categories with Expandable Sub-Categories */}
        {MAIN_CATEGORIES.map((cat) => {
          const catCount = ALL_PRODUCTS.filter(
            (p) => p.mainCategoryId === cat.id
          ).length;
          const isMainActive =
            selectedMainCategoryId === cat.id && specialFilter === 'all';
          const subs = getSubCategoriesForMain(cat.id);

          return (
            <div key={cat.id} className="pt-1">
              <button
                type="button"
                onClick={() => {
                  onSelectCategory(cat.id, 'all');
                  if (isMobileDrawer && !isMainActive) {
                    // keep drawer open on mobile so user can pick subcategory right away
                  }
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                  isMainActive
                    ? 'bg-[#e11d24] text-white'
                    : 'text-[#0f1012] hover:bg-zinc-100'
                }`}
              >
                <span className="truncate">{cat.shortName}</span>
                <span
                  className={`flex items-center gap-1 tabular-nums text-[11px] font-bold shrink-0 ${
                    isMainActive ? 'text-white/90' : 'text-zinc-500'
                  }`}
                >
                  {catCount}
                  <ChevronRight
                    className={`h-3 w-3 transition-transform duration-150 ${
                      isMainActive ? 'rotate-90' : ''
                    }`}
                  />
                </span>
              </button>

              {/* Sub-categories list right underneath the active main category */}
              {isMainActive && subs.length > 0 && (
                <div className="mt-1.5 ml-2 border-l-2 border-[#e11d24]/25 pl-2.5 space-y-1 pb-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id, 'all');
                      if (isMobileDrawer) setMobileFiltersOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[11px] font-bold transition-colors cursor-pointer ${
                      selectedSubCategoryId === 'all'
                        ? 'bg-[#0f1012] text-white'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-[#0f1012]'
                    }`}
                  >
                    <span>All {cat.shortName}</span>
                    <span className="tabular-nums opacity-75">{catCount}</span>
                  </button>

                  {subs.map((sub) => {
                    const subCount = ALL_PRODUCTS.filter(
                      (p) => p.subCategoryId === sub.id
                    ).length;
                    const subPreview = getProductById(sub.previewProductId);
                    const subThumb = subPreview
                      ? thumbnails[`${subPreview.id}::${subPreview.defaultColorId}`] ||
                        subPreview.productCrop.sheetUrl
                      : '';
                    const isSubActive = selectedSubCategoryId === sub.id;

                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          onSelectCategory(cat.id, sub.id);
                          if (isMobileDrawer) setMobileFiltersOpen(false);
                        }}
                        className={`group flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-all cursor-pointer ${
                          isSubActive
                            ? 'border-[#e11d24] bg-[#e11d24]/6'
                            : 'border-transparent hover:border-zinc-200 hover:bg-zinc-50'
                        }`}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#f4f3f0] p-0.5">
                          {subThumb && (
                            <img
                              src={subThumb}
                              alt={sub.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-contain"
                            />
                          )}
                        </div>
                        <span
                          className={`min-w-0 flex-1 truncate text-[12px] font-bold ${
                            isSubActive ? 'text-[#e11d24]' : 'text-[#0f1012]'
                          }`}
                        >
                          {sub.name}
                        </span>
                        <span className="shrink-0 text-[10px] font-bold tabular-nums text-zinc-400">
                          {subCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Mobile Reset button */}
        {isMobileDrawer && hasActiveFilter && (
          <div className="pt-3 border-t border-zinc-200">
            <button
              type="button"
              onClick={() => {
                onClearFilters();
                setMobileFiltersOpen(false);
              }}
              className="w-full rounded-lg border border-[#e11d24] bg-white px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#e11d24] hover:bg-[#e11d24] hover:text-white transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* Back to Home Footer */}
      <div className="border-t border-zinc-200 p-3 shrink-0 bg-[#fafaf9]">
        <button
          type="button"
          onClick={() => {
            setMobileFiltersOpen(false);
            onClose();
          }}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#0f1012] hover:border-[#0f1012] hover:bg-[#0f1012] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Home</span>
        </button>
      </div>
    </div>
  );

  return (
    <section
      role="region"
      aria-label="Shop Categories & Products"
      className="fixed inset-x-0 top-[60px] sm:top-[66px] bottom-0 z-[42] flex bg-[#fafaf9]"
    >
      {/* DESKTOP LEFT SIDEBAR (All Filters, Categories & Sub-Categories) */}
      <aside className="hidden md:flex w-[264px] lg:w-[280px] xl:w-[292px] shrink-0 flex-col border-r border-zinc-200 bg-white">
        {renderSidebarContent(false)}
      </aside>

      {/* MOBILE SLIDE-OVER SIDEBAR DRAWER */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-[48] flex md:hidden bg-black/50"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <aside
            className="h-full w-[290px] max-w-[85vw] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* RIGHT MAIN CONTENT: COMPACT HEADER STRIP + IMMEDIATE PRODUCT GRID */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Ultra-compact Single-Row Header Bar so products appear right above the fold */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-white px-4 py-3 sm:px-6 shrink-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              <button
                type="button"
                onClick={onClose}
                className="hover:text-[#0f1012] cursor-pointer"
              >
                Home
              </button>
              {activeMainCat && (
                <>
                  <span>/</span>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(activeMainCat.id, 'all')}
                    className={`hover:text-[#e11d24] cursor-pointer ${
                      !activeSubCat ? 'text-[#e11d24]' : ''
                    }`}
                  >
                    {activeMainCat.shortName}
                  </button>
                </>
              )}
              {activeSubCat && (
                <>
                  <span>/</span>
                  <span className="text-[#e11d24] truncate">{activeSubCat.name}</span>
                </>
              )}
              {!activeMainCat && specialFilter !== 'all' && (
                <>
                  <span>/</span>
                  <span className="text-[#e11d24]">{headingTitle}</span>
                </>
              )}
            </div>

            <div className="mt-0.5 flex flex-wrap items-baseline gap-2.5">
              <h1 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#0f1012] truncate">
                {headingTitle}
              </h1>
              <span className="text-xs font-bold tabular-nums text-zinc-500">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
              </span>
              <span className="hidden xl:inline text-xs text-zinc-400 truncate max-w-[440px]">
                · {headingDesc}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex md:hidden items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0f1012] hover:border-[#e11d24] cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Categories</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Back to Home"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f1012] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#e11d24] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Home</span>
            </button>
          </div>
        </div>

        {/* FULL-HEIGHT SCROLLABLE PRODUCT GRID */}
        <div
          ref={gridScrollRef}
          className="flex-1 overflow-y-auto px-3 py-3 sm:px-6 sm:py-5"
        >
          {filteredProducts.length === 0 ? (
            <div className="mx-auto mt-10 max-w-md rounded-2xl border border-zinc-200 bg-white p-10 text-center">
              <p className="font-display text-lg font-bold text-[#0f1012]">
                No matching products found
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Try clearing the search or picking another category from the left menu.
              </p>
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-4 rounded-full bg-[#0f1012] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#e11d24] transition-colors cursor-pointer"
              >
                Show All {ALL_PRODUCTS.length} Products
              </button>
            </div>
          ) : (
            <>
              {!isUnlocked && onRequestSignup && filteredProducts.length > 3 && (
                <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#e11d24]/25 bg-white px-4 py-3 shadow-sm">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e11d24]/10 text-[#e11d24]">
                      <Lock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-[#0f1012]">
                        Previewing first 3 products per category
                      </p>
                      <p className="text-[11px] text-zinc-600">
                        Create a free account to unlock all blurred garments &amp; wholesale pricing.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onRequestSignup}
                    className="shrink-0 rounded-lg bg-[#e11d24] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
                  >
                    Free Sign Up to Unlock All
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {(() => {
                const seenPerCategory = new Map<string, number>();
                return filteredProducts.map((product) => {
                  const catKey = product.mainCategoryId;
                  const idxInCat = seenPerCategory.get(catKey) ?? 0;
                  seenPerCategory.set(catKey, idxInCat + 1);
                  const isLocked = !isUnlocked && idxInCat >= 3;

                const color =
                  selectedColors[product.id] ??
                  getColorForItem(product, product.defaultColorId);
                const thumbUrl = thumbnails[`${product.id}::${color.id}`];
                const isSaved = wishlistIds.includes(product.id);
                const subName =
                  allSubMap.get(product.subCategoryId) ??
                  product.subCategoryId.replace(/-/g, ' ');

                return (
                  <article
                    key={product.id}
                    className="group relative flex flex-col overflow-hidden rounded-xl sm:rounded-2xl border border-zinc-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0f1012]/35 hover:shadow-[0_14px_30px_rgba(15,16,18,0.09)]"
                  >
                    {isLocked && onRequestSignup && (
                      <button
                        type="button"
                        onClick={onRequestSignup}
                        className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-white/45 p-3 text-center backdrop-blur-[2px] cursor-pointer"
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0f1012] text-white shadow-md">
                          <Lock className="h-4 w-4 text-[#f5c542]" />
                        </span>
                        <span className="rounded-lg bg-[#e11d24] px-3 py-1.5 text-[10px] sm:text-xs font-extrabold text-white shadow-md hover:bg-[#c0141b]">
                          Free Sign Up to View
                        </span>
                      </button>
                    )}

                    {/* Transparent PNG Studio Frame — clicking opens Product Detail */}
                    <div
                      className={`relative flex h-[155px] sm:h-[230px] items-center justify-center bg-[#f4f3f0] p-2.5 sm:p-4 overflow-hidden ${
                        isLocked ? 'blur-[7px] select-none pointer-events-none' : ''
                      }`}
                    >
                      <div className="absolute inset-x-2 top-2 sm:inset-x-3 sm:top-3 z-10 flex items-center justify-between gap-1 sm:gap-2">
                        <span className="rounded bg-white/90 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-zinc-600 border border-black/5 truncate max-w-[92px] sm:max-w-[140px]">
                          {subName}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {product.isSpecialOffer && (
                            <span className="hidden sm:inline-flex items-center gap-1 rounded bg-[#e11d24] px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                              <Tag className="h-2.5 w-2.5" />
                              Offer
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(product.id)}
                            aria-label={
                              isSaved
                                ? `Remove ${product.name} from wishlist`
                                : `Save ${product.name} to wishlist`
                            }
                            aria-pressed={isSaved}
                            className={`flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                              isSaved
                                ? 'border-[#e11d24] bg-[#e11d24] text-white'
                                : 'border-black/10 bg-white/90 text-zinc-600 hover:text-[#e11d24]'
                            }`}
                          >
                            <Heart
                              className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                              fill={isSaved ? 'currentColor' : 'none'}
                            />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="flex h-full w-full items-center justify-center pt-5 sm:pt-4 cursor-pointer focus:outline-none"
                        aria-label={`Open ${product.name}`}
                      >
                        <img
                          src={thumbUrl || product.productCrop.sheetUrl}
                          alt={`${product.name} — ${color.name}`}
                          referrerPolicy="no-referrer"
                          className="h-full max-h-[120px] sm:max-h-[185px] w-full object-contain transition-transform duration-300 group-hover:scale-105 select-none"
                        />
                      </button>

                      <span className="pointer-events-none hidden sm:inline-flex absolute bottom-2 right-2.5 items-center gap-1 rounded bg-[#0f1012]/85 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        Open Product
                        <ArrowUpRight className="h-2.5 w-2.5 text-[#e11d24]" />
                      </span>
                    </div>

                    <div
                      className={`flex flex-1 flex-col justify-between p-2.5 sm:p-3.5 ${
                        isLocked ? 'blur-[4px] select-none pointer-events-none' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="text-left cursor-pointer focus:outline-none"
                      >
                        <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] font-semibold text-zinc-500">
                          <span className="truncate">{product.fit}</span>
                          <span className="shrink-0">{product.moq}</span>
                        </div>
                        <h3 className="mt-1 font-display text-xs sm:text-sm font-extrabold text-[#0f1012] line-clamp-1 group-hover:text-[#e11d24] transition-colors">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 text-[11px] sm:text-xs text-zinc-500 line-clamp-1">
                          {product.subtitle}
                        </p>

                        {(() => {
                          const q = calculateBulkQuote(product, 1);
                          return (
                            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 border-t border-zinc-100 pt-1.5">
                              <div className="flex items-baseline gap-1 min-w-0">
                                <span className="font-display text-sm sm:text-base font-extrabold text-[#0f1012] tabular-nums">
                                  {formatUnitPrice(product.price)}
                                </span>
                                {product.originalPrice && product.originalPrice > product.price && (
                                  <span className="text-[10px] sm:text-[11px] text-zinc-400 line-through tabular-nums">
                                    {formatUnitPrice(product.originalPrice)}
                                  </span>
                                )}
                                <span className="text-[9px] sm:text-[10px] font-semibold text-zinc-500">
                                  /{q.unitLabel}
                                </span>
                              </div>
                              <span className="text-[9px] sm:text-[10px] font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                                Bulk {formatUnitPrice(q.floorPrice)}
                              </span>
                            </div>
                          );
                        })()}

                        <div className="mt-1.5 flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold text-zinc-500">
                          <span
                            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-black/15"
                            style={{ backgroundColor: color.hex }}
                          />
                          <span className="truncate">{color.name}</span>
                        </div>
                      </button>

                      <div className="mt-2.5 sm:mt-3 flex items-center gap-1.5 sm:gap-2 border-t border-zinc-100 pt-2 sm:pt-2.5">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product)}
                          className="flex flex-1 items-center justify-center gap-1 sm:gap-1.5 rounded-lg bg-[#0f1012] px-2 sm:px-2.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white transition-colors hover:bg-[#e11d24] cursor-pointer"
                        >
                          <span>Open</span>
                          <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onCustomizeProduct(product)}
                          title="Customize Logo (Blank Garment)"
                          aria-label={`Customize ${product.name} logo`}
                          className="flex h-[30px] sm:h-[34px] items-center justify-center gap-1 rounded-lg border border-zinc-300 px-2 sm:px-2.5 text-[11px] sm:text-xs font-bold text-[#0f1012] transition-colors hover:border-[#e11d24] hover:text-[#e11d24] cursor-pointer"
                        >
                          <Paintbrush className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          <span className="sm:hidden">Edit</span>
                          <span className="hidden sm:inline">Customize</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
                });
              })()}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
