import { CheckCircle2, Lock, Minus, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { ApparelProduct, SwatchColor } from '../data/catalog';
import { SITE_BRAND } from '../data/brandConfig';
import {
  calculateBulkQuote,
  formatCurrency,
  formatUnitPrice,
} from '../utils/pricingEngine';

export interface BagLineItem {
  key: string;
  item: ApparelProduct;
  color: SwatchColor;
  size: string;
  brandingMethod: string;
  quantity: number;
  dtfCost?: number;
  customPreviewUrl?: string;
  customSummary?: string;
}

interface OutfitBagDrawerProps {
  open: boolean;
  onClose: () => void;
  activeHeroProduct: ApparelProduct;
  activeHeroColor: SwatchColor;
  bagItems: BagLineItem[];
  thumbnails: Record<string, string>;
  onAddActiveHeroLook: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onRequestQuote?: () => void;
}

export function OutfitBagDrawer({
  open,
  onClose,
  activeHeroProduct,
  activeHeroColor,
  bagItems,
  thumbnails,
  onAddActiveHeroLook,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onRequestQuote,
}: OutfitBagDrawerProps) {
  const [checkedOut, setCheckedOut] = useState(false);

  if (!open) return null;

  const lineQuotes = bagItems.map((entry) => ({
    entry,
    quote: calculateBulkQuote(entry.item, entry.quantity),
  }));

  const garmentSubtotal = lineQuotes.reduce((sum, l) => sum + l.quote.lineTotal, 0);
  const totalBulkSavings = lineQuotes.reduce((sum, l) => sum + l.quote.totalSavings, 0);
  const dtfSubtotal = lineQuotes.reduce(
    (sum, l) => sum + (l.entry.dtfCost ?? 0) * l.entry.quantity,
    0
  );
  const grandTotal = garmentSubtotal + dtfSubtotal;

  const heroThumb = thumbnails[`${activeHeroProduct.id}::${activeHeroColor.id}`];

  const handleConfirm = () => {
    setCheckedOut(true);
    onClearBag();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-[#0f1012]/15"
        role="dialog"
        aria-label="Custom Apparel Bag"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-[#0f1012] px-4 sm:px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <img
              src={SITE_BRAND.logoDarkUrl}
              alt={SITE_BRAND.name}
              className="h-8 w-auto object-contain"
            />
            <div>
              <h2 className="font-display text-base font-extrabold tracking-tight">
                ORDER <span className="text-[#e11d24]">BAG</span>
              </h2>
              <p className="text-[11px] text-zinc-400">
                {SITE_BRAND.domain}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setCheckedOut(false);
              onClose();
            }}
            aria-label="Close bag"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-5 sm:space-y-6">
          {/* Currently Worn Hero Piece */}
          <section className="rounded-xl border border-[#0f1012]/12 bg-[#f7f6f3] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0f1012]">
                Currently Worn on Model
              </span>
              <span className="text-xs font-extrabold text-[#0f1012] tabular-nums">
                {formatUnitPrice(activeHeroProduct.price)}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white border border-zinc-200/80">
                  {heroThumb ? (
                    <img
                      src={heroThumb}
                      alt={activeHeroProduct.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 object-contain"
                    />
                  ) : (
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: activeHeroColor.hex }}
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#0f1012]">
                    {activeHeroProduct.name}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {activeHeroProduct.fit} · {activeHeroProduct.moq}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCheckedOut(false);
                onAddActiveHeroLook();
              }}
              className="mt-4 w-full rounded-lg border border-[#0f1012] bg-white py-2 text-xs font-bold text-[#0f1012] transition-colors hover:bg-[#0f1012] hover:text-white cursor-pointer"
            >
              Add Currently Worn Piece to Bag
            </button>
          </section>

          {/* Bag Items */}
          {checkedOut ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-700" />
              <p className="mt-2.5 text-sm font-bold text-[#0f1012]">
                Sample Quote Submitted — #CA-4082
              </p>
              <p className="mt-1 text-xs text-zinc-600">
                Your Custom Apparel selection has been logged for production review.
              </p>
            </div>
          ) : bagItems.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-[#0f1012]">Your bag is empty</p>
              <p className="mt-1 text-xs text-zinc-500">
                Add garments from the Try-On Studio or the Product Gallery below.
              </p>
            </div>
          ) : (
            <section className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Items in Bag ({bagItems.reduce((s, b) => s + b.quantity, 0)} pcs)
              </h3>
              {lineQuotes.map(({ entry, quote }) => {
                const thumb =
                  entry.customPreviewUrl ?? thumbnails[`${entry.item.id}::${entry.color.id}`];
                const lineDtf = (entry.dtfCost ?? 0) * entry.quantity;
                return (
                  <div
                    key={entry.key}
                    className="flex items-start justify-between gap-3 rounded-xl border border-zinc-200 p-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#f7f6f3] border border-zinc-200/70">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={entry.item.name}
                            referrerPolicy="no-referrer"
                            className="h-10 w-10 object-contain"
                          />
                        ) : (
                          <span
                            className="h-5 w-5 rounded-full"
                            style={{ backgroundColor: entry.color.hex }}
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#0f1012]">
                          {entry.item.name}
                        </p>
                        <p className="text-[11px] text-zinc-500 truncate">
                          Size {entry.size} · {entry.brandingMethod}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] tabular-nums">
                          <span className="font-bold text-[#0f1012]">
                            {formatUnitPrice(quote.unitPrice)}/{quote.unitLabel}
                          </span>
                          {quote.discountPct > 0 && (
                            <span className="inline-flex items-center gap-0.5 font-bold text-emerald-700">
                              {quote.isAtFloor && <Lock className="h-2.5 w-2.5" />}
                              -{quote.discountPct}%
                              {quote.isAtFloor ? ' floor' : ''}
                            </span>
                          )}
                        </div>
                        {entry.customSummary && (
                          <p className="text-[10px] font-semibold text-[#e11d24] truncate">
                            {entry.customSummary}
                          </p>
                        )}
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(entry.key, -1)}
                            aria-label="Decrease quantity"
                            className="flex h-6 w-6 items-center justify-center rounded border border-zinc-200 text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[24px] text-center text-xs font-semibold tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(entry.key, 1)}
                            aria-label="Increase quantity"
                            className="flex h-6 w-6 items-center justify-center rounded border border-zinc-200 text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(entry.key, 10)}
                            aria-label="Add 10 units"
                            className="rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] font-bold text-zinc-600 hover:border-[#0f1012] hover:text-[#0f1012] cursor-pointer"
                          >
                            +10
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className="text-xs font-extrabold text-[#0f1012] tabular-nums">
                        {formatCurrency(quote.lineTotal + lineDtf)}
                      </span>
                      {lineDtf > 0 ? (
                        <span className="text-[10px] font-semibold text-[#e11d24] tabular-nums">
                          incl. {formatCurrency(lineDtf)} DTF
                        </span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => onRemoveItem(entry.key)}
                        aria-label={`Remove ${entry.item.name}`}
                        className="mt-1 text-zinc-400 hover:text-[#e11d24] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </div>

        {/* Footer */}
        {bagItems.length > 0 && (
          <div className="border-t border-zinc-200 px-4 sm:px-6 py-4 space-y-2.5">
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between text-zinc-600">
                <span>Garments Subtotal</span>
                <span className="font-semibold text-[#0f1012] tabular-nums">
                  {formatCurrency(garmentSubtotal)}
                </span>
              </div>
              {totalBulkSavings > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <span>Volume Discount Savings</span>
                  <span className="font-bold tabular-nums">
                    -{formatCurrency(totalBulkSavings)}
                  </span>
                </div>
              )}
              {dtfSubtotal > 0 && (
                <div className="flex items-center justify-between text-zinc-600">
                  <span>DTF Artwork Add-on</span>
                  <span className="font-semibold text-[#e11d24] tabular-nums">
                    {formatCurrency(dtfSubtotal)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-zinc-200 pt-2 text-sm font-extrabold text-[#0f1012]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatCurrency(grandTotal)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleConfirm}
              className="w-full rounded-full bg-[#e11d24] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#c0141b] cursor-pointer"
            >
              Submit Custom Apparel Order
            </button>
            {onRequestQuote && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestQuote();
                }}
                className="w-full rounded-full border border-[#0f1012] bg-white py-2 text-xs font-bold text-[#0f1012] transition-colors hover:bg-[#0f1012] hover:text-white cursor-pointer"
              >
                Open in Quote Form (Split S / M / L / XL Sizes)
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
