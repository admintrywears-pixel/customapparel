import {
  Check,
  Lock,
  Maximize2,
  Minus,
  Paintbrush,
  Plus,
  RotateCcw,
  Sparkles,
  Tag,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  MouseEvent as ReactMouseEvent,
  TouchEvent as ReactTouchEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ApparelProduct,
  BRANDING_METHODS,
  SwatchColor,
  getColorForItem,
} from '../data/catalog';
import {
  calculateBulkQuote,
  formatCurrency,
  formatUnitPrice,
  parseMoqNumber,
} from '../utils/pricingEngine';
import { renderProductCutout } from '../utils/studioImageEngine';

interface ProductDetailModalProps {
  product: ApparelProduct | null;
  initialColor?: SwatchColor;
  onClose: () => void;
  onAddToBag: (payload: {
    item: ApparelProduct;
    color: SwatchColor;
    size: string;
    brandingMethod: string;
    quantity: number;
  }) => void;
  onTryOnHero?: (product: ApparelProduct, color: SwatchColor) => void;
  onOpenCustomizer?: (product: ApparelProduct) => void;
  onTagForQuote?: (payload: {
    item: ApparelProduct;
    color: SwatchColor;
    size: string;
    brandingMethod: string;
    quantity: number;
  }) => void;
}

