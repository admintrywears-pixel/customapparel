import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Mail,
  MessageCircle,
  Minus,
  PackagePlus,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, DragEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  SITE_BRAND,
  buildOrderMailtoUrl,
  buildWhatsAppOrderUrl,
} from '../data/brandConfig';
import {
  ALL_PRODUCTS,
  ApparelProduct,
  MAIN_CATEGORIES,
  SwatchColor,
  getColorForItem,
} from '../data/catalog';
import { BagLineItem } from './OutfitBagDrawer';
import {
  calculateBulkQuote,
  formatCurrency,
  formatUnitPrice,
} from '../utils/pricingEngine';

export const QUOTE_SIZE_KEYS = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'] as const;
export type QuoteSizeKey = (typeof QUOTE_SIZE_KEYS)[number];
export type SizeBreakdown = Record<QuoteSizeKey, number>;

const CORE_SIZES: QuoteSizeKey[] = ['S', 'M', 'L', 'XL'];

const COUNTRY_CODES = [
  { code: '+1', label: 'US / CA (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+61', label: 'AU (+61)' },
  { code: '+49', label: 'DE (+49)' },
  { code: '+33', label: 'FR (+33)' },
  { code: '+39', label: 'IT (+39)' },
  { code: '+31', label: 'NL (+31)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+92', label: 'PK (+92)' },
  { code: '+91', label: 'IN (+91)' },
  { code: '+27', label: 'ZA (+27)' },
  { code: '+81', label: 'JP (+81)' },
];

const FABRIC_OPTIONS = [
  '450 GSM Heavyweight French Terry Cotton',
  '380 GSM Brushed Ring-Spun Fleece',
  '280 GSM Heavyweight Combed Cotton Jersey',
  '24 oz Melton Wool / Cowhide Leather Sleeves',
  '180–200 GSM Dry-Fit Micro-Mesh (Sublimation)',
  '250 GSM Compression Poly-Elastane Interlock',
  '100% Ripstop Matte Nylon (Water-Resistant)',
  'Full-Grain Leather (1.2mm Drum-Dyed)',
  'Custom Fabric Blend (Specified in Notes)',
];

const BRANDING_OPTIONS = [
  'DTF Print',
  'High-Density 3D Silicone Puff Print',
  'Japanese Tajima Computerized Embroidery',
  'Zero-Hand Italian Digital Sublimation',
  'Custom Chenille & Felt Patch Applique',
  'Vintage Distressed Screen Print (Water-Based)',
  '24K Hot-Foil & Heated Leather Debossing',
  'Reflective High-Vis Heat Transfer',
  'Laser-Etched Metal Crest / Rivets',
];

const PRIVATE_LABEL_TRIMS = [
  'Custom Damask Woven Neck Tags',
  'Recycled Frosted Zip-Lock Polybags with Barcode',
  'Embossed Genuine Leather Patch',
  'Laser-Engraved Gunmetal Aglets & Eyelets',
  'Heavyweight 400 GSM Brand Hangtags & String',
  'High-Grade YKK Metal Zippers',
  'Custom Satin Care & Size Labels',
];

const QUICK_QTY_PRESETS = [25, 50, 100, 250, 500, 1000];

export interface PretaggedQuoteProduct {
  item: ApparelProduct;
  color: SwatchColor;
  size: string;
  quantity: number;
  brandingMethod?: string;
}

interface TaggedQuoteLine {
  uid: string;
  productId?: string;
  productRef?: ApparelProduct;
  name: string;
  categoryLabel: string;
  isCustomBespoke?: boolean;
  thumbnailUrl?: string;
  colorHex?: string;
  colorway: string;
  baseUnitPrice: number;
  moqLabel: string;
  dtfCostPerUnit: number;
  customSummary?: string;
  fabric: string;
  brandingMethod: string;
  sizes: SizeBreakdown;
  privateLabelTrims: string[];
  notes: string;
  source: 'catalog' | 'bag' | 'custom';
}

interface QuoteInquiryFormProps {
  bagItems: BagLineItem[];
  thumbnails: Record<string, string>;
  pretaggedProduct?: PretaggedQuoteProduct | null;
  onConsumePretaggedProduct?: () => void;
}

function emptySizeBreakdown(): SizeBreakdown {
  return { XS: 0, S: 0, M: 0, L: 0, XL: 0, '2XL': 0, '3XL': 0, '4XL': 0 };
}

function distributeCoreSizes(total: number): SizeBreakdown {
  const safeTotal = Math.max(0, Math.round(total));
  const out = emptySizeBreakdown();
  if (safeTotal === 0) return out;
  // Balanced commercial ratio across S (20%), M (30%), L (30%), XL (20%)
  const s = Math.floor(safeTotal * 0.2);
  const m = Math.floor(safeTotal * 0.3);
  const l = Math.floor(safeTotal * 0.3);
  const xl = safeTotal - (s + m + l);
  out.S = s;
  out.M = m;
  out.L = l;
  out.XL = xl;
  return out;
}

function sumSizes(sizes: SizeBreakdown): number {
  return QUOTE_SIZE_KEYS.reduce((acc, k) => acc + (sizes[k] || 0), 0);
}

function formatSizeSummary(sizes: SizeBreakdown): string {
  const parts = QUOTE_SIZE_KEYS.filter((k) => (sizes[k] || 0) > 0).map(
    (k) => `${k}: ${sizes[k]}`
  );
  return parts.length > 0 ? parts.join(' · ') : 'No sizes entered';
}

function getCategoryLabel(mainCategoryId: string): string {
  return MAIN_CATEGORIES.find((c) => c.id === mainCategoryId)?.name ?? 'Custom Apparel';
}

