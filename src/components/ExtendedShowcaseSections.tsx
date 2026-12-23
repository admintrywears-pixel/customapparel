import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  Paintbrush,
} from 'lucide-react';
import {
  ALL_PRODUCTS,
  ApparelProduct,
  STUDIO_ASSETS,
  SwatchColor,
  getColorForItem,
  getProductById,
} from '../data/catalog';
import { formatUnitPrice } from '../utils/pricingEngine';

interface ExtendedShowcaseProps {
  thumbnails: Record<string, string>;
  selectedColors: Record<string, SwatchColor>;
  onOpenFullCategory: (mainCategoryId: string, subCategoryId?: string) => void;
  onOpenProduct: (product: ApparelProduct) => void;
  onCustomizeProduct: (product: ApparelProduct) => void;
}

interface PairedLookSlide {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  modelUrl: string;
  modelAlt: string;
  mainCategoryId: string;
  subCategoryId: string;
  productIds: string[];
}

function resolveProductThumb(
  product: ApparelProduct,
  thumbnails: Record<string, string>,
  selectedColors: Record<string, SwatchColor>
) {
  const color =
    selectedColors[product.id] ?? getColorForItem(product, product.defaultColorId);
  return thumbnails[`${product.id}::${color.id}`] || product.productCrop.sheetUrl;
}

function resolveSlideProducts(ids: string[]): ApparelProduct[] {
  const out: ApparelProduct[] = [];
  for (const id of ids) {
    const found = getProductById(id);
    if (found) out.push(found);
  }
  return out;
}

// ============================================================================
// DATASET FOR THE 5 BRAND-NEW TRENDING SCROLL CHAPTERS (SECTIONS 06 - 10)
// 19 unique untouched standing models · 38 completely exclusive EXTENDED_PRODUCTS
// ZERO image reuse with Hero or Sections 01 - 05!
// ============================================================================
const SECTION_06_SLIDES: PairedLookSlide[] = [
  {
    id: 's06-varsity',
    tag: 'Heavyweight Collegiate',
    title: 'Boxy & Heritage Varsity Jackets',
    subtitle: '24oz Melton wool paired with suede sleeves & zigzag geometric knit ribs.',
    modelUrl: STUDIO_ASSETS.ext01OxbloodVarsity,
    modelAlt: 'Model wearing Oxblood Burgundy & Camel Suede-Sleeve Varsity Jacket',
    mainCategoryId: 'jackets',
    subCategoryId: 'varsity-jackets',
    productIds: ['ext-v2-oxblood-camel-varsity', 'ext-navy-cream-varsity'],
  },
  {
    id: 's06-denim',
    tag: 'Selvedge & Chore Utility',
    title: 'Camo-Pocket Chore & Indigo Denim',
    subtitle: '13oz herringbone workwear & 14oz raw selvedge trucker cuts.',
    modelUrl: STUDIO_ASSETS.ext02CamoChore,
    modelAlt: 'Model wearing Olive & Mustard Chore Coat with Indigo Jeans',
    mainCategoryId: 'jackets',
    subCategoryId: 'denim-jackets',
    productIds: ['ext-v2-olive-camo-chore', 'ext-indigo-selvedge-denim'],
  },
  {
    id: 's06-puffer',
    tag: 'Thermal Down Loft',
    title: 'Wavy Bubble & Sandstone Puffers',
    subtitle: 'Sculpted matte velvet baffles & high-loft recycled ripstop shells.',
    modelUrl: STUDIO_ASSETS.ext03SandPuffer,
    modelAlt: 'Model wearing Sandstone Wavy Quilted Bubble Puffer Jacket',
    mainCategoryId: 'jackets',
    subCategoryId: 'puffer-jackets',
    productIds: ['ext-v2-maroon-rose-puffer', 'ext-camel-down-puffer'],
  },
  {
    id: 's06-anorak',
    tag: 'Anorak & Flight Bomber',
    title: 'Topo-Print Anorak & Stealth Bomber',
    subtitle: 'Contour-printed storm shells & matte brass-zip MA-1 silhouettes.',
    modelUrl: STUDIO_ASSETS.ext04TopoAnorak,
    modelAlt: 'Model wearing Charcoal & Off-White Topo-Print Anorak',
    mainCategoryId: 'jackets',
    subCategoryId: 'windbreaker-jackets',
    productIds: ['ext-v2-sage-topo-anorak', 'ext-stealth-gold-bomber'],
  },
];

const SECTION_07_SLIDES: PairedLookSlide[] = [
  {
    id: 's07-tee-cargo',
    tag: 'Streetwear Foundation',
    title: 'Acid-Wash Tees & Utility Cargos',
    subtitle: '280 GSM enzyme-washed boxy jerseys matched with articulated ripstop cargos.',
    modelUrl: STUDIO_ASSETS.ext05AcidCargo,
    modelAlt: 'Model wearing Acid-Wash Charcoal Boxy Tee & Khaki Cargo Pants',
    mainCategoryId: 'casual-wear',
    subCategoryId: 't-shirts',
    productIds: ['ext-acid-charcoal-tee', 'ext-slate-utility-cargo'],
  },
  {
    id: 's07-hoodies',
    tag: 'Heavyweight Fleece Drop',
    title: '460 GSM Espresso & Cobalt Hoodies',
    subtitle: 'Double-lined structured hoods in rich pigment-dyed organic fleece.',
    modelUrl: STUDIO_ASSETS.ext06EspressoHoodie,
    modelAlt: 'Model wearing Espresso Heavyweight Hoodie & Cream Sweatpants',
    mainCategoryId: 'casual-wear',
    subCategoryId: 'hoodies',
    productIds: ['ext-espresso-heavy-hoodie', 'ext-cobalt-heavy-hoodie'],
  },
  {
    id: 's07-zip-sherpa',
    tag: 'Layered Technical Fleece',
    title: 'Tech Zip Hoodies & Sherpa Half-Zip',
    subtitle: 'Bonded pocket interlock zips paired with plush polar fleece pullovers.',
    modelUrl: STUDIO_ASSETS.ext07SherpaHalfzip,
    modelAlt: 'Model wearing Cream & Forest Sherpa Half-Zip Pullover',
    mainCategoryId: 'casual-wear',
    subCategoryId: 'sweatshirts',
    productIds: ['ext-charcoal-zip-hoodie', 'ext-cream-halfzip-fleece'],
  },
  {
    id: 's07-polo-vest',
    tag: 'Club & Layering Capsule',
    title: 'Tipped Pique Polo & Quilted Gilet',
    subtitle: '230 GSM combed cotton pique matched with insulated studio vests.',
    modelUrl: STUDIO_ASSETS.ext08PoloGilet,
    modelAlt: 'Model wearing Emerald Pique Polo & Olive Quilted Gilet Vest',
    mainCategoryId: 'casual-wear',
    subCategoryId: 'polo-shirts',
    productIds: ['ext-black-tipped-polo', 'ext-crimson-puffer-vest'],
  },
];

