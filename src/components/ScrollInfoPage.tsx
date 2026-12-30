import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  PackageSearch,
  Phone,
} from 'lucide-react';
import { RESTORED_GLOBAL_OFFICES, SITE_BRAND } from '../data/brandConfig';
import {
  CA_BRAND_ASSETS,
  POLICY_PAGES,
  PolicyPageContent,
  SitePageId,
  WHY_US_CHAPTERS,
} from '../data/sitePages';
import { SiteFooter } from './SiteFooter';
import { BagLineItem } from './OutfitBagDrawer';
import { PretaggedQuoteProduct, QuoteInquiryForm } from './QuoteInquiryForm';

interface ScrollInfoPageProps {
  pageId: Exclude<SitePageId, 'home' | 'about'>;
  onNavigatePage: (page: SitePageId) => void;
  onSelectCategory: (mainCategoryId: string) => void;
  onBrowseCatalog: () => void;
  bagItems?: BagLineItem[];
  thumbnails?: Record<string, string>;
  pretaggedQuoteProduct?: PretaggedQuoteProduct | null;
  onConsumePretaggedQuoteProduct?: () => void;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return reduced;
}

function RevealBlock({
  children,
  delay = 0,
  className = '',
  reducedMotion = false,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  reducedMotion?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -36px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 26px, 0)',
        opacity: visible ? 1 : 0,
      }}
      className={`transition-all duration-700 ease-out will-change-[transform,opacity] ${className}`}
    >
      {children}
    </div>
  );
}

function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className = '',
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`flex flex-col items-center justify-center bg-[#181a1f] text-zinc-300 p-6 ${className}`}>
        <Layers className="h-8 w-8 text-[#e11d24] mb-2" />
        <p className="font-display text-sm font-bold text-center">{fallbackTitle}</p>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

