import { useEffect, useRef, useState } from 'react';
import { ApparelProduct, SwatchColor } from '../data/catalog';
import { renderStudioModelPortrait } from '../utils/studioImageEngine';

export type CameraFocusMode = 'full' | 'focus';

interface RealisticTryOnStageProps {
  activeItem: ApparelProduct;
  activeColor: SwatchColor;
  cameraMode: CameraFocusMode;
}

export function RealisticTryOnStage({
  activeItem,
  activeColor,
  cameraMode,
}: RealisticTryOnStageProps) {
  const initialSrc = activeItem.modelPhoto?.imageUrl ?? '';
  const [currentUrl, setCurrentUrl] = useState<string>(initialSrc);
  const [transitionSeq, setTransitionSeq] = useState(0);
  const currentUrlRef = useRef<string>(initialSrc);
  const isProcessedRef = useRef<boolean>(false);

  useEffect(() => {
    let cancelled = false;

    renderStudioModelPortrait(activeItem, activeColor)
      .then((nextUrl) => {
        if (cancelled || !nextUrl) return;

        // First swap from initial raw photo -> keyed+logo portrait without jarring animation
        if (!isProcessedRef.current) {
          isProcessedRef.current = true;
          currentUrlRef.current = nextUrl;
          setCurrentUrl(nextUrl);
          return;
        }

        if (currentUrlRef.current === nextUrl) return;

        currentUrlRef.current = nextUrl;
        setCurrentUrl(nextUrl);
        setTransitionSeq((seq) => seq + 1);
      })
      .catch(() => {
        if (!cancelled && activeItem.modelPhoto?.imageUrl) {
          setCurrentUrl(activeItem.modelPhoto.imageUrl);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeItem, activeColor]);

  const getTransform = () => {
    if (cameraMode === 'full') {
      return 'translate3d(calc(var(--hero-px, 0) * 10px), calc(var(--hero-py, 0) * 6px), 0) scale(1)';
    }
    if (activeItem.mainCategoryId === 'sportswear') {
      return 'translate3d(calc(var(--hero-px, 0) * 10px), calc(15% + var(--hero-py, 0) * 3px), 0) scale(1.62)';
    }
    return 'translate3d(calc(var(--hero-px, 0) * 10px), calc(21% + var(--hero-py, 0) * 3px), 0) scale(1.75)';
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center overflow-hidden">
      <div
        className="relative flex h-[80dvh] md:h-[86dvh] max-h-[820px] w-full max-w-[580px] items-end justify-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform pb-[140px] md:pb-[64px]"
        style={{ transform: getTransform() }}
      >
        {/* Studio floor contact shadow */}
        <div
          className="pointer-events-none absolute bottom-[132px] md:bottom-[54px] h-6 w-[180px] md:h-7 md:w-[240px] rounded-full bg-black/22 blur-md"
          aria-hidden="true"
        />

        {/* Single active European model wearing the selected product + Custom Apparel chest logo */}
        {currentUrl && (
          <img
            key={`${transitionSeq}-${currentUrl}`}
            src={currentUrl}
            alt={`${activeItem.name} in ${activeColor.name} worn by model`}
            referrerPolicy="no-referrer"
            className={`pointer-events-none h-full w-auto max-w-full object-contain object-bottom select-none ${
              transitionSeq > 0 ? 'hero-wipe-img' : ''
            }`}
          />
        )}

        {/* Luminous Custom Apparel Crimson wipe beam during garment switch */}
        {transitionSeq > 0 && (
          <div
            key={`beam-${transitionSeq}`}
            className="hero-scan-beam pointer-events-none absolute left-1/2 top-[6%] h-[2px] w-[270px] bg-gradient-to-r from-transparent via-[#e11d24] to-transparent shadow-[0_0_16px_rgba(225,29,36,0.75)]"
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}
