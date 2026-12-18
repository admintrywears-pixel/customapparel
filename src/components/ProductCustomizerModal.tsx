import {
  AlignCenter,
  ArrowDownToLine,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  Minus,
  Palette,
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
  BRAND_INFO,
  SIZES,
  SwatchColor,
  getColorForItem,
} from '../data/catalog';
import { renderProductCutout } from '../utils/studioImageEngine';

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
  unitPrice: number;
  customPreviewUrl: string;
  customSummary: string;
}

const DTF_RATE_PER_INCH = 3; // $3 per inch
const MIN_PRINT_INCHES = 2;
const MAX_PRINT_INCHES = 14;
const DEFAULT_PRINT_INCHES = 4;
const QUICK_INCH_PRESETS = [3, 4, 6, 8, 10, 12];

const GARMENT_CHEST_INCHES: Record<string, string> = {
  XS: '36"',
  S: '38"',
  M: '40"',
  L: '42"',
  XL: '44"',
  '2XL': '46"',
};

function clampInches(val: number): number {
  const clamped = Math.max(MIN_PRINT_INCHES, Math.min(MAX_PRINT_INCHES, val));
  return Math.round(clamped * 2) / 2;
}

function inchesToScale(inches: number): number {
  return Number((clampInches(inches) / DEFAULT_PRINT_INCHES).toFixed(2));
}

function scaleToInches(scale: number): number {
  return clampInches(scale * DEFAULT_PRINT_INCHES);
}

interface ProductCustomizerModalProps {
  product: ApparelProduct | null;
  initialColor?: SwatchColor;
  onClose: () => void;
  onAddCustomToBag: (payload: CustomDesignExport) => void;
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

const TEXT_FONTS = [
  { label: 'Plus Jakarta', value: "'Plus Jakarta Sans', sans-serif" },
  { label: 'Outfit Bold', value: "'Outfit', sans-serif" },
  { label: 'Athletic Sans', value: "Impact, 'Arial Black', sans-serif" },
  { label: 'Editorial Serif', value: "Georgia, 'Times New Roman', serif" },
  { label: 'Tech Mono', value: "'Courier New', monospace" },
];

const TEXT_COLORS = [
  '#0f1012',
  '#ffffff',
  '#e11d24',
  '#1d4ed8',
  '#f59e0b',
  '#15803d',
  '#6d28d9',
  '#d4d4d8',
];

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const PRESET_DESIGNS: { id: string; title: string; src: string }[] = [
  {
    id: 'ca-shield',
    title: 'Athletic Crest Shield',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <path d="M90 14 L156 38 V92 C156 132 126 158 90 170 C54 158 24 132 24 92 V38 Z" fill="#0f1012" stroke="#e11d24" stroke-width="8"/>
      <path d="M90 30 L140 48 V90 C140 120 116 142 90 152 C64 142 40 120 40 90 V48 Z" fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="6 4"/>
      <text x="90" y="96" text-anchor="middle" fill="#ffffff" font-family="Arial Black, sans-serif" font-size="26" font-weight="900">CUSTOM</text>
      <text x="90" y="122" text-anchor="middle" fill="#e11d24" font-family="Arial Black, sans-serif" font-size="16" font-weight="900">APPAREL</text>
    </svg>`),
  },
  {
    id: 'varsity-25',
    title: 'Varsity Number 25',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
      <text x="90" y="98" text-anchor="middle" fill="#e11d24" stroke="#0f1012" stroke-width="6" paint-order="stroke" font-family="Impact, Arial Black, sans-serif" font-size="94" font-weight="900">25</text>
      <text x="90" y="126" text-anchor="middle" fill="#0f1012" font-family="Arial, sans-serif" font-size="15" font-weight="800" letter-spacing="4">ATHLETIC DEPT</text>
    </svg>`),
  },
  {
    id: 'championship-star',
    title: 'Championship Star',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <circle cx="90" cy="90" r="76" fill="none" stroke="#0f1012" stroke-width="8"/>
      <circle cx="90" cy="90" r="64" fill="none" stroke="#e11d24" stroke-width="3"/>
      <polygon points="90,34 104,70 142,72 112,96 122,134 90,113 58,134 68,96 38,72 76,70" fill="#e11d24" stroke="#0f1012" stroke-width="3"/>
    </svg>`),
  },
  {
    id: 'speed-stripes',
    title: 'Pro Velocity Bars',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 90">
      <polygon points="24,18 200,18 186,34 10,34" fill="#0f1012"/>
      <polygon points="34,40 190,40 176,56 20,56" fill="#e11d24"/>
      <polygon points="44,62 180,62 166,76 30,76" fill="#0f1012"/>
    </svg>`),
  },
  {
    id: 'heritage-stamp',
    title: 'Heritage Est. Stamp',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 120">
      <rect x="8" y="12" width="204" height="96" rx="14" fill="#ffffff" stroke="#0f1012" stroke-width="6"/>
      <rect x="16" y="20" width="188" height="80" rx="8" fill="none" stroke="#e11d24" stroke-width="2.5"/>
      <text x="110" y="58" text-anchor="middle" fill="#0f1012" font-family="Arial Black, sans-serif" font-size="22" font-weight="900">PRO DIVISION</text>
      <text x="110" y="84" text-anchor="middle" fill="#e11d24" font-family="Arial, sans-serif" font-size="14" font-weight="800" letter-spacing="3">EST. 2025</text>
    </svg>`),
  },
  {
    id: 'crown-badge',
    title: 'Royal Crown Emblem',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
      <path d="M24 102 L14 42 L58 70 L90 26 L122 70 L166 42 L156 102 Z" fill="#0f1012" stroke="#e11d24" stroke-width="5" stroke-linejoin="round"/>
      <rect x="24" y="110" width="132" height="14" rx="4" fill="#e11d24"/>
    </svg>`),
  },
];

