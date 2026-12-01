import { ArrowDown, Eye, Maximize2, Plus, Sparkles } from 'lucide-react';
import { ApparelProduct, SwatchColor } from '../data/catalog';
import { CameraFocusMode } from './RealisticTryOnStage';

interface BottomControlDockProps {
  activeItem: ApparelProduct;
  activeColor: SwatchColor;
  activeIndex: number;
  totalHeroCount: number;
  cameraMode: CameraFocusMode;
  onSelectColor: (color: SwatchColor) => void;
  onToggleCameraMode: () => void;
  onInspectProduct: () => void;
  onAddActiveToBag: () => void;
  onJumpToGallery: () => void;
  justAdded: boolean;
}

export function BottomControlDock({
  activeItem,
  activeColor,
  activeIndex,
  totalHeroCount,
  cameraMode,
  onSelectColor,
  onToggleCameraMode,
  onInspectProduct,
  onAddActiveToBag,
  onJumpToGallery,
  justAdded,
}: BottomControlDockProps) {
  const stepText = `${String(activeIndex + 1).padStart(2, '0')} / ${String(totalHeroCount).padStart(2, '0')}`;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex flex-col items-center gap-2 px-4 sm:bottom-6">
      <div className="pointer-events-auto flex max-w-[96vw] items-center gap-2.5 rounded-full border border-[#0f1012]/12 bg-white/94 px-3.5 py-2 shadow-[0_14px_38px_rgba(15,16,18,0.12)] sm:gap-3.5 sm:px-4">
        {/* Active worn item label + colorway indicator (no flat duplicate product image) */}
        <button
          type="button"
          onClick={onInspectProduct}
          title="View product specs"
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group focus-visible:outline-none"
        >
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/15 shadow-inner"
            style={{ backgroundColor: activeColor.hex }}
            aria-hidden="true"
          />
          <div className="hidden min-w-0 sm:block">
            <p className="max-w-[164px] truncate text-xs font-bold text-[#0f1012] group-hover:text-[#e11d24] transition-colors">
              {activeItem.name}
            </p>
            <p className="text-[11px] text-zinc-500 truncate tabular-nums">
              {stepText} · {activeItem.fit} · {activeColor.name} · ${activeItem.price}
            </p>
          </div>
        </button>

        <div className="h-5 w-px bg-zinc-200 shrink-0" aria-hidden="true" />

        {/* Live Color Swatches */}
        <div className="flex items-center gap-1.5 sm:gap-2" role="radiogroup" aria-label="Color options">
          {activeItem.colors.map((swatch) => {
            const selected = swatch.id === activeColor.id;
            return (
              <button
                key={swatch.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={swatch.name}
                title={swatch.name}
                onClick={() => onSelectColor(swatch)}
                className={`relative h-5 w-5 rounded-full transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24] ${
                  selected
                    ? 'scale-110 ring-2 ring-[#e11d24] ring-offset-2 ring-offset-white'
                    : 'hover:scale-110 border border-black/15'
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
        </div>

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
