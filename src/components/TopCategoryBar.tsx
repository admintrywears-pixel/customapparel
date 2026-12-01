import { RotateCcw, ShoppingBag } from 'lucide-react';
import { BRAND_INFO } from '../data/catalog';

interface TopCategoryBarProps {
  activeSection: 'hero' | 'gallery';
  onNavigateSection: (section: 'hero' | 'gallery') => void;
  onResetView: () => void;
  bagCount: number;
  onOpenBag: () => void;
}

export function TopCategoryBar({
  activeSection,
  onNavigateSection,
  onResetView,
  bagCount,
  onOpenBag,
}: TopCategoryBarProps) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5">
      {/* Left: Real Custom Apparel brand logo + name */}
      <button
        type="button"
        onClick={() => onNavigateSection('hero')}
        className="pointer-events-auto flex items-center gap-2.5 shrink-0 rounded-full bg-white/90 px-3 py-1.5 border border-[#0f1012]/10 shadow-[0_6px_20px_rgba(15,16,18,0.06)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24]"
      >
        <img
          src={BRAND_INFO.logoUrl}
          alt={BRAND_INFO.name}
          referrerPolicy="no-referrer"
          className="h-7 w-auto object-contain"
        />
        <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-[#0f1012] whitespace-nowrap shrink-0">
          CUSTOM <span className="text-[#e11d24]">APPAREL</span>
        </span>
      </button>

      {/* Center: Clean single-line Studio / Gallery navigation */}
      <nav
        aria-label="Primary sections"
        className="pointer-events-auto hidden sm:flex items-center gap-1 rounded-full border border-[#0f1012]/10 bg-white/90 p-1 shadow-[0_6px_24px_rgba(15,16,18,0.06)]"
      >
        <button
          type="button"
          onClick={() => onNavigateSection('hero')}
          className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24] ${
            activeSection === 'hero'
              ? 'bg-[#0f1012] text-white'
              : 'text-zinc-600 hover:text-[#0f1012] hover:bg-zinc-900/5'
          }`}
        >
          Try-On Studio
        </button>
        <button
          type="button"
          onClick={() => onNavigateSection('gallery')}
          className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24] ${
            activeSection === 'gallery'
              ? 'bg-[#e11d24] text-white'
              : 'text-zinc-600 hover:text-[#0f1012] hover:bg-zinc-900/5'
          }`}
        >
          Product Gallery
        </button>
      </nav>

      {/* Right: Reset view & Custom Apparel Bag */}
      <div className="pointer-events-auto flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onResetView}
          title="Reset studio view"
          aria-label="Reset studio view"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0f1012]/10 bg-white/90 text-[#0f1012] shadow-[0_4px_16px_rgba(15,16,18,0.06)] transition-colors hover:bg-white hover:text-[#e11d24] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24]"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onOpenBag}
          className="flex h-9 items-center gap-2 rounded-full bg-[#0f1012] px-4 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(15,16,18,0.16)] transition-colors hover:bg-[#e11d24] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24]"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>Bag</span>
          <span className="tabular-nums text-white/75">({bagCount})</span>
        </button>
      </div>
    </header>
  );
}