const SECTION_08_SLIDES: PairedLookSlide[] = [
  {
    id: 's08-winter-tote',
    tag: 'Cold-Weather & Travel Goods',
    title: 'Terracotta Winter Kit & Leather Tote',
    subtitle: 'Coordinated merino knit accessories & full-grain pebble weekender totes.',
    modelUrl: STUDIO_ASSETS.ext09TerracottaTote,
    modelAlt: 'Model wearing Terracotta Winter Kit with Cognac Leather Weekender Tote',
    mainCategoryId: 'casual-wear',
    subCategoryId: 'cap-beanie',
    productIds: ['ext-terracotta-winter-kit', 'ext-sand-leather-tote'],
  },
  {
    id: 's08-parka-case',
    tag: 'Expedition & Luggage',
    title: 'Storm Parka & Hard-Shell Carry-On',
    subtitle: '3-layer waterproof alpine outerwear paired with matte polycarbonate luggage.',
    modelUrl: STUDIO_ASSETS.ext10ParkaSuitcase,
    modelAlt: 'Model wearing Alpine Storm Parka with Hard-Shell Carry-On Suitcase',
    mainCategoryId: 'jackets',
    subCategoryId: 'windbreaker-jackets',
    productIds: ['ext-violet-expedition-parka', 'ext-crimson-carryon-case'],
  },
  {
    id: 's08-crewnecks',
    tag: 'Enzyme-Washed Terry',
    title: 'Forest Pine & Ember Crewnecks',
    subtitle: '420–430 GSM vintage loopback sweatshirts ready for puff print & embroidery.',
    modelUrl: STUDIO_ASSETS.ext11PineCrewneck,
    modelAlt: 'Model wearing Forest Pine Vintage Crewneck Sweatshirt',
    mainCategoryId: 'casual-wear',
    subCategoryId: 'sweatshirts',
    productIds: ['ext-forest-studio-crewneck', 'ext-ember-washed-crewneck'],
  },
];

const SECTION_09_SLIDES: PairedLookSlide[] = [
  {
    id: 's09-track-pro',
    tag: 'Club Track & Training',
    title: 'Obsidian Pro Tracksuit Components',
    subtitle: '260–280 GSM tricot interlock zip tops & zippered tapered joggers.',
    modelUrl: STUDIO_ASSETS.ext12ObsidianTracksuit,
    modelAlt: 'Model wearing All-Black Matte Technical Tracksuit',
    mainCategoryId: 'sportswear',
    subCategoryId: 'sports-wear-suits',
    productIds: ['ext-obsidian-womens-track', 'ext-obsidian-track-joggers'],
  },
  {
    id: 's09-moto-shell',
    tag: 'Track & Alpine Protection',
    title: 'Gunmetal Moto Suit & Storm Shell',
    subtitle: '1.3mm full-grain armored racing leather & breathable ripstop team shells.',
    modelUrl: STUDIO_ASSETS.ext13GunmetalMoto,
    modelAlt: 'Model wearing Gunmetal & Crimson Full-Body Leather Moto Suit',
    mainCategoryId: 'jackets',
    subCategoryId: 'motorbike-suits',
    productIds: ['ext-gunmetal-moto-suit', 'ext-sage-stone-windbreaker'],
  },
  {
    id: 's09-soccer',
    tag: 'Match-Day Football',
    title: 'Mint & Crimson Sublimated Kits',
    subtitle: '165–170 GSM aero-cool dry-fit match jerseys engineered for full crests.',
    modelUrl: STUDIO_ASSETS.ext14MintSoccer,
    modelAlt: 'Model wearing Mint & Obsidian Sublimated Soccer Kit',
    mainCategoryId: 'sportswear',
    subCategoryId: 'soccer-sets',
    productIds: ['ext-mint-obsidian-soccer', 'ext-crimson-stripe-soccer'],
  },
  {
    id: 's09-basketball',
    tag: 'Court Mesh Uniforms',
    title: 'Forest Gold & Cobalt Court Kits',
    subtitle: 'Micro-perforated pinhole mesh uniforms & quick-dry performance singlets.',
    modelUrl: STUDIO_ASSETS.ext15ForestBasketball,
    modelAlt: 'Model wearing Forest Green & Gold Mesh Basketball Uniform',
    mainCategoryId: 'sportswear',
    subCategoryId: 'basketball-uniforms',
    productIds: ['ext-forest-gold-basketball', 'ext-cobalt-court-singlet'],
  },
];

const SECTION_10_SLIDES: PairedLookSlide[] = [
  {
    id: 's10-fit-terracotta',
    tag: 'Active Capsule · Look 01',
    title: 'Terracotta Bra & Burgundy Flares',
    subtitle: 'Ribbed seamless square-neck bra paired with sculpted V-waist kick-flare tights.',
    modelUrl: STUDIO_ASSETS.ext16TerracottaFlare,
    modelAlt: 'Model wearing Terracotta Ribbed Bra & Burgundy Flared Yoga Leggings',
    mainCategoryId: 'fitness-apparel',
    subCategoryId: 'sports-bras',
    productIds: ['ext-terracotta-ribbed-bra', 'ext-burgundy-flare-leggings'],
  },
  {
    id: 's10-fit-midnight',
    tag: 'Active Capsule · Look 02',
    title: 'Midnight Strappy Bra & Petrol Tights',
    subtitle: 'Crisscross studio support top matched with dual-pocket compression leggings.',
    modelUrl: STUDIO_ASSETS.ext17MidnightPetrol,
    modelAlt: 'Model wearing Midnight Navy Strappy Bra & Petrol Compression Leggings',
    mainCategoryId: 'fitness-apparel',
    subCategoryId: 'yoga-leggings',
    productIds: ['ext-midnight-strappy-bra', 'ext-petrol-pocket-tights'],
  },
  {
    id: 's10-satin-varsity',
    tag: 'Express Ready Stock',
    title: 'Burgundy Satin & Sapphire Varsity',
    subtitle: 'Laminated glossy team bombers & classic 24oz wool letterman jackets.',
    modelUrl: STUDIO_ASSETS.ext18BurgundySatin,
    modelAlt: 'Model wearing Deep Burgundy Satin Bomber Jacket',
    mainCategoryId: 'ready-to-ship',
    subCategoryId: 'satin-varsity-jackets',
    productIds: ['ext-burgundy-satin-bomber', 'ext-sapphire-white-varsity'],
  },
  {
    id: 's10-shell-coaches',
    tag: 'Storm & Coaches Edition',
    title: 'Cobalt Storm Shell & Crimson Coaches',
    subtitle: 'Weatherproof technical shells & glossy satin coaches jackets ready to brand.',
    modelUrl: STUDIO_ASSETS.ext19CoachesBomber,
    modelAlt: 'Model wearing Glossy Coaches Satin Jacket',
    mainCategoryId: 'ready-to-ship',
    subCategoryId: 'satin-varsity-jackets',
    productIds: ['ext-cobalt-storm-shell', 'ext-crimson-satin-coaches'],
  },
];

