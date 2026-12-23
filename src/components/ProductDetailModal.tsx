import { Check, Lock, Minus, Paintbrush, Plus, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  ApparelProduct,
  BRANDING_METHODS,
  BRAND_INFO,
  SIZES,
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
}

export function ProductDetailModal({
  product,
  initialColor,
  onClose,
  onAddToBag,
  onTryOnHero,
  onOpenCustomizer,
}: ProductDetailModalProps) {
  const [size, setSize] = useState<string>('M');
  const [brandingMethod, setBrandingMethod] = useState<string>(BRANDING_METHODS[0]);
  const [quantity, setQuantity] = useState<number>(1);
  const [cutoutUrl, setCutoutUrl] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const selectedColor: SwatchColor | null = product
    ? initialColor ?? getColorForItem(product, product.defaultColorId)
    : null;

  useEffect(() => {
    if (!product) return;
    setSize('M');
    setBrandingMethod(BRANDING_METHODS[0]);
    setQuantity(parseMoqNumber(product.moq));
    setAddedFeedback(false);
  }, [product]);

  useEffect(() => {
    if (!product || !selectedColor) return;
    let cancelled = false;
    renderProductCutout(product, selectedColor).then((url) => {
      if (!cancelled) setCutoutUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [product, selectedColor]);

  useEffect(() => {
    if (!product) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, onClose]);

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
        <div className="relative flex flex-col items-center justify-between bg-[#f4f3f0] p-4 sm:p-8 md:col-span-5">
          <div className="flex w-full items-center justify-between pr-9 sm:pr-0">
            <img
              src={BRAND_INFO.logoUrl}
              alt={BRAND_INFO.name}
              referrerPolicy="no-referrer"
              className="h-6 w-auto object-contain"
            />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              {product.fit}
            </span>
          </div>

          <div className="my-3 sm:my-6 flex h-[195px] sm:h-[330px] w-full items-center justify-center">
            {cutoutUrl ? (
              <img
                src={cutoutUrl}
                alt={`${product.name} in ${selectedColor.name}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain select-none"
              />
            ) : (
              <div className="h-40 w-40 rounded-2xl bg-zinc-200/70" />
            )}
          </div>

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

        {/* Right: Pricing, Volume Tier Table, Sizes, Branding Method & Bag CTA */}
        <div className="flex flex-col justify-between p-4 sm:p-7 md:col-span-7 space-y-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#e11d24]">
              {BRAND_INFO.name} Manufacturing
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#0f1012]">
              {product.name}
            </h2>
            <p className="mt-0.5 text-sm text-zinc-600">{product.subtitle}</p>

            {/* Live Unit Rate Display */}
            <div className="mt-4 flex flex-wrap items-end justify-between gap-3 rounded-xl border border-[#0f1012]/12 bg-[#f7f6f3] px-4 py-3">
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

            {/* Size Selector */}
            <div className="mt-4">
              <span className="text-xs font-semibold text-[#0f1012]">Size</span>
              <div className="mt-1.5 grid grid-cols-6 gap-1.5">
                {SIZES.map((s) => {
                  const active = size === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`rounded-lg border py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0f1012] bg-[#0f1012] text-white'
                          : 'border-zinc-200 bg-white text-[#0f1012] hover:border-zinc-400'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Branding Technique */}
            <div className="mt-4">
              <span className="text-xs font-semibold text-[#0f1012]">
                Custom Logo Branding Method
              </span>
              <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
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
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0f1012] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-zinc-800 cursor-pointer"
                >
                  <Paintbrush className="h-3.5 w-3.5 text-[#e11d24]" />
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
          </div>
        </div>
      </div>
    </div>
  );
}
