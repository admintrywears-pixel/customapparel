import {
  ArrowUpRight,
  FolderOpen,
  Heart,
  Paintbrush,
  Search,
  Tag,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import {
  ApparelProduct,
  BRAND_INFO,
  CATALOG_PRODUCTS,
  MAIN_CATEGORIES,
  SwatchColor,
  getColorForItem,
  getProductById,
  getSubCategoriesForMain,
} from '../data/catalog';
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
}: ShopCatalogModalProps) {
  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  if (!open) return null;

  const activeMainCat =
    MAIN_CATEGORIES.find((c) => c.id === selectedMainCategoryId) ?? null;

  const activeSubCategories = activeMainCat
    ? getSubCategoriesForMain(activeMainCat.id)
    : [];

  const activeSubCat =
    activeSubCategories.find((s) => s.id === selectedSubCategoryId) ?? null;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = CATALOG_PRODUCTS.filter((item) => {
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
      ? 'SAVED WISHLIST GARMENTS'
      : specialFilter === 'special-offer'
      ? 'SPECIAL OFFER CUSTOM APPAREL'
      : activeSubCat
      ? activeSubCat.name.toUpperCase()
      : activeMainCat
      ? activeMainCat.name
      : 'ALL SHOP CATEGORIES';

  const headingDesc =
    specialFilter === 'wishlist'
      ? 'Your saved blank garments ready for branding or DTF customization.'
      : specialFilter === 'special-offer'
      ? 'Limited wholesale deals across outerwear, fitness apparel, sportswear, and team stock.'
      : activeSubCat
      ? activeSubCat.description
      : activeMainCat
      ? activeMainCat.description
      : 'Select a category or sub-category below, then click any product to open full specs and customize it.';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Shop Categories & Products"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[92vh] w-full max-w-[1380px] flex-col overflow-hidden rounded-2xl border border-[#0f1012]/15 bg-white shadow-[0_32px_90px_rgba(0,0,0,0.42)]"
      >
        {/* TOP HEADER & CATEGORY FILTER STRIP */}
        <div className="border-b border-zinc-200 bg-[#efeeec] px-5 py-5 sm:px-8 shrink-0">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#e11d24]">
                {BRAND_INFO.domain} · {filteredProducts.length} Transparent PNG Products
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f1012]">
                {headingTitle}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-zinc-600 line-clamp-2">
                {headingDesc}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Inline Search */}
              <div className="flex w-[210px] sm:w-[270px] items-center gap-2 rounded-lg border border-black/15 bg-white px-3 py-2">
                <Search className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search styles, fabrics..."
                  aria-label="Filter shop catalog"
                  className="w-full bg-transparent text-xs text-[#0f1012] placeholder:text-zinc-400 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Shop Catalog"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0f1012] text-white hover:bg-[#e11d24] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 5 Main Category Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectCategory('all', 'all')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                selectedMainCategoryId === 'all' && specialFilter === 'all'
                  ? 'bg-[#0f1012] text-white'
                  : 'bg-white text-[#0f1012] border border-zinc-300 hover:border-[#0f1012]'
              }`}
            >
              All ({CATALOG_PRODUCTS.length})
            </button>

            {MAIN_CATEGORIES.map((cat) => {
              const count = CATALOG_PRODUCTS.filter(
                (p) => p.mainCategoryId === cat.id
              ).length;
              const active =
                selectedMainCategoryId === cat.id && specialFilter === 'all';
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id, 'all')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#e11d24] text-white'
                      : 'bg-white text-[#0f1012] border border-zinc-300 hover:border-[#e11d24] hover:text-[#e11d24]'
                  }`}
                >
                  {cat.shortName} ({count})
                </button>
              );
            })}

            {(specialFilter !== 'all' || normalizedQuery) && (
              <button
                type="button"
                onClick={onClearFilters}
                className="ml-auto rounded-md border border-[#e11d24] bg-white px-3 py-1.5 text-xs font-bold uppercase text-[#e11d24] hover:bg-[#e11d24] hover:text-white transition-colors cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* SCROLLABLE SUB-CATEGORIES & PRODUCT GRID */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          {/* Opened Category Sub-Categories Visual Shelf */}
          {activeMainCat && activeSubCategories.length > 0 && specialFilter === 'all' && (
            <div className="mb-6 rounded-2xl border border-zinc-200 bg-[#fafaf9] p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-[#e11d24]" />
                  <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#0f1012]">
                    {activeMainCat.shortName} Sub-Categories ({activeSubCategories.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCategory(activeMainCat.id, 'all')}
                  className={`rounded-md px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                    selectedSubCategoryId === 'all'
                      ? 'bg-[#0f1012] text-white'
                      : 'border border-zinc-300 bg-white text-[#0f1012] hover:border-[#0f1012]'
                  }`}
                >
                  Show All {activeMainCat.shortName}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                {activeSubCategories.map((sub) => {
                  const subCount = CATALOG_PRODUCTS.filter(
                    (p) => p.subCategoryId === sub.id
                  ).length;
                  const subPreview = getProductById(sub.previewProductId);
                  const subPreviewThumb = subPreview
                    ? thumbnails[`${subPreview.id}::${subPreview.defaultColorId}`] ||
                      subPreview.productCrop.sheetUrl
                    : '';
                  const active = selectedSubCategoryId === sub.id;

                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() =>
                        onSelectCategory(
                          activeMainCat.id,
                          active ? 'all' : sub.id
                        )
                      }
                      className={`group flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#e11d24] bg-[#e11d24]/5 ring-1 ring-[#e11d24]'
                          : 'border-zinc-200 bg-white hover:border-[#0f1012]/40'
                      }`}
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#f4f3f0] p-1">
                        {subPreviewThumb && (
                          <img
                            src={subPreviewThumb}
                            alt={sub.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`truncate text-xs font-extrabold ${
                            active ? 'text-[#e11d24]' : 'text-[#0f1012]'
                          }`}
                        >
                          {sub.name}
                        </p>
                        <p className="text-[11px] font-semibold text-zinc-500">
                          {subCount} {subCount === 1 ? 'style' : 'styles'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 bg-[#fafaf9] p-12 text-center">
              <p className="font-display text-lg font-bold text-[#0f1012]">
                No matching products found
              </p>
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-4 rounded-full bg-[#0f1012] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#e11d24] transition-colors cursor-pointer"
              >
                Show All {CATALOG_PRODUCTS.length} Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((product) => {
                const color =
                  selectedColors[product.id] ??
                  getColorForItem(product, product.defaultColorId);
                const thumbUrl = thumbnails[`${product.id}::${color.id}`];
                const isSaved = wishlistIds.includes(product.id);
                const subName =
                  activeSubCategories.find((s) => s.id === product.subCategoryId)
                    ?.name ?? product.subCategoryId.replace(/-/g, ' ');

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0f1012]/35 hover:shadow-[0_14px_34px_rgba(15,16,18,0.10)]"
                  >
                    {/* Transparent PNG Studio Frame — clicking opens Product Detail */}
                    <div className="relative flex h-[250px] items-center justify-center bg-[#f4f3f0] p-4 overflow-hidden">
                      <div className="absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
                        <span className="rounded bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-600 border border-black/5">
                          {subName}
                        </span>
                        <div className="flex items-center gap-1">
                          {product.isSpecialOffer && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#e11d24] px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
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
                            className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                              isSaved
                                ? 'border-[#e11d24] bg-[#e11d24] text-white'
                                : 'border-black/10 bg-white/90 text-zinc-600 hover:text-[#e11d24]'
                            }`}
                          >
                            <Heart
                              className="h-3.5 w-3.5"
                              fill={isSaved ? 'currentColor' : 'none'}
                            />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenProduct(product);
                        }}
                        className="flex h-full w-full items-center justify-center pt-4 cursor-pointer focus:outline-none"
                        aria-label={`Open ${product.name}`}
                      >
                        <img
                          src={thumbUrl || product.productCrop.sheetUrl}
                          alt={`${product.name} — ${color.name}`}
                          referrerPolicy="no-referrer"
                          className="h-full max-h-[195px] w-full object-contain transition-transform duration-300 group-hover:scale-105 select-none"
                        />
                      </button>

                      <span className="pointer-events-none absolute bottom-2 right-2.5 inline-flex items-center gap-1 rounded bg-[#0f1012]/85 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        Open Product
                        <ArrowUpRight className="h-2.5 w-2.5 text-[#e11d24]" />
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenProduct(product);
                        }}
                        className="text-left cursor-pointer focus:outline-none"
                      >
                        <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500">
                          <span>{product.fit}</span>
                          <span>{product.moq}</span>
                        </div>
                        <h3 className="mt-1 font-display text-sm font-extrabold text-[#0f1012] line-clamp-1 group-hover:text-[#e11d24] transition-colors">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-zinc-500 line-clamp-1">
                          {product.subtitle}
                        </p>

                        <div className="mt-2 flex items-baseline gap-2">
                          <span className="font-display text-base font-extrabold tabular-nums text-[#0f1012]">
                            ${product.price}
                          </span>
                          {product.originalPrice && (
                            <span className="text-xs text-zinc-400 line-through tabular-nums">
                              ${product.originalPrice}
                            </span>
                          )}
                          <span className="ml-auto flex items-center gap-1 text-[11px] font-semibold text-zinc-500">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                              style={{ backgroundColor: color.hex }}
                            />
                            {color.name}
                          </span>
                        </div>
                      </button>

                      <div className="mt-3.5 flex items-center gap-2 border-t border-zinc-100 pt-3">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenProduct(product);
                          }}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0f1012] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#e11d24] cursor-pointer"
                        >
                          <span>Open Product</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onCustomizeProduct(product);
                          }}
                          title="Customize Logo (Blank Garment)"
                          aria-label={`Customize ${product.name} logo`}
                          className="flex h-[34px] items-center justify-center gap-1 rounded-lg border border-zinc-300 px-2.5 text-xs font-bold text-[#0f1012] transition-colors hover:border-[#e11d24] hover:text-[#e11d24] cursor-pointer"
                        >
                          <Paintbrush className="h-3.5 w-3.5" />
                          <span>Customize</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
