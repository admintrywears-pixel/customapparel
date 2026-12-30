import {
  AlignCenter,
  ArrowDownToLine,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  Minus,
  Plus,
  Printer,
  Redo2,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ApparelProduct,
  BRANDING_METHODS,
  SIZES,
  SwatchColor,
  getColorForItem,
} from '../data/catalog';
import {
  CUSTOMIZER_FONTS,
  CUSTOMIZER_INK_COLORS,
  DESIGN_ASSETS,
  DESIGN_CATEGORIES,
  DesignCategoryId,
  svgToDataUrl,
} from '../data/customizerAssets';
import { renderProductCutout } from '../utils/studioImageEngine';
import {
  DEFAULT_BOUNDS,
  GARMENT_SIZE_LABELS,
  MIN_PRINT_INCHES,
  NormalizedBounds,
  computePixelsPerInch,
  getGarmentCalibration,
  measureOpaqueBounds,
} from '../utils/garmentScale';
import {
  calculateBulkQuote,
  formatCurrency,
  formatUnitPrice,
  parseMoqNumber,
} from '../utils/pricingEngine';
import { SITE_BRAND } from '../data/brandConfig';
import { drawWatermarkOnCanvas } from '../utils/watermark';

export type CustomizerToolTab = 'layers' | 'images' | 'text' | 'designs';
export type ViewAngleId = 'front' | 'chest' | 'back';

export interface CustomLayer {
  id: string;
  view: ViewAngleId;
  kind: 'text' | 'image' | 'design';
  label: string;
  x: number; // Percentage 0..100 inside canvas
  y: number; // Percentage 0..100 inside canvas
  printInches: number; // Physical print width in inches (2..14 in)
  scale: number; // Derived visual scale (printInches / 4)
  rotation: number; // -180 .. 180 deg
  opacity: number; // 0.15 .. 1
  visible: boolean;
  // Text-specific
  text?: string;
  fontFamily?: string;
  color?: string;
  fontWeight?: '600' | '800';
  italic?: boolean;
  letterSpacing?: number;
  // Image / SVG design-specific
  src?: string;
}

export interface CustomDesignExport {
  item: ApparelProduct;
  color: SwatchColor;
  size: string;
  brandingMethod: string;
  quantity: number;
  dtfCost: number;
  customPreviewUrl: string;
  customSummary: string;
}

const DTF_RATE_PER_INCH = 3; // $3 per inch
const DEFAULT_PRINT_INCHES = 4;

function clampInchesToRange(val: number, maxInches: number): number {
  const clamped = Math.max(MIN_PRINT_INCHES, Math.min(maxInches, val));
  return Math.round(clamped * 2) / 2;
}

function getTextFontSizePx(
  text: string,
  targetWidthPx: number,
  letterSpacing: number
): number {
  const lines = (text || 'A').split('\n');
  const longestLen = Math.max(1, ...lines.map((l) => l.length));
  const lsTotal = Math.max(0, longestLen - 1) * letterSpacing;
  const est = (targetWidthPx - lsTotal) / Math.max(1.15, longestLen * 0.6);
  return Math.max(7, Math.min(180, est));
}

function inchesToLegacyScale(inches: number): number {
  return Number((inches / DEFAULT_PRINT_INCHES).toFixed(2));
}

interface ProductCustomizerModalProps {
  product: ApparelProduct | null;
  initialColor?: SwatchColor;
  onClose: () => void;
  onAddCustomToBag: (payload: CustomDesignExport) => void;
  isUnlocked?: boolean;
  onRequestSignup?: () => void;
}

interface ViewConfig {
  id: ViewAngleId;
  label: string;
  shortLabel: string;
}

const VIEWS: ViewConfig[] = [
  { id: 'front', label: 'Front Studio View', shortLabel: 'Front' },
  { id: 'chest', label: 'Chest Crest Focus', shortLabel: 'Chest' },
  { id: 'back', label: 'Back Print View', shortLabel: 'Back' },
];

const TEXT_FONTS = CUSTOMIZER_FONTS;
const TEXT_COLORS = CUSTOMIZER_INK_COLORS.map((c) => c.hex);

const TINT_PRESETS = [
  { id: 'original', label: 'Original', hex: '' },
  { id: '#0f1012', label: 'Black', hex: '#0f1012' },
  { id: '#ffffff', label: 'White', hex: '#ffffff' },
  { id: '#d4a017', label: 'Gold', hex: '#d4a017' },
  { id: '#dc2626', label: 'Red', hex: '#dc2626' },
  { id: '#1e3a8a', label: 'Navy', hex: '#1e3a8a' },
  { id: '#047857', label: 'Emerald', hex: '#047857' },
  { id: '#6d28d9', label: 'Purple', hex: '#6d28d9' },
  { id: '#a1a1aa', label: 'Silver', hex: '#a1a1aa' },
];

