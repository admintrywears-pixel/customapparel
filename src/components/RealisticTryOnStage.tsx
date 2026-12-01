import { useEffect, useRef, useState } from 'react';
import { ApparelProduct, SwatchColor } from '../data/catalog';
import { renderStudioModelPortrait } from '../utils/studioImageEngine';

export type CameraFocusMode = 'full' | 'focus';

interface RealisticTryOnStageProps {
  activeItem: ApparelProduct;
  activeColor: SwatchColor;
  cameraMode: CameraFocusMode;
  parallaxOffset: { x: number; y: number };
}

export function RealisticTryOnStage({
  activeItem,
  activeColor,
  cameraMode,
  parallaxOffset,
}: RealisticTryOnStageProps) {
  // Initialize immediately with raw model photo so the model is NEVER invisible on first paint
  const initialSrc = activeItem.modelPhoto?.imageUrl ?? '';
  const [currentUrl, setCurrentUrl] = useState<string>(initialSrc);
  const [prevUrl, setPrevUrl] = useState<string>(initialSrc);
  const [wiping, setWiping] = useState(false);
  const [wipeProgress, setWipeProgress] = useState(1);
  const currentUrlRef = useRef<string>(initialSrc);
  const isProcessedRef = useRef<boolean>(false);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    let cancelled = false;

    renderStudioModelPortrait(activeItem, activeColor)
      .then((nextUrl) => {
        if (cancelled || !nextUrl) return;

        // First swap from initial raw photo -> keyed+logo portrait without jarring wipe
        if (!isProcessedRef.current) {
          isProcessedRef.current = true;
          currentUrlRef.current = nextUrl;
          setCurrentUrl(nextUrl);
          setPrevUrl(nextUrl);
          setWiping(false);
          setWipeProgress(1);
          return;
        }

        if (currentUrlRef.current === nextUrl) return;

        // Vertical scan-wipe reveal from previous look to newly scrolled garment
        setPrevUrl(currentUrlRef.current);
        currentUrlRef.current = nextUrl;
        setCurrentUrl(nextUrl);
        setWiping(true);
        setWipeProgress(0);

        cancelAnimationFrame(rafRef.current);
        const start = performance.now();
        const duration = 500;

        const tick = (now: number) => {
          if (cancelled) return;
          const elapsed = now - start;
          const t = Math.min(1, elapsed / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setWipeProgress(eased);
          if (t < 1) {
            rafRef.current = requestAnimationFrame(tick);
          } else {
            setWiping(false);
            setPrevUrl(nextUrl);
          }
        };
        rafRef.current = requestAnimationFrame(tick);
      })
      .catch(() => {
        // Fallback to raw model image if canvas processing ever fails
        if (!cancelled && activeItem.modelPhoto?.imageUrl) {
          setCurrentUrl(activeItem.modelPhoto.imageUrl);
          setPrevUrl(activeItem.modelPhoto.imageUrl);
        }
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
    };
  }, [activeItem, activeColor]);

  const getTransform = () => {
    const px = parallaxOffset.x * 10;
    const py = parallaxOffset.y * 6;

    if (cameraMode === 'full') {
      return `translate3d(${px}px, ${py}px, 0) scale(1)`;
    }
    if (activeItem.mainCategoryId === 'sportswear') {
      return `translate3d(${px}px, ${15 + py * 0.5}%, 0) scale(1.62)`;
    }
    return `translate3d(${px}px, ${21 + py * 0.5}%, 0) scale(1.75)`;
  };

  const revealPercent = Math.round(wipeProgress * 100);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center overflow-hidden">
      <div
        className="relative flex h-[86vh] max-h-[820px] w-full max-w-[580px] items-end justify-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] pb-[74px] sm:pb-[64px]"
        style={{ transform: getTransform() }}
      >
        {/* Studio floor contact shadow */}
        <div
          className="pointer-events-none absolute bottom-[62px] sm:bottom-[54px] h-7 w-[240px] rounded-full bg-black/22 blur-md"
          aria-hidden="true"
        />

        {/* Previous outfit layer underneath during vertical scan-wipe */}
        {prevUrl && (
          <img
            src={prevUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_18px_36px_rgba(15,16,18,0.10)]"
          />
        )}

        {/* Active European female model wearing the active product + Custom Apparel chest logo */}
        {currentUrl && (
          <img
            src={currentUrl}
            alt={`${activeItem.name} in ${activeColor.name} worn by model`}
            referrerPolicy="no-referrer"
            style={
              wiping
                ? { clipPath: `inset(0 0 ${100 - revealPercent}% 0)` }
                : undefined
            }
            className="pointer-events-none absolute inset-x-0 bottom-[74px] sm:bottom-[64px] mx-auto h-[calc(100%-74px)] sm:h-[calc(100%-64px)] w-auto max-w-full object-contain object-bottom drop-shadow-[0_18px_36px_rgba(15,16,18,0.10)]"
          />
        )}

        {/* Luminous Custom Apparel Crimson wipe beam during garment switch */}
        {wiping && (
          <div
            className="pointer-events-none absolute left-1/2 h-[2px] w-[270px] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#e11d24] to-transparent shadow-[0_0_16px_rgba(225,29,36,0.75)]"
            style={{
              top: `${revealPercent * 0.88}%`,
            }}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}
