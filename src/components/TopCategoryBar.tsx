import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  BRAND_INFO,
  MAIN_CATEGORIES,
  getSubCategoriesForMain,
} from '../data/catalog';

export type CatalogSpecialFilter = 'all' | 'special-offer' | 'wishlist';

interface TopCategoryBarProps {
  activeSection: 'hero' | 'gallery';
  selectedMainCategoryId: string;
  selectedSubCategoryId: string;
  specialFilter: CatalogSpecialFilter;
  searchQuery: string;
  wishlistCount: number;
  bagCount: number;
  onSelectHome: () => void;
  onSelectCategory: (mainCategoryId: string, subCategoryId?: string) => void;
  onSelectSpecialOffer: () => void;
  onSelectWholesale: () => void;
  onToggleWishlistView: () => void;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  onOpenBag: () => void;
  onResetView: () => void;
}

export function TopCategoryBar({
  activeSection,
  specialFilter,
  searchQuery,
  wishlistCount,
  bagCount,
  onSelectHome,
  onSelectCategory,
  onToggleWishlistView,
  onSearchChange,
  onSearchSubmit,
  onOpenBag,
  onResetView,
}: TopCategoryBarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Close search/mobile drawer on Escape
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const handlePickCategory = (mainId: string, subId = 'all') => {
    setMobileMenuOpen(false);
    onSelectCategory(mainId, subId);
  };

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 bg-white border-b border-zinc-200/90 shadow-[0_2px_16px_rgba(15,16,18,0.05)]"
    >
      {/* PRIMARY 3-ZONE TOP STORE BAR */}
      <div className="mx-auto flex h-[60px] sm:h-[66px] max-w-[1440px] items-center justify-between px-4 sm:px-8">
        {/* LEFT NAVIGATION LINKS: HOME */}
        <nav
          aria-label="Primary store navigation"
          className="flex items-center gap-5 lg:gap-7"
        >
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle shop menu"
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-md text-[#0f1012] hover:bg-zinc-100 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onSelectHome}
            className={`hidden md:inline-flex items-center pb-0.5 text-[13px] font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer ${
              activeSection === 'hero'
                ? 'border-b-2 border-[#0f1012] text-[#0f1012]'
                : 'border-b-2 border-transparent text-[#0f1012] hover:text-[#e11d24]'
            }`}
          >
            HOME
          </button>
        </nav>

        {/* CENTER BRAND CREST LOGO */}
        <button
          type="button"
          onClick={onSelectHome}
          aria-label="Custom Apparel Home"
          className="flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24] rounded-md px-1"
        >
          <img
            src={BRAND_INFO.logoUrl}
            alt={BRAND_INFO.name}
            referrerPolicy="no-referrer"
            className="h-9 sm:h-10 w-auto object-contain"
          />
        </button>

        {/* RIGHT UTILITY ICONS */}
        <div className="flex items-center gap-4 lg:gap-6">

          {/* Search Icon */}
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search custom apparel products"
            title="Search products"
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${
              searchOpen || searchQuery
                ? 'bg-[#0f1012] text-white'
                : 'text-[#0f1012] hover:bg-zinc-100 hover:text-[#e11d24]'
            }`}
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>

          {/* Studio / Account Reset Icon */}
          <button
            type="button"
            onClick={onResetView}
            aria-label="Try-On Studio account view"
            title="Try-On Studio Home"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full text-[#0f1012] hover:bg-zinc-100 hover:text-[#e11d24] transition-colors cursor-pointer"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>

          {/* Wishlist Heart Icon */}
          <button
            type="button"
            onClick={onToggleWishlistView}
            aria-label="Saved wishlist items"
            title="Wishlist"
            className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${
              specialFilter === 'wishlist'
                ? 'text-[#e11d24] bg-[#e11d24]/10'
                : 'text-[#0f1012] hover:bg-zinc-100 hover:text-[#e11d24]'
            }`}
          >
            <Heart
              className="h-[18px] w-[18px]"
              strokeWidth={1.75}
              fill={wishlistCount > 0 ? '#e11d24' : 'none'}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0f1012] px-1 text-[10px] font-bold text-white tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Shopping Bag Icon + Red Badge (exact match to screenshot) */}
          <button
            type="button"
            onClick={onOpenBag}
            aria-label="Open shopping bag"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#0f1012] hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.75} />
            <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#e11d24] px-1 text-[10px] font-extrabold text-white tabular-nums shadow-sm">
              {bagCount}
            </span>
          </button>
        </div>
      </div>

      {/* INLINE EXPANDABLE SEARCH BAR */}
      {searchOpen && (
        <div className="border-t border-zinc-100 bg-[#fafaf9] px-4 py-3 sm:px-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit();
            }}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <Search className="h-4 w-4 text-zinc-400 shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search bomber, denim, leather, sports bra, yoga leggings, baseball, soccer, varsity..."
              className="flex-1 bg-transparent text-sm text-[#0f1012] placeholder:text-zinc-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-xs font-semibold text-zinc-500 hover:text-[#0f1012] cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              className="rounded-md bg-[#0f1012] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#e11d24] transition-colors cursor-pointer"
            >
              Find
            </button>
          </form>
        </div>
      )}

      {/* MOBILE DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-200 bg-white max-h-[80vh] overflow-y-auto px-5 py-5 space-y-5">
          <div className="flex flex-wrap gap-2 border-b border-zinc-100 pb-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSelectHome();
              }}
              className="rounded-md bg-[#0f1012] px-3 py-1.5 text-xs font-bold uppercase text-white cursor-pointer"
            >
              HOME
            </button>
          </div>

          {MAIN_CATEGORIES.map((mainCat) => {
            const subs = getSubCategoriesForMain(mainCat.id);
            return (
              <div key={mainCat.id} className="space-y-2">
                <button
                  type="button"
                  onClick={() => handlePickCategory(mainCat.id, 'all')}
                  className="text-left text-xs font-extrabold uppercase tracking-wider text-[#0f1012] hover:text-[#e11d24] cursor-pointer"
                >
                  {mainCat.name}
                </button>
                <div className="grid grid-cols-2 gap-1.5 pl-2">
                  {subs.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => handlePickCategory(mainCat.id, sub.id)}
                      className="text-left text-xs uppercase text-zinc-600 hover:text-[#e11d24] py-0.5 cursor-pointer"
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </header>
  );
}