// ============================================================================
// SECTION 06: DIAGONAL CHROMATIC SPLIT RUNWAY (WARM STONE <-> OBSIDIAN)
// Scroll drives diagonal clip-path reveal + opposite-motion garment shelf
// ============================================================================
function DiagonalSplitRunwaySection({
  progress,
  thumbnails,
  selectedColors,
  onScrollToStep,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
}: {
  progress: number;
  thumbnails: Record<string, string>;
  selectedColors: Record<string, SwatchColor>;
  onScrollToStep: (idx: number, total: number) => void;
  onOpenFullCategory: (mainId: string, subId?: string) => void;
  onOpenProduct: (p: ApparelProduct) => void;
  onCustomizeProduct: (p: ApparelProduct) => void;
}) {
  const maxIdx = SECTION_06_SLIDES.length - 1;
  const floatIdx = progress * maxIdx;
  const activeIdx = Math.min(maxIdx, Math.max(0, Math.round(floatIdx)));
  const activeSlide = SECTION_06_SLIDES[activeIdx] ?? SECTION_06_SLIDES[0];
  const products = useMemo(
    () => resolveSlideProducts(activeSlide.productIds),
    [activeSlide.productIds]
  );

  // Diagonal dark obsidian curtain sweeps dynamically across scroll 0 -> 1
  const clipLeftPercent = 48 - Math.sin(progress * Math.PI) * 14;

  return (
    <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden bg-[#f5f3ee] text-[#0f1012] pt-[82px] sm:pt-[90px] pb-5 px-5 sm:px-10">
      {/* Dynamic Diagonal Obsidian Stage Curtain */}
      <div
        className="pointer-events-none absolute inset-0 bg-[#0d0e11] transition-[clip-path] duration-75"
        style={{
          clipPath: `polygon(${clipLeftPercent}% 0%, 100% 0%, 100% 100%, ${
            clipLeftPercent - 12
          }% 100%)`,
        }}
        aria-hidden="true"
      />

      {/* Top Editorial Header */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-4 border-b border-black/15 pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
            06 · Chromatic Split Runway · Models &amp; Outerwear
          </p>
          <h3 className="mt-0.5 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0f1012]">
            VARSITY, MOTO &amp; STREET OUTERWEAR
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-black/80 p-1 backdrop-blur-sm">
          {SECTION_06_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onScrollToStep(idx, SECTION_06_SLIDES.length)}
              className={`rounded-md px-2.5 py-1 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                idx === activeIdx
                  ? 'bg-[#e11d24] text-white'
                  : 'text-zinc-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              0{idx + 1} · {s.title.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Center Stage: Left Model Frame + Right Synced Garments */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 py-3 lg:grid-cols-12 min-h-0 items-center">
        {/* Left: Active Standing Model inside Solid Studio Editorial Frame (dead-center crossfade, zero seam) */}
        <div className="relative lg:col-span-5 flex h-full min-h-[280px] max-h-[500px] items-end justify-center overflow-hidden rounded-3xl border border-black/10 bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#f5f3ee_66%,#e6e2d9_100%)] shadow-[0_30px_70px_rgba(0,0,0,0.28)]">
          <div
            className="pointer-events-none absolute inset-x-16 bottom-3 h-5 rounded-full bg-black/10 blur-md"
            aria-hidden="true"
          />
          {SECTION_06_SLIDES.map((s, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={s.id}
                style={{
                  opacity: isActive ? 1 : 0,
                  transform: isActive ? 'scale(1)' : 'scale(0.96)',
                  zIndex: isActive ? 20 : 10,
                }}
                className="pointer-events-none absolute inset-0 flex items-end justify-center px-4 pt-5 pb-2 transition-all duration-500 ease-out will-change-[opacity,transform]"
              >
                <img
                  src={s.modelUrl}
                  alt={s.modelAlt}
                  referrerPolicy="no-referrer"
                  className="relative z-10 h-full max-h-[465px] w-full object-contain object-bottom select-none"
                />
              </div>
            );
          })}
        </div>

        {/* Right: Matched Product Lineup on Obsidian Curtain */}
        <div className="relative lg:col-span-7 flex flex-col gap-4 rounded-2xl bg-[#14161b]/90 p-5 sm:p-6 text-white shadow-2xl">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e11d24]">
                {activeSlide.tag}
              </p>
              <h4 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-white">
                {activeSlide.title}
              </h4>
              <p className="mt-1 text-xs sm:text-sm text-zinc-300">
                {activeSlide.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenFullCategory(activeSlide.mainCategoryId, activeSlide.subCategoryId)
              }
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#e11d24] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
            >
              <span>Browse Lineup</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {products.map((prod, pIdx) => {
              const thumb = resolveProductThumb(prod, thumbnails, selectedColors);
              const driftY = (pIdx - 0.5) * (progress - 0.5) * 14;
              return (
                <div
                  key={prod.id}
                  style={{ transform: `translate3d(0, ${driftY}px, 0)` }}
                  className="group flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-[#e11d24]/60 hover:bg-white/[0.08]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(prod)}
                    className="flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-[radial-gradient(circle_at_50%_36%,#ffffff_0%,#f5f3ee_68%,#e6e2d9_100%)] p-3 border-0 outline-none cursor-pointer"
                  >
                    <img
                      src={thumb}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 select-none"
                    />
                  </button>
                  <div className="mt-2.5">
                    <p className="truncate font-display text-xs sm:text-sm font-bold text-white">
                      {prod.name}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                      <span className="font-bold text-white">{formatUnitPrice(prod.price)}</span> · {prod.moq}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(prod)}
                      className="flex-1 rounded-md border border-white/20 py-1.5 text-[11px] font-bold text-white hover:bg-white hover:text-[#0f1012] transition-colors cursor-pointer"
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => onCustomizeProduct(prod)}
                      className="flex h-7 w-7 items-center justify-center rounded-md bg-[#e11d24] text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
                      aria-label={`Customize ${prod.name}`}
                    >
                      <Paintbrush className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Caption Bar */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between border-t border-black/10 pt-2.5 text-xs text-zinc-600">
        <span className="font-mono font-bold text-[#0f1012] tabular-nums">
          0{activeIdx + 1} / 0{SECTION_06_SLIDES.length}
        </span>
        <span className="rounded-md bg-black/80 px-2.5 py-1 text-white">
          Scroll to reveal standing models paired with matching garment specs
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// SECTION 07: KINETIC STACK & MAGNETIC DECK (CASUAL COMPLETE OUTFITS)
// Dark Obsidian-Charcoal stage with 3D fanning model plates on left + garment list right
// ============================================================================
function KineticStackCasualSection({
  progress,
  thumbnails,
  selectedColors,
  onScrollToStep,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
}: {
  progress: number;
  thumbnails: Record<string, string>;
  selectedColors: Record<string, SwatchColor>;
  onScrollToStep: (idx: number, total: number) => void;
  onOpenFullCategory: (mainId: string, subId?: string) => void;
  onOpenProduct: (p: ApparelProduct) => void;
  onCustomizeProduct: (p: ApparelProduct) => void;
}) {
  const maxIdx = SECTION_07_SLIDES.length - 1;
  const floatIdx = progress * maxIdx;
  const activeIdx = Math.min(maxIdx, Math.max(0, Math.round(floatIdx)));
  const activeSlide = SECTION_07_SLIDES[activeIdx] ?? SECTION_07_SLIDES[0];
  const products = useMemo(
    () => resolveSlideProducts(activeSlide.productIds),
    [activeSlide.productIds]
  );

  return (
    <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden bg-[#111216] text-white pt-[82px] sm:pt-[90px] pb-5 px-5 sm:px-10">
      {/* Subtle architectural concentric curves shifting horizontally on scroll */}
      <div
        className="pointer-events-none absolute -right-40 top-1/2 h-[640px] w-[640px] -translate-y-1/2 rounded-full border border-white/[0.06]"
        style={{
          transform: `translate3d(${(progress - 0.5) * -90}px, -50%, 0) scale(${
            0.95 + Math.sin(progress * Math.PI) * 0.1
          })`,
        }}
        aria-hidden="true"
      />

      {/* Header */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
            07 · Kinetic Outfit Deck · Complete Matched Sets
          </p>
          <h3 className="mt-0.5 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            SHIRT &amp; SHORT, HOODIE &amp; PANT, CROP SETS
          </h3>
        </div>

        <button
          type="button"
          onClick={() => onOpenFullCategory('casual-wear', 'all')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#e11d24] px-4 py-2 text-xs font-bold text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Full Casual Catalog</span>
        </button>
      </div>

      {/* Main Split: 3D Fanning Card Stack of Standing Models (left) + Synced Set Breakdown (right) */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 py-3 lg:grid-cols-12 min-h-0 items-center">
        {/* Left: Kinetic Fanning Model Deck */}
        <div className="relative lg:col-span-5 flex h-[320px] sm:h-[440px] items-center justify-center perspective-[1200px]">
          {SECTION_07_SLIDES.map((s, idx) => {
            const d = idx - floatIdx;
            const absD = Math.abs(d);
            if (absD > 2.4) return null;
            const translateX = d * 72;
            const translateY = absD * 14;
            const rotateZ = d * 5.5;
            const rotateY = d * -12;
            const scale = Math.max(0.78, 1 - absD * 0.12);
            const opacity = absD > 1.9 ? Math.max(0, 1 - (absD - 1.9) / 0.5) : 1;
            const brightness = Math.max(0.74, 1 - absD * 0.12);
            const isFront = idx === activeIdx;

            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onScrollToStep(idx, SECTION_07_SLIDES.length)}
                style={{
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
                  opacity,
                  filter: `brightness(${brightness})`,
                  zIndex: 30 - Math.round(absD * 8),
                }}
                className={`absolute flex h-[300px] sm:h-[420px] w-[235px] sm:w-[300px] flex-col items-center justify-end overflow-hidden rounded-2xl border bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#f5f3ee_66%,#e6e2d9_100%)] px-3 pt-4 pb-2 transition-shadow cursor-pointer ${
                  isFront
                    ? 'border-[#e11d24] shadow-[0_32px_70px_rgba(0,0,0,0.75)]'
                    : 'border-white/30 shadow-[0_20px_45px_rgba(0,0,0,0.55)]'
                }`}
                aria-label={`Select ${s.title}`}
              >
                <div
                  className="pointer-events-none absolute inset-x-12 bottom-3 h-4 rounded-full bg-black/10 blur-md"
                  aria-hidden="true"
                />
                <img
                  src={s.modelUrl}
                  alt={s.modelAlt}
                  referrerPolicy="no-referrer"
                  className="relative z-10 h-[94%] w-full object-contain object-bottom select-none"
                />
              </button>
            );
          })}
        </div>

        {/* Right: Matched Casual Sets + Interactive Stack Tabs */}
        <div className="lg:col-span-7 flex flex-col gap-4 min-h-0">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {SECTION_07_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onScrollToStep(idx, SECTION_07_SLIDES.length)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  idx === activeIdx
                    ? 'bg-white text-[#0f1012]'
                    : 'bg-white/10 text-zinc-300 hover:bg-white/20'
                }`}
              >
                {s.title.split(' ')[0]} {s.title.split(' ')[1] || ''}
              </button>
            ))}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e11d24]">
              {activeSlide.tag}
            </p>
            <h4 className="mt-0.5 font-display text-2xl sm:text-3xl font-extrabold text-white">
              {activeSlide.title}
            </h4>
            <p className="mt-1 text-xs sm:text-sm text-zinc-400">
              {activeSlide.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {products.map((prod) => {
              const thumb = resolveProductThumb(prod, thumbnails, selectedColors);
              return (
                <div
                  key={prod.id}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-4 hover:border-white/25 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(prod)}
                    className="group flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-[radial-gradient(circle_at_50%_36%,#ffffff_0%,#f5f3ee_68%,#e6e2d9_100%)] p-3 border-0 outline-none cursor-pointer"
                  >
                    <img
                      src={thumb}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 select-none"
                    />
                  </button>
                  <div className="mt-2">
                    <p className="truncate font-display text-xs font-bold text-white">
                      {prod.name}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {prod.fabricSpec.split(' ').slice(0, 3).join(' ')}
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(prod)}
                      className="flex-1 rounded-md border border-white/20 py-1 text-[11px] font-bold text-white hover:bg-white hover:text-[#0f1012] transition-colors cursor-pointer"
                    >
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => onCustomizeProduct(prod)}
                      className="rounded-md bg-[#e11d24] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
                    >
                      Customize
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Rail */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between border-t border-white/10 pt-2.5 text-xs text-zinc-400">
        <span className="font-mono font-bold text-white tabular-nums">
          Look 0{activeIdx + 1} of 0{SECTION_07_SLIDES.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={activeIdx === 0}
            onClick={() => onScrollToStep(activeIdx - 1, SECTION_07_SLIDES.length)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white hover:bg-[#e11d24] disabled:opacity-30 cursor-pointer"
            aria-label="Previous look"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={activeIdx === maxIdx}
            onClick={() => onScrollToStep(activeIdx + 1, SECTION_07_SLIDES.length)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white hover:bg-[#e11d24] disabled:opacity-30 cursor-pointer"
            aria-label="Next look"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SECTION 08: SCANDINAVIAN ATELIER MARQUEE RAIL (ACCESSORIES, HOODIES & PANTS)
// Crisp light architectural surface with horizontal sliding studio lookbook rail
// ============================================================================
function AtelierMarqueeRailSection({
  progress,
  thumbnails,
  selectedColors,
  onScrollToStep,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
}: {
  progress: number;
  thumbnails: Record<string, string>;
  selectedColors: Record<string, SwatchColor>;
  onScrollToStep: (idx: number, total: number) => void;
  onOpenFullCategory: (mainId: string, subId?: string) => void;
  onOpenProduct: (p: ApparelProduct) => void;
  onCustomizeProduct: (p: ApparelProduct) => void;
}) {
  const maxIdx = SECTION_08_SLIDES.length - 1;
  const floatIdx = progress * maxIdx;
  const activeIdx = Math.min(maxIdx, Math.max(0, Math.round(floatIdx)));

  return (
    <div
      className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden bg-[#ffffff] text-[#0f1012] pt-[82px] sm:pt-[90px] pb-5 px-5 sm:px-10"
      style={{
        backgroundImage:
          'radial-gradient(rgba(15,16,18,0.09) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    >
      {/* Top Bar */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
            08 · Scandinavian Atelier Track · Accessories &amp; Fleece
          </p>
          <h3 className="mt-0.5 font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
            WINTER KITS, HOODIES, CREWNECKS &amp; CHINOS
          </h3>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-black/10 bg-[#f6f5f2] p-1">
          {SECTION_08_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onScrollToStep(idx, SECTION_08_SLIDES.length)}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                idx === activeIdx
                  ? 'bg-[#0f1012] text-white'
                  : 'text-zinc-600 hover:text-[#0f1012]'
              }`}
            >
              0{idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Horizontal Gliding Lookbook Cards (Paired Model + Multi-Product Shelf Inside Each Card) */}
      <div className="relative z-20 flex flex-1 items-center overflow-hidden min-h-0">
        <div
          className="flex items-center gap-8 will-change-transform"
          style={{
            transform: `translate3d(calc(50vw - 360px - ${floatIdx * 740}px), 0, 0)`,
          }}
        >
          {SECTION_08_SLIDES.map((slide, idx) => {
            const prods = resolveSlideProducts(slide.productIds);
            const active = idx === activeIdx;
            return (
              <div
                key={slide.id}
                className={`grid w-[88vw] max-w-[710px] shrink-0 grid-cols-1 sm:grid-cols-12 items-center gap-5 rounded-2xl border p-5 transition-all duration-300 ${
                  active
                    ? 'border-[#0f1012] bg-[#f8f7f4] shadow-[0_24px_60px_rgba(15,16,18,0.12)] scale-100 opacity-100'
                    : 'border-black/10 bg-[#f8f7f4]/70 scale-95 opacity-60'
                }`}
              >
                {/* Standing Model Window */}
                <div className="sm:col-span-5 flex h-[240px] sm:h-[360px] items-end justify-center overflow-hidden rounded-xl bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#f5f3ee_66%,#e6e2d9_100%)] px-2 pt-3 pb-1 border border-black/10">
                  <img
                    src={slide.modelUrl}
                    alt={slide.modelAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain object-bottom select-none"
                  />
                </div>

                {/* Matching Product Trio Stack */}
                <div className="sm:col-span-7 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e11d24]">
                      {slide.tag}
                    </p>
                    <h4 className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold text-[#0f1012]">
                      {slide.title}
                    </h4>
                    <p className="mt-1 text-xs text-zinc-600">{slide.subtitle}</p>
                  </div>

                  <div className="flex flex-col gap-2">
                    {prods.map((p) => {
                      const thumb = resolveProductThumb(p, thumbnails, selectedColors);
                      return (
                        <div
                          key={p.id}
                          className="flex items-center gap-3 rounded-xl border border-black/10 bg-white p-2"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenProduct(p)}
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#f4f3ef] p-1 cursor-pointer"
                          >
                            <img
                              src={thumb}
                              alt={p.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-contain"
                            />
                          </button>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-xs font-bold text-[#0f1012]">
                              {p.name}
                            </p>
                            <p className="text-[11px] text-zinc-500 tabular-nums">
                              <span className="font-bold text-[#0f1012]">{formatUnitPrice(p.price)}</span> · {p.moq}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onOpenProduct(p)}
                              className="rounded-md border border-black/20 px-2.5 py-1 text-[11px] font-bold text-[#0f1012] hover:bg-[#0f1012] hover:text-white transition-colors cursor-pointer"
                            >
                              Open
                            </button>
                            <button
                              type="button"
                              onClick={() => onCustomizeProduct(p)}
                              className="rounded-md bg-[#e11d24] p-1.5 text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
                              aria-label={`Customize ${p.name}`}
                            >
                              <Paintbrush className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenFullCategory(slide.mainCategoryId, slide.subCategoryId)
                    }
                    className="inline-flex w-fit items-center gap-1.5 text-xs font-bold text-[#0f1012] underline decoration-[#e11d24] underline-offset-4 hover:text-[#e11d24] cursor-pointer"
                  >
                    <span>Explore Entire Sub-Category</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl items-center gap-4 border-t border-black/10 pt-3">
        <span className="font-mono text-xs font-bold tabular-nums">
          0{activeIdx + 1} / 0{SECTION_08_SLIDES.length}
        </span>
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/10">
          <div
            className="h-full origin-left bg-[#e11d24] will-change-transform"
            style={{ transform: `scaleX(${Math.max(0.06, progress)})` }}
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SECTION 09: CINEMATIC DEPTH TUNNEL (SPORTSWEAR SUITS, JUDO & MATCH KITS)
// Dark arena stage with opposing horizontal uniform shelves + centered Z-rising athlete
// ============================================================================
function CinematicArenaTunnelSection({
  progress,
  thumbnails,
  selectedColors,
  onScrollToStep,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
}: {
  progress: number;
  thumbnails: Record<string, string>;
  selectedColors: Record<string, SwatchColor>;
  onScrollToStep: (idx: number, total: number) => void;
  onOpenFullCategory: (mainId: string, subId?: string) => void;
  onOpenProduct: (p: ApparelProduct) => void;
  onCustomizeProduct: (p: ApparelProduct) => void;
}) {
  const maxIdx = SECTION_09_SLIDES.length - 1;
  const floatIdx = progress * maxIdx;
  const activeIdx = Math.min(maxIdx, Math.max(0, Math.round(floatIdx)));
  const activeSlide = SECTION_09_SLIDES[activeIdx] ?? SECTION_09_SLIDES[0];
  const products = useMemo(
    () => resolveSlideProducts(activeSlide.productIds),
    [activeSlide.productIds]
  );

  return (
    <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#090b10] via-[#17090d] to-[#08090c] text-white pt-[82px] sm:pt-[90px] pb-5 px-5 sm:px-10">
      {/* Arena Horizon Line */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[26%] h-[1px] bg-gradient-to-r from-transparent via-[#e11d24]/45 to-transparent"
        aria-hidden="true"
      />

      {/* Top Header */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
            09 · Pro Athletics Arena · Teamwear, Judo &amp; Match Kits
          </p>
          <h3 className="mt-0.5 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            SPORTS WEAR SUIT, JUDO SUIT &amp; TEAM UNIFORMS
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-white/[0.06] p-1">
          {SECTION_09_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onScrollToStep(idx, SECTION_09_SLIDES.length)}
              className={`rounded-md px-2.5 py-1 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                idx === activeIdx
                  ? 'bg-[#e11d24] text-white'
                  : 'text-zinc-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {s.title.split(' ')[0]} {s.title.split(' ')[1] || ''}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Arena Tunnel: Left Product 1 & 2 | Center Rising Athlete | Right Product 3 & Specs */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-4 py-2 lg:grid-cols-12 min-h-0 items-center">
        {/* Left Wing: Paired Pro Uniform Cards */}
        <div
          className="lg:col-span-4 flex flex-col gap-3 will-change-transform"
          style={{
            transform: `translate3d(${(progress - 0.5) * -18}px, 0, 0)`,
          }}
        >
          {products.slice(0, 1).map((prod) => {
            const thumb = resolveProductThumb(prod, thumbnails, selectedColors);
            return (
              <div
                key={prod.id}
                className="flex flex-col gap-3 rounded-xl border border-white/12 bg-black/55 p-4 backdrop-blur-sm hover:border-[#e11d24]/60 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenProduct(prod)}
                  className="flex h-44 w-full items-center justify-center overflow-hidden rounded-lg bg-[radial-gradient(circle_at_50%_36%,#ffffff_0%,#f5f3ee_68%,#e6e2d9_100%)] p-3 border-0 outline-none cursor-pointer"
                >
                  <img
                    src={thumb}
                    alt={prod.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain select-none"
                  />
                </button>
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-white">
                    {prod.name}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {prod.fabricSpec.split(' ').slice(0, 3).join(' ')}
                  </p>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(prod)}
                      className="flex-1 rounded-md border border-white/25 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-white hover:text-[#0f1012] transition-colors cursor-pointer"
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => onCustomizeProduct(prod)}
                      className="rounded-md bg-[#e11d24] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
                    >
                      Team Logo
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Center Stage: Full-Body Athlete inside Solid Arched Studio Frame (zero halo, zero ghosting) */}
        <div className="relative lg:col-span-4 flex h-full min-h-[290px] max-h-[500px] items-end justify-center">
          <div
            className="pointer-events-none absolute top-1/2 left-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e11d24]/22 blur-[90px]"
            aria-hidden="true"
          />
          <div className="relative h-full w-full max-w-[345px] overflow-hidden rounded-t-[180px] rounded-b-3xl border border-white/25 bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#f5f3ee_66%,#e6e2d9_100%)] shadow-[0_32px_80px_rgba(0,0,0,0.75)]">
            <div
              className="pointer-events-none absolute inset-x-12 bottom-3 h-4 rounded-full bg-black/10 blur-md"
              aria-hidden="true"
            />
            {SECTION_09_SLIDES.map((s, idx) => {
              const isActive = idx === activeIdx;
              return (
                <div
                  key={s.id}
                  style={{
                    opacity: isActive ? 1 : 0,
                    transform: isActive ? 'scale(1)' : 'scale(0.96)',
                    zIndex: isActive ? 20 : 10,
                  }}
                  className="pointer-events-none absolute inset-0 flex items-end justify-center px-3 pt-4 pb-2 transition-all duration-500 ease-out will-change-[opacity,transform]"
                >
                  <img
                    src={s.modelUrl}
                    alt={s.modelAlt}
                    referrerPolicy="no-referrer"
                    className="relative z-10 h-full max-h-[465px] w-full object-contain object-bottom select-none"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Wing: Active Spotlight Specs + 2nd Exclusive Product Card */}
        <div
          className="lg:col-span-4 flex flex-col gap-3 will-change-transform"
          style={{
            transform: `translate3d(${(progress - 0.5) * 18}px, 0, 0)`,
          }}
        >
          <div className="rounded-xl border border-white/12 bg-black/55 p-4 backdrop-blur-sm">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e11d24]">
              {activeSlide.tag}
            </p>
            <h4 className="mt-1 font-display text-xl font-extrabold text-white">
              {activeSlide.title}
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-zinc-300">
              {activeSlide.subtitle}
            </p>
            <button
              type="button"
              onClick={() =>
                onOpenFullCategory(activeSlide.mainCategoryId, activeSlide.subCategoryId)
              }
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-[#0f1012] hover:bg-[#e11d24] hover:text-white transition-colors cursor-pointer"
            >
              <span>Open Category Specs</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {products[1] && (
            <div className="flex items-center gap-3 rounded-xl border border-white/12 bg-black/55 p-3.5 backdrop-blur-sm hover:border-[#e11d24]/60 transition-colors">
              <button
                type="button"
                onClick={() => onOpenProduct(products[1])}
                className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[radial-gradient(circle_at_50%_36%,#ffffff_0%,#f5f3ee_68%,#e6e2d9_100%)] p-2 border-0 outline-none cursor-pointer"
              >
                <img
                  src={resolveProductThumb(products[1], thumbnails, selectedColors)}
                  alt={products[1].name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain select-none"
                />
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm font-bold text-white">
                  {products[1].name}
                </p>
                <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                  <span className="font-bold text-white">{formatUnitPrice(products[1].price)}</span> · {products[1].moq}
                </p>
                <div className="mt-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(products[1])}
                    className="rounded-md border border-white/25 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white hover:text-[#0f1012] transition-colors cursor-pointer"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => onCustomizeProduct(products[1])}
                    className="rounded-md bg-[#e11d24] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
                  >
                    Customize
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Track */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between border-t border-white/10 pt-2.5 text-xs text-zinc-400">
        <span className="font-mono font-bold text-white tabular-nums">
          0{activeIdx + 1} / 0{SECTION_09_SLIDES.length} · Pro Athletics Lineup
        </span>
        <span>All kits support full custom sublimation &amp; crest embroidery</span>
      </div>
    </div>
  );
}

// ============================================================================
// SECTION 10: ATELIER VERTICAL PARALLAX SHOWROOM + COMPLETE PRODUCT ARCHIVE STRIP
// Stone Editorial Backdrop with Counter-Scrolling Standing Model & Leggings/Bra + Ready-to-Ship
// ============================================================================
function AtelierArchiveShowroomSection({
  progress,
  thumbnails,
  selectedColors,
  onScrollToStep,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
}: {
  progress: number;
  thumbnails: Record<string, string>;
  selectedColors: Record<string, SwatchColor>;
  onScrollToStep: (idx: number, total: number) => void;
  onOpenFullCategory: (mainId: string, subId?: string) => void;
  onOpenProduct: (p: ApparelProduct) => void;
  onCustomizeProduct: (p: ApparelProduct) => void;
}) {
  const maxIdx = SECTION_10_SLIDES.length - 1;
  const floatIdx = progress * maxIdx;
  const activeIdx = Math.min(maxIdx, Math.max(0, Math.round(floatIdx)));
  const activeSlide = SECTION_10_SLIDES[activeIdx] ?? SECTION_10_SLIDES[0];
  const products = useMemo(
    () => resolveSlideProducts(activeSlide.productIds),
    [activeSlide.productIds]
  );

  return (
    <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden bg-[#f1efe9] text-[#0f1012] pt-[82px] sm:pt-[90px] pb-4 px-5 sm:px-10">
      {/* Header */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-4 border-b border-black/15 pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
            10 · Complete Boutique Showroom · Leggings, Bras &amp; Ready-to-Ship Stock
          </p>
          <h3 className="mt-0.5 font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
            STUDIO FITNESS &amp; INSTANT LOGO ARCHIVE
          </h3>
        </div>

        <button
          type="button"
          onClick={() => onOpenFullCategory('all', 'all')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f1012] px-4 py-2 text-xs font-bold text-white hover:bg-[#e11d24] transition-colors cursor-pointer"
        >
          <Layers className="h-3.5 w-3.5" />
          <span>View All {ALL_PRODUCTS.length} Items</span>
        </button>
      </div>

      {/* Main Counter-Parallax Split: Left Dark Frame Model | Right Matched Items */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 py-2 lg:grid-cols-12 min-h-0 items-center">
        {/* Left: Sleek Warm-Ivory Studio Frame Holding Standing Model (dead-center crossfade, zero seam) */}
        <div className="relative lg:col-span-4 flex h-[280px] sm:h-[420px] items-end justify-center overflow-hidden rounded-2xl border border-black/15 bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#f5f3ee_66%,#e6e2d9_100%)] shadow-[0_24px_60px_rgba(15,16,18,0.14)]">
          <div
            className="pointer-events-none absolute inset-x-12 bottom-3 h-4 rounded-full bg-black/10 blur-md"
            aria-hidden="true"
          />
          {SECTION_10_SLIDES.map((s, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={s.id}
                style={{
                  opacity: isActive ? 1 : 0,
                  transform: isActive ? 'scale(1)' : 'scale(0.96)',
                  zIndex: isActive ? 20 : 10,
                }}
                className="pointer-events-none absolute inset-0 flex items-end justify-center px-3 pt-4 pb-2 transition-all duration-500 ease-out will-change-[opacity,transform]"
              >
                <img
                  src={s.modelUrl}
                  alt={s.modelAlt}
                  referrerPolicy="no-referrer"
                  className="relative z-10 h-full max-h-[395px] w-full object-contain object-bottom select-none"
                />
              </div>
            );
          })}
        </div>

        {/* Right: Active Bra + Legging + Express Stock Match + Selector Tabs */}
        <div className="lg:col-span-8 flex flex-col gap-3 min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e11d24]">
                {activeSlide.tag}
              </p>
              <h4 className="font-display text-xl sm:text-2xl font-extrabold text-[#0f1012]">
                {activeSlide.title}
              </h4>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-black/5 p-1">
              {SECTION_10_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onScrollToStep(idx, SECTION_10_SLIDES.length)}
                  className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                    idx === activeIdx
                      ? 'bg-[#e11d24] text-white'
                      : 'text-zinc-600 hover:text-[#0f1012]'
                  }`}
                >
                  0{idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {products.slice(0, 2).map((prod) => {
              const thumb = resolveProductThumb(prod, thumbnails, selectedColors);
              return (
                <div
                  key={prod.id}
                  className="flex flex-col justify-between rounded-xl border border-black/10 bg-white p-4 shadow-sm hover:border-[#0f1012] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(prod)}
                    className="flex h-48 w-full items-center justify-center overflow-hidden rounded-lg bg-[radial-gradient(circle_at_50%_36%,#ffffff_0%,#f5f3ee_68%,#e6e2d9_100%)] p-3 border-0 outline-none cursor-pointer"
                  >
                    <img
                      src={thumb}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain select-none"
                    />
                  </button>
                  <div className="mt-3">
                    <p className="truncate font-display text-sm font-bold text-[#0f1012]">
                      {prod.name}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500 tabular-nums">
                      <span className="font-bold text-[#0f1012]">{formatUnitPrice(prod.price)}</span> · {prod.moq}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(prod)}
                      className="flex-1 rounded-md border border-black/20 py-1.5 text-xs font-bold text-[#0f1012] hover:bg-[#0f1012] hover:text-white transition-colors cursor-pointer"
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => onCustomizeProduct(prod)}
                      className="rounded-md bg-[#e11d24] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
                    >
                      Customize
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Summary */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between border-t border-black/15 pt-2 text-xs text-zinc-600">
        <span className="font-mono font-bold text-[#0f1012] tabular-nums">
          Look 0{activeIdx + 1} / 0{SECTION_10_SLIDES.length}
        </span>
        <span>Every product paired with studio fit preview &amp; live customizer</span>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN WRAPPER: RENDERS ALL 5 NEW SCROLL-DRIVEN TRENDING SECTIONS (06 -> 10)
// ============================================================================
export function ExtendedShowcaseSections({
  thumbnails,
  selectedColors,
  onOpenFullCategory,
  onOpenProduct,
  onCustomizeProduct,
}: ExtendedShowcaseProps) {
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const targetProgressesRef = useRef<number[]>([0, 0, 0, 0, 0]);
  const smoothProgressesRef = useRef<number[]>([0, 0, 0, 0, 0]);
  const [progresses, setProgresses] = useState<number[]>([0, 0, 0, 0, 0]);

  useEffect(() => {
    let rafId = 0;
    let animating = false;

    const readTargets = () => {
      const vh = window.innerHeight || 900;
      for (let idx = 0; idx < 5; idx++) {
        const el = sectionRefs.current[idx];
        if (!el) {
          targetProgressesRef.current[idx] = 0;
          continue;
        }
        const rect = el.getBoundingClientRect();
        const span = Math.max(1, el.offsetHeight - vh);
        const scrolled = Math.max(0, Math.min(span, -rect.top));
        targetProgressesRef.current[idx] = scrolled / span;
      }
    };

    const tick = () => {
      let maxDelta = 0;
      const next = [...smoothProgressesRef.current];
      for (let i = 0; i < 5; i++) {
        const cur = next[i] ?? 0;
        const target = targetProgressesRef.current[i] ?? 0;
        const diff = target - cur;
        if (Math.abs(diff) > 0.00025) {
          next[i] = cur + diff * 0.14;
          maxDelta = Math.max(maxDelta, Math.abs(diff));
        } else {
          next[i] = target;
        }
      }
      smoothProgressesRef.current = next;
      setProgresses(next);
      if (maxDelta > 0.0003) {
        rafId = requestAnimationFrame(tick);
      } else {
        animating = false;
      }
    };

    const onScroll = () => {
      readTargets();
      if (!animating) {
        animating = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    readTargets();
    smoothProgressesRef.current = [...targetProgressesRef.current];
    setProgresses([...smoothProgressesRef.current]);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const scrollToStep = useCallback(
    (sectionIdx: number, stepIdx: number, totalSteps: number) => {
      const el = sectionRefs.current[sectionIdx];
      if (!el) return;
      const vh = window.innerHeight || 900;
      const span = Math.max(1, el.offsetHeight - vh);
      const docTop = el.getBoundingClientRect().top + window.scrollY;
      const clamped = Math.max(0, Math.min(totalSteps - 1, stepIdx));
      const p = totalSteps > 1 ? clamped / (totalSteps - 1) : 0;
      window.scrollTo({ top: docTop + p * span, behavior: 'smooth' });
    },
    []
  );

  return (
    <section
      id="extended-lookbooks"
      aria-label="Trending Full-Model Apparel Collections"
      className="relative z-20"
    >
      {/* 06. Diagonal Chromatic Split Runway */}
      <article
        ref={(el) => {
          sectionRefs.current[0] = el;
        }}
        className="relative h-[300vh] w-full select-none"
      >
        <DiagonalSplitRunwaySection
          progress={progresses[0] ?? 0}
          thumbnails={thumbnails}
          selectedColors={selectedColors}
          onScrollToStep={(stepIdx, total) => scrollToStep(0, stepIdx, total)}
          onOpenFullCategory={onOpenFullCategory}
          onOpenProduct={onOpenProduct}
          onCustomizeProduct={onCustomizeProduct}
        />
      </article>

      {/* 07. Kinetic Fanning Model Deck & Casual Matched Sets */}
      <article
        ref={(el) => {
          sectionRefs.current[1] = el;
        }}
        className="relative h-[300vh] w-full select-none"
      >
        <KineticStackCasualSection
          progress={progresses[1] ?? 0}
          thumbnails={thumbnails}
          selectedColors={selectedColors}
          onScrollToStep={(stepIdx, total) => scrollToStep(1, stepIdx, total)}
          onOpenFullCategory={onOpenFullCategory}
          onOpenProduct={onOpenProduct}
          onCustomizeProduct={onCustomizeProduct}
        />
      </article>

      {/* 08. Scandinavian Atelier Horizontal Lookbook Marquee */}
      <article
        ref={(el) => {
          sectionRefs.current[2] = el;
        }}
        className="relative h-[260vh] w-full select-none"
      >
        <AtelierMarqueeRailSection
          progress={progresses[2] ?? 0}
          thumbnails={thumbnails}
          selectedColors={selectedColors}
          onScrollToStep={(stepIdx, total) => scrollToStep(2, stepIdx, total)}
          onOpenFullCategory={onOpenFullCategory}
          onOpenProduct={onOpenProduct}
          onCustomizeProduct={onCustomizeProduct}
        />
      </article>

      {/* 09. Pro Athletics Arena Perspective Depth Tunnel */}
      <article
        ref={(el) => {
          sectionRefs.current[3] = el;
        }}
        className="relative h-[300vh] w-full select-none"
      >
        <CinematicArenaTunnelSection
          progress={progresses[3] ?? 0}
          thumbnails={thumbnails}
          selectedColors={selectedColors}
          onScrollToStep={(stepIdx, total) => scrollToStep(3, stepIdx, total)}
          onOpenFullCategory={onOpenFullCategory}
          onOpenProduct={onOpenProduct}
          onCustomizeProduct={onCustomizeProduct}
        />
      </article>

      {/* 10. Counter-Parallax Studio Fitness & Ready-to-Ship Archive */}
      <article
        ref={(el) => {
          sectionRefs.current[4] = el;
        }}
        className="relative h-[300vh] w-full select-none"
      >
        <AtelierArchiveShowroomSection
          progress={progresses[4] ?? 0}
          thumbnails={thumbnails}
          selectedColors={selectedColors}
          onScrollToStep={(stepIdx, total) => scrollToStep(4, stepIdx, total)}
          onOpenFullCategory={onOpenFullCategory}
          onOpenProduct={onOpenProduct}
          onCustomizeProduct={onCustomizeProduct}
        />
      </article>
    </section>
  );
}