export function ProductDetailModal({
  product,
  initialColor,
  onClose,
  onAddToBag,
  onTryOnHero,
  onOpenCustomizer,
  onTagForQuote,
}: ProductDetailModalProps) {
  const [size, setSize] = useState<string>('M');
  const [brandingMethod, setBrandingMethod] = useState<string>(BRANDING_METHODS[0]);
  const [quantity, setQuantity] = useState<number>(1);
  const [cutoutUrl, setCutoutUrl] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Interactive zoom & pan state (inline stage + fullscreen lightbox)
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lbZoom, setLbZoom] = useState<number>(1.5);
  const [lbPan, setLbPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [lbDragging, setLbDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const lbStageRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const lbDragStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const lbPinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const movedRef = useRef(false);

  const clampZoom = (z: number, max = 4) => Math.min(max, Math.max(1, Number(z.toFixed(2))));

  const clampPan = (
    x: number,
    y: number,
    z: number,
    container: HTMLDivElement | null
  ) => {
    if (z <= 1 || !container) return { x: 0, y: 0 };
    const maxX = (container.clientWidth * (z - 1)) / 2;
    const maxY = (container.clientHeight * (z - 1)) / 2;
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  };

  const updateZoom = (nextZoom: number) => {
    const clamped = clampZoom(nextZoom, 4);
    setZoom(clamped);
    setPan((prev) => clampPan(prev.x, prev.y, clamped, stageRef.current));
  };

  const resetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const updateLbZoom = (nextZoom: number) => {
    const clamped = clampZoom(nextZoom, 4.5);
    setLbZoom(clamped);
    setLbPan((prev) => clampPan(prev.x, prev.y, clamped, lbStageRef.current));
  };

  const openLightbox = () => {
    if (!cutoutUrl) return;
    setLbZoom(Math.max(1.5, zoom));
    setLbPan({ x: 0, y: 0 });
    setLightboxOpen(true);
  };

  const selectedColor: SwatchColor | null = product
    ? initialColor ?? getColorForItem(product, product.defaultColorId)
    : null;

  const [viewSide, setViewSide] = useState<'front' | 'back'>('front');
  const [backCutoutUrl, setBackCutoutUrl] = useState('');
  const hasRealBack = Boolean(product?.productCrop.backSheetUrl);
  const displayedUrl =
    viewSide === 'back' && hasRealBack ? (backCutoutUrl || cutoutUrl) : cutoutUrl;

  useEffect(() => {
    if (!product) return;
    setSize('M');
    setBrandingMethod(BRANDING_METHODS[0]);
    setQuantity(parseMoqNumber(product.moq));
    setAddedFeedback(false);
    setViewSide('front');
    setBackCutoutUrl('');
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setLightboxOpen(false);
  }, [product]);

  useEffect(() => {
    if (!product || !selectedColor) return;
    let cancelled = false;
    renderProductCutout(product, selectedColor, { side: 'front' }).then((url) => {
      if (!cancelled) setCutoutUrl(url);
    });
    if (product.productCrop.backSheetUrl) {
      renderProductCutout(product, selectedColor, { side: 'back' }).then((url) => {
        if (!cancelled) setBackCutoutUrl(url);
      });
    } else {
      setBackCutoutUrl('');
    }
    return () => {
      cancelled = true;
    };
  }, [product, selectedColor]);

  useEffect(() => {
    if (!product) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, lightboxOpen, onClose]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !cutoutUrl) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY < 0 ? 0.35 : -0.35;
      setZoom((prevZoom) => {
        const nextZ = clampZoom(prevZoom + delta, 4);
        setPan((prevPan) => clampPan(prevPan.x, prevPan.y, nextZ, el));
        return nextZ;
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [cutoutUrl]);

  useEffect(() => {
    const el = lbStageRef.current;
    if (!el || !lightboxOpen) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY < 0 ? 0.35 : -0.35;
      setLbZoom((prevZoom) => {
        const nextZ = clampZoom(prevZoom + delta, 4.5);
        setLbPan((prevPan) => clampPan(prevPan.x, prevPan.y, nextZ, el));
        return nextZ;
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [lightboxOpen]);

  const quote = useMemo(
    () => (product ? calculateBulkQuote(product, quantity) : null),
    [product, quantity]
  );

  if (!product || !selectedColor || !quote) return null;

  const handleQtyInput = (raw: string) => {
    const parsed = parseInt(raw.replace(/[^\d]/g, ''), 10);
    if (Number.isNaN(parsed)) {
      setQuantity(1);
      return;
    }
    setQuantity(Math.min(50000, Math.max(1, parsed)));
  };

  const handleAdd = () => {
    onAddToBag({
      item: product,
      color: selectedColor,
      size,
      brandingMethod,
      quantity,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1200);
  };

  const getTouchDist = (e: ReactTouchEvent<HTMLDivElement>) => {
    const a = e.touches[0];
    const b = e.touches[1];
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  };

  const handleStageMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!cutoutUrl || e.button !== 0) return;
    movedRef.current = false;
    if (zoom > 1) {
      e.preventDefault();
      setIsDragging(true);
      dragStartRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
    }
  };

  const handleStageMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.hypot(dx, dy) > 4) movedRef.current = true;
    setPan(clampPan(dragStartRef.current.px + dx, dragStartRef.current.py + dy, zoom, stageRef.current));
  };

  const handleStageMouseUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleStageClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!cutoutUrl || movedRef.current) return;
    if (zoom > 1) {
      resetZoom();
      return;
    }
    const rect = stageRef.current?.getBoundingClientRect();
    const nextZ = 2;
    if (rect) {
      const offsetX = rect.width / 2 - (e.clientX - rect.left);
      const offsetY = rect.height / 2 - (e.clientY - rect.top);
      setZoom(nextZ);
      setPan(clampPan(offsetX * 0.9, offsetY * 0.9, nextZ, stageRef.current));
    } else {
      updateZoom(nextZ);
    }
  };

  const handleStageTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (!cutoutUrl) return;
    if (e.touches.length === 2) {
      pinchStartRef.current = { dist: getTouchDist(e), zoom };
      dragStartRef.current = null;
    } else if (e.touches.length === 1 && zoom > 1) {
      dragStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        px: pan.x,
        py: pan.y,
      };
    }
  };

  const handleStageTouchMove = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const dist = getTouchDist(e);
      const nextZ = clampZoom(pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist), 4);
      setZoom(nextZ);
      setPan((prev) => clampPan(prev.x, prev.y, nextZ, stageRef.current));
    } else if (e.touches.length === 1 && dragStartRef.current && zoom > 1) {
      const dx = e.touches[0].clientX - dragStartRef.current.x;
      const dy = e.touches[0].clientY - dragStartRef.current.y;
      setPan(clampPan(dragStartRef.current.px + dx, dragStartRef.current.py + dy, zoom, stageRef.current));
    }
  };

  const handleStageTouchEnd = () => {
    pinchStartRef.current = null;
    dragStartRef.current = null;
  };

  const handleLbMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || lbZoom <= 1) return;
    e.preventDefault();
    setLbDragging(true);
    lbDragStartRef.current = { x: e.clientX, y: e.clientY, px: lbPan.x, py: lbPan.y };
  };

  const handleLbMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!lbDragging || !lbDragStartRef.current) return;
    const dx = e.clientX - lbDragStartRef.current.x;
    const dy = e.clientY - lbDragStartRef.current.y;
    setLbPan(clampPan(lbDragStartRef.current.px + dx, lbDragStartRef.current.py + dy, lbZoom, lbStageRef.current));
  };

  const handleLbMouseUp = () => {
    setLbDragging(false);
    lbDragStartRef.current = null;
  };

  const handleLbTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      lbPinchStartRef.current = { dist: getTouchDist(e), zoom: lbZoom };
      lbDragStartRef.current = null;
    } else if (e.touches.length === 1 && lbZoom > 1) {
      lbDragStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        px: lbPan.x,
        py: lbPan.y,
      };
    }
  };

  const handleLbTouchMove = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && lbPinchStartRef.current) {
      const dist = getTouchDist(e);
      const nextZ = clampZoom(lbPinchStartRef.current.zoom * (dist / lbPinchStartRef.current.dist), 4.5);
      setLbZoom(nextZ);
      setLbPan((prev) => clampPan(prev.x, prev.y, nextZ, lbStageRef.current));
    } else if (e.touches.length === 1 && lbDragStartRef.current && lbZoom > 1) {
      const dx = e.touches[0].clientX - lbDragStartRef.current.x;
      const dy = e.touches[0].clientY - lbDragStartRef.current.y;
      setLbPan(clampPan(lbDragStartRef.current.px + dx, lbDragStartRef.current.py + dy, lbZoom, lbStageRef.current));
    }
  };

  const handleLbTouchEnd = () => {
    lbPinchStartRef.current = null;
    lbDragStartRef.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-2.5 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-5xl overflow-hidden rounded-2xl border border-[#0f1012]/15 bg-white shadow-[0_28px_80px_rgba(15,16,18,0.35)] md:grid-cols-12 max-h-[94dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-3 top-3 sm:right-4 sm:top-4 z-10 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[#0f1012]/10 bg-white text-[#0f1012] transition-colors hover:bg-[#0f1012] hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Branded Studio Garment Cutout Stage */}
        <div className="relative flex flex-col items-center justify-between bg-[#f4f3f0] p-4 sm:p-6 md:col-span-5">
          <div className="flex w-full items-center justify-between pr-9 sm:pr-0">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#e11d24]">
              Custom Apparel
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              {product.fit}
            </span>
          </div>

          {/* Interactive Zoomable Garment Stage */}
          <div
            ref={stageRef}
            onMouseDown={handleStageMouseDown}
            onMouseMove={handleStageMouseMove}
            onMouseUp={handleStageMouseUp}
            onMouseLeave={handleStageMouseUp}
            onClick={handleStageClick}
            onDoubleClick={openLightbox}
            onTouchStart={handleStageTouchStart}
            onTouchMove={handleStageTouchMove}
            onTouchEnd={handleStageTouchEnd}
            title={zoom > 1 ? 'Drag to pan · Click to reset' : 'Click or scroll to zoom in'}
            className={`group relative my-2 sm:my-3 flex h-[210px] sm:h-[290px] w-full items-center justify-center overflow-hidden rounded-xl bg-[#f4f3f0] select-none ${
              zoom > 1
                ? isDragging
                  ? 'cursor-grabbing touch-none'
                  : 'cursor-grab touch-none'
                : 'cursor-zoom-in'
            }`}
          >
            {displayedUrl ? (
              <img
                src={displayedUrl}
                alt={`${product.name} (${viewSide} view) in ${selectedColor.name}`}
                referrerPolicy="no-referrer"
                draggable={false}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                }}
                className={`h-full w-full object-contain select-none will-change-transform ${
                  isDragging ? '' : 'transition-transform duration-150 ease-out'
                }`}
              />
            ) : (
              <div className="h-40 w-40 rounded-2xl bg-zinc-200/70" />
            )}

            {displayedUrl && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openLightbox();
                }}
                aria-label="Open fullscreen zoom view"
                title="Fullscreen Zoom"
                className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-[#0f1012]/12 bg-white/90 text-[#0f1012] shadow-sm transition-colors hover:bg-[#0f1012] hover:text-white cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Front / Back View Toggle — only shown when a genuine studio back photo exists */}
          {cutoutUrl && hasRealBack && (
            <div className="mb-2 flex w-full items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-[#0f1012]/12 bg-white p-0.5 shadow-sm">
                <button
                  type="button"
                  onClick={() => {
                    setViewSide('front');
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className={`rounded-md px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    viewSide === 'front'
                      ? 'bg-[#0f1012] text-white'
                      : 'text-zinc-600 hover:text-[#0f1012]'
                  }`}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewSide('back');
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className={`rounded-md px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    viewSide === 'back'
                      ? 'bg-[#d4a017] text-[#0f1012]'
                      : 'text-zinc-600 hover:text-[#0f1012]'
                  }`}
                >
                  Back
                </button>
              </div>
              <span className="truncate text-[10px] font-semibold text-zinc-500">
                {viewSide === 'back' ? 'Studio back view' : 'Front & back views'}
              </span>
            </div>
          )}

          {/* Zoom Controls Bar */}
          {cutoutUrl && (
            <div className="mb-3 flex w-full items-center justify-between gap-2 rounded-lg border border-[#0f1012]/10 bg-white/85 px-2.5 py-1.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => updateZoom(zoom - 0.5)}
                  disabled={zoom <= 1}
                  aria-label="Zoom out"
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 bg-white text-[#0f1012] hover:bg-zinc-100 disabled:opacity-35 cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[46px] text-center font-mono text-[11px] font-bold text-[#0f1012] tabular-nums">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => updateZoom(zoom + 0.5)}
                  disabled={zoom >= 4}
                  aria-label="Zoom in"
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 bg-white text-[#0f1012] hover:bg-zinc-100 disabled:opacity-35 cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                {zoom > 1 && (
                  <button
                    type="button"
                    onClick={resetZoom}
                    aria-label="Reset zoom"
                    title="Reset zoom"
                    className="ml-0.5 flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 hover:text-[#0f1012] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={openLightbox}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-zinc-600 hover:bg-zinc-100 hover:text-[#0f1012] transition-colors cursor-pointer"
              >
                <Maximize2 className="h-3 w-3" />
                <span>Full Zoom</span>
              </button>
            </div>
          )}

          <div className="w-full space-y-2 border-t border-[#0f1012]/10 pt-3">
            <div className="flex items-center justify-between text-xs text-zinc-600">
              <span className="truncate pr-2">{product.fabricSpec}</span>
              <span className="font-semibold text-[#0f1012] whitespace-nowrap">
                {product.moq}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500">
              FOB Sialkot direct-factory rates include woven neck/care labels &amp; customization setup. Bulk discount caps at{' '}
              <span className="font-bold text-[#0f1012]">
                {quote.maxDiscountPct}% off
              </span>{' '}
              (floor{' '}
              <span className="font-bold text-[#0f1012] tabular-nums">
                {formatUnitPrice(quote.floorPrice)}/{quote.unitLabel}
              </span>
              ).
            </p>
          </div>
        </div>

        {/* Right: Pricing, Volume Tier Table, Branding Method & Order CTAs (fits without scroll) */}
        <div className="flex flex-col justify-between p-4 sm:p-6 md:col-span-7 space-y-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#e11d24]">
              Custom Apparel · Direct Manufacturing
            </p>
            <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0f1012] pr-8">
              {product.name}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-zinc-600">{product.subtitle}</p>

            {/* Live Unit Rate Display */}
            <div className="mt-3 flex flex-wrap items-end justify-between gap-2 rounded-xl border border-[#0f1012]/12 bg-[#f7f6f3] px-3.5 py-2.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-500">
                  {quote.discountPct > 0
                    ? `Volume Rate (${quote.activeTier.label} ${quote.unitLabelPlural})`
                    : `Custom Rate (${product.moq})`}
                </p>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="font-display text-3xl font-extrabold text-[#0f1012] tabular-nums leading-none">
                    {formatUnitPrice(quote.unitPrice)}
                  </span>
                  <span className="text-xs font-semibold text-zinc-500">
                    / {quote.unitLabel}
                  </span>
                  {quote.discountPct > 0 ? (
                    <span className="text-xs text-zinc-400 line-through tabular-nums">
                      {formatUnitPrice(quote.baseUnitPrice)}
                    </span>
                  ) : (
                    product.originalPrice &&
                    product.originalPrice > product.price && (
                      <span className="text-xs text-zinc-400 line-through tabular-nums">
                        {formatUnitPrice(product.originalPrice)}
                      </span>
                    )
                  )}
                </div>
              </div>

              <div className="text-right">
                {quote.isAtFloor ? (
                  <span className="inline-flex items-center gap-1 rounded bg-[#0f1012] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    <Lock className="h-3 w-3 text-[#e11d24]" />
                    Floor Cap -{quote.maxDiscountPct}%
                  </span>
                ) : quote.discountPct > 0 ? (
                  <span className="inline-block rounded bg-emerald-700 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white tabular-nums">
                    Save {quote.discountPct}% ({formatCurrency(quote.totalSavings)})
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-zinc-500">
                    {quote.isBelowMoq
                      ? `Below MOQ (${quote.moqNumber} ${quote.unitLabelPlural})`
                      : 'Base custom rate'}
                  </span>
                )}
                {quote.nextTier && (
                  <p className="mt-1 text-[11px] text-zinc-600 tabular-nums">
                    Add{' '}
                    <span className="font-bold text-[#0f1012]">
                      {quote.unitsToNextTier}
                    </span>{' '}
                    more for{' '}
                    <span className="font-bold text-emerald-700">
                      {formatUnitPrice(quote.nextTier.unitPrice)}/{quote.unitLabel}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {/* Interactive Volume Discount Tiers (Click any tier to jump quantity) */}
            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#0f1012] mb-1.5">
                <span>Volume Discount Tiers (Click to select qty)</span>
                <span className="text-zinc-500 font-semibold">
                  Max {quote.maxDiscountPct}% off floor
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {quote.tiers.map((tier) => {
                  const isActive = quote.activeTier.minQty === tier.minQty;
                  return (
                    <button
                      key={tier.minQty}
                      type="button"
                      onClick={() => setQuantity(tier.minQty)}
                      className={`flex flex-col items-center justify-center rounded-lg border px-2 py-1.5 text-center transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#e11d24] bg-[#e11d24]/6 text-[#0f1012]'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-[#0f1012]/40'
                      }`}
                    >
                      <span className="text-[10px] font-bold tabular-nums text-zinc-500">
                        {tier.label}
                      </span>
                      <span className="mt-0.5 font-display text-xs font-extrabold tabular-nums text-[#0f1012]">
                        {formatUnitPrice(tier.unitPrice)}
                      </span>
                      <span
                        className={`text-[9px] font-bold uppercase tracking-wider tabular-nums ${
                          tier.isFloorCap
                            ? 'text-[#e11d24]'
                            : tier.discountPct > 0
                              ? 'text-emerald-700'
                              : 'text-zinc-400'
                        }`}
                      >
                        {tier.isFloorCap
                          ? `-${tier.discountPct}% Floor`
                          : tier.discountPct > 0
                            ? `-${tier.discountPct}%`
                            : 'Base'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Branding Technique (Size breakdown moved inside official Order / Quote Form) */}
            <div className="mt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0f1012]">
                  Custom Logo Branding Method
                </span>
                <span className="text-[10px] font-medium text-zinc-500">
                  S / M / L / XL breakdown in order form
                </span>
              </div>
              <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {BRANDING_METHODS.map((method) => {
                  const active = brandingMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setBrandingMethod(method)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#e11d24] bg-[#e11d24]/5 text-[#0f1012] font-semibold'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                      }`}
                    >
                      <span>{method}</span>
                      {active && <Check className="h-3.5 w-3.5 text-[#e11d24]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quantity + Action CTAs */}
          <div className="pt-3 border-t border-zinc-200 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-zinc-600">
              <span>
                Est. Total ({quantity} × {formatCurrency(quote.unitPrice)})
              </span>
              <span className="font-display text-base font-extrabold text-[#0f1012] tabular-nums">
                {formatCurrency(quote.lineTotal)}
              </span>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3">
              <div className="flex items-center rounded-full border border-zinc-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-9 items-center justify-center text-zinc-700 hover:text-[#0f1012] cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={50000}
                  value={quantity}
                  onChange={(e) => handleQtyInput(e.target.value)}
                  aria-label="Order quantity"
                  className="w-14 bg-transparent text-center text-xs font-bold tabular-nums text-[#0f1012] focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(50000, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-10 w-9 items-center justify-center text-zinc-700 hover:text-[#0f1012] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex flex-1 h-10 items-center justify-center gap-2 rounded-full bg-[#e11d24] px-5 text-xs sm:text-sm font-bold text-white transition-colors hover:bg-[#c0141b] cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <span className="tabular-nums">
                    Add {quantity} {quantity === 1 ? quote.unitLabel : quote.unitLabelPlural} ·{' '}
                    {formatCurrency(quote.lineTotal)}
                  </span>
                )}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {onOpenCustomizer && (
                <button
                  type="button"
                  onClick={() => onOpenCustomizer(product)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#d4a017]/70 bg-[#0f1012] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:border-[#f5c542] hover:bg-[#1a1c20] cursor-pointer"
                >
                  <Paintbrush className="h-3.5 w-3.5 text-[#f5c542]" />
                  <span>Customize Text &amp; Logo</span>
                </button>
              )}

              {product.modelPhoto && onTryOnHero && (
                <button
                  type="button"
                  onClick={() => {
                    onTryOnHero(product, selectedColor);
                    onClose();
                  }}
                  className="flex-1 rounded-full border border-[#0f1012] bg-white px-4 py-2.5 text-xs font-bold text-[#0f1012] transition-colors hover:bg-[#0f1012] hover:text-white cursor-pointer"
                >
                  Try on Hero Model
                </button>
              )}
            </div>

            {onTagForQuote && (
              <button
                type="button"
                onClick={() => {
                  onTagForQuote({
                    item: product,
                    color: selectedColor,
                    size,
                    brandingMethod,
                    quantity,
                  });
                  onClose();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#0f1012] bg-[#f5f3ee] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#0f1012] transition-colors hover:bg-[#0f1012] hover:text-white cursor-pointer"
              >
                <Tag className="h-3.5 w-3.5 text-[#e11d24]" />
                <span>Request Official Order / Quote</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Zoom Lightbox */}
      {lightboxOpen && cutoutUrl && (
        <div
          className="fixed inset-0 z-[70] flex flex-col items-center justify-between bg-[#0f1012]/94 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen zoom: ${product.name}`}
          onClick={(e) => {
            e.stopPropagation();
            setLightboxOpen(false);
          }}
        >
          {/* Top Bar */}
          <div
            className="flex w-full max-w-5xl items-center justify-between gap-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="truncate font-display text-sm sm:text-base font-bold">
                {product.name}
              </p>
              <p className="truncate text-[11px] text-zinc-400">
                {product.fabricSpec} · {selectedColor.name} · Drag to pan, scroll or pinch to zoom
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen zoom"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#e11d24] hover:border-[#e11d24] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Lightbox Canvas */}
          <div
            ref={lbStageRef}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={handleLbMouseDown}
            onMouseMove={handleLbMouseMove}
            onMouseUp={handleLbMouseUp}
            onMouseLeave={handleLbMouseUp}
            onTouchStart={handleLbTouchStart}
            onTouchMove={handleLbTouchMove}
            onTouchEnd={handleLbTouchEnd}
            className={`relative my-3 flex w-full max-w-5xl flex-1 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#f4f3f0] select-none touch-none ${
              lbZoom > 1
                ? lbDragging
                  ? 'cursor-grabbing'
                  : 'cursor-grab'
                : 'cursor-zoom-in'
            }`}
          >
            <img
              src={displayedUrl}
              alt={`${product.name} (${viewSide} view) zoomed`}
              referrerPolicy="no-referrer"
              draggable={false}
              style={{
                transform: `translate3d(${lbPan.x}px, ${lbPan.y}px, 0) scale(${lbZoom})`,
              }}
              className={`h-full w-full max-h-[78dvh] object-contain p-4 will-change-transform ${
                lbDragging ? '' : 'transition-transform duration-150 ease-out'
              }`}
            />
          </div>

          {/* Bottom Controls */}
          <div
            className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/15 bg-black/75 px-3 py-1.5 text-white backdrop-blur"
            onClick={(e) => e.stopPropagation()}
          >
            {hasRealBack && (
              <div className="mr-1 inline-flex rounded-full bg-white/10 p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setViewSide('front');
                    setLbZoom(1);
                    setLbPan({ x: 0, y: 0 });
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    viewSide === 'front' ? 'bg-white text-[#0f1012]' : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewSide('back');
                    setLbZoom(1);
                    setLbPan({ x: 0, y: 0 });
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    viewSide === 'back' ? 'bg-[#d4a017] text-[#0f1012]' : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  Back
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => updateLbZoom(lbZoom - 0.5)}
              disabled={lbZoom <= 1}
              aria-label="Zoom out"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-30 cursor-pointer"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="min-w-[52px] text-center font-mono text-xs font-bold tabular-nums">
              {Math.round(lbZoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => updateLbZoom(lbZoom + 0.5)}
              disabled={lbZoom >= 4.5}
              aria-label="Zoom in"
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-30 cursor-pointer"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setLbZoom(1);
                setLbPan({ x: 0, y: 0 });
              }}
              className="ml-1 inline-flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-1 text-[11px] font-bold hover:bg-white hover:text-[#0f1012] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
