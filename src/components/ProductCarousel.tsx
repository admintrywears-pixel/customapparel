import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';
import { ApparelProduct, SwatchColor } from '../data/catalog';
import { formatUnitPrice } from '../utils/pricingEngine';

interface ProductCarouselProps {
  items: ApparelProduct[];
  activeIndex: number;
  selectedColors: Record<string, SwatchColor>;
  thumbnails: Record<string, string>;
  registerUpdater?: (updater: (floatIndex: number) => void) => void;
  onStepIndex: (delta: number) => void;
  onSelectIndex: (index: number) => void;
}

export function ProductCarousel({
  items,
  activeIndex,
  selectedColors,
  thumbnails,
  registerUpdater,
  onStepIndex,
  onSelectIndex,
}: ProductCarouselProps) {
  const count = items.length;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastFloatRef = useRef<number>(activeIndex);

  const applyFloatPositions = useCallback(
    (floatIdx: number) => {
      lastFloatRef.current = floatIdx;
      const stageW = stageRef.current?.clientWidth || window.innerWidth || 1280;
      const corridorHalf = Math.min(248, Math.max(176, stageW * 0.172));
      const stepPx = Math.min(182, Math.max(132, stageW * 0.125));

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        let delta = i - floatIdx;
        while (delta > count / 2) delta -= count;
        while (delta < -count / 2) delta += count;

        const absD = Math.abs(delta);
        if (absD > 3.85 || absD < 0.52) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          el.style.visibility = 'hidden';
          continue;
        }

        const sign = delta < 0 ? -1 : 1;
        const baseX =
          absD <= 1
            ? absD * corridorHalf
            : corridorHalf + (absD - 1) * stepPx;
        const tx = sign * baseX;
        const ry = Math.max(-30, Math.min(30, -delta * 9.5));
        const scale =
          absD < 1
            ? 0.8 + absD * 0.16
            : Math.max(0.72, 0.96 - (absD - 1) * 0.1);

        let opacity = 1;
        if (absD < 0.92) {
          opacity = Math.max(0, (absD - 0.52) / 0.4);
        } else if (absD > 3.25) {
          opacity = Math.max(0, 1 - (absD - 3.25) / 0.6) * 0.72;
        } else if (absD > 1.2) {
          opacity = Math.max(0.7, 1 - (absD - 1.2) * 0.14);
        }

        el.style.visibility = 'visible';
        el.style.pointerEvents = absD >= 0.74 && absD <= 3.35 ? 'auto' : 'none';
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(40 - absD * 6));
        el.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0) perspective(1100px) rotateY(${ry.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      }
    },
    [count]
  );

  useEffect(() => {
    registerUpdater?.(applyFloatPositions);
    applyFloatPositions(lastFloatRef.current);

    const onResize = () => applyFloatPositions(lastFloatRef.current);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [registerUpdater, applyFloatPositions]);

  // Keep positions synced if activeIndex jumps programmatically before RAF catches up
  useEffect(() => {
    if (Math.abs(lastFloatRef.current - activeIndex) > count / 2) {
      applyFloatPositions(activeIndex);
    }
  }, [activeIndex, count, applyFloatPositions]);

  if (count <= 1) return null;

  const mobileUnworn = items
    .map((item, i) => ({ item, i }))
    .filter(({ i }) => i !== activeIndex);

  return (
    <>
      {/* Desktop / Tablet Continuous Curved Wing Carousel */}
      <div
        ref={stageRef}
        className="pointer-events-none absolute inset-x-0 top-1/2 z-20 hidden h-[260px] -translate-y-1/2 items-center justify-center md:flex"
      >
        {/* Left Navigation Button */}
        <button
          type="button"
          onClick={() => onStepIndex(-1)}
          aria-label="Previous look"
          className="pointer-events-auto absolute left-4 lg:left-6 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-[#0f1012]/12 bg-white/92 text-[#0f1012] shadow-[0_6px_20px_rgba(15,16,18,0.08)] transition-all duration-150 hover:scale-105 hover:bg-[#0f1012] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {/* Continuously Gliding 3D Flanking Cards (stable keys -> zero DOM teardown) */}
        {items.map((item, i) => {
          const color = selectedColors[item.id] ?? item.colors[0];
          const thumbUrl = thumbnails[`${item.id}::${color.id}`];
          return (
            <button
              key={item.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              type="button"
              onClick={() => onSelectIndex(i)}
              className="group absolute flex w-[132px] lg:w-[152px] xl:w-[164px] flex-col items-center rounded-2xl border border-[#0f1012]/10 bg-white/85 p-3 text-center shadow-[0_8px_24px_rgba(15,16,18,0.06)] transition-[border-color,box-shadow,background-color] duration-200 will-change-transform hover:bg-white hover:border-[#e11d24] hover:shadow-[0_14px_32px_rgba(225,29,36,0.14)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24]"
            >
              <div className="relative flex h-[108px] lg:h-[128px] w-full items-center justify-center overflow-hidden rounded-xl bg-[radial-gradient(circle_at_50%_36%,#ffffff_0%,#f5f3ee_70%,#e8e4dc_100%)]">
                {thumbUrl ? (
                  <img
                    src={thumbUrl}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain p-1.5 transition-transform duration-200 group-hover:scale-105 select-none"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-xl bg-zinc-200/60" />
                )}
              </div>

              <div className="mt-2 w-full">
                <p className="truncate text-xs font-bold text-[#0f1012] group-hover:text-[#e11d24] transition-colors">
                  {item.name}
                </p>
                <p className="mt-0.5 truncate text-[11px] font-semibold text-zinc-500 tabular-nums">
                  {formatUnitPrice(item.price)} · {item.moq}
                </p>
              </div>
            </button>
          );
        })}

        {/* Right Navigation Button */}
        <button
          type="button"
          onClick={() => onStepIndex(1)}
          aria-label="Next look"
          className="pointer-events-auto absolute right-4 lg:right-6 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-[#0f1012]/12 bg-white/92 text-[#0f1012] shadow-[0_6px_20px_rgba(15,16,18,0.08)] transition-all duration-150 hover:scale-105 hover:bg-[#e11d24] hover:text-white hover:border-[#e11d24] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d24]"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile Compact Strip */}
      <div className="pointer-events-auto absolute inset-x-0 bottom-[66px] z-20 flex items-center gap-2 overflow-x-auto no-scrollbar px-3 py-1 md:hidden">
        {mobileUnworn.map(({ item, i }) => {
          const color = selectedColors[item.id] ?? item.colors[0];
          const thumbUrl = thumbnails[`${item.id}::${color.id}`];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectIndex(i)}
              className="flex shrink-0 items-center gap-2 rounded-xl border border-[#0f1012]/10 bg-white/92 px-2.5 py-1.5 text-left shadow-sm transition-colors hover:border-[#e11d24]"
            >
              {thumbUrl && (
                <img
                  src={thumbUrl}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 object-contain"
                />
              )}
              <div>
                <p className="text-[11px] font-bold text-[#0f1012] whitespace-nowrap">
                  {item.name}
                </p>
                <p className="text-[10px] font-semibold text-zinc-500 tabular-nums whitespace-nowrap">
                  {formatUnitPrice(item.price)} · {item.moq}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}
