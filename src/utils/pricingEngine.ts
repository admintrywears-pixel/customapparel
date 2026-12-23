import type { ApparelProduct } from '../data/catalog';

export interface VolumeTier {
  minQty: number;
  maxQty: number | null;
  discountPct: number;
  unitPrice: number;
  label: string;
  isFloorCap?: boolean;
}

export interface BulkQuote {
  baseUnitPrice: number;
  unitPrice: number;
  discountPct: number;
  floorPrice: number;
  maxDiscountPct: number;
  isAtFloor: boolean;
  isBelowMoq: boolean;
  moqNumber: number;
  unitLabel: string;
  unitLabelPlural: string;
  activeTier: VolumeTier;
  nextTier: VolumeTier | null;
  unitsToNextTier: number;
  savingsPerUnit: number;
  totalSavings: number;
  lineTotal: number;
  tiers: VolumeTier[];
}

const TIGHT_MARGIN_SUBCATEGORIES = new Set([
  'motorbike-suits',
  'leather-jackets',
]);

export function parseMoqNumber(moq: string): number {
  if (!moq || /no\s*moq/i.test(moq)) return 1;
  const match = moq.match(/(\d+)/);
  return match ? Math.max(1, Number(match[1])) : 25;
}

export function getUnitLabel(moq: string): { singular: string; plural: string } {
  const lower = (moq || '').toLowerCase();
  if (lower.includes('suit')) return { singular: 'suit', plural: 'suits' };
  if (lower.includes('set')) return { singular: 'set', plural: 'sets' };
  if (lower.includes('kit')) return { singular: 'kit', plural: 'kits' };
  return { singular: 'pc', plural: 'pcs' };
}

function roundPrice(val: number): number {
  return Math.round(val * 100) / 100;
}

function buildRangeLabel(minQty: number, maxQty: number | null): string {
  if (maxQty === null) return `${minQty}+`;
  return `${minQty}–${maxQty}`;
}

/**
 * Generates MOQ-aware volume discount tiers with a strict hard floor cap.
 * Unit price drops as quantity rises, then stops permanently at the final tier
 * so discounts never erode below sustainable manufacturing margins.
 */
export function getVolumeTiers(
  product: Pick<ApparelProduct, 'price' | 'moq' | 'subCategoryId'>
): VolumeTier[] {
  const base = Math.max(0, Number(product.price) || 0);
  const moq = parseMoqNumber(product.moq);
  const isTightMargin = TIGHT_MARGIN_SUBCATEGORIES.has(product.subCategoryId);

  let rawBands: Array<{ minQty: number; maxQty: number | null; discountPct: number }>;

  if (isTightMargin) {
    // Full-grain leather jackets & CE motorbike suits: capped strictly at 20% max off
    rawBands = [
      { minQty: Math.min(moq, 10), maxQty: 19, discountPct: 0 },
      { minQty: 20, maxQty: 49, discountPct: 6 },
      { minQty: 50, maxQty: 99, discountPct: 11 },
      { minQty: 100, maxQty: 199, discountPct: 16 },
      { minQty: 200, maxQty: null, discountPct: 20 },
    ];
  } else if (moq <= 1) {
    // Ready-to-ship express stock: starts at 1 pc, capped strictly at 25% max off
    rawBands = [
      { minQty: 1, maxQty: 9, discountPct: 0 },
      { minQty: 10, maxQty: 24, discountPct: 5 },
      { minQty: 25, maxQty: 49, discountPct: 10 },
      { minQty: 50, maxQty: 99, discountPct: 15 },
      { minQty: 100, maxQty: 249, discountPct: 20 },
      { minQty: 250, maxQty: null, discountPct: 25 },
    ];
  } else if (moq <= 20) {
    // Low-MOQ varsity, judo, baseball, soccer, basketball, denim, carry-on: capped at 24% max off
    rawBands = [
      { minQty: moq, maxQty: 49, discountPct: 0 },
      { minQty: 50, maxQty: 99, discountPct: 7 },
      { minQty: 100, maxQty: 199, discountPct: 13 },
      { minQty: 200, maxQty: 399, discountPct: 19 },
      { minQty: 400, maxQty: null, discountPct: 24 },
    ];
  } else if (moq <= 30) {
    // Mid-MOQ hoodies, tracksuits, puffers, bombers, windbreakers, sets, leggings, bras: capped at 24% max off
    rawBands = [
      { minQty: moq, maxQty: 49, discountPct: 0 },
      { minQty: 50, maxQty: 99, discountPct: 6 },
      { minQty: 100, maxQty: 249, discountPct: 12 },
      { minQty: 250, maxQty: 499, discountPct: 18 },
      { minQty: 500, maxQty: null, discountPct: 24 },
    ];
  } else {
    // High-MOQ essentials (tees, tanks, polos, caps, beanies, shorts): capped at 25% max off
    rawBands = [
      { minQty: moq, maxQty: 99, discountPct: 0 },
      { minQty: 100, maxQty: 249, discountPct: 7 },
      { minQty: 250, maxQty: 499, discountPct: 14 },
      { minQty: 500, maxQty: 999, discountPct: 20 },
      { minQty: 1000, maxQty: null, discountPct: 25 },
    ];
  }

  return rawBands.map((band, idx) => {
    const isFloorCap = idx === rawBands.length - 1;
    const discounted = roundPrice(base * (1 - band.discountPct / 100));
    return {
      minQty: band.minQty,
      maxQty: band.maxQty,
      discountPct: band.discountPct,
      unitPrice: discounted,
      label: buildRangeLabel(band.minQty, band.maxQty),
      isFloorCap,
    };
  });
}

