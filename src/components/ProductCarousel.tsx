import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ApparelProduct, SwatchColor } from '../data/catalog';

interface ProductCarouselProps {
  items: ApparelProduct[];
  activeIndex: number;
  selectedColors: Record<string, SwatchColor>;
  thumbnails: Record<string, string>;
  onStepIndex: (delta: number) => void;
  onSelectIndex: (index: number) => void;
}

export function ProductCarousel({
  items,
  activeIndex,
  selectedColors,
  thumbnails,
  onStepIndex,
  onSelectIndex,
}: ProductCarouselProps) {
  const count = items.length;
  if (count <= 1) return null;

  // Exclude activeIndex (the product currently worn by the European female model)
  // so ONLY unworn products appear in the left & right wings.
  const idx = (offset: number) => ((activeIndex + offset) % count + count) % count;

  const leftFarIdx = idx(-3);
  const leftOuterIdx = idx(-2);
  const leftInnerIdx = idx(-1);

  const rightInnerIdx = idx(1);
  const rightOuterIdx = idx(2);
  const rightFarIdx = idx(3);

  const mobileUnworn = items
    .map((item, i) => ({ item, i }))
    .filter(({ i }) => i !== activeIndex);

  const renderCard = (
    itemIdx: number,
    wing: 'left' | 'right',
    depth: 'far' | 'outer' | 'inner',
    extraClass = ''
  ) => {
    const item = items[itemIdx];
    const color = selectedColors[item.id] ?? item.colors[0];
    const thumbUrl = thumbnails[`${item.id}::${color.id}`];

    const transform =
      wing === 'left'
        ? depth === 'far'
          ? 'perspective(1100px) rotateY(28deg) scale(0.76)'
          : depth === 'outer'
          ? 'perspective(1100px) rotateY(20deg) scale(0.86)'
          : 'perspective(1100px) rotateY(10deg) scale(0.95)'
        : depth === 'inner'
        ? 'perspective(1100px) rotateY(-10deg) scale(0.95)'
        : depth === 'outer'
        ? 'perspective(1100px) rotateY(-20deg) scale(0.86)'
        : 'perspective(1100px) rotateY(-28deg) scale(0.76)';

    const opacityClass =
      depth === 'far'
        ? 'opacity-70 hover:opacity-100'
        : depth === 'outer'
        ? 'opacity-85 hover:opacity-100'
        : 'opacity-100';

    return (
      <button
        key={`${item.id}-${wing}-${depth}`}
        type="button"
        onClick={() => onSelectIndex(itemIdx)}
        style={{ transform }}
        className={`group pointer-events-auto relative flex w-[132px] lg:w-[152px] xl:w-[164px] flex-col items-center rounded-2xl border border-[#0f1012]/10 bg-white/82 p-3 text-center shadow-[0_8px_24px_rgba(15,16,18,0.06)] transition-all duration-200 hover:bg-white hover:border-[#e11d24] hover:shadow-[0_14px_32px_rgba(225,29,36,0.14)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24] ${opacityClass} ${extraClass}`}
      >
        <div className="relative flex h-[108px] lg:h-[128px] w-full items-center justify-center overflow-hidden rounded-xl">
          {thumbUrl ? (
            <img
              src={thumbUrl}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain p-1 transition-transform duration-200 group-hover:scale-105 drop-shadow-[0_6px_12px_rgba(15,16,18,0.10)]"
            />
          ) : (
            <div className="h-14 w-14 rounded-xl bg-zinc-200/60" />
          )}
        </div>

        <div className="mt-2 w-full">
          <p className="truncate text-xs font-bold text-[#0f1012] group-hover:text-[#e11d24] transition-colors">
            {item.name}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-zinc-500">
            {item.fit} · {item.moq}
          </p>
          <p className="mt-1 text-xs font-bold tabular-nums text-[#0f1012]">
            ${item.price}
          </p>
        </div>
      </button>
    );
  };

  return (
    <>
      {/* Desktop / Tablet Flanking Curved Wings (Only unworn products shown; worn product is on model only) */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-between px-4 md:flex lg:px-6">
        {/* Left Arrow + Left Wing (Previously Worn / Other Looks) */}
        <div className="flex items-center gap-1.5 lg:gap-2.5">
          <button
            type="button"
            onClick={() => onStepIndex(-1)}
            aria-label="Previous look"
            className="pointer-events-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#0f1012]/12 bg-white/90 text-[#0f1012] shadow-[0_6px_20px_rgba(15,16,18,0.08)] transition-all duration-150 hover:scale-105 hover:bg-[#0f1012] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 lg:gap-2.5">
            {count >= 7 && renderCard(leftFarIdx, 'left', 'far', 'hidden lg:flex')}
            {renderCard(leftOuterIdx, 'left', 'outer')}
            {renderCard(leftInnerIdx, 'left', 'inner')}
          </div>
        </div>

        {/* Open Center Viewport Corridor for European Female Model */}
        <div className="w-[220px] lg:w-[270px] xl:w-[320px] shrink-0" aria-hidden="true" />

        {/* Right Wing (Upcoming Looks on Scroll) + Right Arrow */}
        <div className="flex items-center gap-1.5 lg:gap-2.5">
          <div className="flex items-center gap-2 lg:gap-2.5">
            {renderCard(rightInnerIdx, 'right', 'inner')}
            {renderCard(rightOuterIdx, 'right', 'outer')}
            {count >= 7 && renderCard(rightFarIdx, 'right', 'far', 'hidden lg:flex')}
          </div>

          <button
            type="button"
            onClick={() => onStepIndex(1)}
            aria-label="Next look"
            className="pointer-events-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#0f1012]/12 bg-white/90 text-[#0f1012] shadow-[0_6px_20px_rgba(15,16,18,0.08)] transition-all duration-150 hover:scale-105 hover:bg-[#e11d24] hover:text-white hover:border-[#e11d24] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile Compact Strip (Excludes active worn product so only remaining looks appear) */}
      <div className="pointer-events-auto absolute inset-x-0 bottom-[86px] z-20 flex items-center gap-2 overflow-x-auto px-4 py-1 md:hidden">
        {mobileUnworn.map(({ item, i }) => {
          const color = selectedColors[item.id] ?? item.colors[0];
          const thumbUrl = thumbnails[`${item.id}::${color.id}`];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectIndex(i)}
              className="flex shrink-0 items-center gap-2.5 rounded-xl border border-[#0f1012]/10 bg-white/85 px-3 py-2 text-left transition-colors hover:border-[#e11d24]"
            >
              {thumbUrl && (
                <img
                  src={thumbUrl}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 object-contain"
                />
              )}
              <div>
                <p className="text-xs font-bold text-[#0f1012] whitespace-nowrap">
                  {item.name}
                </p>
                <p className="text-[11px] text-zinc-500 tabular-nums">
                  {item.fit} · ${item.price}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}