function createSyntheticProduct(name: string, basePrice: number, moq: string): ApparelProduct {
  return {
    id: `custom-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name,
    subtitle: 'Custom Bespoke Garment',
    fit: 'Unisex',
    fabricSpec: 'Custom Fabric Specification',
    price: basePrice,
    moq,
    defaultColorId: 'custom',
    colors: [],
    productCrop: {
      sheetUrl: '',
      rect: [0, 0, 1, 1],
      sourceTone: 'black',
      logoPlacement: { x: 0.5, y: 0.35, width: 0.2 },
    },
    mainCategoryId: 'custom',
    subCategoryId: 'custom',
  };
}

function makeLineFromCatalog(
  item: ApparelProduct,
  color: SwatchColor,
  thumbnails: Record<string, string>,
  opts?: {
    quantity?: number;
    size?: string;
    brandingMethod?: string;
    dtfCost?: number;
    customPreviewUrl?: string;
    customSummary?: string;
    source?: 'catalog' | 'bag';
  }
): TaggedQuoteLine {
  const qty = Math.max(1, opts?.quantity ?? 25);
  let sizes: SizeBreakdown;
  if (qty < 4 && opts?.size && QUOTE_SIZE_KEYS.includes(opts.size as QuoteSizeKey)) {
    sizes = emptySizeBreakdown();
    sizes[opts.size as QuoteSizeKey] = qty;
  } else {
    sizes = distributeCoreSizes(qty);
  }
  const fabricChoice = item.fabricSpec
    ? item.fabricSpec
    : FABRIC_OPTIONS[0];
  return {
    uid: `tag-${item.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    productId: item.id,
    productRef: item,
    name: item.name,
    categoryLabel: getCategoryLabel(item.mainCategoryId),
    thumbnailUrl: opts?.customPreviewUrl ?? thumbnails[`${item.id}::${color.id}`],
    colorHex: color.hex,
    colorway: color.name,
    baseUnitPrice: item.price,
    moqLabel: item.moq,
    dtfCostPerUnit: opts?.dtfCost ?? 0,
    customSummary: opts?.customSummary,
    fabric: fabricChoice,
    brandingMethod: opts?.brandingMethod ?? 'DTF Print',
    sizes,
    privateLabelTrims: [PRIVATE_LABEL_TRIMS[0], PRIVATE_LABEL_TRIMS[6]],
    notes: opts?.customSummary ? `Custom Studio Design: ${opts.customSummary}` : '',
    source: opts?.source ?? 'catalog',
  };
}

function computeLineQuote(line: TaggedQuoteLine) {
  const totalUnits = sumSizes(line.sizes);
  const safeQtyForTier = Math.max(1, totalUnits);
  const productForPricing =
    line.productRef ?? createSyntheticProduct(line.name, line.baseUnitPrice, line.moqLabel);
  const bulk = calculateBulkQuote(productForPricing, safeQtyForTier);
  const garmentSubtotal = totalUnits > 0 ? bulk.lineTotal : 0;
  const dtfSubtotal = totalUnits * line.dtfCostPerUnit;
  const combinedUnitPrice = Number((bulk.unitPrice + line.dtfCostPerUnit).toFixed(2));
  const lineTotal = Number((garmentSubtotal + dtfSubtotal).toFixed(2));
  const savings = totalUnits > 0 ? bulk.totalSavings : 0;
  return {
    totalUnits,
    bulk,
    garmentSubtotal,
    dtfSubtotal,
    combinedUnitPrice,
    lineTotal,
    savings,
  };
}

interface SubmittedReceipt {
  refId: string;
  submittedAt: string;
  companyName: string;
  fullName: string;
  email: string;
  phone: string;
  deliveryLocation: string;
  targetDate: string;
  ndaRequested: boolean;
  sampleRequested: boolean;
  lines: Array<{
    name: string;
    colorway: string;
    brandingMethod: string;
    fabric: string;
    sizeSummary: string;
    totalUnits: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  totalUnits: number;
  grandTotal: number;
  files: string[];
  copyText: string;
}

export function QuoteInquiryForm({
  bagItems,
  thumbnails,
  pretaggedProduct,
  onConsumePretaggedProduct,
}: QuoteInquiryFormProps) {
  // Initialize tagged products from Order Bag if available, otherwise start empty with open picker
  const [taggedLines, setTaggedLines] = useState<TaggedQuoteLine[]>(() => {
    if (bagItems.length > 0) {
      return bagItems.map((b) =>
        makeLineFromCatalog(b.item, b.color, thumbnails, {
          quantity: b.quantity,
          size: b.size,
          brandingMethod: b.brandingMethod,
          dtfCost: b.dtfCost ?? 0,
          customPreviewUrl: b.customPreviewUrl,
          customSummary: b.customSummary,
          source: 'bag',
        })
      );
    }
    return [];
  });

  const [expandedUids, setExpandedUids] = useState<Record<string, boolean>>({});
  const [pickerOpen, setPickerOpen] = useState<boolean>(bagItems.length === 0 && !pretaggedProduct);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState<string>('all');

  // Custom bespoke garment inline creator
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState('Streetwear & Hoodies');
  const [customEstPrice, setCustomEstPrice] = useState('24');

  // Buyer Contact & Logistics (Step 02)
  const [companyName, setCompanyName] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [dialCode, setDialCode] = useState('+1');
  const [phone, setPhone] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [ndaRequested, setNdaRequested] = useState(true);
  const [includeSample, setIncludeSample] = useState(false);

  // Blueprint / Tech Pack files (Step 03)
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isDragFiles, setIsDragFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Expand newly added lines by default
  useEffect(() => {
    setExpandedUids((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const line of taggedLines) {
        if (!(line.uid in next)) {
          next[line.uid] = true;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [taggedLines]);

  // Auto-tag a product navigated from ProductDetailModal
  useEffect(() => {
    if (!pretaggedProduct) return;
    const nextLine = makeLineFromCatalog(
      pretaggedProduct.item,
      pretaggedProduct.color,
      thumbnails,
      {
        quantity: Math.max(1, pretaggedProduct.quantity),
        size: pretaggedProduct.size,
        brandingMethod: pretaggedProduct.brandingMethod,
        source: 'catalog',
      }
    );
    setTaggedLines((prev) => {
      const existingIdx = prev.findIndex(
        (l) => l.productId === pretaggedProduct.item.id && l.colorway === pretaggedProduct.color.name
      );
      if (existingIdx >= 0) {
        return prev;
      }
      return [nextLine, ...prev];
    });
    setPickerOpen(false);
    setReceipt(null);
    onConsumePretaggedProduct?.();
  }, [pretaggedProduct, thumbnails, onConsumePretaggedProduct]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return ALL_PRODUCTS.filter((p) => {
      if (catalogCategory !== 'all' && p.mainCategoryId !== catalogCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.fabricSpec.toLowerCase().includes(q)
      );
    }).slice(0, 12);
  }, [catalogSearch, catalogCategory]);

  const computedLines = useMemo(
    () => taggedLines.map((line) => ({ line, calc: computeLineQuote(line) })),
    [taggedLines]
  );

  const totals = useMemo(() => {
    const combinedSizes = emptySizeBreakdown();
    let totalUnits = 0;
    let garmentSubtotal = 0;
    let dtfSubtotal = 0;
    let totalSavings = 0;
    let grandTotal = 0;
    for (const { line, calc } of computedLines) {
      totalUnits += calc.totalUnits;
      garmentSubtotal += calc.garmentSubtotal;
      dtfSubtotal += calc.dtfSubtotal;
      totalSavings += calc.savings;
      grandTotal += calc.lineTotal;
      for (const k of QUOTE_SIZE_KEYS) {
        combinedSizes[k] += line.sizes[k] || 0;
      }
    }
    return { combinedSizes, totalUnits, garmentSubtotal, dtfSubtotal, totalSavings, grandTotal };
  }, [computedLines]);

  const handleTagCatalogProduct = (item: ApparelProduct) => {
    const color = getColorForItem(item, item.defaultColorId);
    const newLine = makeLineFromCatalog(item, color, thumbnails, {
      quantity: 25,
      source: 'catalog',
    });
    setTaggedLines((prev) => [...prev, newLine]);
    setExpandedUids((prev) => ({ ...prev, [newLine.uid]: true }));
    setError('');
  };

  const handleImportBag = () => {
    if (bagItems.length === 0) return;
    const imported = bagItems.map((b) =>
      makeLineFromCatalog(b.item, b.color, thumbnails, {
        quantity: b.quantity,
        size: b.size,
        brandingMethod: b.brandingMethod,
        dtfCost: b.dtfCost ?? 0,
        customPreviewUrl: b.customPreviewUrl,
        customSummary: b.customSummary,
        source: 'bag',
      })
    );
    setTaggedLines((prev) => [...prev, ...imported]);
    setPickerOpen(false);
    setError('');
  };

  const handleAddCustomGarment = () => {
    if (!customName.trim()) return;
    const parsedPrice = Math.max(1, Number(customEstPrice) || 24);
    const newLine: TaggedQuoteLine = {
      uid: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: customName.trim(),
      categoryLabel: customCategory,
      isCustomBespoke: true,
      colorway: 'Custom / TBD',
      baseUnitPrice: parsedPrice,
      moqLabel: 'MOQ 20 pcs',
      dtfCostPerUnit: 0,
      fabric: FABRIC_OPTIONS[0],
      brandingMethod: BRANDING_OPTIONS[1],
      sizes: distributeCoreSizes(25),
      privateLabelTrims: [PRIVATE_LABEL_TRIMS[0], PRIVATE_LABEL_TRIMS[6]],
      notes: '',
      source: 'custom',
    };
    setTaggedLines((prev) => [...prev, newLine]);
    setExpandedUids((prev) => ({ ...prev, [newLine.uid]: true }));
    setCustomName('');
    setCustomOpen(false);
    setError('');
  };

  const handleRemoveLine = (uid: string) => {
    setTaggedLines((prev) => prev.filter((l) => l.uid !== uid));
  };

  const updateLine = (uid: string, patch: Partial<TaggedQuoteLine>) => {
    setTaggedLines((prev) => prev.map((l) => (l.uid === uid ? { ...l, ...patch } : l)));
  };

  const handleSizeChange = (uid: string, key: QuoteSizeKey, rawVal: number) => {
    const val = Math.max(0, Math.min(50000, Math.round(Number.isFinite(rawVal) ? rawVal : 0)));
    setTaggedLines((prev) =>
      prev.map((l) => (l.uid === uid ? { ...l, sizes: { ...l.sizes, [key]: val } } : l))
    );
  };

  const handleApplyTotalPreset = (uid: string, totalQty: number) => {
    setTaggedLines((prev) =>
      prev.map((l) => (l.uid === uid ? { ...l, sizes: distributeCoreSizes(totalQty) } : l))
    );
  };

  const handleToggleTrim = (uid: string, trim: string) => {
    setTaggedLines((prev) =>
      prev.map((l) => {
        if (l.uid !== uid) return l;
        const exists = l.privateLabelTrims.includes(trim);
        return {
          ...l,
          privateLabelTrims: exists
            ? l.privateLabelTrims.filter((t) => t !== trim)
            : [...l.privateLabelTrims, trim],
        };
      })
    );
  };

  const addFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const incoming = Array.from(fileList);
    setAttachedFiles((prev) => [...prev, ...incoming].slice(0, 10));
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    addFiles(e.target.files);
    e.target.value = '';
  };

  const handleFileDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragFiles(false);
    addFiles(e.dataTransfer.files);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (taggedLines.length === 0) {
      setError('Please tag at least one product or add a custom garment before submitting.');
      setPickerOpen(true);
      return;
    }
    if (totals.totalUnits <= 0) {
      setError('Please enter at least 1 piece in the size breakdown (S, M, L, XL, etc.).');
      return;
    }
    if (!companyName.trim() || !fullName.trim() || !email.trim() || !deliveryLocation.trim()) {
      setError(
        'Please complete Brand / Company Name, Full Name, Business Email, and Delivery Country & City.'
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid business email address.');
      return;
    }

    setError('');
    const refId = `RFQ-${Math.floor(10000 + Math.random() * 90000)}`;
    const submittedLines = computedLines.map(({ line, calc }) => ({
      name: line.name,
      colorway: line.colorway,
      brandingMethod: line.brandingMethod,
      fabric: line.fabric,
      sizeSummary: formatSizeSummary(line.sizes),
      totalUnits: calc.totalUnits,
      unitPrice: calc.combinedUnitPrice,
      lineTotal: calc.lineTotal,
    }));

    const fullPhone = phone.trim() ? `${dialCode} ${phone.trim()}` : 'Not provided';
    const textSummary = [
      `CUSTOM APPAREL ORDER QUOTE — ${refId}`,
      `Company / Brand: ${companyName.trim()}`,
      `Buyer Name: ${fullName.trim()}`,
      `Email: ${email.trim()}`,
      `Phone / WhatsApp: ${fullPhone}`,
      `Delivery: ${deliveryLocation.trim()}${targetDate ? ` (Target: ${targetDate})` : ''}`,
      `NDA Requested: ${ndaRequested ? 'Yes' : 'No'} | Pre-Production Sample: ${includeSample ? 'Yes' : 'No'}`,
      ``,
      `TAGGED PRODUCTS (${submittedLines.length}):`,
      ...submittedLines.map(
        (l, idx) =>
          `${idx + 1}. ${l.name} (${l.colorway}) — ${l.totalUnits} pcs | Sizes: ${l.sizeSummary} | ${l.brandingMethod} | Est. ${formatCurrency(l.lineTotal)}`
      ),
      ``,
      `TOTAL UNITS: ${totals.totalUnits} pcs`,
      `COMBINED SIZES: ${formatSizeSummary(totals.combinedSizes)}`,
      `EST. WHOLESALE TOTAL: ${formatCurrency(totals.grandTotal)} USD`,
      attachedFiles.length > 0
        ? `ATTACHED FILES: ${attachedFiles.map((f) => f.name).join(', ')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    // Attempt direct delivery to BOTH emails via FormSubmit AJAX (non-blocking)
    try {
      void fetch(`https://formsubmit.co/ajax/${SITE_BRAND.primaryEmail}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `New Custom Order Quote ${refId} — ${companyName.trim()} (${totals.totalUnits} pcs)`,
          _cc: SITE_BRAND.secondaryOrderEmail,
          _template: 'table',
          Reference: refId,
          Company: companyName.trim(),
          Buyer: fullName.trim(),
          Email: email.trim(),
          Phone: fullPhone,
          Delivery: deliveryLocation.trim(),
          TargetDate: targetDate || 'Flexible',
          TotalUnits: `${totals.totalUnits} pcs`,
          CombinedSizes: formatSizeSummary(totals.combinedSizes),
          EstimatedTotal: `${formatCurrency(totals.grandTotal)} USD`,
          OrderDetails: textSummary,
        }),
      }).catch(() => {
        // Fallback mailto/WhatsApp buttons are always displayed on receipt
      });
    } catch {
      // ignore network error; user also has direct Email & WhatsApp buttons
    }

    setReceipt({
      refId,
      submittedAt: new Date().toLocaleString(),
      companyName: companyName.trim(),
      fullName: fullName.trim(),
      email: email.trim(),
      phone: fullPhone,
      deliveryLocation: deliveryLocation.trim(),
      targetDate,
      ndaRequested,
      sampleRequested: includeSample,
      lines: submittedLines,
      totalUnits: totals.totalUnits,
      grandTotal: totals.grandTotal,
      files: attachedFiles.map((f) => f.name),
      copyText: textSummary,
    });
    window.scrollTo({ top: 320, behavior: 'smooth' });
  };

  const handleCopyReceipt = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.copyText);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      setCopiedSummary(false);
    }
  };

  if (receipt) {
    return (
      <div className="rounded-2xl border border-black/10 bg-white p-6 sm:p-10 shadow-[0_20px_50px_rgba(15,16,18,0.06)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#e11d24]">
                Official RFQ Logged · {receipt.refId}
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-extrabold text-[#0f1012]">
                Quote Request Submitted
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-zinc-600">
                Thank you, <span className="font-semibold text-[#0f1012]">{receipt.fullName}</span> (
                {receipt.companyName}). Our production team has logged your tagged items and exact size quantities.
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-zinc-500 whitespace-nowrap">
            {receipt.submittedAt}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#f5f3ee] p-4 border border-black/5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Total Units
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#0f1012] tabular-nums">
              {receipt.totalUnits} pcs
            </p>
          </div>
          <div className="rounded-xl bg-[#f5f3ee] p-4 border border-black/5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Est. Wholesale Total
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-emerald-700 tabular-nums">
              {formatCurrency(receipt.grandTotal)}
            </p>
          </div>
          <div className="rounded-xl bg-[#f5f3ee] p-4 border border-black/5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Destination
            </p>
            <p className="mt-1 text-sm font-bold text-[#0f1012] truncate">
              {receipt.deliveryLocation}
            </p>
            {receipt.targetDate && (
              <p className="text-[11px] text-zinc-500">Target: {receipt.targetDate}</p>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            Tagged Products &amp; Size Breakdown
          </h3>
          {receipt.lines.map((line, i) => (
            <div
              key={`${line.name}-${i}`}
              className="rounded-xl border border-zinc-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0f1012]">
                  {i + 1}. {line.name}
                  <span className="ml-2 text-xs font-medium text-zinc-500">
                    ({line.colorway})
                  </span>
                </p>
                <p className="mt-1 text-xs font-semibold text-[#e11d24]">
                  Sizes: {line.sizeSummary}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  {line.brandingMethod} · {line.fabric}
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0 tabular-nums">
                <p className="text-sm font-extrabold text-[#0f1012]">
                  {formatCurrency(line.lineTotal)}
                </p>
                <p className="text-[11px] text-zinc-500">
                  {line.totalUnits} pcs @ {formatUnitPrice(line.unitPrice)}/pc
                </p>
              </div>
            </div>
          ))}
        </div>

        {receipt.files.length > 0 && (
          <div className="mt-5 rounded-xl border border-zinc-200 bg-[#f5f3ee] p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-600 mb-2">
              Attached Blueprints ({receipt.files.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {receipt.files.map((fname, idx) => (
                <span
                  key={`${fname}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-[#0f1012]"
                >
                  <FileText className="h-3.5 w-3.5 text-[#e11d24]" />
                  {fname}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-7 rounded-xl border border-zinc-200 bg-[#f5f3ee] p-4 space-y-3">
          <p className="text-xs font-bold text-[#0f1012]">
            Send your order directly via Email or WhatsApp:
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={buildOrderMailtoUrl(
                `Order Quote ${receipt.refId} — ${receipt.companyName} (${receipt.totalUnits} pcs)`,
                receipt.copyText
              )}
              className="inline-flex items-center gap-2 rounded-lg bg-[#e11d24] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#c0141b] transition-colors"
            >
              <Mail className="h-4 w-4" />
              <span>Send via Email</span>
            </a>
            <a
              href={buildWhatsAppOrderUrl(receipt.copyText)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700 transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send via WhatsApp ({SITE_BRAND.whatsappDisplay})</span>
            </a>
            <button
              type="button"
              onClick={handleCopyReceipt}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0f1012] px-4 py-2.5 text-xs font-bold text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              {copiedSummary ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copiedSummary ? 'Copied' : 'Copy Summary'}</span>
            </button>
            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-xs font-bold text-[#0f1012] hover:border-[#0f1012] transition-colors cursor-pointer"
            >
              Edit / New Order
            </button>
          </div>
          <p className="text-[11px] text-zinc-600">
            Email recipient: <span className="font-semibold">{SITE_BRAND.primaryEmail}</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* LEFT MAIN 3-STEP FORM */}
      <div className="space-y-6 lg:col-span-8">
        {/* ================================================================ */}
        {/* STEP 01 — TAGGED PRODUCTS, SIZE BREAKDOWN & SPECS                */}
        {/* ================================================================ */}
        <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 shadow-[0_14px_40px_rgba(15,16,18,0.05)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-zinc-200 pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e11d24]">
                Step 01 · Tagged Products &amp; Size Breakdown
              </span>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#0f1012]">
                Select Products &amp; Piece Counts
              </h2>
              <p className="mt-1 text-xs text-zinc-600">
                Tag one or more products below and enter exact piece quantities for Small, Medium, Large, XL, and extended sizes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {bagItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleImportBag}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
                >
                  <Tag className="h-3.5 w-3.5" />
                  <span>Import Bag ({bagItems.length})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setPickerOpen((v) => !v);
                  setCustomOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f1012] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#e11d24] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tag Product</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomOpen((v) => !v);
                  setPickerOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#0f1012] hover:border-[#0f1012] transition-colors cursor-pointer"
              >
                <PackagePlus className="h-3.5 w-3.5" />
                <span>Custom Item</span>
              </button>
            </div>
          </div>

          {/* Inline Catalog Product Tagger */}
          {pickerOpen && (
            <div className="rounded-xl border border-zinc-200 bg-[#f5f3ee] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0f1012] flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-[#e11d24]" />
                  <span>Tag a Product from Catalog</span>
                </p>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  aria-label="Close product picker"
                  className="text-zinc-500 hover:text-[#0f1012] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Search varsity jacket, hoodie, tee, tracksuit..."
                    className="w-full rounded-lg border border-zinc-300 bg-white pl-9 pr-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                  />
                </div>
                <select
                  value={catalogCategory}
                  onChange={(e) => setCatalogCategory(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  {MAIN_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 max-h-64 overflow-y-auto pr-1">
                {filteredCatalog.map((item) => {
                  const defaultCol = getColorForItem(item, item.defaultColorId);
                  const thumb = thumbnails[`${item.id}::${defaultCol.id}`];
                  const alreadyTagged = taggedLines.some((l) => l.productId === item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTagCatalogProduct(item)}
                      className={`flex items-center gap-2.5 rounded-lg border p-2 text-left transition-all cursor-pointer ${
                        alreadyTagged
                          ? 'border-emerald-300 bg-emerald-50/70'
                          : 'border-zinc-200 bg-white hover:border-[#e11d24]'
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#f5f3ee] border border-black/5 overflow-hidden">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={item.name}
                            className="h-9 w-9 object-contain"
                          />
                        ) : (
                          <span
                            className="h-4 w-4 rounded-full"
                            style={{ backgroundColor: defaultCol.hex }}
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-bold text-[#0f1012]">
                          {item.name}
                        </p>
                        <p className="text-[10px] text-zinc-500 tabular-nums">
                          {formatUnitPrice(item.price)}/pc · {item.moq}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          alreadyTagged
                            ? 'bg-emerald-700 text-white'
                            : 'bg-[#0f1012] text-white'
                        }`}
                      >
                        {alreadyTagged ? '+ Again' : '+ Tag'}
                      </span>
                    </button>
                  );
                })}
                {filteredCatalog.length === 0 && (
                  <p className="col-span-full py-4 text-center text-xs text-zinc-500">
                    No matching catalog products found. Try adding a Custom Item instead.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Inline Custom Bespoke Garment Creator */}
          {customOpen && (
            <div className="rounded-xl border border-zinc-200 bg-[#f5f3ee] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0f1012]">
                  Add Custom Bespoke Garment
                </p>
                <button
                  type="button"
                  onClick={() => setCustomOpen(false)}
                  aria-label="Close custom item form"
                  className="text-zinc-500 hover:text-[#0f1012] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <label className="block text-[10px] font-bold uppercase text-zinc-600 mb-1">
                    Garment Name *
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. Heavyweight Boxy Zip Hoodie"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-600 mb-1">
                    Category
                  </label>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                  >
                    <option>Streetwear &amp; Hoodies</option>
                    <option>Sports &amp; Match Uniforms</option>
                    <option>Gym &amp; Activewear Compression</option>
                    <option>Leather &amp; Varsity Jackets</option>
                    <option>Combat Gear &amp; Gloves</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-600 mb-1">
                    Target Base Rate (USD/pc)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={customEstPrice}
                    onChange={(e) => setCustomEstPrice(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCustomOpen(false)}
                  className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold text-zinc-700 hover:border-[#0f1012] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddCustomGarment}
                  className="rounded-lg bg-[#e11d24] px-4 py-2 text-xs font-bold text-white hover:bg-[#c0141b] cursor-pointer"
                >
                  Add to Inquiry
                </button>
              </div>
            </div>
          )}

          {/* Tagged Product Cards */}
          {taggedLines.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-zinc-200 bg-[#faf9f6] p-8 text-center space-y-3">
              <Tag className="mx-auto h-7 w-7 text-zinc-400" />
              <div>
                <p className="text-sm font-bold text-[#0f1012]">No products tagged yet</p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Use &ldquo;Tag Product&rdquo; above to pick items from our catalog or add a custom garment to configure your S / M / L / XL breakdown.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {computedLines.map(({ line, calc }, index) => {
                const isExpanded = expandedUids[line.uid] ?? true;
                return (
                  <div
                    key={line.uid}
                    className="rounded-xl border border-zinc-200 bg-white overflow-hidden"
                  >
                    {/* Product Card Header */}
                    <div className="flex items-center justify-between gap-3 bg-[#faf9f6] px-4 py-3 border-b border-zinc-200">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedUids((prev) => ({
                            ...prev,
                            [line.uid]: !isExpanded,
                          }))
                        }
                        className="flex flex-1 min-w-0 items-center gap-3 text-left cursor-pointer"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-black/10 bg-white overflow-hidden">
                          {line.thumbnailUrl ? (
                            <img
                              src={line.thumbnailUrl}
                              alt={line.name}
                              className="h-10 w-10 object-contain"
                            />
                          ) : (
                            <span
                              className="h-5 w-5 rounded-full border border-black/10"
                              style={{ backgroundColor: line.colorHex ?? '#0f1012' }}
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-[#0f1012] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                              #{index + 1}
                            </span>
                            <p className="truncate text-sm font-extrabold text-[#0f1012]">
                              {line.name}
                            </p>
                            {line.source === 'bag' && (
                              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                                From Bag
                              </span>
                            )}
                            {line.isCustomBespoke && (
                              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                Custom
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-zinc-600 tabular-nums">
                            {calc.totalUnits} pcs · {formatSizeSummary(line.sizes)} ·{' '}
                            <span className="font-bold text-[#0f1012]">
                              {formatCurrency(calc.lineTotal)}
                            </span>
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedUids((prev) => ({
                              ...prev,
                              [line.uid]: !isExpanded,
                            }))
                          }
                          aria-label={isExpanded ? 'Collapse item' : 'Expand item'}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:text-[#0f1012] cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveLine(line.uid)}
                          aria-label={`Remove ${line.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#e11d24] hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Product Card Body */}
                    {isExpanded && (
                      <div className="p-4 sm:p-5 space-y-5">
                        {/* Wholesale Quantity Presets + Tier Cards */}
                        <div className="rounded-xl border border-black/8 bg-[#f5f3ee] p-3.5 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0f1012]">
                                Order Quantity &amp; Wholesale Tier
                              </p>
                              <p className="text-[10px] text-zinc-600">
                                Quick presets distribute pieces across S, M, L, and XL automatically.
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {QUICK_QTY_PRESETS.map((qty) => {
                                const active = calc.totalUnits === qty;
                                return (
                                  <button
                                    key={qty}
                                    type="button"
                                    onClick={() => handleApplyTotalPreset(line.uid, qty)}
                                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                                      active
                                        ? 'bg-[#e11d24] text-white'
                                        : 'bg-white text-[#0f1012] border border-zinc-300 hover:border-[#0f1012]'
                                    }`}
                                  >
                                    {qty}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                            {calc.bulk.tiers.map((tier) => {
                              const active = calc.bulk.activeTier.minQty === tier.minQty && calc.totalUnits > 0;
                              return (
                                <button
                                  key={tier.label}
                                  type="button"
                                  onClick={() => handleApplyTotalPreset(line.uid, tier.minQty)}
                                  className={`rounded-lg border px-2 py-2 text-center transition-all cursor-pointer tabular-nums ${
                                    active
                                      ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-500'
                                      : 'border-zinc-200 bg-white hover:border-zinc-400'
                                  }`}
                                >
                                  <span className="block text-[9px] font-bold uppercase text-zinc-500">
                                    {tier.label} pcs
                                  </span>
                                  <span
                                    className={`block font-display text-sm font-extrabold ${
                                      active ? 'text-emerald-800' : 'text-[#0f1012]'
                                    }`}
                                  >
                                    {formatUnitPrice(tier.unitPrice)}
                                  </span>
                                  <span className="block text-[9px] font-semibold text-zinc-500">
                                    {tier.discountPct > 0 ? `-${tier.discountPct}% off` : 'Base rate'}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* SIZE BREAKDOWN GRID (XS–4XL with S/M/L/XL highlighted!) */}
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0f1012]">
                              Size Breakdown Grid{' '}
                              <span className="ml-1.5 rounded bg-[#e11d24]/10 px-2 py-0.5 text-[11px] font-extrabold text-[#e11d24] tabular-nums">
                                Total: {calc.totalUnits} pcs
                              </span>
                            </p>
                            <div className="flex items-center gap-2 text-[11px]">
                              <button
                                type="button"
                                onClick={() =>
                                  handleApplyTotalPreset(line.uid, Math.max(20, calc.totalUnits || 20))
                                }
                                className="font-bold text-zinc-600 hover:text-[#0f1012] underline underline-offset-2 cursor-pointer"
                              >
                                Balance S–XL
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateLine(line.uid, { sizes: emptySizeBreakdown() })
                                }
                                className="font-bold text-zinc-400 hover:text-[#e11d24] cursor-pointer"
                              >
                                Clear
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                            {QUOTE_SIZE_KEYS.map((sizeKey) => {
                              const isCore = CORE_SIZES.includes(sizeKey);
                              const val = line.sizes[sizeKey] || 0;
                              return (
                                <div
                                  key={sizeKey}
                                  className={`rounded-xl border p-2 text-center transition-colors ${
                                    val > 0
                                      ? 'border-[#e11d24] bg-[#e11d24]/[0.04]'
                                      : isCore
                                      ? 'border-zinc-300 bg-[#faf9f6]'
                                      : 'border-zinc-200 bg-white'
                                  }`}
                                >
                                  <span
                                    className={`block text-[10px] font-extrabold uppercase tracking-wide mb-1 ${
                                      val > 0
                                        ? 'text-[#e11d24]'
                                        : isCore
                                        ? 'text-[#0f1012]'
                                        : 'text-zinc-500'
                                    }`}
                                  >
                                    {sizeKey}
                                  </span>
                                  <input
                                    type="number"
                                    min={0}
                                    value={val}
                                    onChange={(e) =>
                                      handleSizeChange(
                                        line.uid,
                                        sizeKey,
                                        parseInt(e.target.value, 10) || 0
                                      )
                                    }
                                    aria-label={`${line.name} ${sizeKey} pieces`}
                                    className="w-full rounded-lg border border-zinc-200 bg-white py-1.5 text-center text-xs font-extrabold text-[#0f1012] tabular-nums focus:border-[#e11d24] focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                  />
                                  <div className="mt-1 flex items-center justify-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleSizeChange(line.uid, sizeKey, val - 1)}
                                      aria-label={`Decrease ${sizeKey}`}
                                      className="flex h-5 w-5 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-600 hover:border-[#0f1012] hover:text-[#0f1012] cursor-pointer"
                                    >
                                      <Minus className="h-2.5 w-2.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleSizeChange(line.uid, sizeKey, val + 1)}
                                      aria-label={`Increase ${sizeKey}`}
                                      className="flex h-5 w-5 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-600 hover:border-[#0f1012] hover:text-[#0f1012] cursor-pointer"
                                    >
                                      <Plus className="h-2.5 w-2.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Fabric, Colorway & Branding Specs */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wide text-zinc-600 mb-1">
                              Fabric &amp; GSM Specification
                            </label>
                            <select
                              value={line.fabric}
                              onChange={(e) => updateLine(line.uid, { fabric: e.target.value })}
                              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                            >
                              {!FABRIC_OPTIONS.includes(line.fabric) && (
                                <option value={line.fabric}>{line.fabric}</option>
                              )}
                              {FABRIC_OPTIONS.map((f) => (
                                <option key={f} value={f}>
                                  {f}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wide text-zinc-600 mb-1">
                              Colorway / Pantone Shade
                            </label>
                            <input
                              type="text"
                              value={line.colorway}
                              onChange={(e) => updateLine(line.uid, { colorway: e.target.value })}
                              placeholder="e.g. Midnight Navy / Pantone 186C"
                              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wide text-zinc-600 mb-1">
                              Primary Branding Method
                            </label>
                            <select
                              value={line.brandingMethod}
                              onChange={(e) =>
                                updateLine(line.uid, { brandingMethod: e.target.value })
                              }
                              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                            >
                              {!BRANDING_OPTIONS.includes(line.brandingMethod) && (
                                <option value={line.brandingMethod}>{line.brandingMethod}</option>
                              )}
                              {BRANDING_OPTIONS.map((b) => (
                                <option key={b} value={b}>
                                  {b}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Private Label Trims */}
                        <div className="space-y-2">
                          <label className="block text-[10px] font-bold uppercase tracking-wide text-zinc-600">
                            Private Label Trims &amp; Packaging (Check to Include)
                          </label>
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 md:grid-cols-3">
                            {PRIVATE_LABEL_TRIMS.map((trim) => {
                              const checked = line.privateLabelTrims.includes(trim);
                              return (
                                <label
                                  key={trim}
                                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[11px] font-medium cursor-pointer transition-colors ${
                                    checked
                                      ? 'border-[#e11d24]/50 bg-[#e11d24]/[0.04] text-[#0f1012]'
                                      : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => handleToggleTrim(line.uid, trim)}
                                    className="h-3.5 w-3.5 accent-[#e11d24] shrink-0"
                                  />
                                  <span className="line-clamp-1">{trim}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>

                        {/* Construction Notes */}
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wide text-zinc-600 mb-1">
                            Garment Construction &amp; Fit Notes
                          </label>
                          <textarea
                            rows={2}
                            value={line.notes}
                            onChange={(e) => updateLine(line.uid, { notes: e.target.value })}
                            placeholder="Drop shoulder cut, flatlock seams, logo placement inches, custom barcoding on polybag..."
                            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none resize-y"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ================================================================ */}
        {/* STEP 02 — BUYER CONTACT & SHIPPING LOGISTICS                     */}
        {/* ================================================================ */}
        <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 shadow-[0_14px_40px_rgba(15,16,18,0.05)] space-y-5">
          <div className="border-b border-zinc-200 pb-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e11d24]">
              Step 02 · Buyer Contact &amp; Shipping Logistics
            </span>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#0f1012]">
              Company Profile &amp; Destination
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Brand / Company Name *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Apex Athletics"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Buyer Full Name *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Business Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@brand.com"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Phone / WhatsApp
              </label>
              <div className="flex gap-1.5">
                <select
                  value={dialCode}
                  onChange={(e) => setDialCode(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-2.5 text-xs font-semibold text-[#0f1012] focus:border-[#e11d24] focus:outline-none shrink-0"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number"
                  className="w-full min-w-0 rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Delivery Country &amp; City *
              </label>
              <input
                type="text"
                value={deliveryLocation}
                onChange={(e) => setDeliveryLocation(e.target.value)}
                placeholder="e.g. United Kingdom, London"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Target Delivery Deadline
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2.5 border-t border-zinc-200 pt-4">
            <label className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-[#faf9f6] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={ndaRequested}
                onChange={(e) => setNdaRequested(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#e11d24] shrink-0"
              />
              <div>
                <p className="text-xs font-bold text-[#0f1012] flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                  Apply Mutual Non-Disclosure Agreement (NDA)
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-600">
                  Protects your tech pack CADs, vector artwork, size charts, and custom pattern grading.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-[#faf9f6] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSample}
                onChange={(e) => setIncludeSample(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#e11d24] shrink-0"
              />
              <div>
                <p className="text-xs font-bold text-[#0f1012]">
                  Dispatch 1 Physical Pre-Production Sample First
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-600">
                  Approve fabric feel, sizing, and branding in hand before bulk production begins.
                </p>
              </div>
            </label>
          </div>
        </section>

        {/* ================================================================ */}
        {/* STEP 03 — TECH PACK & VECTOR ARTWORK UPLOAD                      */}
        {/* ================================================================ */}
        <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7 shadow-[0_14px_40px_rgba(15,16,18,0.05)] space-y-4">
          <div className="border-b border-zinc-200 pb-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e11d24]">
              Step 03 · Blueprints &amp; Artwork
            </span>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#0f1012]">
              Tech Pack &amp; Vector Artwork Upload
            </h2>
            <p className="mt-1 text-xs text-zinc-600">
              Accepted formats: PDF, AI, EPS, PSD, SVG, PNG, JPG, ZIP (up to 10 files).
            </p>
          </div>

          <label
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragFiles(true);
            }}
            onDragLeave={() => setIsDragFiles(false)}
            onDrop={handleFileDrop}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-7 text-center transition-colors cursor-pointer ${
              isDragFiles
                ? 'border-[#e11d24] bg-[#e11d24]/[0.04]'
                : 'border-zinc-300 bg-[#faf9f6] hover:border-[#0f1012]'
            }`}
          >
            <Upload className="h-7 w-7 text-[#e11d24] mb-2" />
            <span className="text-xs font-bold text-[#0f1012]">
              Click or Drag &amp; Drop Tech Pack / Artwork Files
            </span>
            <span className="mt-1 text-[11px] text-zinc-500">
              Upload graded size charts, embroidery vector outlines, or mockups
            </span>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.ai,.eps,.psd,.svg,.png,.jpg,.jpeg,.webp,.zip"
              onChange={handleFileInput}
              className="hidden"
            />
          </label>

          {attachedFiles.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Attached Files ({attachedFiles.length})
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {attachedFiles.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-[#faf9f6] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="h-4 w-4 shrink-0 text-[#e11d24]" />
                      <span className="truncate font-semibold text-[#0f1012]">{file.name}</span>
                      <span className="shrink-0 text-[10px] text-zinc-500 tabular-nums">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachedFiles((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Remove ${file.name}`}
                      className="text-zinc-400 hover:text-[#e11d24] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* RIGHT STICKY LIVE QUOTE SUMMARY */}
      <aside className="lg:col-span-4 lg:sticky lg:top-[84px] space-y-4">
        <div className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6 shadow-[0_18px_45px_rgba(15,16,18,0.07)] space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
            <h3 className="font-display text-base font-extrabold text-[#0f1012]">
              Live Quote Summary
            </h3>
            <span className="rounded bg-[#0f1012] px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
              {taggedLines.length} {taggedLines.length === 1 ? 'Item' : 'Items'}
            </span>
          </div>

          {computedLines.length === 0 ? (
            <p className="py-4 text-xs text-zinc-500 text-center">
              Tag a product in Step 01 to see live pricing and combined size totals.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {computedLines.map(({ line, calc }) => (
                <div
                  key={line.uid}
                  className="rounded-lg border border-zinc-200 bg-[#faf9f6] p-2.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-[#0f1012] line-clamp-1">{line.name}</p>
                    <span className="shrink-0 font-extrabold text-[#0f1012] tabular-nums">
                      {formatCurrency(calc.lineTotal)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#e11d24]">
                    {formatSizeSummary(line.sizes)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-zinc-500 tabular-nums">
                    {calc.totalUnits} pcs @ {formatUnitPrice(calc.combinedUnitPrice)}/pc
                    {calc.bulk.discountPct > 0 ? ` (-${calc.bulk.discountPct}%)` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Combined Size Breakdown across all tagged products */}
          <div className="rounded-xl border border-zinc-200 bg-[#f5f3ee] p-3 space-y-2">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-600">
              Combined Piece Count by Size
            </p>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              {QUOTE_SIZE_KEYS.map((k) => {
                const count = totals.combinedSizes[k];
                return (
                  <div
                    key={k}
                    className={`rounded-md border px-1 py-1 tabular-nums ${
                      count > 0
                        ? 'border-[#e11d24]/40 bg-white text-[#0f1012]'
                        : 'border-zinc-200/80 bg-white/50 text-zinc-400'
                    }`}
                  >
                    <span className="block text-[9px] font-bold">{k}</span>
                    <span className="block text-xs font-extrabold">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Totals */}
          <div className="space-y-1.5 border-t border-zinc-200 pt-3 text-xs tabular-nums">
            <div className="flex justify-between text-zinc-600">
              <span>Total Configured Units</span>
              <span className="font-bold text-[#0f1012]">{totals.totalUnits} pcs</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Garments Subtotal</span>
              <span className="font-semibold text-[#0f1012]">
                {formatCurrency(totals.garmentSubtotal)}
              </span>
            </div>
            {totals.totalSavings > 0 && (
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Volume Savings</span>
                <span>-{formatCurrency(totals.totalSavings)}</span>
              </div>
            )}
            {totals.dtfSubtotal > 0 && (
              <div className="flex justify-between text-[#e11d24] font-semibold">
                <span>DTF Artwork Add-on</span>
                <span>+{formatCurrency(totals.dtfSubtotal)}</span>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-zinc-200 pt-2.5">
              <span className="text-sm font-extrabold text-[#0f1012]">Est. Total (USD)</span>
              <span className="font-display text-2xl font-extrabold text-[#0f1012]">
                {formatCurrency(totals.grandTotal)}
              </span>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#e11d24]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#e11d24] px-5 py-3.5 text-sm font-extrabold text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>Submit Order (Email &amp; Receipt)</span>
          </button>

          <a
            href={buildWhatsAppOrderUrl(
              [
                `CUSTOM APPAREL ORDER INQUIRY`,
                companyName ? `Brand: ${companyName}` : '',
                fullName ? `Name: ${fullName}` : '',
                email ? `Email: ${email}` : '',
                deliveryLocation ? `Delivery: ${deliveryLocation}` : '',
                ...computedLines.map(
                  ({ line, calc }, i) =>
                    `${i + 1}. ${line.name} — ${calc.totalUnits} pcs (${formatSizeSummary(line.sizes)})`
                ),
                `Total: ${totals.totalUnits} pcs · Est. ${formatCurrency(totals.grandTotal)}`,
              ]
                .filter(Boolean)
                .join('\n')
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-emerald-700 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Send Order on WhatsApp</span>
          </a>

          <p className="text-center text-[10px] leading-relaxed text-zinc-500">
            Orders are sent to{' '}
            <span className="font-semibold text-zinc-700">{SITE_BRAND.primaryEmail}</span> or WhatsApp.
          </p>
        </div>
      </aside>
    </form>
  );
}
