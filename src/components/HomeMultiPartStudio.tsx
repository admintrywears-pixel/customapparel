import {
  AlignCenterHorizontal,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileImage,
  FlipHorizontal,
  ImagePlus,
  Minus,
  Palette,
  Plus,
  Redo2,
  RotateCcw,
  Shapes,
  ShoppingBag,
  Shuffle,
  Trash2,
  Type,
  Undo2,
  Upload,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CLIP_ART_LIBRARY,
  ClipArtCategory,
  PLACEMENT_PRESETS,
  STUDIO_PALETTE,
  STUDIO_PRODUCTS,
  StudioOverlay,
  StudioProductId,
  StudioViewId,
  getDefaultPartColors,
  getStudioProduct,
  makeCustomBagSwatch,
} from '../data/customizerStudio';
import { ApparelProduct, SwatchColor } from '../data/catalog';
import {
  OverlayBoundingBox,
  STAGE_PX,
  exportAllViewsProofSheet,
  exportViewPngDataUrl,
  hitTestGarmentPart,
  renderStudioView,
} from '../utils/multiPartRenderer';
import { MIN_PRINT_INCHES } from '../utils/garmentScale';
import {
  calculateBulkQuote,
  formatCurrency,
  formatUnitPrice,
  parseMoqNumber,
} from '../utils/pricingEngine';

const DTF_RATE_PER_INCH = 3; // Exact same rate as ProductCustomizerModal ($3/inch DTF)
const DEFAULT_PRINT_INCHES = 4;

interface StudioScaleSpec {
  garmentLabel: string;
  sizeNote: string;
  stageWidthInches: number;
  maxPrintInches: number;
  quickPresets: number[];
}

function getStudioScaleSpec(productId: StudioProductId, viewId: StudioViewId): StudioScaleSpec {
  if (productId === 'varsity') {
    if (viewId === 'left' || viewId === 'right') {
      return {
        garmentLabel: 'Varsity Jacket · Sleeve',
        sizeNote: '~27" tall flat-lay',
        stageWidthInches: 26,
        maxPrintInches: 8,
        quickPresets: [1, 2, 3, 4, 6, 8],
      };
    }
    return {
      garmentLabel: 'Varsity Jacket',
      sizeNote: '~27" tall flat-lay',
      stageWidthInches: 31.6,
      maxPrintInches: 12,
      quickPresets: [1, 2, 4, 6, 8, 12],
    };
  }
  if (productId === 'oversized-tee') {
    return {
      garmentLabel: 'Oversized Tee',
      sizeNote: '~29" tall flat-lay',
      stageWidthInches: 28,
      maxPrintInches: 14,
      quickPresets: [1, 2, 4, 6, 10, 14],
    };
  }
  return {
    garmentLabel: 'Crewneck Sweatshirt',
    sizeNote: '~27" tall flat-lay',
    stageWidthInches: 31.8,
    maxPrintInches: 14,
    quickPresets: [1, 2, 4, 6, 10, 14],
  };
}

function scaleToPrintInches(
  scale: number,
  productId: StudioProductId,
  viewId: StudioViewId
): number {
  const spec = getStudioScaleSpec(productId, viewId);
  const raw = Math.round(scale * spec.stageWidthInches * 2) / 2;
  return Math.max(MIN_PRINT_INCHES, Math.min(spec.maxPrintInches, raw));
}

function printInchesToScale(
  inches: number,
  productId: StudioProductId,
  viewId: StudioViewId
): number {
  const spec = getStudioScaleSpec(productId, viewId);
  const clamped = Math.max(MIN_PRINT_INCHES, Math.min(spec.maxPrintInches, inches));
  return Math.max(0.04, Math.min(0.75, clamped / spec.stageWidthInches));
}

type StudioTab = 'colors' | 'logo' | 'clipart' | 'text';

interface StudioSnapshot {
  partColors: Record<string, string>;
  overlays: StudioOverlay[];
}

interface HomeMultiPartStudioProps {
  onAddCustomToBag: (payload: {
    item: ApparelProduct;
    color: SwatchColor;
    size: string;
    brandingMethod: string;
    quantity: number;
    dtfCost: number;
    customPreviewUrl: string;
    customSummary: string;
  }) => void;
  isUnlocked?: boolean;
  onRequestSignup?: () => void;
}

const FONT_OPTIONS: Array<{ id: 'Outfit' | 'Plus Jakarta Sans' | 'Impact'; label: string }> = [
  { id: 'Outfit', label: 'Varsity Sans' },
  { id: 'Plus Jakarta Sans', label: 'Clean Modern' },
  { id: 'Impact', label: 'Block Athletic' },
];

const CLIP_CATEGORIES: Array<{ id: 'all' | ClipArtCategory; label: string }> = [
  { id: 'all', label: 'All (24)' },
  { id: 'varsity', label: 'Varsity' },
  { id: 'sports', label: 'Sports' },
  { id: 'mascots', label: 'Mascots' },
  { id: 'badges', label: 'Badges' },
];

function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function pointInRotatedBox(px: number, py: number, box: OverlayBoundingBox): boolean {
  const dx = px - box.cx;
  const dy = py - box.cy;
  const rad = (-box.rotation * Math.PI) / 180;
  const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
  const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
  return Math.abs(lx) <= box.w / 2 + 8 && Math.abs(ly) <= box.h / 2 + 8;
}

function pointOnResizeHandle(px: number, py: number, box: OverlayBoundingBox): boolean {
  const rad = (box.rotation * Math.PI) / 180;
  const hxLocal = box.w / 2 + 4;
  const hyLocal = box.h / 2 + 4;
  const hx = box.cx + hxLocal * Math.cos(rad) - hyLocal * Math.sin(rad);
  const hy = box.cy + hxLocal * Math.sin(rad) + hyLocal * Math.cos(rad);
  return Math.hypot(px - hx, py - hy) <= 18;
}

