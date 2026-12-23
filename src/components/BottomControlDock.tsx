import { ArrowDown, Eye, Maximize2, Paintbrush, Plus, Sparkles } from 'lucide-react';
import { ApparelProduct } from '../data/catalog';
import { formatUnitPrice } from '../utils/pricingEngine';
import { CameraFocusMode } from './RealisticTryOnStage';

interface BottomControlDockProps {
  activeItem: ApparelProduct;
  activeIndex: number;
  totalHeroCount: number;
  cameraMode: CameraFocusMode;
  onToggleCameraMode: () => void;
  onInspectProduct: () => void;
  onCustomizeProduct: () => void;
  onAddActiveToBag: () => void;
  onJumpToGallery: () => void;
  justAdded: boolean;
}

export function BottomControlDock({
  activeItem,
  activeIndex,
  totalHeroCount,
  cameraMode,
  onToggleCameraMode,
  onInspectProduct,
  onCustomizeProduct,
  onAddActiveToBag,
  onJumpToGallery,
  justAdded,
}: BottomControlDockProps) {
  const stepText = `${String(activeIndex + 1).padStart(2, '0')} / ${String(totalHeroCount).padStart(2, '0')}`;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex flex-col items-center gap-2 px-4 sm:bottom-6">
      <div className="pointer-events-auto flex max-w-[96vw] items-center gap-2.5 rounded-full border border-[#0f1012]/12 bg-white/94 px-4 py-2 shadow-[0_14px_38px_rgba(15,16,18,0.12)] sm:gap-3.5 sm:px-5">
        {/* Active worn item label (no flat duplicate image, no color switcher) */}
        <button
          type="button"
          onClick={onInspectProduct}
          title="View product specs"
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group focus-visible:outline-none"
        >
          <div className="min-w-0">
            <p className="max-w-[180px] sm:max-w-[220px] truncate text-xs font-bold text-[#0f1012] group-hover:text-[#e11d24] transition-colors">
              {activeItem.name}
            </p>
            <p className="text-[11px] text-zinc-500 truncate tabular-nums">
              {stepText} · <span className="font-bold text-[#0f1012]">{formatUnitPrice(activeItem.price)}</span> · {activeItem.moq}
            </p>
          </div>
        </button>

        <div className="h-5 w-px bg-zinc-200 shrink-0" aria-hidden="true" />

        {/* Focus Toggle */}
        <button
          type="button"
          onClick={onToggleCameraMode}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24] ${
            cameraMode === 'focus'
              ? 'bg-[#0f1012] text-white'
              : 'bg-zinc-100 text-[#0f1012] hover:bg-zinc-200/80'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden md:inline">
            {cameraMode === 'focus' ? 'Full Body' : 'Close-Up'}
          </span>
        </button>

        {/* Details Quick Open */}
        <button
          type="button"
          onClick={onInspectProduct}
          title="Open specs & custom branding"
          className="hidden sm:flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-[#0f1012] transition-colors hover:bg-zinc-200/80 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24]"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Specs</span>
        </button>

        {/* Direct Customizer Studio Launch */}
        <button
          type="button"
          onClick={onCustomizeProduct}
          title="Add custom text & logo on this garment"
          className="flex items-center gap-1.5 rounded-full bg-[#0f1012] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24]"
        >
          <Paintbrush className="h-3.5 w-3.5 text-[#e11d24]" />
          <span className="hidden md:inline">Customize</span>
        </button>

        {/* Add Active Piece to Bag (Brand Signal Red) */}
        <button
          type="button"
          onClick={onAddActiveToBag}
          className="flex items-center gap-1.5 rounded-full bg-[#e11d24] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#c0141b] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f1012]"
        >
          {justAdded ? (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              <span>Added</span>
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </>
          )}
        </button>

        {/* Jump to Product Gallery */}
        <button
          type="button"
          onClick={onJumpToGallery}
          title="Scroll down to Product Gallery"
          className="flex items-center gap-1 rounded-full bg-[#0f1012] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24]"
        >
          <span className="hidden sm:inline">Catalog</span>
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