// ============================================================================
// WHY US PAGE (Pinned 6-Chapter Scroll Runway)
// ============================================================================
function WhyUsView({
  reducedMotion,
  onNavigatePage,
  onBrowseCatalog,
}: {
  reducedMotion: boolean;
  onNavigatePage: (p: SitePageId) => void;
  onBrowseCatalog: () => void;
}) {
  const runwayRef = useRef<HTMLElement | null>(null);
  const [runwayProgress, setRunwayProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    let animating = false;
    let target = 0;
    let smooth = 0;

    const read = () => {
      if (!runwayRef.current) return;
      const r = runwayRef.current.getBoundingClientRect();
      const span = Math.max(1, runwayRef.current.offsetHeight - window.innerHeight);
      target = Math.max(0, Math.min(1, -r.top / span));
    };

    const tick = () => {
      smooth += (target - smooth) * (reducedMotion ? 1 : 0.16);
      setRunwayProgress(smooth);
      if (Math.abs(target - smooth) > 0.001) {
        rafId = requestAnimationFrame(tick);
      } else {
        setRunwayProgress(target);
        animating = false;
      }
    };

    const onScroll = () => {
      read();
      if (!animating) {
        animating = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    read();
    smooth = target;
    setRunwayProgress(smooth);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion]);

  const maxIdx = WHY_US_CHAPTERS.length - 1;
  const activeIdx = Math.min(maxIdx, Math.max(0, Math.round(runwayProgress * maxIdx)));
  const active = WHY_US_CHAPTERS[activeIdx];

  const scrollToChapter = useCallback((idx: number) => {
    if (!runwayRef.current) return;
    const span = Math.max(1, runwayRef.current.offsetHeight - window.innerHeight);
    const p = idx / Math.max(1, WHY_US_CHAPTERS.length - 1);
    window.scrollTo({ top: runwayRef.current.offsetTop + p * span, behavior: 'smooth' });
  }, []);

  return (
    <>
      {/* Hero Banner */}
      <section className="relative flex min-h-[78vh] w-full flex-col justify-between overflow-hidden bg-[#0d0e11] pt-[92px] pb-12 px-5 sm:px-10">
        <div className="pointer-events-none absolute inset-0">
          <ResilientImage
            src={CA_BRAND_ASSETS.qcShowroom}
            alt="Quality control garment showroom"
            fallbackTitle="Why Choose Us"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(13,14,17,0.78) 0%, rgba(13,14,17,0.62) 50%, rgba(13,14,17,0.92) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigatePage('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-zinc-200 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </button>
          <span className="text-xs font-medium text-zinc-300">
            6 Inside-the-Factory Chapters
          </span>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
            Why Choose Custom Apparel
          </p>
          <h1
            className="mt-2 max-w-3xl font-display text-[clamp(2.4rem,5vw,4.4rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-white"
            style={{ textWrap: 'balance' }}
          >
            Welcome to Custom Apparel — From Design to Delivery
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-zinc-200">
            We are passionate about creating high-quality, custom-made apparel that helps brands stand out. Explore our factory view, embroidery, printing, packing, express shipping, and global offices below.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => scrollToChapter(0)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#e11d24] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#c0141b] cursor-pointer"
            >
              <span>Start Factory Tour</span>
            </button>
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              <span>Browse Catalog</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-4 text-xs text-zinc-300">
          {WHY_US_CHAPTERS.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => scrollToChapter(idx)}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {ch.index} · {ch.label}
            </button>
          ))}
        </div>
      </section>

      {/* Pinned 6-Chapter Scroll Runway */}
      <section
        ref={runwayRef}
        aria-label="Custom Apparel factory tour chapters"
        className="relative h-[420vh] w-full bg-[#f5f3ee] text-[#0f1012]"
      >
        <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between overflow-hidden pt-[72px] sm:pt-[94px] pb-3 sm:pb-6 px-4 sm:px-10">
          <div className="mx-auto flex w-full max-w-7xl flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-2 sm:gap-3 border-b border-black/12 pb-2 sm:pb-3">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#e11d24]">
                Inside Custom Apparel · {active.index} / 0{WHY_US_CHAPTERS.length}
              </p>
              <h2 className="mt-0.5 font-display text-lg sm:text-3xl font-extrabold text-[#0f1012] truncate">
                {active.label}
              </h2>
            </div>

            <div className="flex w-full sm:w-auto flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-[#0f1012]/90 p-1">
              {WHY_US_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => scrollToChapter(idx)}
                  className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    idx === activeIdx
                      ? 'bg-[#e11d24] text-white'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {ch.index}
                </button>
              ))}
            </div>
          </div>

          <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center content-center gap-3 sm:gap-8 py-2 sm:py-4 lg:grid-cols-12 min-h-0">
            {/* Crossfading New-Logo Photo Frame */}
            <div className="relative lg:col-span-7 h-[180px] sm:h-[360px] lg:h-[470px] w-full overflow-hidden rounded-2xl border border-black/10 bg-[#0d0e11] shadow-[0_28px_65px_rgba(15,16,18,0.16)]">
              {WHY_US_CHAPTERS.map((ch, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <div
                    key={ch.id}
                    style={{
                      opacity: isActive ? 1 : 0,
                      transform: isActive ? 'scale(1)' : 'scale(1.04)',
                      zIndex: isActive ? 20 : 10,
                    }}
                    className="pointer-events-none absolute inset-0 transition-all duration-700 ease-out will-change-[opacity,transform]"
                  >
                    <ResilientImage
                      src={ch.imageUrl}
                      alt={ch.imageAlt}
                      fallbackTitle={ch.label}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                );
              })}
            </div>

            {/* Active Chapter Copy */}
            <div className="lg:col-span-5 flex flex-col justify-center gap-2.5 sm:gap-5">
              <div className="space-y-1.5 sm:space-y-3">
                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#e11d24]">
                  {active.index} · {active.label}
                </p>
                <h3
                  className="font-display text-lg sm:text-3xl font-extrabold text-[#0f1012]"
                  style={{ textWrap: 'balance' }}
                >
                  {active.title}
                </h3>
                <p className="text-xs sm:text-sm font-semibold text-zinc-800">{active.subtitle}</p>
                <p className="text-xs sm:text-base leading-relaxed text-zinc-600 line-clamp-3 sm:line-clamp-none">
                  {active.body}
                </p>
              </div>

              <ul className="space-y-1.5 sm:space-y-2.5 border-t border-black/12 pt-2.5 sm:pt-4">
                {active.bullets.map((b, i) => (
                  <li key={b} className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm text-zinc-800">
                    <span className="mt-0.5 font-mono text-[10px] sm:text-xs font-bold text-[#e11d24] tabular-nums shrink-0">
                      0{i + 1}
                    </span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 border-t border-black/12 pt-2 sm:pt-3 text-[11px] sm:text-xs text-zinc-600">
            <span className="font-medium truncate">Scroll to step through production stages</span>
            <button
              type="button"
              onClick={() => onNavigatePage('contact')}
              className="font-bold text-[#e11d24] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Quote →
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

// ============================================================================
// CONTACT US PAGE (Validated Inquiry Form + All 3 Global Offices)
// ============================================================================
function ContactUsView({
  reducedMotion,
  onNavigatePage,
  bagItems,
  thumbnails,
  pretaggedQuoteProduct,
  onConsumePretaggedQuoteProduct,
}: {
  reducedMotion: boolean;
  onNavigatePage: (p: SitePageId) => void;
  bagItems: BagLineItem[];
  thumbnails: Record<string, string>;
  pretaggedQuoteProduct?: PretaggedQuoteProduct | null;
  onConsumePretaggedQuoteProduct?: () => void;
}) {
  return (
    <>
      <section className="relative flex min-h-[50vh] w-full flex-col justify-between overflow-hidden bg-[#0d0e11] pt-[92px] pb-12 px-5 sm:px-10">
        <div className="pointer-events-none absolute inset-0">
          <ResilientImage
            src={CA_BRAND_ASSETS.factoryFacade}
            alt="Modern garment manufacturing facility exterior"
            fallbackTitle="Contact Us"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(13,14,17,0.82) 0%, rgba(13,14,17,0.68) 55%, rgba(13,14,17,0.92) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigatePage('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-zinc-200 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </button>
          <span className="text-xs text-zinc-300">Mon – Sat · 8:00 AM – 6:00 PM</span>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl py-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
            Direct Factory RFQ &amp; Contact
          </p>
          <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-extrabold tracking-[-0.03em] text-white">
            Custom Order &amp; Quote Form
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-zinc-200">
            Tag products from our catalog or bag, enter exact piece counts for each size (S, M, L, XL &amp; extended sizes), attach tech packs, and get a live wholesale estimate.
          </p>
        </div>
      </section>

      <section className="w-full bg-[#f5f3ee] px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto w-full max-w-7xl space-y-12">
          <RevealBlock reducedMotion={reducedMotion}>
            <QuoteInquiryForm
              bagItems={bagItems}
              thumbnails={thumbnails}
              pretaggedProduct={pretaggedQuoteProduct}
              onConsumePretaggedProduct={onConsumePretaggedQuoteProduct}
            />
          </RevealBlock>

          {/* Restored Global Offices & Direct Contact Channels */}
          <RevealBlock reducedMotion={reducedMotion} className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-t border-black/10 pt-10">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e11d24]">
                  Direct Factory &amp; Worldwide Desks
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#0f1012]">
                  Global Offices &amp; Contacts
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${SITE_BRAND.primaryEmail}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f1012] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#e11d24] transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>{SITE_BRAND.primaryEmail}</span>
                </a>
                <a
                  href={SITE_BRAND.whatsappBaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>{SITE_BRAND.whatsappDisplay}</span>
                </a>
                <a
                  href={SITE_BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Instagram"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-sm transition-transform hover:scale-105"
                  style={{
                    background:
                      'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
                <a
                  href={SITE_BRAND.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  title="TikTok"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#010101] shadow-sm transition-transform hover:scale-105"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path
                      fill="#25F4EE"
                      transform="translate(-0.7 -0.6)"
                      d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
                    />
                    <path
                      fill="#FE2C55"
                      transform="translate(0.7 0.6)"
                      d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
                    />
                    <path
                      fill="#FFFFFF"
                      d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
                    />
                  </svg>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {RESTORED_GLOBAL_OFFICES.map((office) => (
                <div
                  key={office.country}
                  className="rounded-2xl border border-black/10 bg-white p-5 space-y-2.5 shadow-[0_10px_28px_rgba(15,16,18,0.04)]"
                >
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#e11d24]">
                    {office.region}
                  </p>
                  <h3 className="font-display text-lg font-extrabold text-[#0f1012]">
                    {office.country}
                  </h3>
                  <p className="text-xs font-semibold text-zinc-500">{office.attn}</p>
                  <div className="space-y-1.5 pt-2 text-xs text-zinc-700 border-t border-zinc-100">
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e11d24]" />
                      <span>{office.address}</span>
                    </p>
                    {office.phone && (
                      <p className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-[#0f1012]" />
                        <a href={`tel:${office.phone.replace(/[^+\d]/g, '')}`} className="hover:text-[#e11d24]">
                          {office.phone}
                        </a>
                      </p>
                    )}
                    <p className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#0f1012]" />
                      <a href={`mailto:${office.email}`} className="hover:text-[#e11d24]">
                        {office.email}
                      </a>
                    </p>
                    <p className="text-[11px] text-zinc-500 pt-1">{office.hours}</p>
                  </div>
                </div>
              ))}
            </div>
          </RevealBlock>
        </div>
      </section>
    </>
  );
}

// ============================================================================
// TRACK ORDER PAGE
// ============================================================================
function TrackOrderView({
  reducedMotion,
  onNavigatePage,
}: {
  reducedMotion: boolean;
  onNavigatePage: (p: SitePageId) => void;
}) {
  const [orderId, setOrderId] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(false);

  const handleTrack = (e: FormEvent) => {
    e.preventDefault();
    if (!orderId.trim() || !billingEmail.trim()) {
      setError('Please enter both your Order ID and Billing email.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(billingEmail.trim())) {
      setError('Please enter a valid billing email address.');
      return;
    }
    setError('');
    setChecked(true);
  };

  return (
    <>
      <section className="relative flex min-h-[54vh] w-full flex-col justify-between overflow-hidden bg-[#0d0e11] pt-[92px] pb-12 px-5 sm:px-10">
        <div className="pointer-events-none absolute inset-0">
          <ResilientImage
            src={CA_BRAND_ASSETS.packingShipping}
            alt="Custom Apparel export cartons ready for tracked courier delivery"
            fallbackTitle="Track Your Order"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(13,14,17,0.84) 0%, rgba(13,14,17,0.72) 55%, rgba(13,14,17,0.92) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigatePage('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-zinc-200 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </button>
          <span className="text-xs text-zinc-300">DHL Express · FedEx · UPS · USPS</span>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
            Order Status Lookup
          </p>
          <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,4rem)] font-extrabold tracking-[-0.03em] text-white">
            Track Your Order
          </h1>
          <p className="mt-3 max-w-xl text-sm sm:text-base text-zinc-200">
            Enter your Order ID from your receipt or confirmation email along with your billing email address.
          </p>
        </div>
      </section>

      <section className="w-full bg-[#f5f3ee] px-5 py-16 sm:px-10 sm:py-24">
        <RevealBlock reducedMotion={reducedMotion} className="mx-auto max-w-2xl rounded-2xl border border-black/10 bg-white p-6 sm:p-10 shadow-[0_20px_50px_rgba(15,16,18,0.06)]">
          <form onSubmit={handleTrack} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Order ID *
              </label>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Found in your order confirmation email"
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Billing Email *
              </label>
              <input
                type="email"
                value={billingEmail}
                onChange={(e) => setBillingEmail(e.target.value)}
                placeholder="Email you used during checkout"
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
              />
            </div>

            {error && <p className="text-xs font-semibold text-[#e11d24]">{error}</p>}

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#e11d24] px-6 py-3 text-sm font-bold text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
            >
              <PackageSearch className="h-4 w-4" />
              <span>Track Order</span>
            </button>
          </form>

          {checked && (
            <div className="mt-8 rounded-xl border border-black/10 bg-[#f5f3ee] p-5 text-sm text-zinc-700 space-y-2">
              <p className="font-display font-bold text-[#0f1012]">
                Live carrier tracking lookup for Order <span className="tabular-nums text-[#e11d24]">{orderId}</span>
              </p>
              <p className="leading-relaxed">
                Real-time production updates and courier airway bill tracking are provided once your order ships.
              </p>
            </div>
          )}
        </RevealBlock>
      </section>
    </>
  );
}

// ============================================================================
// EDITORIAL POLICY / LEGAL PAGE (Sticky Scroll-Spy TOC + Animated Chapters)
// ============================================================================
function PolicyView({
  content,
  reducedMotion,
  onNavigatePage,
}: {
  content: PolicyPageContent;
  reducedMotion: boolean;
  onNavigatePage: (p: SitePageId) => void;
}) {
  const [activeSecId, setActiveSecId] = useState(content.sections[0]?.id ?? '');

  useEffect(() => {
    setActiveSecId(content.sections[0]?.id ?? '');
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveSecId(visible.target.id);
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 }
    );
    for (const s of content.sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [content]);

  return (
    <>
      <section className="relative flex min-h-[54vh] w-full flex-col justify-between overflow-hidden bg-[#0d0e11] pt-[92px] pb-12 px-5 sm:px-10">
        <div className="pointer-events-none absolute inset-0">
          <ResilientImage
            src={content.heroImage}
            alt={content.heroAlt}
            fallbackTitle={content.title}
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(13,14,17,0.84) 0%, rgba(13,14,17,0.70) 55%, rgba(13,14,17,0.92) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigatePage('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-zinc-200 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </button>
          <span className="text-xs text-zinc-300">{content.metaNote}</span>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
            {content.kicker}
          </p>
          <h1
            className="mt-2 max-w-3xl font-display text-[clamp(2rem,4.5vw,3.8rem)] font-extrabold leading-tight tracking-[-0.03em] text-white"
            style={{ textWrap: 'balance' }}
          >
            {content.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-zinc-200">
            {content.subtitle}
          </p>
        </div>
      </section>

      <section className="w-full bg-[#f5f3ee] px-5 py-16 sm:px-10 sm:py-24">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Sticky TOC */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-[96px] rounded-2xl border border-black/10 bg-white p-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                Contents
              </p>
              <nav className="flex flex-col gap-1">
                {content.sections.map((s) => {
                  const isActive = s.id === activeSecId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        document
                          .getElementById(s.id)
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0f1012] text-white'
                          : 'text-zinc-600 hover:bg-zinc-100 hover:text-[#0f1012]'
                      }`}
                    >
                      <span className={`font-mono tabular-nums ${isActive ? 'text-[#e11d24]' : 'text-zinc-400'}`}>
                        {s.number}
                      </span>
                      <span>{s.title}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Right Animated Chapters */}
          <div className="lg:col-span-8 space-y-6">
            {content.sections.map((sec, idx) => (
              <RevealBlock
                key={sec.id}
                delay={idx * 50}
                reducedMotion={reducedMotion}
              >
                <article
                  id={sec.id}
                  className="scroll-mt-24 rounded-2xl border border-black/10 bg-white p-6 sm:p-8 space-y-4"
                >
                  <div className="flex items-baseline gap-3 border-b border-black/10 pb-3">
                    <span className="font-mono text-xs font-bold text-[#e11d24] tabular-nums">
                      {sec.number}
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0f1012]">
                      {sec.title}
                    </h2>
                  </div>
                  <div className="space-y-3 text-sm sm:text-base leading-relaxed text-zinc-700">
                    {sec.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  {sec.list && (
                    <ul className="space-y-2 border-t border-black/10 pt-4">
                      {sec.list.map((li, i) => (
                        <li
                          key={li}
                          className="flex items-start gap-3 text-sm text-zinc-800"
                        >
                          <span className="mt-0.5 font-mono text-xs font-bold text-[#e11d24] tabular-nums">
                            0{i + 1}
                          </span>
                          <span>{li}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function ScrollInfoPage({
  pageId,
  onNavigatePage,
  onSelectCategory,
  onBrowseCatalog,
  bagItems = [],
  thumbnails = {},
  pretaggedQuoteProduct = null,
  onConsumePretaggedQuoteProduct,
}: ScrollInfoPageProps) {
  const reducedMotion = useReducedMotion();
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const span = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const p = Math.max(0, Math.min(1, window.scrollY / span));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pageId]);

  return (
    <div className="relative min-h-screen w-full bg-[#f5f3ee] text-[#0f1012]">
      {/* Slim Red Top Scroll Progress Bar */}
      <div
        className="pointer-events-none fixed inset-x-0 top-[60px] sm:top-[66px] z-[44] h-[3px] bg-black/5"
        aria-hidden="true"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#e11d24] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {pageId === 'why-us' && (
        <WhyUsView
          reducedMotion={reducedMotion}
          onNavigatePage={onNavigatePage}
          onBrowseCatalog={onBrowseCatalog}
        />
      )}

      {pageId === 'contact' && (
        <ContactUsView
          reducedMotion={reducedMotion}
          onNavigatePage={onNavigatePage}
          bagItems={bagItems}
          thumbnails={thumbnails}
          pretaggedQuoteProduct={pretaggedQuoteProduct}
          onConsumePretaggedQuoteProduct={onConsumePretaggedQuoteProduct}
        />
      )}

      {pageId === 'track-order' && (
        <TrackOrderView
          reducedMotion={reducedMotion}
          onNavigatePage={onNavigatePage}
        />
      )}

      {pageId !== 'why-us' && pageId !== 'contact' && pageId !== 'track-order' && (
        <PolicyView
          content={POLICY_PAGES[pageId]}
          reducedMotion={reducedMotion}
          onNavigatePage={onNavigatePage}
        />
      )}

      <SiteFooter
        onNavigatePage={onNavigatePage}
        onSelectCategory={onSelectCategory}
        onSelectWholesale={onBrowseCatalog}
      />
    </div>
  );
}