export function ProductCustomizerModal({
  product,
  initialColor,
  onClose,
  onAddCustomToBag,
  isUnlocked = false,
  onRequestSignup,
}: ProductCustomizerModalProps) {
  const activeColor: SwatchColor | null = product
    ? initialColor ?? getColorForItem(product, product.defaultColorId)
    : null;

  const [cutoutUrl, setCutoutUrl] = useState('');
  const [backCutoutUrl, setBackCutoutUrl] = useState('');
  const hasRealBack = Boolean(product?.productCrop.backSheetUrl);
  const [garmentBounds, setGarmentBounds] = useState<NormalizedBounds>(DEFAULT_BOUNDS);
  const [stageWidthPx, setStageWidthPx] = useState(510);
  const [activeTab, setActiveTab] = useState<CustomizerToolTab>('text');
  const [activeView, setActiveView] = useState<ViewAngleId>('front');
  const [previewMode, setPreviewMode] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [fontMenuOpen, setFontMenuOpen] = useState(false);

  // Layer State + Undo/Redo History
  const [layers, setLayers] = useState<CustomLayer[]>([]);
  const [historyPast, setHistoryPast] = useState<CustomLayer[][]>([]);
  const [historyFuture, setHistoryFuture] = useState<CustomLayer[][]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  // Add Text Draft State (Default 4 inches = $12 DTF)
  const [draftText, setDraftText] = useState('');
  const [draftInches, setDraftInches] = useState<number>(DEFAULT_PRINT_INCHES);
  const [draftFont, setDraftFont] = useState(TEXT_FONTS[0].value);
  const [draftColor, setDraftColor] = useState('#0f1012');
  const [draftBold, setDraftBold] = useState(true);
  const [draftItalic, setDraftItalic] = useState(false);
  const [draftLetterSpacing, setDraftLetterSpacing] = useState(1);

  // Clip Art & Ready-Made Logos Category + Color Tint
  const [designCatId, setDesignCatId] = useState<DesignCategoryId>('usa-uk');
  const [designTint, setDesignTint] = useState<string>('original');

  // Order Spec inside Customizer (Defaults to DTF Print @ $3/inch)
  const defaultDtfMethod =
    BRANDING_METHODS.find((m) => m === 'DTF Print') ?? BRANDING_METHODS[0];
  const [size, setSize] = useState<string>('M');
  const [brandingMethod, setBrandingMethod] = useState<string>(defaultDtfMethod);
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [exporting, setExporting] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const fontMenuRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    mode: 'move' | 'scale' | 'rotate';
    layerId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origInches: number;
    origRot: number;
    snapshot: CustomLayer[];
  } | null>(null);

  // Measure live stage pixel size so inch calibration stays exact on mobile, tablet & desktop
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const syncSize = () => {
      if (el.clientWidth > 0) setStageWidthPx(el.clientWidth);
    };
    syncSize();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [product, cutoutUrl]);

  // Close font dropdown when clicking outside
  useEffect(() => {
    if (!fontMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (fontMenuRef.current && !fontMenuRef.current.contains(e.target as Node)) {
        setFontMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [fontMenuOpen]);

  // Reset editor cleanly when opening a different product
  useEffect(() => {
    if (!product) return;
    setLayers([]);
    setHistoryPast([]);
    setHistoryFuture([]);
    setSelectedLayerId(null);
    setActiveView('front');
    setActiveTab('text');
    setPreviewMode(false);
    setFontMenuOpen(false);
    setZoom(1);
    setDraftText('');
    setGarmentBounds(DEFAULT_BOUNDS);
    setSize('M');
    setBrandingMethod(defaultDtfMethod);
    setQuantity(parseMoqNumber(product.moq));
    setAddedFeedback(false);
  }, [product?.id, defaultDtfMethod]);

  // Re-render garment cutout whenever user changes Product Color (keeps all custom layers intact!)
  useEffect(() => {
    if (!product || !activeColor) return;
    let cancelled = false;
    renderProductCutout(product, activeColor, { includeBrandLogo: false, side: 'front' }).then(async (url) => {
      if (cancelled) return;
      setCutoutUrl(url);
      if (url) {
        const measured = await measureOpaqueBounds(url);
        if (!cancelled) {
          setGarmentBounds(measured);
          setDraftInches((prev) => {
            if (prev > 0) return prev;
            return getGarmentCalibration(product, measured).defaultPrintInches;
          });
        }
      }
    });
    if (product.productCrop.backSheetUrl) {
      renderProductCutout(product, activeColor, { includeBrandLogo: false, side: 'back' }).then((url) => {
        if (!cancelled) setBackCutoutUrl(url);
      });
    } else {
      setBackCutoutUrl('');
    }
    return () => {
      cancelled = true;
    };
  }, [product, activeColor]);

  // Escape key closes customizer
  useEffect(() => {
    if (!product) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [product, onClose]);

  const commitLayers = useCallback(
    (updater: (prev: CustomLayer[]) => CustomLayer[]) => {
      setLayers((prev) => {
        const next = updater(prev);
        setHistoryPast((past) => [...past.slice(-24), prev]);
        setHistoryFuture([]);
        return next;
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setHistoryPast((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setLayers((current) => {
        setHistoryFuture((fut) => [current, ...fut]);
        return previous;
      });
      return past.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setHistoryFuture((fut) => {
      if (fut.length === 0) return fut;
      const next = fut[0];
      setLayers((current) => {
        setHistoryPast((past) => [...past.slice(-24), current]);
        return next;
      });
      return fut.slice(1);
    });
  }, []);

  const viewLayers = useMemo(
    () => layers.filter((l) => l.view === activeView),
    [layers, activeView]
  );

  const selectedLayer = useMemo(
    () => layers.find((l) => l.id === selectedLayerId) ?? null,
    [layers, selectedLayerId]
  );

  // Sync draft editor controls when clicking an existing text layer
  useEffect(() => {
    if (selectedLayer) {
      setDraftInches(selectedLayer.printInches);
      if (selectedLayer.kind === 'text') {
        setDraftFont(selectedLayer.fontFamily ?? TEXT_FONTS[0].value);
        setDraftColor(selectedLayer.color ?? '#0f1012');
        setDraftBold((selectedLayer.fontWeight ?? '800') === '800');
        setDraftItalic(Boolean(selectedLayer.italic));
      }
    }
  }, [selectedLayer]);

  const updateLayerDirect = useCallback(
    (id: string, patch: Partial<CustomLayer>, recordHistory = true) => {
      if (recordHistory) {
        commitLayers((prev) =>
          prev.map((l) => (l.id === id ? { ...l, ...patch } : l))
        );
      } else {
        setLayers((prev) =>
          prev.map((l) => (l.id === id ? { ...l, ...patch } : l))
        );
      }
    },
    [commitLayers]
  );

  // Real-world physical garment calibration (single tee vs moto suit vs pants vs 2-piece set)
  const calibration = useMemo(() => {
    if (!product) return null;
    return getGarmentCalibration(product, garmentBounds);
  }, [product, garmentBounds]);

  const maxPrintInches = calibration?.maxPrintInches ?? 14;
  const quickPresets = calibration?.quickPresets ?? [1, 2, 3, 4, 6, 8, 10, 12];
  const stagePaddingPx = Math.round(stageWidthPx * 0.047); // Matches p-6 on 510px stage
  const activeViewZoom =
    activeView === 'chest' ? calibration?.chestZoomScale ?? 1.48 : 1;

  const pxPerInch = useMemo(() => {
    if (!calibration) return 14;
    return computePixelsPerInch({
      calibration,
      stagePx: stageWidthPx,
      stagePaddingPx,
      sizeCode: size,
      viewZoom: activeViewZoom,
    });
  }, [calibration, stageWidthPx, stagePaddingPx, size, activeViewZoom]);

  const clampInches = useCallback(
    (val: number) => clampInchesToRange(val, maxPrintInches),
    [maxPrintInches]
  );

  // Live DTF Inches & Pricing Computation ($3 per real physical inch)
  const visibleLayers = useMemo(
    () => layers.filter((l) => l.visible),
    [layers]
  );
  const activePrintInches = selectedLayer
    ? selectedLayer.printInches
    : clampInches(draftInches);
  const totalAppliedInches = useMemo(
    () => visibleLayers.reduce((sum, l) => sum + l.printInches, 0),
    [visibleLayers]
  );
  const billableInches =
    visibleLayers.length > 0 ? totalAppliedInches : activePrintInches;
  const dtfExtraCost = Number((billableInches * DTF_RATE_PER_INCH).toFixed(2));
  const dtfTotalCost = Number((dtfExtraCost * quantity).toFixed(2));

  // Live MOQ Volume Pricing with hard floor cap
  const bulkQuote = useMemo(
    () => (product ? calculateBulkQuote(product, quantity) : null),
    [product, quantity]
  );
  const combinedUnitCost = bulkQuote
    ? Number((bulkQuote.unitPrice + dtfExtraCost).toFixed(2))
    : dtfExtraCost;
  const grandTotalCost = bulkQuote
    ? Number((bulkQuote.lineTotal + dtfTotalCost).toFixed(2))
    : dtfTotalCost;

  const handleSetInches = useCallback(
    (rawInches: number, recordHistory = true) => {
      const nextInches = clampInches(rawInches);
      setDraftInches(nextInches);
      if (selectedLayerId) {
        updateLayerDirect(
          selectedLayerId,
          { printInches: nextInches, scale: inchesToLegacyScale(nextInches) },
          recordHistory
        );
      }
    },
    [selectedLayerId, updateLayerDirect, clampInches]
  );

  const getInitialPlacement = () => {
    if (activeView === 'chest') {
      return calibration?.defaultChestPos ?? { x: 50, y: 46 };
    }
    return calibration?.defaultPos ?? { x: 50, y: 38 };
  };

  // Add Text Layer
  const handleAddText = () => {
    const clean = draftText.trim();
    if (!clean) return;
    const id = `txt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const inches = clampInches(draftInches);
    const pos = getInitialPlacement();
    const newLayer: CustomLayer = {
      id,
      view: activeView,
      kind: 'text',
      label: clean.slice(0, 24),
      text: clean,
      fontFamily: draftFont,
      color: draftColor,
      fontWeight: draftBold ? '800' : '600',
      italic: draftItalic,
      letterSpacing: draftLetterSpacing,
      x: pos.x,
      y: pos.y,
      printInches: inches,
      scale: inchesToLegacyScale(inches),
      rotation: 0,
      opacity: 1,
      visible: true,
    };
    commitLayers((prev) => [...prev, newLayer]);
    setSelectedLayerId(id);
    setDraftText('');
  };

  // Add Uploaded Image / Logo Layer
  const handleImageUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const id = `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const inches = clampInches(draftInches);
      const pos = getInitialPlacement();
      const newLayer: CustomLayer = {
        id,
        view: activeView,
        kind: 'image',
        label: file.name.replace(/\.[^.]+$/, '').slice(0, 22) || 'Custom Logo',
        src: dataUrl,
        x: pos.x,
        y: pos.y,
        printInches: inches,
        scale: inchesToLegacyScale(inches),
        rotation: 0,
        opacity: 1,
        visible: true,
      };
      commitLayers((prev) => [...prev, newLayer]);
      setSelectedLayerId(id);
    };
    reader.readAsDataURL(file);
  };

  // Add Official Brand Crest or Preset Vector Graphic
  const handleAddGraphic = (title: string, src: string) => {
    const id = `dsn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const inches = clampInches(draftInches);
    const pos = getInitialPlacement();
    const newLayer: CustomLayer = {
      id,
      view: activeView,
      kind: 'design',
      label: title,
      src,
      x: pos.x,
      y: pos.y,
      printInches: inches,
      scale: inchesToLegacyScale(inches),
      rotation: 0,
      opacity: 1,
      visible: true,
    };
    commitLayers((prev) => [...prev, newLayer]);
    setSelectedLayerId(id);
  };

  const handleDuplicateLayer = (layer: CustomLayer) => {
    const id = `${layer.kind}-${Date.now()}`;
    const clone: CustomLayer = {
      ...layer,
      id,
      label: `${layer.label} Copy`,
      x: Math.min(85, layer.x + 5),
      y: Math.min(85, layer.y + 5),
    };
    commitLayers((prev) => [...prev, clone]);
    setSelectedLayerId(id);
  };

  const handleReorderLayer = (id: string, dir: 1 | -1) => {
    commitLayers((prev) => {
      const idx = prev.findIndex((l) => l.id === id);
      if (idx < 0) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleDeleteLayer = (id: string) => {
    commitLayers((prev) => prev.filter((l) => l.id !== id));
    if (selectedLayerId === id) setSelectedLayerId(null);
  };

  // Pointer Drag / Scale / Rotate inside Design Stage
  const startPointerInteraction = (
    e: React.PointerEvent,
    mode: 'move' | 'scale' | 'rotate',
    layer: CustomLayer
  ) => {
    if (previewMode) return;
    e.stopPropagation();
    e.preventDefault();
    setSelectedLayerId(layer.id);
    dragStateRef.current = {
      mode,
      layerId: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origInches: layer.printInches,
      origRot: layer.rotation,
      snapshot: layers,
    };
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      const stage = stageRef.current;
      if (!drag || !stage) return;

      const rect = stage.getBoundingClientRect();
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;

      if (drag.mode === 'move') {
        const nextX = Math.max(6, Math.min(94, drag.origX + (dx / rect.width) * 100));
        const nextY = Math.max(6, Math.min(94, drag.origY + (dy / rect.height) * 100));
        updateLayerDirect(drag.layerId, { x: nextX, y: nextY }, false);
      } else if (drag.mode === 'scale') {
        // True-to-life inch drag sensitivity locked to current garment pxPerInch
        const effectivePpi = Math.max(4, pxPerInch * (rect.width / Math.max(1, stageWidthPx)));
        const deltaInches = (dx + dy) / (effectivePpi * 0.9);
        const nextInches = clampInches(drag.origInches + deltaInches);
        setDraftInches(nextInches);
        updateLayerDirect(
          drag.layerId,
          { printInches: nextInches, scale: inchesToLegacyScale(nextInches) },
          false
        );
      } else if (drag.mode === 'rotate') {
        const nextRot = Math.max(-180, Math.min(180, Math.round(drag.origRot + dx * 0.85)));
        updateLayerDirect(drag.layerId, { rotation: nextRot }, false);
      }
    };

    const onPointerUp = () => {
      const drag = dragStateRef.current;
      if (!drag) return;
      dragStateRef.current = null;
      setHistoryPast((past) => [...past.slice(-24), drag.snapshot]);
      setHistoryFuture([]);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [updateLayerDirect, pxPerInch, stageWidthPx, clampInches]);

  // Composite high-resolution PNG of product + visible custom layers using identical inch calibration
  const renderCompositePng = useCallback(async (): Promise<string> => {
    if (!cutoutUrl || !calibration) return '';
    const sizePx = 1000;
    const padPx = Math.round(sizePx * 0.047);
    const canvas = document.createElement('canvas');
    canvas.width = sizePx;
    canvas.height = sizePx;
    const ctx = canvas.getContext('2d');
    if (!ctx) return cutoutUrl;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sizePx, sizePx);

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    let natW = 1024;
    let natH = 1024;
    try {
      const activeBaseUrl =
        activeView === 'back' && hasRealBack && backCutoutUrl ? backCutoutUrl : cutoutUrl;
      const baseImg = await loadImg(activeBaseUrl);
      natW = baseImg.naturalWidth || 1024;
      natH = baseImg.naturalHeight || 1024;
      const drawMax = sizePx - padPx * 2;
      const fitScale = Math.min(drawMax / natW, drawMax / natH);
      const dw = natW * fitScale;
      const dh = natH * fitScale;

      ctx.save();
      ctx.translate(sizePx / 2, sizePx / 2);
      if (activeView === 'chest') {
        ctx.scale(calibration.chestZoomScale, calibration.chestZoomScale);
        ctx.translate(0, (calibration.chestZoomOffsetY / 100) * dh);
      }
      ctx.drawImage(baseImg, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    } catch {
      // Fallback gracefully if image load hits issue
    }

    const exportPpi = computePixelsPerInch({
      calibration,
      stagePx: sizePx,
      stagePaddingPx: padPx,
      sizeCode: size,
      viewZoom: activeView === 'chest' ? calibration.chestZoomScale : 1,
      naturalWidth: natW,
      naturalHeight: natH,
    });

    const activeViewLayers = layers.filter((l) => l.view === activeView && l.visible);
    for (const layer of activeViewLayers) {
      const cx = (layer.x / 100) * sizePx;
      const cy = (layer.y / 100) * sizePx;
      const targetWidthPx = layer.printInches * exportPpi;

      ctx.save();
      ctx.globalAlpha = layer.opacity;
      ctx.translate(cx, cy);
      ctx.rotate((layer.rotation * Math.PI) / 180);

      if (layer.kind === 'text' && layer.text) {
        const fontPx = getTextFontSizePx(
          layer.text,
          targetWidthPx,
          (layer.letterSpacing ?? 1) * (sizePx / Math.max(1, stageWidthPx))
        );
        const weight = layer.fontWeight ?? '800';
        const style = layer.italic ? 'italic ' : '';
        ctx.font = `${style}${weight} ${fontPx}px ${layer.fontFamily ?? 'sans-serif'}`;
        ctx.fillStyle = layer.color ?? '#0f1012';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const lines = layer.text.split('\n');
        const lineHeight = fontPx * 1.18;
        const totalH = (lines.length - 1) * lineHeight;
        lines.forEach((line, idx) => {
          ctx.fillText(line, 0, idx * lineHeight - totalH / 2);
        });
      } else if (layer.src) {
        try {
          const assetImg = await loadImg(layer.src);
          const s = Math.min(
            targetWidthPx / (assetImg.naturalWidth || targetWidthPx),
            targetWidthPx / (assetImg.naturalHeight || targetWidthPx)
          );
          const aw = (assetImg.naturalWidth || targetWidthPx) * s;
          const ah = (assetImg.naturalHeight || targetWidthPx) * s;
          ctx.drawImage(assetImg, -aw / 2, -ah / 2, aw, ah);
        } catch {
          // Ignore invalid asset
        }
      }

      ctx.restore();
    }

    if (!isUnlocked) {
      await drawWatermarkOnCanvas(ctx, sizePx, sizePx, 0.12);
    }

    return canvas.toDataURL('image/png');
  }, [cutoutUrl, layers, activeView, calibration, size, stageWidthPx, isUnlocked]);

  const handleDownloadPng = async () => {
    if (!product) return;
    setExporting(true);
    try {
      const dataUrl = await renderCompositePng();
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `${product.id}-${activeView}-custom.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setExporting(false);
    }
  };

  const handlePrintSheet = async () => {
    if (!product) return;
    setExporting(true);
    try {
      const dataUrl = await renderCompositePng();
      const img = document.createElement('img');
      img.src = dataUrl;
      img.onload = () => {
        window.print();
      };
      if (img.complete) window.print();
    } finally {
      setExporting(false);
    }
  };

  const handleSaveToBag = async () => {
    if (!product || !activeColor) return;
    setExporting(true);
    try {
      const customPreviewUrl = await renderCompositePng();
      const count = visibleLayers.length;
      const summaryParts = visibleLayers
        .slice(0, 3)
        .map((l) => (l.kind === 'text' ? `"${l.label}" (${l.printInches}")` : `${l.label} (${l.printInches}")`));
      const customSummary =
        count > 0
          ? `${billableInches}" DTF (+$${dtfExtraCost}) · ${summaryParts.join(', ')}`
          : `${billableInches}" DTF Print (+$${dtfExtraCost})`;

      onAddCustomToBag({
        item: product,
        color: activeColor,
        size,
        brandingMethod,
        quantity,
        dtfCost: dtfExtraCost,
        customPreviewUrl: customPreviewUrl || cutoutUrl,
        customSummary,
      });
      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1400);
    } finally {
      setExporting(false);
    }
  };

  if (!product || !activeColor) return null;

  const availableViews = hasRealBack ? VIEWS : VIEWS.filter((v) => v.id !== 'back');
  const viewIdx = Math.max(0, availableViews.findIndex((v) => v.id === activeView));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} Customizer Studio`}
      onClick={onClose}
    >
      <div
        className="flex h-[96dvh] md:h-[94vh] w-full max-w-[1380px] flex-col overflow-hidden rounded-xl sm:rounded-2xl border border-[#0f1012]/25 bg-white shadow-[0_32px_90px_rgba(0,0,0,0.48)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP BLACK TOOLBAR (Matches www.customapparels.biz customizer bar) */}
        <header className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 bg-[#0f1012] px-2.5 py-2 text-white sm:px-5 sm:py-2.5">
          {/* Left: Download, Print, Preview */}
          <div className="flex items-center gap-0.5 sm:gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={exporting}
              aria-label="Download PNG"
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 sm:px-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Download</span>
            </button>
            <button
              type="button"
              onClick={handlePrintSheet}
              disabled={exporting}
              aria-label="Print sheet"
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 sm:px-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPreviewMode((p) => !p);
                setSelectedLayerId(null);
              }}
              className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-md px-2 py-1.5 sm:px-2.5 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                previewMode
                  ? 'bg-[#e11d24] text-white'
                  : 'text-zinc-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{previewMode ? 'Edit' : 'Preview'}</span>
            </button>
          </div>

          {/* Center: Product Name + Undo / Redo */}
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden lg:inline text-xs font-bold text-zinc-300 truncate max-w-[240px]">
              {product.name}
            </span>
            <div className="flex items-center gap-0.5 sm:gap-1 border-l border-white/15 pl-2 sm:pl-3">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyPast.length === 0}
                aria-label="Undo"
                title="Undo"
                className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 hover:text-white disabled:opacity-35 cursor-pointer"
              >
                <Undo2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyFuture.length === 0}
                aria-label="Redo"
                title="Redo"
                className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 hover:text-white disabled:opacity-35 cursor-pointer"
              >
                <Redo2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            </div>
          </div>

          {/* Right: Zoom Controls + Close */}
          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
              aria-label="Zoom out"
              className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="min-w-[38px] sm:min-w-[46px] rounded-md px-1 py-1 text-center text-[11px] sm:text-xs font-bold tabular-nums text-zinc-200 hover:bg-white/10 cursor-pointer"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
              aria-label="Zoom in"
              className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Customizer"
              className="ml-1 sm:ml-2 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#e11d24] transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          </div>
        </header>

        {/* MAIN WORKSPACE: ON MOBILE -> CANVAS, RAIL, TOOL PANEL; ON DESKTOP -> RAIL, TOOL PANEL, CANVAS */}
        <div className="flex flex-1 min-h-0 flex-col md:flex-row overflow-hidden">
          {/* 1. LEFT VERTICAL ICON RAIL (Layers, Images, Add Text, Designs) */}
          <nav
            aria-label="Customizer tools"
            className="order-2 md:order-1 flex md:flex-col items-center justify-around md:justify-start gap-1 border-y md:border-y-0 md:border-r border-zinc-200 bg-white px-2 py-1.5 md:w-[78px] md:py-3 shrink-0"
          >
            {(
              [
                { id: 'text', label: 'Add Text', icon: Type },
                { id: 'images', label: 'Add Logo', icon: ImagePlus },
                { id: 'designs', label: 'Clip Art', icon: Sparkles },
                { id: 'layers', label: 'Layers', icon: Layers },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 sm:gap-1 rounded-xl px-2.5 py-1.5 sm:py-2.5 md:w-full text-[10px] sm:text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#e11d24] text-white shadow-sm'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-[#0f1012]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* 2. ACTIVE TOOL PANEL */}
          <aside className="order-3 md:order-2 flex flex-1 md:flex-none w-full md:w-[300px] lg:w-[320px] min-h-0 flex-col border-t md:border-t-0 md:border-r border-zinc-200 bg-[#fafaf9] overflow-y-auto shrink md:shrink-0">
            <div className="p-3 sm:p-4 space-y-3.5 sm:space-y-4">
              {/* ADD TEXT PANEL */}
              {activeTab === 'text' && (
                <div className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="custom-text-input"
                      className="block text-xs font-bold text-[#0f1012]"
                    >
                      Custom Text / Team Name
                    </label>
                    <textarea
                      id="custom-text-input"
                      rows={3}
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      placeholder="Enter some text"
                      className="mt-1.5 w-full rounded-lg border border-emerald-600/40 bg-white px-3 py-2 text-sm text-[#0f1012] placeholder:text-zinc-400 focus:border-[#e11d24] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleAddText}
                    disabled={!draftText.trim()}
                    className="w-full rounded-lg bg-[#e11d24] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#c0141b] disabled:opacity-40 cursor-pointer"
                  >
                    ADD TEXT ({draftInches}" · +${Number((draftInches * DTF_RATE_PER_INCH).toFixed(2))})
                  </button>

                  {/* Typography & Color Styling */}
                  <div className="pt-2 border-t border-zinc-200 space-y-3">
                    <div ref={fontMenuRef} className="relative">
                      <div className="flex items-center justify-between">
                        <span className="block text-xs font-semibold text-zinc-600">
                          Font Style ({TEXT_FONTS.length} Fonts)
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                          US &amp; UK
                        </span>
                      </div>
                      {(() => {
                        const currentFontVal =
                          selectedLayer?.kind === 'text'
                            ? selectedLayer.fontFamily
                            : draftFont;
                        const currentFontObj =
                          TEXT_FONTS.find((f) => f.value === currentFontVal) ?? TEXT_FONTS[0];
                        return (
                          <>
                            <button
                              type="button"
                              onClick={() => setFontMenuOpen((o) => !o)}
                              aria-haspopup="listbox"
                              aria-expanded={fontMenuOpen}
                              className={`mt-1.5 flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                                fontMenuOpen
                                  ? 'border-[#e11d24] bg-white ring-1 ring-[#e11d24]/25'
                                  : 'border-zinc-300 bg-white hover:border-[#0f1012]'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  style={{ fontFamily: currentFontObj.value }}
                                  className="truncate text-[14px] leading-tight text-[#0f1012]"
                                >
                                  {currentFontObj.label}
                                </span>
                                <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                                  {currentFontObj.category}
                                </span>
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
                                  fontMenuOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </button>

                            {fontMenuOpen && (
                              <div
                                role="listbox"
                                className="absolute left-0 right-0 z-50 mt-1 max-h-[240px] overflow-y-auto rounded-lg border border-zinc-200 bg-white p-1 shadow-[0_14px_34px_rgba(15,16,18,0.16)]"
                              >
                                {TEXT_FONTS.map((f) => {
                                  const isCur = currentFontVal === f.value;
                                  return (
                                    <button
                                      key={f.id}
                                      type="button"
                                      role="option"
                                      aria-selected={isCur}
                                      onClick={() => {
                                        setDraftFont(f.value);
                                        if (selectedLayer?.kind === 'text') {
                                          updateLayerDirect(selectedLayer.id, { fontFamily: f.value });
                                        }
                                        setFontMenuOpen(false);
                                      }}
                                      className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                                        isCur
                                          ? 'bg-[#0f1012] text-white'
                                          : 'text-[#0f1012] hover:bg-zinc-100'
                                      }`}
                                    >
                                      <span
                                        style={{ fontFamily: f.value }}
                                        className="truncate text-[14px] leading-tight"
                                      >
                                        {f.label}
                                      </span>
                                      <span
                                        className={`shrink-0 text-[9px] font-bold uppercase tracking-wider ${
                                          isCur ? 'text-[#f5c542]' : 'text-zinc-400'
                                        }`}
                                      >
                                        {f.category}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-600">
                          Letter Spacing
                        </span>
                        <span className="text-[11px] font-bold tabular-nums text-zinc-500">
                          {selectedLayer?.kind === 'text'
                            ? selectedLayer.letterSpacing ?? 1
                            : draftLetterSpacing}
                          px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={8}
                        step={0.5}
                        value={
                          selectedLayer?.kind === 'text'
                            ? selectedLayer.letterSpacing ?? 1
                            : draftLetterSpacing
                        }
                        onChange={(e) => {
                          const next = Number(e.target.value);
                          setDraftLetterSpacing(next);
                          if (selectedLayer?.kind === 'text') {
                            updateLayerDirect(selectedLayer.id, { letterSpacing: next }, false);
                          }
                        }}
                        className="mt-1 w-full accent-[#e11d24] cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const next = !draftBold;
                          setDraftBold(next);
                          if (selectedLayer?.kind === 'text') {
                            updateLayerDirect(selectedLayer.id, {
                              fontWeight: next ? '800' : '600',
                            });
                          }
                        }}
                        className={`flex-1 rounded-md border py-1.5 text-xs font-extrabold cursor-pointer ${
                          draftBold
                            ? 'border-[#0f1012] bg-[#0f1012] text-white'
                            : 'border-zinc-200 bg-white text-[#0f1012]'
                        }`}
                      >
                        Bold
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !draftItalic;
                          setDraftItalic(next);
                          if (selectedLayer?.kind === 'text') {
                            updateLayerDirect(selectedLayer.id, { italic: next });
                          }
                        }}
                        className={`flex-1 rounded-md border py-1.5 text-xs italic font-semibold cursor-pointer ${
                          draftItalic
                            ? 'border-[#0f1012] bg-[#0f1012] text-white'
                            : 'border-zinc-200 bg-white text-[#0f1012]'
                        }`}
                      >
                        Italic
                      </button>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-zinc-600">
                        Text Color
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {TEXT_COLORS.map((hex) => {
                          const activeColorSwatch =
                            (selectedLayer?.kind === 'text'
                              ? selectedLayer.color
                              : draftColor) === hex;
                          return (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => {
                                setDraftColor(hex);
                                if (selectedLayer?.kind === 'text') {
                                  updateLayerDirect(selectedLayer.id, { color: hex });
                                }
                              }}
                              aria-label={`Text color ${hex}`}
                              className={`h-6 w-6 rounded-full cursor-pointer transition-transform ${
                                activeColorSwatch
                                  ? 'scale-110 ring-2 ring-[#e11d24] ring-offset-2'
                                  : 'border border-black/20 hover:scale-105'
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ADD LOGO / UPLOAD ARTWORK PANEL */}
              {activeTab === 'images' && (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-bold text-[#0f1012]">
                      Upload Your Brand Logo / Artwork
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      PNG, SVG, JPG or WEBP. Drag &amp; resize in inches on the garment.
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        handleImageUpload(e.target.files);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-3 flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-zinc-300 bg-white px-4 py-5 text-center transition-colors hover:border-[#e11d24] cursor-pointer"
                    >
                      <Upload className="h-6 w-6 text-[#e11d24]" />
                      <span className="text-xs font-bold text-[#0f1012]">
                        Click to Upload Logo ({draftInches}" · +${Number((draftInches * DTF_RATE_PER_INCH).toFixed(2))})
                      </span>
                      <span className="text-[11px] text-zinc-500">
                        Transparent PNG / SVG recommended
                      </span>
                    </button>
                  </div>

                  <div className="pt-3 border-t border-zinc-200 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#0f1012]">
                        Quick Ready Logos
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('designs')}
                        className="text-[11px] font-bold text-[#e11d24] hover:underline cursor-pointer"
                      >
                        All 30 Designs →
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {[DESIGN_ASSETS[0], DESIGN_ASSETS[10], DESIGN_ASSETS[20]].map((dsn) => {
                        const previewSrc = svgToDataUrl(
                          dsn.renderSvg(dsn.defaultPrimary, dsn.defaultAccent)
                        );
                        return (
                          <button
                            key={dsn.id}
                            type="button"
                            onClick={() => handleAddGraphic(dsn.title, previewSrc)}
                            className="flex flex-col items-center gap-1.5 rounded-xl border border-zinc-200 bg-white p-3 hover:border-[#e11d24] cursor-pointer"
                          >
                            <img
                              src={previewSrc}
                              alt={dsn.title}
                              referrerPolicy="no-referrer"
                              className="h-12 w-12 object-contain"
                            />
                            <span className="text-[11px] font-semibold text-[#0f1012] leading-tight text-center">
                              {dsn.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Shared DTF Print Size in Inches (Calibrated to real garment size, Min 1") */}
              {(activeTab === 'text' || activeTab === 'images' || activeTab === 'designs') && (
                <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0f1012]">
                      Print Size (Inches)
                    </span>
                    <span className="text-xs font-extrabold text-[#e11d24] tabular-nums">
                      ${DTF_RATE_PER_INCH}/inch DTF
                    </span>
                  </div>

                  {calibration && (
                    <div className="flex items-center justify-between gap-2 rounded-lg bg-zinc-50 border border-zinc-200/80 px-2.5 py-1.5 text-[10px] text-zinc-600">
                      <span className="font-bold text-[#0f1012] truncate">
                        {calibration.garmentLabel}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-zinc-500">
                        {calibration.sizeNote} · {size}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSetInches(activePrintInches - 0.5)}
                      aria-label="Decrease print size in inches"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-[#0f1012] hover:bg-zinc-100 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <div className="flex-1 text-center font-display text-sm font-extrabold tabular-nums text-[#0f1012]">
                      {activePrintInches.toFixed(1)}"
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSetInches(activePrintInches + 0.5)}
                      aria-label="Increase print size in inches"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-[#0f1012] hover:bg-zinc-100 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <input
                    type="range"
                    min={MIN_PRINT_INCHES}
                    max={maxPrintInches}
                    step={0.5}
                    value={activePrintInches}
                    onChange={(e) => handleSetInches(Number(e.target.value), false)}
                    aria-label="Print width in inches"
                    className="w-full accent-[#e11d24] cursor-pointer"
                  />

                  <div className="grid grid-cols-6 gap-1">
                    {quickPresets.map((inchVal) => {
                      const isPreset = Math.abs(activePrintInches - inchVal) < 0.01;
                      return (
                        <button
                          key={inchVal}
                          type="button"
                          onClick={() => handleSetInches(inchVal)}
                          className={`rounded-md border py-1 text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                            isPreset
                              ? 'border-[#0f1012] bg-[#0f1012] text-white'
                              : 'border-zinc-200 bg-zinc-50 text-[#0f1012] hover:border-zinc-400'
                          }`}
                        >
                          {inchVal}"
                        </button>
                      );
                    })}
                  </div>

                  {calibration && calibration.refInches >= 44 && activeView === 'front' && (
                    <button
                      type="button"
                      onClick={() => setActiveView('chest')}
                      className="w-full rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-[10px] font-semibold text-zinc-700 hover:border-[#e11d24] hover:text-[#e11d24] cursor-pointer"
                    >
                      Switch to Chest Focus for close-up logo placement →
                    </button>
                  )}

                  <div className="border-t border-zinc-200 pt-2 space-y-1.5 text-xs">
                    {bulkQuote && (
                      <>
                        <div className="flex items-center justify-between text-zinc-600">
                          <span>
                            Garment ({quantity} {quantity === 1 ? bulkQuote.unitLabel : bulkQuote.unitLabelPlural})
                          </span>
                          <span className="font-bold tabular-nums text-[#0f1012]">
                            {formatUnitPrice(bulkQuote.unitPrice)}/{bulkQuote.unitLabel}
                            {bulkQuote.discountPct > 0 && (
                              <span className="ml-1 text-[10px] font-bold text-emerald-700">
                                (-{bulkQuote.discountPct}%{bulkQuote.isAtFloor ? ' max' : ''})
                              </span>
                            )}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {bulkQuote.tiers.map((tier) => {
                            const active = bulkQuote.activeTier.minQty === tier.minQty;
                            return (
                              <button
                                key={tier.minQty}
                                type="button"
                                onClick={() => setQuantity(tier.minQty)}
                                className={`rounded border px-1.5 py-0.5 text-[10px] font-bold tabular-nums transition-colors cursor-pointer ${
                                  active
                                    ? 'border-[#e11d24] bg-[#e11d24] text-white'
                                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-[#0f1012]'
                                }`}
                              >
                                {tier.label}: {formatUnitPrice(tier.unitPrice)}
                                {tier.isFloorCap ? '★' : ''}
                              </button>
                            );
                          })}
                        </div>
                        {bulkQuote.isAtFloor && (
                          <p className="text-[10px] font-semibold text-emerald-700">
                            Lowest bulk floor locked (−{bulkQuote.maxDiscountPct}% max discount cap).
                          </p>
                        )}
                      </>
                    )}
                    <div className="flex justify-between text-zinc-600">
                      <span>
                        DTF Logo Print ({billableInches}" × ${DTF_RATE_PER_INCH})
                      </span>
                      <span className="font-bold tabular-nums text-[#e11d24]">
                        +{formatCurrency(dtfExtraCost)}/{bulkQuote?.unitLabel ?? 'pc'}
                      </span>
                    </div>
                    <div className="flex justify-between text-zinc-500 text-[11px]">
                      <span>Combined Unit Rate</span>
                      <span className="font-bold tabular-nums text-[#0f1012]">
                        {formatCurrency(combinedUnitCost)}/{bulkQuote?.unitLabel ?? 'pc'}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-zinc-100 pt-1 text-sm font-extrabold text-[#0f1012]">
                      <span>Est. Total ({quantity}×)</span>
                      <span className="tabular-nums">{formatCurrency(grandTotalCost)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* CLIP ART & READY-MADE LOGOS (3 Categories × 10 Designs = 30 Total) */}
              {activeTab === 'designs' && (() => {
                const activeCat =
                  DESIGN_CATEGORIES.find((c) => c.id === designCatId) ?? DESIGN_CATEGORIES[0];
                const catAssets = DESIGN_ASSETS.filter((a) => a.categoryId === activeCat.id);
                const isLightTint = designTint === '#ffffff';
                return (
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-bold text-[#0f1012]">
                        Clip Art &amp; Ready-Made Logos (30)
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {activeCat.description}
                      </p>
                    </div>

                    {/* 3 Category Switcher Tabs */}
                    <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-200/70 p-1">
                      {DESIGN_CATEGORIES.map((cat) => {
                        const count = DESIGN_ASSETS.filter((a) => a.categoryId === cat.id).length;
                        const active = cat.id === designCatId;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setDesignCatId(cat.id)}
                            className={`rounded-md px-1.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#0f1012] text-white shadow-sm'
                                : 'text-zinc-700 hover:text-[#0f1012]'
                            }`}
                          >
                            {cat.shortLabel} ({count})
                          </button>
                        );
                      })}
                    </div>

                    {/* Live Color Tint Bar */}
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-zinc-600">
                          Design Color
                        </span>
                        <span className="text-[10px] font-bold uppercase text-zinc-400">
                          {TINT_PRESETS.find((t) => t.id === designTint)?.label ?? 'Original'}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {TINT_PRESETS.map((t) => {
                          const active = designTint === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setDesignTint(t.id)}
                              title={t.label}
                              aria-label={`Set clipart color to ${t.label}`}
                              className={`h-5 w-5 rounded-full cursor-pointer transition-transform ${
                                active
                                  ? 'scale-110 ring-2 ring-[#e11d24] ring-offset-1'
                                  : 'border border-black/20 hover:scale-105'
                              }`}
                              style={
                                t.id === 'original'
                                  ? {
                                      background:
                                        'conic-gradient(#1e3a8a, #dc2626, #d4a017, #047857, #1e3a8a)',
                                    }
                                  : { backgroundColor: t.hex }
                              }
                            />
                          );
                        })}
                      </div>
                    </div>

                    {/* 10 Designs Grid for Active Category */}
                    <div className="grid grid-cols-2 gap-2">
                      {catAssets.map((dsn) => {
                        const primary =
                          designTint === 'original' ? dsn.defaultPrimary : designTint;
                        const accent =
                          designTint === 'original'
                            ? dsn.defaultAccent
                            : designTint === '#ffffff'
                            ? '#e4e4e7'
                            : dsn.defaultAccent;
                        const src = svgToDataUrl(dsn.renderSvg(primary, accent));
                        return (
                          <button
                            key={dsn.id}
                            type="button"
                            onClick={() => handleAddGraphic(dsn.title, src)}
                            className={`flex flex-col items-center justify-between gap-1.5 rounded-xl border p-2.5 text-center transition-colors hover:border-[#e11d24] cursor-pointer ${
                              isLightTint
                                ? 'border-zinc-700 bg-[#18191d] text-white'
                                : 'border-zinc-200 bg-white text-[#0f1012]'
                            }`}
                          >
                            <img
                              src={src}
                              alt={dsn.title}
                              referrerPolicy="no-referrer"
                              className="h-14 w-14 object-contain"
                            />
                            <span className="text-[10px] font-bold leading-tight">
                              {dsn.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* LAYERS STACK PANEL */}
              {activeTab === 'layers' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#0f1012]">
                      Active Layers ({viewLayers.length})
                    </p>
                    <span className="text-[11px] text-zinc-500">
                      {VIEWS[viewIdx]?.shortLabel} View
                    </span>
                  </div>

                  {viewLayers.length === 0 ? (
                    <div className="rounded-xl border border-zinc-200 bg-white p-4 text-center space-y-3">
                      <div>
                        <p className="text-xs font-bold text-[#0f1012]">
                          Start Customizing This Product
                        </p>
                        <p className="mt-1 text-[11px] text-zinc-500">
                          Tap any option below to add your custom text, logo, or badge on this view.
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveTab('text')}
                          className="flex flex-col items-center justify-center gap-1 rounded-lg border border-zinc-200 bg-[#fafaf9] px-2 py-2.5 text-[11px] font-bold text-[#0f1012] transition-colors hover:border-[#e11d24] hover:bg-[#e11d24]/5 hover:text-[#e11d24] cursor-pointer"
                        >
                          <Type className="h-4 w-4 text-[#e11d24]" />
                          <span>Add Text</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('images')}
                          className="flex flex-col items-center justify-center gap-1 rounded-lg border border-zinc-200 bg-[#fafaf9] px-2 py-2.5 text-[11px] font-bold text-[#0f1012] transition-colors hover:border-[#e11d24] hover:bg-[#e11d24]/5 hover:text-[#e11d24] cursor-pointer"
                        >
                          <ImagePlus className="h-4 w-4 text-[#e11d24]" />
                          <span>Add Logo</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('designs')}
                          className="flex flex-col items-center justify-center gap-1 rounded-lg border border-zinc-200 bg-[#fafaf9] px-2 py-2.5 text-[11px] font-bold text-[#0f1012] transition-colors hover:border-[#e11d24] hover:bg-[#e11d24]/5 hover:text-[#e11d24] cursor-pointer"
                        >
                          <Sparkles className="h-4 w-4 text-[#e11d24]" />
                          <span>Clip Art</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {[...viewLayers].reverse().map((layer) => {
                        const selected = layer.id === selectedLayerId;
                        return (
                          <div
                            key={layer.id}
                            onClick={() => setSelectedLayerId(layer.id)}
                            className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 cursor-pointer transition-colors ${
                              selected
                                ? 'border-[#e11d24] bg-white shadow-sm'
                                : 'border-zinc-200 bg-white hover:border-zinc-400'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-[#0f1012]">
                                {layer.label}
                              </p>
                              <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                                {layer.kind} · {layer.printInches.toFixed(1)}" DTF (${Number((layer.printInches * DTF_RATE_PER_INCH).toFixed(2))})
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateLayerDirect(layer.id, { visible: !layer.visible });
                                }}
                                aria-label="Toggle layer visibility"
                                className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 cursor-pointer"
                              >
                                {layer.visible ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDuplicateLayer(layer);
                                }}
                                aria-label="Duplicate layer"
                                className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 cursor-pointer"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteLayer(layer.id);
                                }}
                                aria-label="Delete layer"
                                className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:bg-red-50 hover:text-[#e11d24] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* SELECTED LAYER TRANSFORM CONTROLS */}
              {selectedLayer && !previewMode && (
                <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0f1012] truncate max-w-[160px]">
                      Selected: {selectedLayer.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteLayer(selectedLayer.id)}
                      className="text-[11px] font-semibold text-[#e11d24] hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-600">
                      <span>Print Size (Inches · ${DTF_RATE_PER_INCH}/in)</span>
                      <span className="tabular-nums font-bold text-[#e11d24]">
                        {selectedLayer.printInches.toFixed(1)}" (+${Number((selectedLayer.printInches * DTF_RATE_PER_INCH).toFixed(2))})
                      </span>
                    </div>
                    <input
                      type="range"
                      min={MIN_PRINT_INCHES}
                      max={maxPrintInches}
                      step={0.5}
                      value={selectedLayer.printInches}
                      onChange={(e) => {
                        const nextIn = clampInches(Number(e.target.value));
                        setDraftInches(nextIn);
                        updateLayerDirect(
                          selectedLayer.id,
                          { printInches: nextIn, scale: inchesToLegacyScale(nextIn) },
                          false
                        );
                      }}
                      className="mt-1 w-full accent-[#e11d24] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-600">
                      <span>Rotate</span>
                      <span className="tabular-nums font-semibold">
                        {selectedLayer.rotation}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={selectedLayer.rotation}
                      onChange={(e) =>
                        updateLayerDirect(
                          selectedLayer.id,
                          { rotation: Number(e.target.value) },
                          false
                        )
                      }
                      className="mt-1 w-full accent-[#e11d24] cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateLayerDirect(selectedLayer.id, { x: 50 })}
                      className="flex flex-1 items-center justify-center gap-1 rounded-md border border-zinc-200 py-1.5 text-[11px] font-semibold text-[#0f1012] hover:bg-zinc-100 cursor-pointer"
                    >
                      <AlignCenter className="h-3 w-3" />
                      <span>Center</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReorderLayer(selectedLayer.id, 1)}
                      className="flex-1 rounded-md border border-zinc-200 py-1.5 text-[11px] font-semibold text-[#0f1012] hover:bg-zinc-100 cursor-pointer"
                    >
                      Forward
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReorderLayer(selectedLayer.id, -1)}
                      className="flex-1 rounded-md border border-zinc-200 py-1.5 text-[11px] font-semibold text-[#0f1012] hover:bg-zinc-100 cursor-pointer"
                    >
                      Back
                    </button>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* 3. INTERACTIVE GARMENT STUDIO CANVAS STAGE */}
          <div className="order-1 md:order-3 relative flex h-[35dvh] min-h-[215px] md:h-auto shrink-0 md:shrink md:flex-1 flex-col bg-white md:bg-[#f3f2ef] md:min-h-0 overflow-hidden">
            {/* Subtle Studio Workspace Grid & Interactive Canvas */}
            <div
              className="relative flex flex-1 items-center justify-center overflow-auto p-1.5 sm:p-6"
              onClick={() => setSelectedLayerId(null)}
            >
              <div
                ref={stageRef}
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
                className="relative h-[200px] w-[200px] sm:h-[460px] sm:w-[460px] lg:h-[510px] lg:w-[510px] shrink-0 overflow-hidden rounded-xl md:border md:border-zinc-200 bg-white md:shadow-[0_18px_48px_rgba(15,16,18,0.10)] transition-transform duration-150"
              >
                {/* Product Base Garment Studio Photo */}
                <div
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  style={{ padding: `${stagePaddingPx}px` }}
                >
                  {cutoutUrl ? (
                    <img
                      src={
                        activeView === 'back' && hasRealBack && backCutoutUrl
                          ? backCutoutUrl
                          : cutoutUrl
                      }
                      alt={`${product.name} (${activeView} view)`}
                      referrerPolicy="no-referrer"
                      style={{
                        transform:
                          activeView === 'chest'
                            ? `scale(${calibration?.chestZoomScale ?? 1.48}) translateY(${calibration?.chestZoomOffsetY ?? 9}%)`
                            : 'none',
                      }}
                      className="h-full w-full object-contain transition-transform duration-200 drop-shadow-[0_16px_28px_rgba(15,16,18,0.14)]"
                    />
                  ) : (
                    <div className="h-48 w-48 rounded-2xl bg-zinc-100" />
                  )}
                </div>

                {/* User Custom Text / Image / Design Layers (True Real-World Inch Sizing) */}
                {viewLayers
                  .filter((l) => l.visible)
                  .map((layer) => {
                    const isSelected = !previewMode && layer.id === selectedLayerId;
                    const layerWidthPx = Math.max(8, layer.printInches * pxPerInch);
                    const textFontPx =
                      layer.kind === 'text' && layer.text
                        ? getTextFontSizePx(
                            layer.text,
                            layerWidthPx,
                            layer.letterSpacing ?? 1
                          )
                        : 24;
                    return (
                      <div
                        key={layer.id}
                        onPointerDown={(e) => startPointerInteraction(e, 'move', layer)}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          left: `${layer.x}%`,
                          top: `${layer.y}%`,
                          opacity: layer.opacity,
                          transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                        }}
                        className={`absolute select-none touch-none ${
                          previewMode ? 'cursor-default' : 'cursor-move'
                        } ${
                          isSelected
                            ? 'ring-2 ring-[#e11d24] ring-offset-2 ring-offset-transparent rounded-sm'
                            : 'hover:ring-1 hover:ring-[#0f1012]/35'
                        }`}
                      >
                        {layer.kind === 'text' ? (
                          <div
                            style={{
                              fontFamily: layer.fontFamily,
                              color: layer.color,
                              fontWeight: layer.fontWeight ?? '800',
                              fontStyle: layer.italic ? 'italic' : 'normal',
                              letterSpacing: `${layer.letterSpacing ?? 1}px`,
                              fontSize: `${textFontPx}px`,
                            }}
                            className="whitespace-pre text-center leading-tight px-0.5 py-0.5"
                          >
                            {layer.text}
                          </div>
                        ) : (
                          layer.src && (
                            <img
                              src={layer.src}
                              alt={layer.label}
                              referrerPolicy="no-referrer"
                              draggable={false}
                              style={{
                                width: `${layerWidthPx}px`,
                                height: `${layerWidthPx}px`,
                              }}
                              className="object-contain pointer-events-none block"
                            />
                          )
                        )}

                        {/* Interactive Corner Handles (Always Crisp Full Size!) & Inch Dimension Tag */}
                        {isSelected && (
                          <>
                            <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#0f1012] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums shadow z-10">
                              {layer.printInches.toFixed(1)}" · DTF ${Number((layer.printInches * DTF_RATE_PER_INCH).toFixed(2))}
                            </span>
                            <button
                              type="button"
                              onPointerDown={(e) =>
                                startPointerInteraction(e, 'rotate', layer)
                              }
                              title="Drag horizontally to rotate"
                              aria-label="Rotate layer"
                              className="absolute -top-7 left-1/2 -translate-x-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-[#0f1012] text-white shadow cursor-ew-resize"
                            >
                              <RotateCw className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onPointerDown={(e) =>
                                startPointerInteraction(e, 'scale', layer)
                              }
                              title="Drag to resize inches"
                              aria-label="Resize layer inches"
                              className="absolute -bottom-2.5 -right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#e11d24] text-white shadow cursor-nwse-resize"
                            >
                              <ArrowDownToLine className="h-2.5 w-2.5 -rotate-45" />
                            </button>
                            <button
                              type="button"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteLayer(layer.id);
                              }}
                              title="Delete layer"
                              aria-label="Delete layer"
                              className="absolute -top-2.5 -right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-white border border-zinc-300 text-[#0f1012] shadow hover:bg-[#e11d24] hover:text-white cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })}

                {/* Subtle Diagonal Brand Watermark (automatically hidden after Free Sign Up) */}
                {!isUnlocked && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[-35%] z-20 flex flex-col items-center justify-center gap-8 sm:gap-12 -rotate-[24deg] select-none opacity-[0.12]"
                  >
                    {[0, 1, 2, 3, 4].map((row) => (
                      <div
                        key={row}
                        className={`flex items-center justify-center gap-10 sm:gap-14 ${
                          row % 2 === 1 ? 'translate-x-10' : ''
                        }`}
                      >
                        {[0, 1, 2, 3].map((col) => (
                          <img
                            key={`${row}-${col}`}
                            src={SITE_BRAND.logoLightUrl}
                            alt=""
                            draggable={false}
                            className="h-7 sm:h-11 w-auto max-w-none object-contain"
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {!isUnlocked && onRequestSignup && (
                <button
                  type="button"
                  onClick={onRequestSignup}
                  className="absolute bottom-2 left-2 sm:bottom-3 sm:left-4 cursor-pointer rounded-md bg-white/90 px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold text-[#e11d24] shadow-sm backdrop-blur-sm hover:bg-white hover:underline"
                >
                  Free Sign Up to remove watermark
                </button>
              )}

              {/* Bottom-Right View Switcher Badge */}
              <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-4 flex items-center gap-0.5 sm:gap-1 rounded-lg border border-zinc-200 bg-white/95 px-1.5 py-0.5 sm:px-2 sm:py-1 shadow-sm backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() =>
                    setActiveView(
                      availableViews[(viewIdx + availableViews.length - 1) % availableViews.length].id
                    )
                  }
                  aria-label="Previous garment view"
                  className="flex h-6 w-6 items-center justify-center rounded hover:bg-zinc-100 text-[#0f1012] cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="px-1.5 text-xs font-bold tabular-nums text-[#0f1012]">
                  {viewIdx + 1} / {availableViews.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveView(availableViews[(viewIdx + 1) % availableViews.length].id)
                  }
                  aria-label="Next garment view"
                  className="flex h-6 w-6 items-center justify-center rounded hover:bg-zinc-100 text-[#0f1012] cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Bottom Strip: Angle Thumbnails (Back shown only when a real studio back photo exists) */}
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-t border-zinc-200 bg-white px-2.5 py-2 sm:px-4 sm:py-3">
              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
                {availableViews.map((v) => {
                  const active = v.id === activeView;
                  const countForView = layers.filter(
                    (l) => l.view === v.id && l.visible
                  ).length;
                  const thumbSrc =
                    v.id === 'back' && hasRealBack && backCutoutUrl ? backCutoutUrl : cutoutUrl;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setActiveView(v.id)}
                      className={`relative flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 flex-col items-center justify-center rounded-lg border p-1 transition-colors cursor-pointer ${
                        active
                          ? 'border-[#e11d24] bg-[#e11d24]/5'
                          : 'border-zinc-200 bg-[#fafaf9] hover:border-zinc-400'
                      }`}
                    >
                      {thumbSrc && (
                        <img
                          src={thumbSrc}
                          alt={v.label}
                          referrerPolicy="no-referrer"
                          style={{
                            transform: v.id === 'chest' ? 'scale(1.35)' : 'none',
                          }}
                          className="h-7 w-7 sm:h-8 sm:w-8 object-contain"
                        />
                      )}
                      {countForView > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e11d24] px-1 text-[9px] font-bold text-white tabular-nums">
                          {countForView}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Order Specs (Garment Size in Inches + DTF Rate + Qty + Dynamic Save CTA) */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
                <select
                  aria-label="Select garment size in inches"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="h-8 sm:h-9 max-w-[125px] sm:max-w-none rounded-lg border border-zinc-300 bg-white px-2 sm:px-2.5 text-[11px] sm:text-xs font-bold text-[#0f1012] cursor-pointer"
                >
                  {SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s} ({GARMENT_SIZE_LABELS[calibration?.dimensionKind ?? 'chest'][s] ?? '40" Chest'})
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Select branding method"
                  value={brandingMethod}
                  onChange={(e) => setBrandingMethod(e.target.value)}
                  className="h-8 sm:h-9 max-w-[130px] sm:max-w-none rounded-lg border border-zinc-300 bg-white px-2 sm:px-2.5 text-[11px] sm:text-xs font-semibold text-[#0f1012] cursor-pointer"
                >
                  {BRANDING_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m === 'DTF Print' ? `DTF Print ($${DTF_RATE_PER_INCH}/in)` : m}
                    </option>
                  ))}
                </select>

                <div className="flex items-center rounded-lg border border-zinc-300 bg-white h-9">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-full w-7 items-center justify-center text-zinc-700 hover:text-[#0f1012] cursor-pointer"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={50000}
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value.replace(/[^\d]/g, ''), 10);
                      setQuantity(Number.isNaN(val) ? 1 : Math.min(50000, Math.max(1, val)));
                    }}
                    aria-label="Order quantity"
                    className="w-12 bg-transparent text-center text-xs font-bold tabular-nums text-[#0f1012] focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(50000, q + 1))}
                    aria-label="Increase quantity"
                    className="flex h-full w-7 items-center justify-center text-zinc-700 hover:text-[#0f1012] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSaveToBag}
                  disabled={exporting}
                  className="inline-flex h-9 items-center gap-2 rounded-full bg-[#e11d24] px-4 text-xs font-bold text-white transition-colors hover:bg-[#c0141b] cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {addedFeedback ? (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Saved to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span className="tabular-nums">
                        Save {quantity}× · {formatCurrency(grandTotalCost)}
                        {bulkQuote && bulkQuote.discountPct > 0
                          ? ` (-${bulkQuote.discountPct}%)`
                          : ''}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