export function HomeMultiPartStudio({
  onAddCustomToBag,
  isUnlocked = false,
  onRequestSignup,
}: HomeMultiPartStudioProps) {
  const [productId, setProductId] = useState<StudioProductId>('varsity');
  const product = useMemo(() => getStudioProduct(productId), [productId]);

  const [viewId, setViewId] = useState<StudioViewId>('front');
  const activeView = useMemo(
    () => product.views.find((v) => v.id === viewId) ?? product.views[0],
    [product, viewId]
  );

  // Per-product saved state so switching products preserves user designs!
  const [partColorsByProduct, setPartColorsByProduct] = useState<
    Record<StudioProductId, Record<string, string>>
  >(() => ({
    varsity: getDefaultPartColors(getStudioProduct('varsity')),
    'oversized-tee': getDefaultPartColors(getStudioProduct('oversized-tee')),
    sweatshirt: getDefaultPartColors(getStudioProduct('sweatshirt')),
  }));

  const [overlaysByProduct, setOverlaysByProduct] = useState<
    Record<StudioProductId, StudioOverlay[]>
  >({
    varsity: [],
    'oversized-tee': [],
    sweatshirt: [],
  });

  const [historyByProduct, setHistoryByProduct] = useState<
    Record<StudioProductId, { stack: StudioSnapshot[]; index: number }>
  >(() => ({
    varsity: {
      stack: [{ partColors: getDefaultPartColors(getStudioProduct('varsity')), overlays: [] }],
      index: 0,
    },
    'oversized-tee': {
      stack: [{ partColors: getDefaultPartColors(getStudioProduct('oversized-tee')), overlays: [] }],
      index: 0,
    },
    sweatshirt: {
      stack: [{ partColors: getDefaultPartColors(getStudioProduct('sweatshirt')), overlays: [] }],
      index: 0,
    },
  }));

  const partColors = partColorsByProduct[productId];
  const overlays = overlaysByProduct[productId];
  const history = historyByProduct[productId];

  const [activeTab, setActiveTab] = useState<StudioTab>('colors');
  const [selectedPartId, setSelectedPartId] = useState<string>('body');
  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);
  const [syncSleeves, setSyncSleeves] = useState<boolean>(true);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const [clipCategory, setClipCategory] = useState<'all' | ClipArtCategory>('all');
  const [clipFillColor, setClipFillColor] = useState<string>('#d8a93c');
  const [clipStrokeColor, setClipStrokeColor] = useState<string>('#0f1012');
  const [textDraft, setTextDraft] = useState<string>('TEAM');
  const [textDraftColor, setTextDraftColor] = useState<string>('#ffffff');
  const [textDraftStroke, setTextDraftStroke] = useState<string>('#0f1012');
  const [textDraftFont, setTextDraftFont] = useState<'Outfit' | 'Plus Jakarta Sans' | 'Impact'>('Outfit');
  const [textDraftCurve, setTextDraftCurve] = useState<number>(28);
  const [isDraggingOverlay, setIsDraggingOverlay] = useState<boolean>(false);
  const [isDragOverUpload, setIsDragOverUpload] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const [selectedSize, setSelectedSize] = useState<string>('L');
  const [quantity, setQuantity] = useState<number>(() => parseMoqNumber(getStudioProduct('varsity').moq));
  const [draftInches, setDraftInches] = useState<number>(DEFAULT_PRINT_INCHES);
  const [hexInput, setHexInput] = useState<string>('#182644');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boxesRef = useRef<OverlayBoundingBox[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragStateRef = useRef<{
    mode: 'move' | 'resize';
    overlayId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origScale: number;
    origDist: number;
  } | null>(null);

  const selectedOverlay = useMemo(
    () => overlays.find((o) => o.id === selectedOverlayId && o.viewId === activeView.id) ?? null,
    [overlays, selectedOverlayId, activeView.id]
  );

  const viewOverlays = useMemo(
    () => overlays.filter((o) => o.viewId === activeView.id),
    [overlays, activeView.id]
  );

  const selectedPartDef = useMemo(
    () => product.parts.find((p) => p.id === selectedPartId) ?? product.parts[0],
    [product, selectedPartId]
  );

  // Keep hex input synced with selected part's current color
  useEffect(() => {
    const col = partColors[selectedPartDef.id] ?? selectedPartDef.defaultColor;
    setHexInput(col.toUpperCase());
  }, [partColors, selectedPartDef]);

  // Reset invalid view/part when switching product
  const handleSelectProduct = useCallback((nextId: StudioProductId) => {
    const nextProd = getStudioProduct(nextId);
    setProductId(nextId);
    setViewId((prev) => (nextProd.views.some((v) => v.id === prev) ? prev : 'front'));
    setSelectedPartId((prev) => (nextProd.parts.some((p) => p.id === prev) ? prev : 'body'));
    setQuantity(parseMoqNumber(nextProd.moq));
    setSelectedOverlayId(null);
    setHoveredPartId(null);
  }, []);

  const commitSnapshot = useCallback(
    (nextColors: Record<string, string>, nextOverlays: StudioOverlay[]) => {
      setPartColorsByProduct((prev) => ({ ...prev, [productId]: nextColors }));
      setOverlaysByProduct((prev) => ({ ...prev, [productId]: nextOverlays }));
      setHistoryByProduct((prev) => {
        const cur = prev[productId];
        const trimmed = cur.stack.slice(0, cur.index + 1);
        const nextStack = [
          ...trimmed,
          { partColors: { ...nextColors }, overlays: nextOverlays.map((o) => ({ ...o })) },
        ].slice(-40);
        return {
          ...prev,
          [productId]: { stack: nextStack, index: nextStack.length - 1 },
        };
      });
    },
    [productId]
  );

  const handleUndo = useCallback(() => {
    const cur = historyByProduct[productId];
    if (cur.index <= 0) return;
    const nextIdx = cur.index - 1;
    const snap = cur.stack[nextIdx];
    setPartColorsByProduct((prev) => ({ ...prev, [productId]: { ...snap.partColors } }));
    setOverlaysByProduct((prev) => ({ ...prev, [productId]: snap.overlays.map((o) => ({ ...o })) }));
    setHistoryByProduct((prev) => ({ ...prev, [productId]: { ...cur, index: nextIdx } }));
  }, [historyByProduct, productId]);

  const handleRedo = useCallback(() => {
    const cur = historyByProduct[productId];
    if (cur.index >= cur.stack.length - 1) return;
    const nextIdx = cur.index + 1;
    const snap = cur.stack[nextIdx];
    setPartColorsByProduct((prev) => ({ ...prev, [productId]: { ...snap.partColors } }));
    setOverlaysByProduct((prev) => ({ ...prev, [productId]: snap.overlays.map((o) => ({ ...o })) }));
    setHistoryByProduct((prev) => ({ ...prev, [productId]: { ...cur, index: nextIdx } }));
  }, [historyByProduct, productId]);

  // Render live canvas whenever state changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    void renderStudioView(ctx, {
      view: activeView,
      partColors,
      overlays,
      highlightedPartId: activeTab === 'colors' ? hoveredPartId : null,
      backgroundColor: null,
      showGuide: isDraggingOverlay,
      selectedOverlayId,
      showWatermark: !isUnlocked,
    }).then((boxes) => {
      if (!cancelled) {
        boxesRef.current = boxes;
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeView, partColors, overlays, hoveredPartId, activeTab, isDraggingOverlay, selectedOverlayId, isUnlocked]);

  // Color update helper (supports Sync Both Sleeves on Varsity!)
  const applyPartColor = useCallback(
    (partId: string, hex: string, recordHistory = true) => {
      const normalized = hex.startsWith('#') ? hex : `#${hex}`;
      if (!/^#[0-9a-fA-F]{6}$/.test(normalized)) return;

      const next = { ...partColors, [partId]: normalized };
      if (productId === 'varsity' && syncSleeves && (partId === 'left_sleeve' || partId === 'right_sleeve')) {
        next.left_sleeve = normalized;
        next.right_sleeve = normalized;
      }
      if (recordHistory) {
        commitSnapshot(next, overlays);
      } else {
        setPartColorsByProduct((prev) => ({ ...prev, [productId]: next }));
      }
    },
    [partColors, productId, syncSleeves, overlays, commitSnapshot]
  );

  const handleApplyPreset = useCallback(
    (presetColors: Record<string, string>) => {
      commitSnapshot({ ...partColors, ...presetColors }, overlays);
    },
    [partColors, overlays, commitSnapshot]
  );

  const handleRandomizeColors = useCallback(() => {
    const pick = () => STUDIO_PALETTE[Math.floor(Math.random() * STUDIO_PALETTE.length)].hex;
    const next: Record<string, string> = { ...partColors };
    for (const part of product.parts) {
      next[part.id] = pick();
    }
    if (productId === 'varsity' && syncSleeves) {
      next.right_sleeve = next.left_sleeve;
    }
    commitSnapshot(next, overlays);
  }, [partColors, product.parts, productId, syncSleeves, overlays, commitSnapshot]);

  const handleResetDesign = useCallback(() => {
    const nextColors = getDefaultPartColors(product);
    commitSnapshot(nextColors, []);
    setSelectedOverlayId(null);
  }, [product, commitSnapshot]);

  // Overlay helpers
  const updateOverlay = useCallback(
    (id: string, patch: Partial<StudioOverlay>, recordHistory = true) => {
      const next = overlays.map((o) => (o.id === id ? { ...o, ...patch } : o));
      if (recordHistory) {
        commitSnapshot(partColors, next);
      } else {
        setOverlaysByProduct((prev) => ({ ...prev, [productId]: next }));
      }
    },
    [overlays, partColors, productId, commitSnapshot]
  );

  const handleAddLogoFile = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result);
        const probe = new Image();
        probe.onload = () => {
          const aspect = probe.width / Math.max(1, probe.height);
          const preset = PLACEMENT_PRESETS[productId][activeView.id][0];
          const newOv: StudioOverlay = {
            id: `ov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            viewId: activeView.id,
            kind: 'logo',
            label: file.name.replace(/\.[^.]+$/, '').slice(0, 18) || 'Custom Logo',
            visible: true,
            x: preset?.x ?? 0.5,
            y: preset?.y ?? 0.36,
            scale: printInchesToScale(
              Math.min(getStudioScaleSpec(productId, activeView.id).maxPrintInches, draftInches),
              productId,
              activeView.id
            ),
            rotation: 0,
            opacity: 1,
            imageUrl: dataUrl,
            aspectRatio: aspect,
            removeWhiteBg: file.type === 'image/jpeg',
          };
          const next = [...overlays, newOv];
          commitSnapshot(partColors, next);
          setSelectedOverlayId(newOv.id);
          setActiveTab('logo');
        };
        probe.src = dataUrl;
      };
      reader.readAsDataURL(file);
    },
    [productId, activeView.id, draftInches, overlays, partColors, commitSnapshot]
  );

  const handleAddClipArt = useCallback(
    (clipId: string, name: string) => {
      const preset = PLACEMENT_PRESETS[productId][activeView.id][0];
      const newOv: StudioOverlay = {
        id: `ov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        viewId: activeView.id,
        kind: 'clipart',
        label: name,
        visible: true,
        x: preset?.x ?? 0.5,
        y: preset?.y ?? 0.36,
        scale: printInchesToScale(
          Math.min(getStudioScaleSpec(productId, activeView.id).maxPrintInches, draftInches),
          productId,
          activeView.id
        ),
        rotation: 0,
        opacity: 1,
        clipArtId: clipId,
        fillColor: clipFillColor,
        strokeColor: clipStrokeColor,
      };
      const next = [...overlays, newOv];
      commitSnapshot(partColors, next);
      setSelectedOverlayId(newOv.id);
    },
    [productId, activeView.id, draftInches, overlays, partColors, clipFillColor, clipStrokeColor, commitSnapshot]
  );

  const handleAddText = useCallback(
    (override?: { text: string; curve: number; scale: number; y: number; font?: 'Outfit' | 'Plus Jakarta Sans' | 'Impact' }) => {
      const str = (override?.text ?? textDraft).trim() || 'CUSTOM';
      const newOv: StudioOverlay = {
        id: `ov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        viewId: activeView.id,
        kind: 'text',
        label: str.slice(0, 18),
        visible: true,
        x: 0.5,
        y: override?.y ?? (activeView.id === 'back' ? 0.3 : 0.34),
        scale:
          override?.scale ??
          printInchesToScale(
            Math.min(getStudioScaleSpec(productId, activeView.id).maxPrintInches, draftInches),
            productId,
            activeView.id
          ),
        rotation: 0,
        opacity: 1,
        text: str,
        fontFamily: override?.font ?? textDraftFont,
        textColor: textDraftColor,
        textStrokeColor: textDraftStroke,
        textStrokeWidth: 3,
        letterSpacing: 3,
        curveAmount: override?.curve ?? textDraftCurve,
        uppercase: true,
      };
      const next = [...overlays, newOv];
      commitSnapshot(partColors, next);
      setSelectedOverlayId(newOv.id);
    },
    [textDraft, productId, activeView.id, draftInches, textDraftFont, textDraftColor, textDraftStroke, textDraftCurve, overlays, partColors, commitSnapshot]
  );

  const handleDuplicateOverlay = useCallback(
    (id: string) => {
      const orig = overlays.find((o) => o.id === id);
      if (!orig) return;
      const copy: StudioOverlay = {
        ...orig,
        id: `ov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        x: Math.min(0.84, orig.x + 0.05),
        y: Math.min(0.84, orig.y + 0.05),
        label: `${orig.label} copy`,
      };
      const next = [...overlays, copy];
      commitSnapshot(partColors, next);
      setSelectedOverlayId(copy.id);
    },
    [overlays, partColors, commitSnapshot]
  );

  const handleDeleteOverlay = useCallback(
    (id: string) => {
      const next = overlays.filter((o) => o.id !== id);
      commitSnapshot(partColors, next);
      if (selectedOverlayId === id) setSelectedOverlayId(null);
    },
    [overlays, partColors, selectedOverlayId, commitSnapshot]
  );

  const handleReorderOverlay = useCallback(
    (id: string, dir: 'up' | 'down') => {
      const idx = overlays.findIndex((o) => o.id === id);
      if (idx < 0) return;
      const targetIdx = dir === 'up' ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= overlays.length) return;
      const next = [...overlays];
      [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
      commitSnapshot(partColors, next);
    },
    [overlays, partColors, commitSnapshot]
  );

  // Canvas pointer handling (Select, Drag, Resize, Snap-to-Center, OR Click Garment Part!)
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * STAGE_PX;
    const py = ((e.clientY - rect.top) / rect.height) * STAGE_PX;
    return { px, py, nx: px / STAGE_PX, ny: py / STAGE_PX };
  };

  const handleCanvasPointerDown = async (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { px, py, nx, ny } = getCanvasPoint(e);
    const boxes = boxesRef.current;

    // 1) Check resize handle of currently selected overlay first
    if (selectedOverlayId) {
      const selBox = boxes.find((b) => b.id === selectedOverlayId);
      const selOv = overlays.find((o) => o.id === selectedOverlayId);
      if (selBox && selOv && pointOnResizeHandle(px, py, selBox)) {
        e.currentTarget.setPointerCapture(e.pointerId);
        dragStateRef.current = {
          mode: 'resize',
          overlayId: selOv.id,
          startX: px,
          startY: py,
          origX: selOv.x,
          origY: selOv.y,
          origScale: selOv.scale,
          origDist: Math.max(12, Math.hypot(px - selBox.cx, py - selBox.cy)),
        };
        setIsDraggingOverlay(true);
        return;
      }
    }

    // 2) Check overlay hit from top-most to bottom-most
    for (let i = boxes.length - 1; i >= 0; i--) {
      if (pointInRotatedBox(px, py, boxes[i])) {
        const ov = overlays.find((o) => o.id === boxes[i].id);
        if (!ov) continue;
        setSelectedOverlayId(ov.id);
        setActiveTab(ov.kind === 'clipart' ? 'clipart' : ov.kind);
        e.currentTarget.setPointerCapture(e.pointerId);
        dragStateRef.current = {
          mode: 'move',
          overlayId: ov.id,
          startX: px,
          startY: py,
          origX: ov.x,
          origY: ov.y,
          origScale: ov.scale,
          origDist: 1,
        };
        setIsDraggingOverlay(true);
        return;
      }
    }

    // 3) Nothing on overlay hit -> clear selection & hit-test garment part directly!
    setSelectedOverlayId(null);
    const hitPart = await hitTestGarmentPart(activeView, nx, ny);
    if (hitPart) {
      setSelectedPartId(hitPart);
      setActiveTab('colors');
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    const { px, py } = getCanvasPoint(e);

    if (drag.mode === 'move') {
      let nextX = drag.origX + (px - drag.startX) / STAGE_PX;
      const nextY = Math.max(0.08, Math.min(0.92, drag.origY + (py - drag.startY) / STAGE_PX));
      // Gentle center X magnetic snap!
      if (Math.abs(nextX - 0.5) < 0.018) nextX = 0.5;
      nextX = Math.max(0.08, Math.min(0.92, nextX));
      updateOverlay(drag.overlayId, { x: nextX, y: nextY }, false);
    } else {
      const box = boxesRef.current.find((b) => b.id === drag.overlayId);
      if (!box) return;
      const dist = Math.max(12, Math.hypot(px - box.cx, py - box.cy));
      const nextScale = Math.max(0.06, Math.min(0.75, drag.origScale * (dist / drag.origDist)));
      updateOverlay(drag.overlayId, { scale: nextScale }, false);
    }
  };

  const handleCanvasPointerUp = () => {
    if (!dragStateRef.current) return;
    dragStateRef.current = null;
    setIsDraggingOverlay(false);
    commitSnapshot(partColors, overlays);
  };

  // Exports & Add to Bag
  const handleDownloadCurrentPng = async () => {
    setIsExporting(true);
    try {
      const url = await exportViewPngDataUrl(
        activeView,
        partColors,
        overlays,
        '#f3f2f0',
        !isUnlocked
      );
      downloadDataUrl(url, `${product.id}-${activeView.id}-custom.png`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadProofSheet = async () => {
    setIsExporting(true);
    try {
      const url = await exportAllViewsProofSheet(product, partColors, overlays, !isUnlocked);
      downloadDataUrl(url, `${product.id}-all-views-proof.png`);
    } finally {
      setIsExporting(false);
    }
  };

  // Live DTF Inches & Pricing Computation (exact match to ProductCustomizerModal: $3/inch!)
  const scaleSpec = useMemo(
    () => getStudioScaleSpec(productId, activeView.id),
    [productId, activeView.id]
  );

  // Sync draftInches when selecting an overlay or switching view
  useEffect(() => {
    if (selectedOverlay) {
      setDraftInches(scaleToPrintInches(selectedOverlay.scale, productId, selectedOverlay.viewId));
    } else if (draftInches > scaleSpec.maxPrintInches) {
      setDraftInches(scaleSpec.maxPrintInches);
    }
  }, [selectedOverlay?.id, selectedOverlay?.scale, selectedOverlay?.viewId, productId, scaleSpec.maxPrintInches]);

  const clampInches = useCallback(
    (val: number) => {
      const snapped = Math.round(val * 2) / 2;
      return Math.max(MIN_PRINT_INCHES, Math.min(scaleSpec.maxPrintInches, snapped));
    },
    [scaleSpec.maxPrintInches]
  );

  const visibleOverlays = useMemo(() => overlays.filter((o) => o.visible), [overlays]);
  const decoratedViewCount = new Set(visibleOverlays.map((o) => o.viewId)).size;

  const activePrintInches = selectedOverlay
    ? scaleToPrintInches(selectedOverlay.scale, productId, selectedOverlay.viewId)
    : clampInches(draftInches);

  const totalAppliedInches = useMemo(
    () =>
      visibleOverlays.reduce(
        (sum, ov) => sum + scaleToPrintInches(ov.scale, productId, ov.viewId),
        0
      ),
    [visibleOverlays, productId]
  );

  const billableInches = Number(totalAppliedInches.toFixed(1));
  const dtfExtraCost = Number((billableInches * DTF_RATE_PER_INCH).toFixed(2));
  const dtfTotalCost = Number((dtfExtraCost * quantity).toFixed(2));

  const bulkQuote = useMemo(
    () => calculateBulkQuote(product.bagProduct, quantity),
    [product.bagProduct, quantity]
  );
  const combinedUnitCost = Number((bulkQuote.unitPrice + dtfExtraCost).toFixed(2));
  const grandTotalCost = Number((bulkQuote.lineTotal + dtfTotalCost).toFixed(2));

  const handleSetInches = useCallback(
    (rawInches: number, recordHistory = true) => {
      const nextInches = clampInches(rawInches);
      setDraftInches(nextInches);
      if (selectedOverlay) {
        updateOverlay(
          selectedOverlay.id,
          { scale: printInchesToScale(nextInches, productId, selectedOverlay.viewId) },
          recordHistory
        );
      }
    },
    [clampInches, selectedOverlay, productId, updateOverlay]
  );

  const handleAddToBag = async () => {
    setIsExporting(true);
    try {
      const previewUrl = await exportViewPngDataUrl(
        product.views[0],
        partColors,
        overlays,
        '#f3f2f0',
        !isUnlocked
      );
      const colorSummary = product.parts
        .slice(0, 4)
        .map((p) => `${p.label}: ${(partColors[p.id] ?? p.defaultColor).toUpperCase()}`)
        .join(', ');
      const graphicSummary = visibleOverlays
        .map(
          (ov) =>
            `${ov.label} (${scaleToPrintInches(ov.scale, productId, ov.viewId).toFixed(1)}")`
        )
        .join(', ');
      const designSummary =
        visibleOverlays.length > 0
          ? `${colorSummary} · ${billableInches}" DTF (+${formatCurrency(dtfExtraCost)}) · ${graphicSummary}`
          : colorSummary;

      onAddCustomToBag({
        item: product.bagProduct,
        color: makeCustomBagSwatch(product, partColors),
        size: selectedSize,
        brandingMethod:
          visibleOverlays.length > 0
            ? `DTF Print ($${DTF_RATE_PER_INCH}/in)`
            : 'Custom Colorway Cut & Sew',
        quantity,
        dtfCost: dtfExtraCost,
        customPreviewUrl: previewUrl,
        customSummary: designSummary,
      });

      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1800);
    } finally {
      setIsExporting(false);
    }
  };

  const filteredClipArt = useMemo(
    () =>
      clipCategory === 'all'
        ? CLIP_ART_LIBRARY
        : CLIP_ART_LIBRARY.filter((c) => c.category === clipCategory),
    [clipCategory]
  );

  const placementPresets = PLACEMENT_PRESETS[productId][activeView.id] ?? [];

  return (
    <section
      id="custom-studio"
      aria-label="Multi-Part Custom Apparel Studio"
      className="relative w-full border-b border-black/8 bg-[#f5f4f1] px-4 py-14 sm:px-8 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Heading (clean editorial hierarchy, zero pills, zero fake labels) */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#e11d24] uppercase">
              Interactive Customizer Studio
            </p>
            <h2 className="mt-2 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.025em] text-[#0f1012] [text-wrap:balance]">
              Customize Every Panel, Your Way
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4f525a] sm:text-base">
              Pick independent colors for every garment part, switch studio angles, upload logos,
              or drop vector clip art and arched team lettering straight onto the canvas.
            </p>
          </div>

          {/* Product Switcher Segmented Control */}
          <div
            className="flex flex-wrap items-center gap-1 rounded-xl bg-[#e7e5e0] p-1"
            role="tablist"
            aria-label="Select customizable product"
          >
            {STUDIO_PRODUCTS.map((p) => {
              const active = p.id === productId;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectProduct(p.id)}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 sm:text-sm ${
                    active
                      ? 'bg-[#0f1012] text-white shadow-sm'
                      : 'text-[#3a3d45] hover:text-[#0f1012]'
                  }`}
                >
                  {p.id === 'varsity'
                    ? 'Varsity Jacket · 8 Parts'
                    : p.id === 'oversized-tee'
                    ? 'Oversized Tee'
                    : 'Sweatshirt'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Studio Workspace */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* LEFT: Live Multi-Part Interactive Canvas Stage */}
          <div className="flex flex-col lg:col-span-7">
            <div className="relative flex flex-1 flex-col overflow-hidden rounded-2xl border border-black/10 bg-[#eceae6]">
              {/* Stage Top Toolbar: View Angles + Undo/Redo/Reset/Download */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/8 bg-white/80 px-4 py-3 backdrop-blur-sm">
                <div className="flex items-center gap-1 rounded-lg bg-[#efeeec] p-0.5">
                  {product.views.map((v) => {
                    const active = v.id === activeView.id;
                    const countOnView = overlays.filter((o) => o.viewId === v.id).length;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setViewId(v.id);
                          setSelectedOverlayId(null);
                        }}
                        className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-white text-[#0f1012] shadow-sm'
                            : 'text-[#52555d] hover:text-[#0f1012]'
                        }`}
                      >
                        {v.label}
                        {countOnView > 0 ? ` (${countOnView})` : ''}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={history.index <= 0}
                    title="Undo"
                    aria-label="Undo"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-black/10 bg-white text-[#0f1012] transition-colors hover:bg-[#f5f4f1] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleRedo}
                    disabled={history.index >= history.stack.length - 1}
                    title="Redo"
                    aria-label="Redo"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-black/10 bg-white text-[#0f1012] transition-colors hover:bg-[#f5f4f1] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Redo2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetDesign}
                    title="Reset design"
                    aria-label="Reset design"
                    className="flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-black/10 bg-white px-2.5 text-xs font-semibold text-[#0f1012] transition-colors hover:bg-[#f5f4f1]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadCurrentPng}
                    disabled={isExporting}
                    title="Download PNG"
                    className="flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#0f1012] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#24262b] disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>PNG</span>
                  </button>
                </div>
              </div>

              {/* Studio Cyclorama Canvas Area */}
              <div
                className="relative flex flex-1 items-center justify-center p-4 sm:p-6"
                style={{
                  background:
                    'radial-gradient(circle at 50% 44%, #f8f7f5 0%, #eae8e3 64%, #dedbd4 100%)',
                }}
              >
                <canvas
                  ref={canvasRef}
                  width={STAGE_PX}
                  height={STAGE_PX}
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  onPointerCancel={handleCanvasPointerUp}
                  aria-label={`${product.name} ${activeView.label} view interactive customizer canvas`}
                  className="aspect-square w-full max-w-[580px] touch-none select-none cursor-crosshair"
                />

                {/* Quiet bottom-center canvas tip */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#52555d] text-center">
                  <span className="pointer-events-none whitespace-nowrap">
                    {selectedOverlay
                      ? 'Drag to move · Pull corner dot to resize'
                      : 'Click any garment part to color it'}
                  </span>
                  {!isUnlocked && onRequestSignup && (
                    <button
                      type="button"
                      onClick={onRequestSignup}
                      className="cursor-pointer whitespace-nowrap font-semibold text-[#e11d24] hover:underline"
                    >
                      · Free Sign Up to remove watermark
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Pro Colorway Preset Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/8 bg-white px-4 py-3">
                <span className="text-xs font-semibold text-[#52555d]">Quick palettes</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {product.presets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyPreset(preset.colors)}
                      className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-black/10 bg-[#f8f7f5] px-2.5 py-1.5 text-xs font-medium text-[#0f1012] transition-colors hover:border-[#0f1012]/40 hover:bg-white"
                    >
                      <span className="flex items-center -space-x-1">
                        {preset.swatches.map((hex, i) => (
                          <span
                            key={`${preset.id}-${i}`}
                            className="h-3 w-3 rounded-full border border-black/20"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                      <span>{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Clean Multi-Part Control Studio Panel */}
          <div className="flex flex-col lg:col-span-5">
            <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-black/10 bg-white">
              {/* 4 Mode Tabs */}
              <div className="grid grid-cols-4 border-b border-black/8 bg-[#faf9f7]">
                {(
                  [
                    { id: 'colors', label: 'Colors', icon: Palette },
                    { id: 'logo', label: 'Logo', icon: ImagePlus },
                    { id: 'clipart', label: 'Clip Art', icon: Shapes },
                    { id: 'text', label: 'Text', icon: Type },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap shrink-0 border-b-2 px-2 py-3.5 text-xs font-semibold transition-colors sm:text-[13px] ${
                        active
                          ? 'border-[#e11d24] bg-white text-[#0f1012]'
                          : 'border-transparent text-[#5c5f68] hover:text-[#0f1012]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Scrollable Panel Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                {/* TAB 1: MULTI-PART COLORS */}
                {activeTab === 'colors' && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-base font-bold text-[#0f1012]">
                          Garment Parts ({product.parts.length})
                        </h3>
                        <p className="text-xs text-[#646770]">
                          Select any panel below to change its color
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleRandomizeColors}
                        className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-black/10 px-2.5 py-1.5 text-xs font-semibold text-[#0f1012] transition-colors hover:bg-[#f5f4f1]"
                      >
                        <Shuffle className="h-3.5 w-3.5" />
                        <span>Shuffle</span>
                      </button>
                    </div>

                    {productId === 'varsity' && (
                      <label className="flex cursor-pointer items-center justify-between rounded-lg bg-[#f6f5f2] px-3.5 py-2.5 text-xs font-medium text-[#2c2f36]">
                        <span>Keep left &amp; right sleeves matched</span>
                        <input
                          type="checkbox"
                          checked={syncSleeves}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setSyncSleeves(checked);
                            if (checked && partColors.left_sleeve) {
                              commitSnapshot(
                                { ...partColors, right_sleeve: partColors.left_sleeve },
                                overlays
                              );
                            }
                          }}
                          className="h-4 w-4 accent-[#e11d24]"
                        />
                      </label>
                    )}

                    {/* Part Selector List */}
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {product.parts.map((part) => {
                        const active = part.id === selectedPartDef.id;
                        const colorHex = partColors[part.id] ?? part.defaultColor;
                        const availableOnView = activeView.parts.includes(part.id);
                        return (
                          <button
                            key={part.id}
                            type="button"
                            onClick={() => setSelectedPartId(part.id)}
                            onMouseEnter={() => setHoveredPartId(part.id)}
                            onMouseLeave={() => setHoveredPartId(null)}
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
                              active
                                ? 'border-[#0f1012] bg-[#f8f7f5] shadow-sm'
                                : 'border-black/8 bg-white hover:border-black/25'
                            }`}
                          >
                            <span
                              className="h-7 w-7 shrink-0 rounded-full border border-black/20 shadow-inner"
                              style={{ backgroundColor: colorHex }}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-semibold text-[#0f1012]">
                                {part.label}
                              </div>
                              <div className="truncate text-[11px] text-[#6b6e78]">
                                {availableOnView ? part.materialNote : 'Hidden on this view'}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Part Color Picker + Curated Swatches */}
                    <div className="border-t border-black/8 pt-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#0f1012]">
                          Color for {selectedPartDef.label}
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="relative flex h-8 w-8 cursor-pointer overflow-hidden rounded-lg border border-black/20">
                            <input
                              type="color"
                              aria-label={`Custom color picker for ${selectedPartDef.label}`}
                              value={partColors[selectedPartDef.id] ?? selectedPartDef.defaultColor}
                              onChange={(e) =>
                                applyPartColor(selectedPartDef.id, e.target.value, false)
                              }
                              onBlur={(e) =>
                                applyPartColor(selectedPartDef.id, e.target.value, true)
                              }
                              className="absolute -inset-2 h-12 w-12 cursor-pointer border-0 bg-transparent p-0"
                            />
                          </label>
                          <input
                            type="text"
                            value={hexInput}
                            maxLength={7}
                            aria-label="Hex color code"
                            onChange={(e) => {
                              const val = e.target.value;
                              setHexInput(val);
                              if (/^#?[0-9a-fA-F]{6}$/.test(val.trim())) {
                                applyPartColor(selectedPartDef.id, val.trim(), true);
                              }
                            }}
                            className="w-[82px] rounded-lg border border-black/15 px-2 py-1.5 font-mono text-xs font-semibold text-[#0f1012] uppercase tabular-nums focus:border-[#0f1012] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-7 gap-2 sm:grid-cols-8">
                        {STUDIO_PALETTE.map((swatch) => {
                          const currentHex = (
                            partColors[selectedPartDef.id] ?? selectedPartDef.defaultColor
                          ).toLowerCase();
                          const isSelected = currentHex === swatch.hex.toLowerCase();
                          return (
                            <button
                              key={swatch.hex}
                              type="button"
                              title={swatch.name}
                              aria-label={`${swatch.name} (${swatch.hex})`}
                              onClick={() => applyPartColor(selectedPartDef.id, swatch.hex, true)}
                              className={`relative flex h-8 w-full cursor-pointer items-center justify-center rounded-lg border transition-transform hover:scale-105 ${
                                isSelected
                                  ? 'border-[#e11d24] ring-2 ring-[#e11d24]/30'
                                  : 'border-black/15'
                              }`}
                              style={{ backgroundColor: swatch.hex }}
                            >
                              {isSelected && (
                                <Check
                                  className={`h-3.5 w-3.5 ${
                                    ['#ffffff', '#f7f7f4', '#efe8d8', '#b4b8be', '#d8a93c'].includes(
                                      swatch.hex.toLowerCase()
                                    )
                                      ? 'text-[#0f1012]'
                                      : 'text-white'
                                  }`}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: LOGO UPLOAD */}
                {activeTab === 'logo' && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#0f1012]">
                        Upload Custom Logo
                      </h3>
                      <p className="text-xs text-[#646770]">
                        Adds directly to the active <strong className="font-semibold text-[#0f1012]">{activeView.label}</strong> view
                      </p>
                    </div>

                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragOverUpload(true);
                      }}
                      onDragLeave={() => setIsDragOverUpload(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragOverUpload(false);
                        handleAddLogoFile(e.dataTransfer.files?.[0]);
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-5 py-8 text-center transition-colors ${
                        isDragOverUpload
                          ? 'border-[#e11d24] bg-[#fff5f5]'
                          : 'border-black/20 bg-[#faf9f7] hover:border-[#0f1012]/40'
                      }`}
                    >
                      <Upload className="h-6 w-6 text-[#0f1012]" />
                      <p className="mt-2.5 text-sm font-semibold text-[#0f1012]">
                        Click to Upload Logo ({activePrintInches.toFixed(1)}" · +${Number((activePrintInches * DTF_RATE_PER_INCH).toFixed(2))})
                      </p>
                      <p className="mt-1 text-xs text-[#6b6e78]">
                        PNG, SVG, JPG or WEBP · Transparent PNG recommended
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          handleAddLogoFile(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </div>

                    {/* Smart Placement Presets for selected logo or next drop */}
                    {placementPresets.length > 0 && (
                      <div>
                        <span className="text-xs font-semibold text-[#0f1012]">
                          Quick placement ({activeView.label})
                        </span>
                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                          {placementPresets.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              disabled={!selectedOverlay}
                              onClick={() => {
                                if (!selectedOverlay) return;
                                updateOverlay(selectedOverlay.id, {
                                  x: preset.x,
                                  y: preset.y,
                                  scale: preset.scale,
                                });
                              }}
                              className="cursor-pointer whitespace-nowrap rounded-lg border border-black/10 bg-[#faf9f7] px-3 py-2 text-xs font-semibold text-[#0f1012] transition-colors hover:border-[#0f1012]/40 disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* White Background Remover toggle for active logo */}
                    {selectedOverlay && selectedOverlay.kind === 'logo' && (
                      <label className="flex cursor-pointer items-center justify-between rounded-lg bg-[#f6f5f2] px-3.5 py-2.5 text-xs font-medium text-[#2c2f36]">
                        <span>Auto-remove white background</span>
                        <input
                          type="checkbox"
                          checked={Boolean(selectedOverlay.removeWhiteBg)}
                          onChange={(e) =>
                            updateOverlay(selectedOverlay.id, { removeWhiteBg: e.target.checked })
                          }
                          className="h-4 w-4 accent-[#e11d24]"
                        />
                      </label>
                    )}
                  </div>
                )}

                {/* TAB 3: VECTOR CLIP ART */}
                {activeTab === 'clipart' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#0f1012]">
                        Emblems &amp; Clip Art
                      </h3>
                      <p className="text-xs text-[#646770]">
                        Click any crisp vector patch to place it on <strong className="font-semibold text-[#0f1012]">{activeView.label}</strong>
                      </p>
                    </div>

                    {/* Fill & Outline color selectors */}
                    <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[#f6f5f2] px-3.5 py-2.5">
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0f1012]">
                        <span>Fill</span>
                        <input
                          type="color"
                          value={selectedOverlay?.kind === 'clipart' ? selectedOverlay.fillColor ?? clipFillColor : clipFillColor}
                          onChange={(e) => {
                            const v = e.target.value;
                            setClipFillColor(v);
                            if (selectedOverlay?.kind === 'clipart') {
                              updateOverlay(selectedOverlay.id, { fillColor: v }, false);
                            }
                          }}
                          className="h-7 w-7 cursor-pointer rounded border border-black/20 bg-transparent p-0"
                        />
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0f1012]">
                        <span>Outline</span>
                        <input
                          type="color"
                          value={selectedOverlay?.kind === 'clipart' ? selectedOverlay.strokeColor ?? clipStrokeColor : clipStrokeColor}
                          onChange={(e) => {
                            const v = e.target.value;
                            setClipStrokeColor(v);
                            if (selectedOverlay?.kind === 'clipart') {
                              updateOverlay(selectedOverlay.id, { strokeColor: v }, false);
                            }
                          }}
                          className="h-7 w-7 cursor-pointer rounded border border-black/20 bg-transparent p-0"
                        />
                      </label>
                    </div>

                    {/* Category Filter */}
                    <div className="flex flex-wrap items-center gap-1">
                      {CLIP_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setClipCategory(cat.id)}
                          className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                            clipCategory === cat.id
                              ? 'bg-[#0f1012] text-white'
                              : 'bg-[#f1f0ec] text-[#4a4d55] hover:text-[#0f1012]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    {/* Vector Grid */}
                    <div className="grid grid-cols-4 gap-2">
                      {filteredClipArt.map((item) => {
                        const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" class="h-full w-full">${item.svgBody(
                          clipFillColor,
                          clipStrokeColor
                        )}</svg>`;
                        const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleAddClipArt(item.id, item.name)}
                            className="group flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-black/8 bg-[#faf9f7] p-2.5 transition-all hover:border-[#0f1012] hover:bg-white"
                          >
                            <img
                              src={src}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="h-10 w-10 object-contain transition-transform duration-150 group-hover:scale-110"
                            />
                            <span className="w-full truncate text-center text-[10px] font-medium text-[#555861]">
                              {item.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* TAB 4: CUSTOM TEXT & NUMBERS */}
                {activeTab === 'text' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#0f1012]">
                        Lettering &amp; Numbers
                      </h3>
                      <p className="text-xs text-[#646770]">
                        Flat or arched varsity lettering on <strong className="font-semibold text-[#0f1012]">{activeView.label}</strong>
                      </p>
                    </div>

                    <div className="space-y-3">
                      <input
                        type="text"
                        value={selectedOverlay?.kind === 'text' ? selectedOverlay.text ?? '' : textDraft}
                        onChange={(e) => {
                          const v = e.target.value;
                          setTextDraft(v);
                          if (selectedOverlay?.kind === 'text') {
                            updateOverlay(
                              selectedOverlay.id,
                              { text: v, label: v.trim().slice(0, 18) || 'Text' },
                              false
                            );
                          }
                        }}
                        placeholder="Type team name, initials, or number"
                        className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm font-semibold text-[#0f1012] focus:border-[#0f1012] focus:outline-none"
                      />

                      <div className="grid grid-cols-3 gap-1.5">
                        {FONT_OPTIONS.map((f) => {
                          const activeFont =
                            selectedOverlay?.kind === 'text'
                              ? selectedOverlay.fontFamily ?? 'Outfit'
                              : textDraftFont;
                          return (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => {
                                setTextDraftFont(f.id);
                                if (selectedOverlay?.kind === 'text') {
                                  updateOverlay(selectedOverlay.id, { fontFamily: f.id });
                                }
                              }}
                              className={`cursor-pointer whitespace-nowrap rounded-lg border px-2 py-2 text-[11px] font-semibold transition-colors ${
                                activeFont === f.id
                                  ? 'border-[#0f1012] bg-[#0f1012] text-white'
                                  : 'border-black/12 bg-[#faf9f7] text-[#3a3d45] hover:border-black/35'
                              }`}
                            >
                              {f.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[#f6f5f2] px-3.5 py-2.5">
                        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0f1012]">
                          <span>Text</span>
                          <input
                            type="color"
                            value={selectedOverlay?.kind === 'text' ? selectedOverlay.textColor ?? textDraftColor : textDraftColor}
                            onChange={(e) => {
                              const v = e.target.value;
                              setTextDraftColor(v);
                              if (selectedOverlay?.kind === 'text') {
                                updateOverlay(selectedOverlay.id, { textColor: v }, false);
                              }
                            }}
                            className="h-7 w-7 cursor-pointer rounded border border-black/20 bg-transparent p-0"
                          />
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0f1012]">
                          <span>Outline</span>
                          <input
                            type="color"
                            value={selectedOverlay?.kind === 'text' ? selectedOverlay.textStrokeColor ?? textDraftStroke : textDraftStroke}
                            onChange={(e) => {
                              const v = e.target.value;
                              setTextDraftStroke(v);
                              if (selectedOverlay?.kind === 'text') {
                                updateOverlay(selectedOverlay.id, { textStrokeColor: v }, false);
                              }
                            }}
                            className="h-7 w-7 cursor-pointer rounded border border-black/20 bg-transparent p-0"
                          />
                        </label>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium text-[#4a4d55]">
                          <span>Arch Curve</span>
                          <span className="tabular-nums">
                            {selectedOverlay?.kind === 'text'
                              ? selectedOverlay.curveAmount ?? 0
                              : textDraftCurve}
                            °
                          </span>
                        </div>
                        <input
                          type="range"
                          min={-80}
                          max={80}
                          value={
                            selectedOverlay?.kind === 'text'
                              ? selectedOverlay.curveAmount ?? 0
                              : textDraftCurve
                          }
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setTextDraftCurve(val);
                            if (selectedOverlay?.kind === 'text') {
                              updateOverlay(selectedOverlay.id, { curveAmount: val }, false);
                            }
                          }}
                          className="mt-1 w-full accent-[#e11d24]"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddText()}
                          className="flex-1 cursor-pointer whitespace-nowrap rounded-xl bg-[#0f1012] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#23252a]"
                        >
                          Add Text ({activePrintInches.toFixed(1)}" · +${Number((activePrintInches * DTF_RATE_PER_INCH).toFixed(2))})
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleAddText({
                              text: '23',
                              curve: 0,
                              scale: 0.24,
                              y: 0.48,
                              font: 'Impact',
                            })
                          }
                          className="cursor-pointer whitespace-nowrap rounded-xl border border-black/15 px-3 py-2.5 text-xs font-semibold text-[#0f1012] hover:bg-[#f5f4f1]"
                        >
                          + Number 23
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Shared Print Size (Inches) & Live $3/inch DTF Pricing Card (matches inner customizer!) */}
                {(activeTab === 'logo' || activeTab === 'clipart' || activeTab === 'text') && (
                  <div className="mt-5 rounded-xl border border-black/10 bg-[#faf9f7] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0f1012]">
                        Print Size (Inches)
                      </span>
                      <span className="text-xs font-extrabold text-[#e11d24] tabular-nums">
                        ${DTF_RATE_PER_INCH}/inch DTF
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-lg border border-black/8 bg-white px-2.5 py-1.5 text-[10px] text-zinc-600">
                      <span className="font-bold text-[#0f1012] truncate">
                        {scaleSpec.garmentLabel}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-zinc-500">
                        {scaleSpec.sizeNote} · {selectedSize}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSetInches(activePrintInches - 0.5)}
                        aria-label="Decrease print size in inches"
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-black/12 bg-white text-[#0f1012] hover:bg-zinc-100"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <div className="flex-1 text-center font-display text-sm font-extrabold tabular-nums text-[#0f1012]">
                        {activePrintInches.toFixed(1)}"
                        <span className="ml-1.5 text-xs font-bold text-[#e11d24]">
                          (+{formatCurrency(activePrintInches * DTF_RATE_PER_INCH)})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSetInches(activePrintInches + 0.5)}
                        aria-label="Increase print size in inches"
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-black/12 bg-white text-[#0f1012] hover:bg-zinc-100"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <input
                      type="range"
                      min={MIN_PRINT_INCHES}
                      max={scaleSpec.maxPrintInches}
                      step={0.5}
                      value={activePrintInches}
                      onChange={(e) => handleSetInches(Number(e.target.value), false)}
                      aria-label="Print width in inches"
                      className="w-full cursor-pointer accent-[#e11d24]"
                    />

                    <div className="grid grid-cols-6 gap-1">
                      {scaleSpec.quickPresets.map((inchVal) => {
                        const isPreset = Math.abs(activePrintInches - inchVal) < 0.01;
                        return (
                          <button
                            key={inchVal}
                            type="button"
                            onClick={() => handleSetInches(inchVal)}
                            className={`cursor-pointer rounded-md border py-1 text-[11px] font-bold tabular-nums transition-colors ${
                              isPreset
                                ? 'border-[#0f1012] bg-[#0f1012] text-white'
                                : 'border-black/12 bg-white text-[#0f1012] hover:border-black/40'
                            }`}
                          >
                            {inchVal}"
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-1.5 border-t border-black/10 pt-2.5 text-xs">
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
                              className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-bold tabular-nums transition-colors ${
                                active
                                  ? 'border-[#e11d24] bg-[#e11d24] text-white'
                                  : 'border-black/12 bg-white text-zinc-700 hover:border-[#0f1012]'
                              }`}
                            >
                              {tier.label}: {formatUnitPrice(tier.unitPrice)}
                              {tier.isFloorCap ? '★' : ''}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex justify-between text-zinc-600">
                        <span>
                          DTF Print ({billableInches > 0 ? `${billableInches}"` : `${activePrintInches.toFixed(1)}" est.`} × ${DTF_RATE_PER_INCH})
                        </span>
                        <span className="font-bold tabular-nums text-[#e11d24]">
                          {billableInches > 0
                            ? `+${formatCurrency(dtfExtraCost)}/${bulkQuote.unitLabel}`
                            : `+$0.00/${bulkQuote.unitLabel}`}
                        </span>
                      </div>
                      <div className="flex justify-between text-[11px] text-zinc-500">
                        <span>Combined Unit Rate</span>
                        <span className="font-bold tabular-nums text-[#0f1012]">
                          {formatCurrency(combinedUnitCost)}/{bulkQuote.unitLabel}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-black/10 pt-1.5 text-sm font-extrabold text-[#0f1012]">
                        <span>Est. Total ({quantity}×)</span>
                        <span className="tabular-nums">{formatCurrency(grandTotalCost)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Shared Transform Controls when an overlay is selected */}
                {selectedOverlay && (
                  <div className="mt-5 space-y-3 border-t border-black/8 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#0f1012]">
                        Adjust: {selectedOverlay.label}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title="Center horizontally"
                          onClick={() => updateOverlay(selectedOverlay.id, { x: 0.5 })}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-black/10 text-[#0f1012] hover:bg-[#f5f4f1]"
                        >
                          <AlignCenterHorizontal className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Flip horizontally"
                          onClick={() =>
                            updateOverlay(selectedOverlay.id, { flipX: !selectedOverlay.flipX })
                          }
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-black/10 text-[#0f1012] hover:bg-[#f5f4f1]"
                        >
                          <FlipHorizontal className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Duplicate"
                          onClick={() => handleDuplicateOverlay(selectedOverlay.id)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-black/10 text-[#0f1012] hover:bg-[#f5f4f1]"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          onClick={() => handleDeleteOverlay(selectedOverlay.id)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#e11d24]/30 text-[#e11d24] hover:bg-[#fff5f5]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <label className="block">
                        <span className="flex justify-between text-[11px] font-medium text-[#52555d]">
                          <span>Width</span>
                          <span className="tabular-nums font-bold text-[#e11d24]">
                            {scaleToPrintInches(selectedOverlay.scale, productId, selectedOverlay.viewId).toFixed(1)}" (+${Number((scaleToPrintInches(selectedOverlay.scale, productId, selectedOverlay.viewId) * DTF_RATE_PER_INCH).toFixed(2))})
                          </span>
                        </span>
                        <input
                          type="range"
                          min={MIN_PRINT_INCHES}
                          max={scaleSpec.maxPrintInches}
                          step={0.5}
                          value={scaleToPrintInches(selectedOverlay.scale, productId, selectedOverlay.viewId)}
                          onChange={(e) => handleSetInches(Number(e.target.value), false)}
                          className="mt-1 w-full cursor-pointer accent-[#e11d24]"
                        />
                      </label>
                      <label className="block">
                        <span className="flex justify-between text-[11px] font-medium text-[#52555d]">
                          <span>Rotate</span>
                          <span className="tabular-nums">{Math.round(selectedOverlay.rotation)}°</span>
                        </span>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          step={1}
                          value={selectedOverlay.rotation}
                          onChange={(e) =>
                            updateOverlay(
                              selectedOverlay.id,
                              { rotation: Number(e.target.value) },
                              false
                            )
                          }
                          className="mt-1 w-full accent-[#e11d24]"
                        />
                      </label>
                      <label className="block">
                        <span className="flex justify-between text-[11px] font-medium text-[#52555d]">
                          <span>Opacity</span>
                          <span className="tabular-nums">{Math.round(selectedOverlay.opacity * 100)}%</span>
                        </span>
                        <input
                          type="range"
                          min={0.2}
                          max={1}
                          step={0.02}
                          value={selectedOverlay.opacity}
                          onChange={(e) =>
                            updateOverlay(
                              selectedOverlay.id,
                              { opacity: Number(e.target.value) },
                              false
                            )
                          }
                          className="mt-1 w-full accent-[#e11d24]"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* Active View Layers List */}
                {viewOverlays.length > 0 && (
                  <div className="mt-5 border-t border-black/8 pt-4">
                    <div className="text-xs font-semibold text-[#0f1012]">
                      Layers on {activeView.label} ({viewOverlays.length})
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {[...viewOverlays].reverse().map((ov) => {
                        const isSel = ov.id === selectedOverlayId;
                        return (
                          <div
                            key={ov.id}
                            onClick={() => setSelectedOverlayId(ov.id)}
                            className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                              isSel
                                ? 'border-[#0f1012] bg-[#f6f5f2]'
                                : 'border-black/8 hover:bg-[#faf9f7]'
                            }`}
                          >
                            <div className="min-w-0 flex-1 truncate font-medium text-[#0f1012]">
                              <span>
                                {ov.kind === 'logo'
                                  ? 'Logo · '
                                  : ov.kind === 'clipart'
                                  ? 'Emblem · '
                                  : 'Text · '}
                                {ov.label}
                              </span>
                              <span className="ml-1.5 text-[10px] font-bold text-[#e11d24] tabular-nums">
                                {scaleToPrintInches(ov.scale, productId, ov.viewId).toFixed(1)}" (+{formatCurrency(scaleToPrintInches(ov.scale, productId, ov.viewId) * DTF_RATE_PER_INCH)})
                              </span>
                            </div>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                aria-label="Toggle layer visibility"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateOverlay(ov.id, { visible: !ov.visible });
                                }}
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#52555d] hover:text-[#0f1012]"
                              >
                                {ov.visible ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                aria-label="Move layer up"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleReorderOverlay(ov.id, 'up');
                                }}
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#52555d] hover:text-[#0f1012]"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Move layer down"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleReorderOverlay(ov.id, 'down');
                                }}
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#52555d] hover:text-[#0f1012]"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Remove layer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteOverlay(ov.id);
                                }}
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#e11d24] hover:bg-[#fff5f5]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Bottom Summary & Primary CTA */}
              <div className="border-t border-black/10 bg-[#faf9f7] px-5 py-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-2xl font-bold text-[#0f1012] tabular-nums">
                        {formatCurrency(combinedUnitCost)}
                      </span>
                      <span className="text-xs text-[#5d6068]">
                        per {bulkQuote.unitLabel} · {product.moq}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6b6e78] tabular-nums">
                      {billableInches > 0
                        ? `Base ${formatUnitPrice(bulkQuote.unitPrice)} + ${billableInches}" DTF (+${formatCurrency(dtfExtraCost)}) · ${decoratedViewCount} view${decoratedViewCount > 1 ? 's' : ''}`
                        : 'Select size & add logos or clip art (priced at $3/inch)'}
                    </p>
                  </div>

                  {/* Compact Size Selector */}
                  <div className="flex items-center gap-1">
                    {['S', 'M', 'L', 'XL'].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`h-8 w-8 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                          selectedSize === sz
                            ? 'bg-[#0f1012] text-white'
                            : 'border border-black/12 bg-white text-[#3a3d45] hover:border-black/40'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  {/* Live Quantity Stepper */}
                  <div className="flex h-11 shrink-0 items-center rounded-xl border border-black/15 bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-full w-8 cursor-pointer items-center justify-center text-[#0f1012] hover:bg-zinc-100 rounded-l-xl"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[32px] text-center text-xs font-extrabold tabular-nums text-[#0f1012]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="flex h-full w-8 cursor-pointer items-center justify-center text-[#0f1012] hover:bg-zinc-100 rounded-r-xl"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={handleAddToBag}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#e11d24] px-4 py-3 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#c0141b] disabled:opacity-55"
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Added to Bag</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" />
                        <span className="tabular-nums">
                          Save {quantity}× · {formatCurrency(grandTotalCost)}
                        </span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={handleDownloadProofSheet}
                    title="Download all views proof sheet PNG"
                    className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-black/15 bg-white px-3.5 py-3 text-xs font-semibold text-[#0f1012] transition-colors hover:bg-[#f1f0ec] disabled:opacity-50"
                  >
                    <FileImage className="h-4 w-4" />
                    <span>Proof Sheet</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
