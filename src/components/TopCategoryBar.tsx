import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  MAIN_CATEGORIES,
  getSubCategoriesForMain,
} from '../data/catalog';
import { SitePageId } from '../data/sitePages';
import { SITE_BRAND } from '../data/brandConfig';
import { MemberAccount } from './FreeSignupModal';

export type CatalogSpecialFilter = 'all' | 'special-offer' | 'wishlist';

interface TopCategoryBarProps {
  activePage: SitePageId;
  activeSection: 'hero' | 'gallery';
  selectedMainCategoryId: string;
  selectedSubCategoryId: string;
  specialFilter: CatalogSpecialFilter;
  searchQuery: string;
  wishlistCount: number;
  bagCount: number;
  onSelectHome: () => void;
  onSelectAbout: () => void;
  onSelectCategory: (mainCategoryId: string, subCategoryId?: string) => void;
  onSelectSpecialOffer: () => void;
  onSelectWholesale: () => void;
  onToggleWishlistView: () => void;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  onOpenBag: () => void;
  onResetView: () => void;
  activeMember?: MemberAccount | null;
  onOpenAccount?: () => void;
}

export function TopCategoryBar({
  activePage,
  activeSection,
  selectedMainCategoryId,
  selectedSubCategoryId,
  specialFilter,
  searchQuery,
  wishlistCount,
  bagCount,
  onSelectHome,
  onSelectAbout,
  onSelectCategory,
  onSelectSpecialOffer,
  onSelectWholesale,
  onToggleWishlistView,
  onSearchChange,
  onSearchSubmit,
  onOpenBag,
  onResetView,
  activeMember = null,
  onOpenAccount,
}: TopCategoryBarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopMenuOpen, setShopMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const shopCloseTimerRef = useRef<number | null>(null);

  const clearShopCloseTimer = () => {
    if (shopCloseTimerRef.current !== null) {
      window.clearTimeout(shopCloseTimerRef.current);
      shopCloseTimerRef.current = null;
    }
  };

  const openShopMenu = () => {
    clearShopCloseTimer();
    setShopMenuOpen(true);
  };

  const scheduleCloseShopMenu = () => {
    clearShopCloseTimer();
    shopCloseTimerRef.current = window.setTimeout(() => {
      setShopMenuOpen(false);
    }, 260);
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      clearShopCloseTimer();
    };
  }, []);

  // Close menus/search on Escape or outside click
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
        setShopMenuOpen(false);
      }
    };
    const onOutsideClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setShopMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    document.addEventListener('mousedown', onOutsideClick);
    return () => {
      window.removeEventListener('keydown', onEsc);
      document.removeEventListener('mousedown', onOutsideClick);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const handlePickCategory = (mainId: string, subId = 'all') => {
    clearShopCloseTimer();
    setShopMenuOpen(false);
    setMobileMenuOpen(false);
    onSelectCategory(mainId, subId);
  };

  return (
    <>
      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-[45] bg-white border-b border-[#d4a017]/35 shadow-[0_2px_16px_rgba(15,16,18,0.05)]"
      >
        {/* PRIMARY 3-ZONE TOP STORE BAR */}
        <div className="mx-auto flex h-[60px] sm:h-[66px] max-w-[1440px] items-center justify-between gap-1 sm:gap-2 px-2.5 sm:px-8">
          {/* LEFT NAVIGATION LINKS: HOME, SHOP, ABOUT US */}
          <nav
            aria-label="Primary store navigation"
            className="flex flex-1 self-stretch items-center gap-4 lg:gap-7"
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
              onClick={() => {
                setShopMenuOpen(false);
                onSelectHome();
              }}
              className={`hidden md:inline-flex items-center pb-0.5 text-[12px] lg:text-[13px] font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                activePage === 'home' && activeSection === 'hero' && specialFilter === 'all'
                  ? 'border-b-2 border-[#d4a017] text-[#0f1012]'
                  : 'border-b-2 border-transparent text-[#0f1012] hover:text-[#e11d24]'
              }`}
            >
              HOME
            </button>

            {/* SHOP MEGA-MENU TRIGGER — full header height so zero dead gap */}
            <div
              className="relative hidden md:flex self-stretch items-center"
              onMouseEnter={openShopMenu}
              onMouseLeave={scheduleCloseShopMenu}
            >
              <button
                type="button"
                onClick={() => {
                  clearShopCloseTimer();
                  setShopMenuOpen((v) => !v);
                }}
                aria-expanded={shopMenuOpen}
                className={`inline-flex h-full items-center gap-1 text-[12px] lg:text-[13px] font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
                  shopMenuOpen || (activePage === 'home' && selectedMainCategoryId !== 'all')
                    ? 'border-[#e11d24] text-[#e11d24]'
                    : 'border-transparent text-[#0f1012] hover:text-[#e11d24]'
                }`}
              >
                <span>SHOP</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    shopMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {/* DIRECT ABOUT US LINK (INFORMATION menu removed) */}
            <button
              type="button"
              onClick={() => {
                clearShopCloseTimer();
                setShopMenuOpen(false);
                onSelectAbout();
              }}
              className={`hidden md:inline-flex items-center pb-0.5 text-[12px] lg:text-[13px] font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
                activePage === 'about'
                  ? 'border-[#e11d24] text-[#e11d24]'
                  : 'border-transparent text-[#0f1012] hover:text-[#e11d24]'
              }`}
            >
              ABOUT US
            </button>
          </nav>

          {/* CENTER BRAND LOGO */}
          <button
            type="button"
            onClick={() => {
              setShopMenuOpen(false);
              onSelectHome();
            }}
            aria-label={SITE_BRAND.name}
            className="flex shrink-0 items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24] rounded-md px-1"
          >
            <img
              src={SITE_BRAND.logoLightUrl}
              alt={SITE_BRAND.name}
              className="h-8 sm:h-10 w-auto object-contain"
            />
          </button>

          {/* RIGHT NAVIGATION + UTILITY ICONS */}
          <div className="flex flex-1 items-center justify-end gap-0.5 sm:gap-3 lg:gap-5">
            <button
              type="button"
              onClick={() => {
                setShopMenuOpen(false);
                onSelectWholesale();
              }}
              className="hidden md:inline-flex items-center pb-0.5 text-[12px] lg:text-[13px] font-semibold tracking-[0.06em] uppercase text-[#0f1012] border-b-2 border-transparent hover:border-[#d4a017] hover:text-[#a67608] transition-colors cursor-pointer whitespace-nowrap"
            >
              WHOLESALE
            </button>

            <button
              type="button"
              onClick={() => {
                setShopMenuOpen(false);
                onSelectSpecialOffer();
              }}
              className={`hidden md:inline-flex items-center pb-0.5 text-[12px] lg:text-[13px] font-extrabold tracking-[0.06em] uppercase border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                specialFilter === 'special-offer'
                  ? 'border-[#e11d24] text-[#e11d24]'
                  : 'border-transparent text-[#e11d24] hover:opacity-80'
              }`}
            >
              SPECIAL OFFER!
            </button>

            {/* Search Icon */}
            <button
              type="button"
              onClick={() => {
                setShopMenuOpen(false);
                setSearchOpen((v) => !v);
              }}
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

            {/* Free Account / Member Sign In */}
            <button
              type="button"
              onClick={() => {
                setShopMenuOpen(false);
                if (onOpenAccount) {
                  onOpenAccount();
                } else {
                  onResetView();
                }
              }}
              aria-label={activeMember ? `Account: ${activeMember.fullName}` : 'Free Sign Up / Sign In'}
              title={activeMember ? `Signed in as ${activeMember.fullName}` : 'Free Sign Up'}
              className={`relative flex h-9 items-center justify-center gap-1.5 rounded-full transition-colors cursor-pointer ${
                activeMember
                  ? 'bg-emerald-50 border border-emerald-200 px-2.5 text-emerald-800 hover:bg-emerald-100'
                  : 'w-9 text-[#0f1012] hover:bg-zinc-100 hover:text-[#e11d24]'
              }`}
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.75} />
              {activeMember && (
                <span className="hidden lg:inline text-[11px] font-bold max-w-[80px] truncate">
                  {activeMember.fullName.split(' ')[0]}
                </span>
              )}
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
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#d4a017] px-1 text-[10px] font-bold text-[#0f1012] tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Bag Icon + Red Badge */}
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

        {/* DESKTOP FULL-WIDTH SHOP MEGA-MENU — seamless top edge + hover grace delay */}
        {shopMenuOpen && (
          <div
            onMouseEnter={openShopMenu}
            onMouseLeave={scheduleCloseShopMenu}
            className="hidden md:block absolute inset-x-0 top-full border-t border-zinc-200 bg-white shadow-[0_24px_60px_rgba(15,16,18,0.14)]"
          >
            <div className="mx-auto max-w-[1440px] px-8 py-6">
              <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-3">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0f1012]">
                  All Categories
                </p>
                <button
                  type="button"
                  onClick={() => handlePickCategory('all', 'all')}
                  className="text-xs font-bold uppercase tracking-wider text-[#e11d24] hover:underline cursor-pointer"
                >
                  Browse Complete Catalog →
                </button>
              </div>
              <div className="grid grid-cols-5 gap-6">
                {MAIN_CATEGORIES.map((mainCat) => {
                  const subs = getSubCategoriesForMain(mainCat.id);
                  const isMainActive = selectedMainCategoryId === mainCat.id;
                  return (
                    <div key={mainCat.id} className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => handlePickCategory(mainCat.id, 'all')}
                        className={`text-left text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                          isMainActive
                            ? 'text-[#e11d24]'
                            : 'text-[#0f1012] hover:text-[#e11d24]'
                        }`}
                      >
                        {mainCat.name}
                      </button>
                      <ul className="space-y-1.5 border-t border-zinc-100 pt-2">
                        {subs.map((sub) => {
                          const isSubActive = selectedSubCategoryId === sub.id;
                          return (
                            <li key={sub.id}>
                              <button
                                type="button"
                                onClick={() => handlePickCategory(mainCat.id, sub.id)}
                                className={`text-left text-xs transition-colors cursor-pointer ${
                                  isSubActive
                                    ? 'font-bold text-[#e11d24]'
                                    : 'text-zinc-600 hover:text-[#0f1012]'
                                }`}
                              >
                                {sub.name}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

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
          <div className="md:hidden border-t border-zinc-200 bg-white max-h-[calc(100dvh-60px)] overflow-y-auto px-4 py-5 space-y-5">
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
              <button
                type="button"
                onClick={() => handlePickCategory('all', 'all')}
                className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-bold uppercase text-[#0f1012] cursor-pointer"
              >
                SHOP
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSelectAbout();
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-bold uppercase cursor-pointer ${
                  activePage === 'about'
                    ? 'bg-[#e11d24] text-white'
                    : 'border border-zinc-300 text-[#0f1012]'
                }`}
              >
                ABOUT US
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSelectWholesale();
                }}
                className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-bold uppercase text-[#0f1012] cursor-pointer"
              >
                WHOLESALE
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSelectSpecialOffer();
                }}
                className="rounded-md bg-[#e11d24] px-3 py-1.5 text-xs font-bold uppercase text-white cursor-pointer"
              >
                SPECIAL OFFER!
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
    </>
  );
}