export function ProductCustomizerModal({
  product,
  initialColor,
  onClose,
  onAddCustomToBag,
}: ProductCustomizerModalProps) {
  const activeColor: SwatchColor | null = product
    ? initialColor ?? getColorForItem(product, product.defaultColorId)
    : null;

  const [cutoutUrl, setCutoutUrl] = useState('');
  const [activeTab, setActiveTab] = useState<CustomizerToolTab>('text');
  const [activeView, setActiveView] = useState<ViewAngleId>('front');
  const [previewMode, setPreviewMode] = useState(false);
  const [zoom, setZoom] = useState(1);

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
  const dragStateRef = useRef<{
    mode: 'move' | 'scale' | 'rotate';
    layerId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origScale: number;
    origRot: number;
    snapshot: CustomLayer[];
  } | null>(null);

  // Reset editor cleanly when opening a different product
  useEffect(() => {
    if (!product || !activeColor) return;
    setLayers([]);
    setHistoryPast([]);
    setHistoryFuture([]);
    setSelectedLayerId(null);
    setActiveView('front');
    setActiveTab('text');
    setPreviewMode(false);
    setZoom(1);
    setDraftText('');
    setDraftInches(DEFAULT_PRINT_INCHES);
    setSize('M');
    setBrandingMethod(defaultDtfMethod);
    setQuantity(1);
    setAddedFeedback(false);

    let cancelled = false;
    renderProductCutout(product, activeColor, { includeBrandLogo: false }).then((url) => {
      if (!cancelled) setCutoutUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [product, activeColor, defaultDtfMethod]);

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

  // Live DTF Inches & Pricing Computation ($3 per inch)
  const visibleLayers = useMemo(
    () => layers.filter((l) => l.visible),
    [layers]
  );
  const activePrintInches = selectedLayer ? selectedLayer.printInches : draftInches;
  const totalAppliedInches = useMemo(
    () => visibleLayers.reduce((sum, l) => sum + l.printInches, 0),
    [visibleLayers]
  );
  const billableInches =
    visibleLayers.length > 0 ? totalAppliedInches : draftInches;
  const dtfExtraCost = Number((billableInches * DTF_RATE_PER_INCH).toFixed(2));
  const unitPrice = product ? Number((product.price + dtfExtraCost).toFixed(2)) : 0;

  const handleSetInches = useCallback(
    (rawInches: number, recordHistory = true) => {
      const nextInches = clampInches(rawInches);
      setDraftInches(nextInches);
      if (selectedLayerId) {
        updateLayerDirect(
          selectedLayerId,
          { printInches: nextInches, scale: inchesToScale(nextInches) },
          recordHistory
        );
      }
    },
    [selectedLayerId, updateLayerDirect]
  );

  // Add Text Layer
  const handleAddText = () => {
    const clean = draftText.trim();
    if (!clean) return;
    const id = `txt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const inches = clampInches(draftInches);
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
      letterSpacing: 1,
      x: 50,
      y: activeView === 'chest' ? 46 : 44,
      printInches: inches,
      scale: inchesToScale(inches),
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
      const newLayer: CustomLayer = {
        id,
        view: activeView,
        kind: 'image',
        label: file.name.replace(/\.[^.]+$/, '').slice(0, 22) || 'Custom Logo',
        src: dataUrl,
        x: 50,
        y: activeView === 'chest' ? 42 : 42,
        printInches: inches,
        scale: inchesToScale(inches),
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
    const newLayer: CustomLayer = {
      id,
      view: activeView,
      kind: 'design',
      label: title,
      src,
      x: 50,
      y: activeView === 'chest' ? 42 : 42,
      printInches: inches,
      scale: inchesToScale(inches),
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
      origScale: layer.scale,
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
        const nextX = Math.max(8, Math.min(92, drag.origX + (dx / rect.width) * 100));
        const nextY = Math.max(8, Math.min(92, drag.origY + (dy / rect.height) * 100));
        updateLayerDirect(drag.layerId, { x: nextX, y: nextY }, false);
      } else if (drag.mode === 'scale') {
        const deltaScale = (dx + dy) / 140;
        const nextInches = scaleToInches(drag.origScale + deltaScale);
        const nextScale = inchesToScale(nextInches);
        setDraftInches(nextInches);
        updateLayerDirect(
          drag.layerId,
          { printInches: nextInches, scale: nextScale },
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
  }, [updateLayerDirect]);

  // Composite high-resolution PNG of product + visible custom layers on active view
  const renderCompositePng = useCallback(async (): Promise<string> => {
    if (!cutoutUrl) return '';
    const sizePx = 1000;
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

    try {
      const baseImg = await loadImg(cutoutUrl);
      const pad = activeView === 'chest' ? -120 : 70;
      const drawW = sizePx - pad * 2;
      const scale = Math.min(drawW / baseImg.naturalWidth, drawW / baseImg.naturalHeight);
      const dw = baseImg.naturalWidth * scale;
      const dh = baseImg.naturalHeight * scale;
      const dx = (sizePx - dw) / 2;
      const dy = (sizePx - dh) / 2 + (activeView === 'chest' ? 70 : 0);

      ctx.save();
      if (activeView === 'back') {
        ctx.translate(sizePx, 0);
        ctx.scale(-1, 1);
        ctx.filter = 'brightness(0.97) contrast(0.96)';
      }
      ctx.drawImage(baseImg, dx, dy, dw, dh);
      ctx.restore();
    } catch {
      // Fallback gracefully if image load hits issue
    }

    const activeViewLayers = layers.filter((l) => l.view === activeView && l.visible);
    for (const layer of activeViewLayers) {
      const cx = (layer.x / 100) * sizePx;
      const cy = (layer.y / 100) * sizePx;

      ctx.save();
      ctx.globalAlpha = layer.opacity;
      ctx.translate(cx, cy);
      ctx.rotate((layer.rotation * Math.PI) / 180);
      ctx.scale(layer.scale, layer.scale);

      if (layer.kind === 'text' && layer.text) {
        const fontPx = 44;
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
          const maxBox = 190;
          const s = Math.min(
            maxBox / (assetImg.naturalWidth || maxBox),
            maxBox / (assetImg.naturalHeight || maxBox)
          );
          const aw = (assetImg.naturalWidth || maxBox) * s;
          const ah = (assetImg.naturalHeight || maxBox) * s;
          ctx.drawImage(assetImg, -aw / 2, -ah / 2, aw, ah);
        } catch {
          // Ignore invalid asset
        }
      }

      ctx.restore();
    }

    return canvas.toDataURL('image/png');
  }, [cutoutUrl, layers, activeView]);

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
        unitPrice,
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

  const viewIdx = VIEWS.findIndex((v) => v.id === activeView);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} Customizer Studio`}
      onClick={onClose}
    >
      <div
        className="flex h-[94vh] w-full max-w-[1380px] flex-col overflow-hidden rounded-2xl border border-[#0f1012]/25 bg-white shadow-[0_32px_90px_rgba(0,0,0,0.48)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP BLACK TOOLBAR (Matches customiseapparels.biz customizer bar) */}
        <header className="flex flex-wrap items-center justify-between gap-2 bg-[#0f1012] px-3 py-2.5 text-white sm:px-5">
          {/* Left: Download, Print, Preview */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={handlePrintSheet}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap cursor-pointer disabled:opacity-50"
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
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                previewMode
                  ? 'bg-[#e11d24] text-white'
                  : 'text-zinc-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{previewMode ? 'Edit Mode' : 'Preview'}</span>
            </button>
          </div>

          {/* Center: Product Name + Undo / Redo */}
          <div className="flex items-center gap-3">
            <span className="hidden lg:inline text-xs font-bold text-zinc-300 truncate max-w-[240px]">
              {product.name}
            </span>
            <div className="flex items-center gap-1 border-l border-white/15 pl-3">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyPast.length === 0}
                aria-label="Undo"
                title="Undo"
                className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 hover:text-white disabled:opacity-35 cursor-pointer"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyFuture.length === 0}
                aria-label="Redo"
                title="Redo"
                className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 hover:text-white disabled:opacity-35 cursor-pointer"
              >
                <Redo2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right: Zoom Controls + Close */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
              aria-label="Zoom out"
              className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="min-w-[46px] rounded-md px-1.5 py-1 text-center text-xs font-bold tabular-nums text-zinc-200 hover:bg-white/10 cursor-pointer"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
              aria-label="Zoom in"
              className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <ZoomIn className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Customizer"
              className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#e11d24] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* MAIN WORKSPACE: LEFT RAIL + TOOL PANEL + INTERACTIVE CANVAS */}
        <div className="flex flex-1 min-h-0 flex-col md:flex-row overflow-hidden">
          {/* 1. LEFT VERTICAL ICON RAIL (Layers, Images, Add Text, Designs) */}
          <nav
            aria-label="Customizer tools"
            className="flex md:flex-col items-center justify-around md:justify-start gap-1 border-b md:border-b-0 md:border-r border-zinc-200 bg-white px-2 py-2 md:w-[78px] md:py-3 shrink-0"
          >
            {(
              [
                { id: 'layers', label: 'Layers', icon: Layers },
                { id: 'images', label: 'Add Logo', icon: ImagePlus },
                { id: 'text', label: 'Add Text', icon: Type },
                { id: 'designs', label: 'Designs', icon: Palette },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const isHiddenOption = item.id !== 'text' && item.id !== 'images';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-hidden={isHiddenOption || undefined}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2.5 md:w-full text-[11px] font-bold transition-colors cursor-pointer ${
                    isHiddenOption ? 'hidden ' : ''
                  }${
                    active
                      ? 'bg-[#e11d24]/10 text-[#e11d24]'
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
          <aside className="flex w-full md:w-[300px] lg:w-[320px] flex-col border-b md:border-b-0 md:border-r border-zinc-200 bg-[#fafaf9] overflow-y-auto shrink-0">
            <div className="p-4 space-y-4">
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
                    <div>
                      <span className="block text-xs font-semibold text-zinc-600">
                        Font Style
                      </span>
                      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                        {TEXT_FONTS.map((f) => {
                          const isCur =
                            (selectedLayer?.kind === 'text'
                              ? selectedLayer.fontFamily
                              : draftFont) === f.value;
                          return (
                            <button
                              key={f.label}
                              type="button"
                              onClick={() => {
                                setDraftFont(f.value);
                                if (selectedLayer?.kind === 'text') {
                                  updateLayerDirect(selectedLayer.id, { fontFamily: f.value });
                                }
                              }}
                              style={{ fontFamily: f.value }}
                              className={`rounded-md border px-2 py-1.5 text-xs transition-colors cursor-pointer ${
                                isCur
                                  ? 'border-[#0f1012] bg-[#0f1012] text-white'
                                  : 'border-zinc-200 bg-white text-[#0f1012] hover:border-zinc-400'
                              }`}
                            >
                              {f.label}
                            </button>
                          );
                        })}
                      </div>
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

                  <div className="pt-3 border-t border-zinc-200">
                    <p className="text-xs font-bold text-[#0f1012]">
                      Brand &amp; Ready Crest Logos
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleAddGraphic('Custom Apparel Crest', BRAND_INFO.logoUrl)
                        }
                        className="flex flex-col items-center gap-1.5 rounded-xl border border-zinc-200 bg-white p-3 hover:border-[#e11d24] cursor-pointer"
                      >
                        <img
                          src={BRAND_INFO.logoUrl}
                          alt="Custom Apparel Crest"
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 object-contain"
                        />
                        <span className="text-[11px] font-semibold text-[#0f1012] leading-tight">
                          Custom Apparel Crest
                        </span>
                      </button>
                      {PRESET_DESIGNS.slice(0, 3).map((dsn) => (
                        <button
                          key={dsn.id}
                          type="button"
                          onClick={() => handleAddGraphic(dsn.title, dsn.src)}
                          className="flex flex-col items-center gap-1.5 rounded-xl border border-zinc-200 bg-white p-3 hover:border-[#e11d24] cursor-pointer"
                        >
                          <img
                            src={dsn.src}
                            alt={dsn.title}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 object-contain"
                          />
                          <span className="text-[11px] font-semibold text-[#0f1012] leading-tight text-center">
                            {dsn.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Shared DTF Print Size in Inches & Live $3/Inch Rate Calculator (for Add Text & Add Logo) */}
              {(activeTab === 'text' || activeTab === 'images') && (
                <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0f1012]">
                      Print Size (Inches)
                    </span>
                    <span className="text-xs font-extrabold text-[#e11d24] tabular-nums">
                      ${DTF_RATE_PER_INCH}/inch DTF
                    </span>
                  </div>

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
                    max={MAX_PRINT_INCHES}
                    step={0.5}
                    value={activePrintInches}
                    onChange={(e) => handleSetInches(Number(e.target.value), false)}
                    aria-label="Print width in inches"
                    className="w-full accent-[#e11d24] cursor-pointer"
                  />

                  <div className="grid grid-cols-6 gap-1">
                    {QUICK_INCH_PRESETS.map((inchVal) => {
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

                  <div className="border-t border-zinc-200 pt-2 space-y-1 text-xs">
                    <div className="flex justify-between text-zinc-600">
                      <span>Garment Base</span>
                      <span className="font-semibold tabular-nums text-[#0f1012]">
                        ${product.price}
                      </span>
                    </div>
                    <div className="flex justify-between text-zinc-600">
                      <span>
                        DTF Print ({billableInches}" × ${DTF_RATE_PER_INCH})
                      </span>
                      <span className="font-bold tabular-nums text-[#e11d24]">
                        +${dtfExtraCost}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-zinc-100 pt-1 text-sm font-extrabold text-[#0f1012]">
                      <span>Unit Rate</span>
                      <span className="tabular-nums">${unitPrice}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* DESIGNS / VECTOR PATCHES LIBRARY */}
              {activeTab === 'designs' && (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-bold text-[#0f1012]">
                      Ready-to-Print Apparel Graphics
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      Click any crest or graphic to stamp onto the active view.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {PRESET_DESIGNS.map((dsn) => (
                      <button
                        key={dsn.id}
                        type="button"
                        onClick={() => handleAddGraphic(dsn.title, dsn.src)}
                        className="flex flex-col items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-3 text-center transition-colors hover:border-[#e11d24] cursor-pointer"
                      >
                        <img
                          src={dsn.src}
                          alt={dsn.title}
                          referrerPolicy="no-referrer"
                          className="h-16 w-16 object-contain"
                        />
                        <span className="text-[11px] font-semibold text-[#0f1012] leading-tight">
                          {dsn.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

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
                    <div className="rounded-xl border border-zinc-200 bg-white p-5 text-center">
                      <p className="text-xs font-semibold text-[#0f1012]">
                        No custom layers on this view yet
                      </p>
                      <p className="mt-1 text-[11px] text-zinc-500">
                        Use Add Text, Images, or Designs to start customizing.
                      </p>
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
                                {layer.kind} · {Math.round(layer.scale * 100)}%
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
                      max={MAX_PRINT_INCHES}
                      step={0.5}
                      value={selectedLayer.printInches}
                      onChange={(e) => {
                        const nextIn = clampInches(Number(e.target.value));
                        setDraftInches(nextIn);
                        updateLayerDirect(
                          selectedLayer.id,
                          { printInches: nextIn, scale: inchesToScale(nextIn) },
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
          <div className="relative flex flex-1 flex-col bg-[#f3f2ef] min-h-0 overflow-hidden">
            {/* Subtle Studio Workspace Grid & Interactive Canvas */}
            <div
              className="relative flex flex-1 items-center justify-center overflow-auto p-4 sm:p-6"
              onClick={() => setSelectedLayerId(null)}
            >
              <div
                ref={stageRef}
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
                className="relative h-[380px] w-[380px] sm:h-[460px] sm:w-[460px] lg:h-[510px] lg:w-[510px] shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_18px_48px_rgba(15,16,18,0.10)] transition-transform duration-150"
              >
                {/* Product Base Garment Studio Photo */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
                  {cutoutUrl ? (
                    <img
                      src={cutoutUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      style={{
                        transform:
                          activeView === 'chest'
                            ? 'scale(1.42) translateY(8%)'
                            : activeView === 'back'
                            ? 'scaleX(-1)'
                            : 'none',
                        filter:
                          activeView === 'back'
                            ? 'brightness(0.97) contrast(0.96)'
                            : 'none',
                      }}
                      className="h-full w-full object-contain transition-transform duration-200 drop-shadow-[0_16px_28px_rgba(15,16,18,0.14)]"
                    />
                  ) : (
                    <div className="h-48 w-48 rounded-2xl bg-zinc-100" />
                  )}
                </div>

                {/* Printable Zone Guide Box (hidden in Preview mode) */}
                {!previewMode && (
                  <div
                    className="pointer-events-none absolute inset-x-[24%] inset-y-[22%] rounded-lg border border-dashed border-[#0f1012]/20"
                    aria-hidden="true"
                  >
                    <span className="absolute -top-5 left-0 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      Print Area · {VIEWS[viewIdx]?.shortLabel}
                    </span>
                  </div>
                )}

                {/* User Custom Text / Image / Design Layers */}
                {viewLayers
                  .filter((l) => l.visible)
                  .map((layer) => {
                    const isSelected = !previewMode && layer.id === selectedLayerId;
                    return (
                      <div
                        key={layer.id}
                        onPointerDown={(e) => startPointerInteraction(e, 'move', layer)}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          left: `${layer.x}%`,
                          top: `${layer.y}%`,
                          opacity: layer.opacity,
                          transform: `translate(-50%, -50%) rotate(${layer.rotation}deg) scale(${layer.scale})`,
                        }}
                        className={`absolute select-none touch-none ${
                          previewMode ? 'cursor-default' : 'cursor-move'
                        } ${
                          isSelected
                            ? 'ring-2 ring-[#e11d24] ring-offset-4 ring-offset-transparent rounded-sm'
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
                            }}
                            className="whitespace-pre-wrap text-center text-[24px] leading-tight px-1.5 py-0.5"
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
                              className="h-24 w-24 object-contain pointer-events-none"
                            />
                          )
                        )}

                        {/* Interactive Corner Handles & Inch Dimension Tag when selected */}
                        {isSelected && (
                          <>
                            <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#0f1012] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums shadow">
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
              </div>

              {/* Bottom-Right View Switcher Badge (<- [1/3] -> matching screenshot) */}
              <div className="absolute bottom-3 right-4 flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1 shadow-sm">
                <button
                  type="button"
                  onClick={() =>
                    setActiveView(VIEWS[(viewIdx + VIEWS.length - 1) % VIEWS.length].id)
                  }
                  aria-label="Previous garment view"
                  className="flex h-6 w-6 items-center justify-center rounded hover:bg-zinc-100 text-[#0f1012] cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="px-1.5 text-xs font-bold tabular-nums text-[#0f1012]">
                  {viewIdx + 1} / {VIEWS.length}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveView(VIEWS[(viewIdx + 1) % VIEWS.length].id)}
                  aria-label="Next garment view"
                  className="flex h-6 w-6 items-center justify-center rounded hover:bg-zinc-100 text-[#0f1012] cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Bottom Strip: 3 Angle Thumbnails + Size/Branding + Add Custom Design to Bag */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-white px-4 py-3">
              {/* 3 Thumbnail Switchers (Front / Chest / Back) */}
              <div className="flex items-center gap-2">
                {VIEWS.map((v) => {
                  const active = v.id === activeView;
                  const countForView = layers.filter(
                    (l) => l.view === v.id && l.visible
                  ).length;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setActiveView(v.id)}
                      className={`relative flex h-12 w-12 flex-col items-center justify-center rounded-lg border p-1 transition-colors cursor-pointer ${
                        active
                          ? 'border-[#e11d24] bg-[#e11d24]/5'
                          : 'border-zinc-200 bg-[#fafaf9] hover:border-zinc-400'
                      }`}
                    >
                      {cutoutUrl && (
                        <img
                          src={cutoutUrl}
                          alt={v.label}
                          referrerPolicy="no-referrer"
                          style={{
                            transform:
                              v.id === 'chest'
                                ? 'scale(1.35)'
                                : v.id === 'back'
                                ? 'scaleX(-1)'
                                : 'none',
                          }}
                          className="h-8 w-8 object-contain"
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
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <select
                  aria-label="Select garment size in inches"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="h-9 rounded-lg border border-zinc-300 bg-white px-2.5 text-xs font-bold text-[#0f1012] cursor-pointer"
                >
                  {SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s} ({GARMENT_CHEST_INCHES[s] ?? '40"'} Chest)
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Select branding method"
                  value={brandingMethod}
                  onChange={(e) => setBrandingMethod(e.target.value)}
                  className="h-9 rounded-lg border border-zinc-300 bg-white px-2.5 text-xs font-semibold text-[#0f1012] cursor-pointer"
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
                    className="flex h-full w-8 items-center justify-center text-zinc-700 hover:text-[#0f1012] cursor-pointer"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-7 text-center text-xs font-bold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="flex h-full w-8 items-center justify-center text-zinc-700 hover:text-[#0f1012] cursor-pointer"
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
                      <span>
                        Save ({billableInches}" DTF) · ${Number((unitPrice * quantity).toFixed(2))}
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