/**
 * Calculates live bulk pricing for any requested quantity while strictly enforcing
 * the minimum floor price (discount cap).
 */
export function calculateBulkQuote(
  product: Pick<ApparelProduct, 'price' | 'moq' | 'subCategoryId'>,
  rawQuantity: number
): BulkQuote {
  const quantity = Math.max(1, Math.floor(Number(rawQuantity) || 1));
  const baseUnitPrice = roundPrice(Math.max(0, Number(product.price) || 0));
  const moqNumber = parseMoqNumber(product.moq);
  const { singular: unitLabel, plural: unitLabelPlural } = getUnitLabel(product.moq);
  const tiers = getVolumeTiers(product);
  const floorTier = tiers[tiers.length - 1];
  const floorPrice = floorTier.unitPrice;
  const maxDiscountPct = floorTier.discountPct;

  let activeTier = tiers[0];
  let activeIdx = 0;

  if (quantity >= floorTier.minQty) {
    activeTier = floorTier;
    activeIdx = tiers.length - 1;
  } else {
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      if (quantity >= t.minQty && (t.maxQty === null || quantity <= t.maxQty)) {
        activeTier = t;
        activeIdx = i;
        break;
      }
    }
  }

  // Strictly enforce floor price so unit rate never drops below floorPrice
  const unitPrice = Math.max(floorPrice, activeTier.unitPrice);
  const discountPct = activeTier.discountPct;
  const isAtFloor = quantity >= floorTier.minQty;
  const isBelowMoq = moqNumber > 1 && quantity < moqNumber;
  const nextTier = activeIdx < tiers.length - 1 ? tiers[activeIdx + 1] : null;
  const unitsToNextTier = nextTier ? Math.max(0, nextTier.minQty - quantity) : 0;
  const savingsPerUnit = roundPrice(Math.max(0, baseUnitPrice - unitPrice));
  const totalSavings = roundPrice(savingsPerUnit * quantity);
  const lineTotal = roundPrice(unitPrice * quantity);

  return {
    baseUnitPrice,
    unitPrice,
    discountPct,
    floorPrice,
    maxDiscountPct,
    isAtFloor,
    isBelowMoq,
    moqNumber,
    unitLabel,
    unitLabelPlural,
    activeTier,
    nextTier,
    unitsToNextTier,
    savingsPerUnit,
    totalSavings,
    lineTotal,
    tiers,
  };
}

/** Compact price label: `$26` or `$26.50` */
export function formatUnitPrice(amount: number): string {
  const rounded = roundPrice(amount);
  if (Math.abs(rounded - Math.round(rounded)) < 0.005) {
    return `$${Math.round(rounded).toLocaleString('en-US')}`;
  }
  return `$${rounded.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Exact 2-decimal currency label for totals & line items: `$1,248.00` */
export function formatCurrency(amount: number): string {
  return `$${roundPrice(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
