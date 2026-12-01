import { Check, Minus, Plus, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  ApparelProduct,
  BRANDING_METHODS,
  BRAND_INFO,
  SIZES,
  SwatchColor,
  getColorForItem,
} from '../data/catalog';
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
}

export function ProductDetailModal({
  product,
  initialColor,
  onClose,
  onAddToBag,
  onTryOnHero,
}: ProductDetailModalProps) {
  const [selectedColor, setSelectedColor] = useState<SwatchColor | null>(null);
  const [size, setSize] = useState<string>('M');
  const [brandingMethod, setBrandingMethod] = useState<string>(BRANDING_METHODS[0]);
  const [quantity, setQuantity] = useState<number>(1);
  const [cutoutUrl, setCutoutUrl] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    const defaultSwatch = initialColor ?? getColorForItem(product, product.defaultColorId);
    setSelectedColor(defaultSwatch);
    setSize('M');
    setBrandingMethod(BRANDING_METHODS[0]);
    setQuantity(1);
    setAddedFeedback(false);
  }, [product, initialColor]);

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

  if (!product || !selectedColor) return null;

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-4xl overflow-hidden rounded-2xl border border-[#0f1012]/15 bg-white shadow-[0_28px_80px_rgba(15,16,18,0.35)] md:grid-cols-12 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#0f1012]/10 bg-white text-[#0f1012] transition-colors hover:bg-[#0f1012] hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Branded Studio Garment Cutout Stage */}
        <div className="relative flex flex-col items-center justify-between bg-[#f4f3f0] p-6 sm:p-8 md:col-span-6">
          <div className="flex w-full items-center justify-between">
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

          <div className="my-6 flex h-[280px] sm:h-[340px] w-full items-center justify-center">
            {cutoutUrl ? (
              <img
                src={cutoutUrl}
                alt={`${product.name} in ${selectedColor.name}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain drop-shadow-[0_18px_32px_rgba(15,16,18,0.16)]"
              />
            ) : (
              <div className="h-40 w-40 rounded-2xl bg-zinc-200/70" />
            )}
          </div>

          <div className="flex w-full items-center justify-between border-t border-[#0f1012]/10 pt-3 text-xs text-zinc-600">
            <span>{product.fabricSpec}</span>
            <span className="font-semibold text-[#0f1012]">{product.moq}</span>
          </div>
        </div>

        {/* Right: Specifications, Swatches, Sizes, Branding Method & Bag CTA */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6 space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#e11d24]">
              {BRAND_INFO.name} Manufacturing
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#0f1012]">
              {product.name}
            </h2>
            <p className="mt-1 text-sm text-zinc-600">{product.subtitle}</p>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-display text-2xl font-extrabold tabular-nums text-[#0f1012]">
                ${product.price}
              </span>
              <span className="text-xs text-zinc-500">
                Unit wholesale price · {product.moq}
              </span>
            </div>

            {/* Colorway Picker */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0f1012]">Colorway</span>
                <span className="text-zinc-500">{selectedColor.name}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                {product.colors.map((swatch) => {
                  const active = swatch.id === selectedColor.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => setSelectedColor(swatch)}
                      aria-label={swatch.name}
                      title={swatch.name}
                      className={`h-7 w-7 rounded-full transition-transform cursor-pointer ${
                        active
                          ? 'scale-110 ring-2 ring-[#e11d24] ring-offset-2 ring-offset-white'
                          : 'border border-black/15 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="mt-5">
              <span className="text-xs font-semibold text-[#0f1012]">Size</span>
              <div className="mt-2 grid grid-cols-6 gap-1.5">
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
            <div className="mt-5">
              <span className="text-xs font-semibold text-[#0f1012]">
                Custom Logo Branding Method
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {BRANDING_METHODS.map((method) => {
                  const active = brandingMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setBrandingMethod(method)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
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
          <div className="pt-4 border-t border-zinc-200 space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-full border border-zinc-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-10 items-center justify-center text-zinc-700 hover:text-[#0f1012] cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-xs font-bold tabular-nums text-[#0f1012]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-10 w-10 items-center justify-center text-zinc-700 hover:text-[#0f1012] cursor-pointer"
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
                  <span>
                    Add to Bag — <span className="tabular-nums">${product.price * quantity}</span>
                  </span>
                )}
              </button>
            </div>

            {product.modelPhoto && onTryOnHero && (
              <button
                type="button"
                onClick={() => {
                  onTryOnHero(product, selectedColor);
                  onClose();
                }}
                className="w-full rounded-full border border-[#0f1012] bg-white py-2.5 text-xs font-bold text-[#0f1012] transition-colors hover:bg-[#0f1012] hover:text-white cursor-pointer"
              >
                Try This Garment on Hero Model
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
