import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Globe,
  Headphones,
  Layers,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { MANUFACTURING_PROCESS_BANNER } from '../data/catalog';
import { CA_BRAND_ASSETS, SitePageId } from '../data/sitePages';
import { SiteFooter } from './SiteFooter';

interface AboutUsPageProps {
  onBrowseCatalog: () => void;
  onGoHome: () => void;
  onNavigatePage: (page: SitePageId) => void;
  onSelectCategory: (mainCategoryId: string) => void;
}

interface PillarSlide {
  id: string;
  index: string;
  kicker: string;
  title: string;
  body: string;
  highlights: string[];
  imageUrl: string;
  imageAlt: string;
  objectPos?: string;
}

const PILLAR_SLIDES: PillarSlide[] = [
  {
    id: 'embroidery',
    index: '01',
    kicker: 'In-House Stitch Floor',
    title: 'Premium Embroidery Services',
    body: 'With our state-of-the-art embroidery machines and skilled operators, we deliver top-quality embroidery on a variety of products. Embroidery is perfect for small batches, textured or heavy fabrics, synthetic materials, and challenging surfaces like caps and bags. You would be surprised at what we can embroider.',
    highlights: [
      'Small batches & bulk production',
      'Heavy, textured & synthetic fabrics',
      'Caps, varsity sleeves, patches & bags',
    ],
    imageUrl: CA_BRAND_ASSETS.embroideryFloor,
    imageAlt: 'Custom Apparel multi-head embroidery machine bearing the golden CA logo stitching navy satin fabric',
    objectPos: 'object-center',
  },
  {
    id: 'screen-printing',
    index: '02',
    kicker: 'Precision Ink Registration',
    title: 'High-Quality Screen-Printing',
    body: 'Our in-house screen-printing facilities allow us to produce crisp, vibrant designs with precision. Ideal for fine details, exact color matches, large designs, and bulk orders, screen-printing works especially well on lightweight fabrics.',
    highlights: [
      'Fine detail & exact color matching',
      'Large front & back graphic placements',
      'Ideal for lightweight tees & bulk runs',
    ],
    imageUrl: CA_BRAND_ASSETS.screenPrinting,
    imageAlt: 'Automated screen-printing workshop with the golden CA Custom Apparel wall logo',
    objectPos: 'object-center',
  },
  {
    id: 'digital-consultation',
    index: '03',
    kicker: 'End-to-End Advisory',
    title: 'Digital Services & Brand Consultation',
    body: 'With complete control over embroidery, screen-printing, and digital services under one roof, we eliminate reliance on third parties. Our experienced sales team recommends the best products tailored to your goals—and if there is ever a quality issue, we replace the item immediately.',
    highlights: [
      'Zero third-party outsourcing delays',
      'Dedicated product & fabric consultation',
      'Immediate replacement quality guarantee',
    ],
    imageUrl: CA_BRAND_ASSETS.designConsultation,
    imageAlt: 'Custom apparel consultation desk with fabric swatches, Pantone books, and golden CA spec folder',
    objectPos: 'object-center',
  },
];

const MISSION_PILLARS = [
  {
    number: '01',
    title: '100% Custom Design',
    body: 'We bring your unique vision to life with fully customizable apparel. From fabrics to prints, every detail is tailored to your style.',
  },
  {
    number: '02',
    title: 'High Quality Products',
    body: 'Our commitment to excellence ensures premium materials and top-notch craftsmanship, delivering durable and stylish apparel every time.',
  },
  {
    number: '03',
    title: '24/7 Customer Service',
    body: 'We are always here to assist you. Our dedicated support team is available around the clock to answer your queries and ensure a seamless experience.',
  },
];

const STATS = [
  { value: 13, suffix: '+', label: 'Years of Working' },
  { value: 100, suffix: '+', label: 'Custom Products' },
  { value: 100, suffix: 'k', label: 'Orders Delivered' },
  { value: 50, suffix: 'k+', label: 'Happy Customers' },
];

const TEAM_MEMBERS = [
  {
    name: 'Jabbar Ahmed',
    role: 'CEO, Custom Apparel',
    location: 'Sialkot, Pakistan HQ',
    imageUrl: '/assets/about/jabbar-pk-custom-apparel-sq.webp',
    alt: 'Jabbar Ahmed, CEO of Custom Apparel',
  },
  {
    name: 'Shehzad Ahmed',
    role: 'Marketing Manager, Custom Apparel',
    location: 'Cepoy, France Office',
    imageUrl: '/assets/about/shehzad-fr-custom-apparel-sq.webp',
    alt: 'Shehzad Ahmed, Marketing Manager at Custom Apparel',
  },
  {
    name: 'Kashif Latif',
    role: 'Sales Director, Custom Apparel',
    location: 'Herndon, Virginia USA',
    imageUrl: '/assets/about/kashif-latif-custom-apparel-sq.webp',
    alt: 'Kashif Latif, Sales Director at Custom Apparel',
  },
];

const SERVICE_GUARANTEES = [
  {
    icon: Truck,
    title: 'Fast Shipping',
    body: 'Quick worldwide delivery by DHL Express with full tracking.',
  },
  {
    icon: Headphones,
    title: 'Customer Support 24/7',
    body: 'Instant access to responsive production support every day.',
  },
  {
    icon: ShieldCheck,
    title: '100% Secure Payment',
    body: 'Verified, protected payment channels for global wholesale orders.',
  },
];

const GLOBAL_OFFICES = [
  {
    region: 'Headquarters & Factory',
    country: 'Pakistan',
    attn: 'Jabbar Ahmed · CEO',
    address: 'Akbra Bad Road, Opp Masjid, Noor Ullah, Sialkot, 51310 – Pakistan',
    phone: '+92 300 6237666',
    email: 'sales@customiseapparels.biz',
    hours: 'Mon – Sat · 8:00 AM – 6:00 PM',
  },
  {
    region: 'North America Office',
    country: 'United States',
    attn: 'Attn: Kashif Latif · Sales Director',
    address: '2220 Astoria Circle 106, Herndon, VA 20170 – USA',
    phone: null,
    email: 'sales@customiseapparels.biz',
    hours: 'Dedicated US brand & bulk support',
  },
  {
    region: 'Europe Office',
    country: 'France',
    attn: 'Attn: Shehzad Shafique · Marketing',
    address: '29 rue saint Antoine, 45120 Cepoy – France',
    phone: null,
    email: 'sales@customiseapparels.biz',
    hours: 'Dedicated EU distribution support',
  },
];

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

function RevealOnScroll({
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
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 28px, 0)',
        opacity: visible ? 1 : 0,
      }}
      className={`transition-all duration-700 ease-out will-change-[transform,opacity] ${className}`}
    >
      {children}
    </div>
  );
}

function AnimatedCounter({
  value,
  suffix,
  active,
  reducedMotion,
}: {
  value: number;
  suffix: string;
  active: boolean;
  reducedMotion: boolean;
}) {
  const [display, setDisplay] = useState(reducedMotion ? value : 0);

  useEffect(() => {
    if (!active) return;
    if (reducedMotion) {
      setDisplay(value);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const duration = 1400;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * value));
      if (t < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, value, reducedMotion]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

function ResilientPhoto({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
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

export function AboutUsPage({
  onBrowseCatalog,
  onGoHome,
  onNavigatePage,
  onSelectCategory,
}: AboutUsPageProps) {
  const reducedMotion = useReducedMotion();

  const pageProgressBarRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const pillarsRef = useRef<HTMLElement | null>(null);
  const statsRef = useRef<HTMLElement | null>(null);
  const storyImgRef = useRef<HTMLDivElement | null>(null);

  const [heroProgress, setHeroProgress] = useState(0);
  const [pillarsProgress, setPillarsProgress] = useState(0);
  const [storyParallaxY, setStoryParallaxY] = useState(0);
  const [statsVisible, setStatsVisible] = useState(false);

  // Trigger counter animation when stats strip enters viewport
  useEffect(() => {
    if (reducedMotion) {
      setStatsVisible(true);
      return;
    }
    const el = statsRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStatsVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  // Smooth damped RAF scroll controller powering Hero, Pillars Runway & global progress line
  useEffect(() => {
    let rafId = 0;
    let animating = false;

    const target = { page: 0, hero: 0, pillars: 0, storyY: 0 };
    const smooth = { page: 0, hero: 0, pillars: 0, storyY: 0 };

    const readTargets = () => {
      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      target.page = Math.max(0, Math.min(1, window.scrollY / docHeight));

      if (heroRef.current) {
        const r = heroRef.current.getBoundingClientRect();
        const span = Math.max(1, heroRef.current.offsetHeight - window.innerHeight);
        target.hero = Math.max(0, Math.min(1, -r.top / span));
      }

      if (pillarsRef.current) {
        const r = pillarsRef.current.getBoundingClientRect();
        const span = Math.max(1, pillarsRef.current.offsetHeight - window.innerHeight);
        target.pillars = Math.max(0, Math.min(1, -r.top / span));
      }

      if (storyImgRef.current) {
        const r = storyImgRef.current.getBoundingClientRect();
        const centerOffset = r.top + r.height / 2 - window.innerHeight / 2;
        const norm = Math.max(-1, Math.min(1, centerOffset / window.innerHeight));
        target.storyY = norm * 28;
      }
    };

    const apply = () => {
      if (pageProgressBarRef.current) {
        pageProgressBarRef.current.style.transform = `scaleX(${smooth.page})`;
      }
      setHeroProgress(smooth.hero);
      setPillarsProgress(smooth.pillars);
      setStoryParallaxY(smooth.storyY);
    };

    const tick = () => {
      const k = reducedMotion ? 1 : 0.16;
      smooth.page += (target.page - smooth.page) * k;
      smooth.hero += (target.hero - smooth.hero) * k;
      smooth.pillars += (target.pillars - smooth.pillars) * k;
      smooth.storyY += (target.storyY - smooth.storyY) * k;
      apply();

      const remaining =
        Math.abs(target.page - smooth.page) +
        Math.abs(target.hero - smooth.hero) +
        Math.abs(target.pillars - smooth.pillars) +
        Math.abs(target.storyY - smooth.storyY) * 0.01;

      if (remaining > 0.001) {
        rafId = requestAnimationFrame(tick);
      } else {
        smooth.page = target.page;
        smooth.hero = target.hero;
        smooth.pillars = target.pillars;
        smooth.storyY = target.storyY;
        apply();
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
    Object.assign(smooth, target);
    apply();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion]);

  const activePillarIdx = Math.min(
    PILLAR_SLIDES.length - 1,
    Math.max(0, Math.round(pillarsProgress * (PILLAR_SLIDES.length - 1)))
  );
  const activePillar = PILLAR_SLIDES[activePillarIdx];

  const scrollToPillar = useCallback((idx: number) => {
    const el = pillarsRef.current;
    if (!el) return;
    const span = Math.max(1, el.offsetHeight - window.innerHeight);
    const p = idx / Math.max(1, PILLAR_SLIDES.length - 1);
    window.scrollTo({ top: el.offsetTop + p * span, behavior: 'smooth' });
  }, []);

  // Scroll-linked hero motion values
  const heroBgScale = reducedMotion ? 1.02 : 1.02 + heroProgress * 0.14;
  const heroTextY = reducedMotion ? 0 : heroProgress * -52;
  const heroWordX = reducedMotion ? 0 : heroProgress * -64;
  const heroWordX2 = reducedMotion ? 0 : heroProgress * 64;

  return (
    <div className="relative min-h-screen w-full bg-[#f5f3ee] text-[#0f1012]">
      {/* Fixed Slim Red Scroll Progress Bar beneath Top Navigation */}
      <div
        className="pointer-events-none fixed inset-x-0 top-[60px] sm:top-[66px] z-[44] h-[3px] bg-black/5"
        aria-hidden="true"
      >
        <div
          ref={pageProgressBarRef}
          className="h-full w-full origin-left bg-[#e11d24] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* ===================================================================== */}
      {/* 1. PINNED SCROLL-DRIVEN CINEMATIC HERO (Real Factory Exterior Photo)  */}
      {/* ===================================================================== */}
      <section
        ref={heroRef}
        aria-label="About Custom Apparel hero"
        className="relative h-[165vh] w-full bg-[#0d0e11]"
      >
        <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between overflow-hidden pt-[72px] sm:pt-[96px] pb-5 sm:pb-12 px-4 sm:px-10">
          {/* Parallax Real Factory Background */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="h-full w-full will-change-transform"
              style={{ transform: `scale(${heroBgScale})` }}
            >
              <ResilientPhoto
                src={CA_BRAND_ASSETS.factoryFacade}
                alt="Custom Apparel modern factory headquarters displaying the golden CA logo"
                fallbackTitle="Custom Apparel Factory"
                className="h-full w-full object-cover object-center"
              />
            </div>
            {/* Measured Contrast Scrim ensuring >= 4.5:1 text legibility */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(13,14,17,0.80) 0%, rgba(13,14,17,0.62) 45%, rgba(13,14,17,0.90) 100%)',
              }}
            />
          </div>

          {/* Top Quiet Breadcrumb & Back Link */}
          <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 sm:gap-4">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold tracking-[0.1em] uppercase text-zinc-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </button>
            <p className="text-[10px] sm:text-xs font-medium tracking-[0.08em] sm:tracking-[0.14em] text-zinc-300 truncate">
              Pakistan · USA · France
            </p>
          </div>

          {/* Center Kinetic Wordmark + Headline */}
          <div
            className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start gap-3 sm:gap-5 will-change-transform"
            style={{ transform: `translate3d(0, ${heroTextY}px, 0)` }}
          >
            <div className="w-full overflow-hidden">
              <p
                className="font-display text-[clamp(2.4rem,10.5vw,8.6rem)] font-extrabold leading-[0.88] tracking-[-0.04em] text-white/95 will-change-transform"
                style={{ transform: `translate3d(${heroWordX}px, 0, 0)` }}
              >
                OUR JOURNEY
              </p>
              <p
                className="font-display text-[clamp(1.65rem,6vw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.02em] text-[#e11d24] will-change-transform"
                style={{ transform: `translate3d(${heroWordX2}px, 0, 0)` }}
              >
                CUSTOM APPAREL
              </p>
            </div>

            <div className="max-w-2xl space-y-2.5 sm:space-y-4">
              <h1
                className="font-display text-[clamp(1.25rem,3vw,2.5rem)] font-extrabold leading-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                Legacy of Quality and Excellence in Custom Clothing Manufacturing
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-zinc-200">
                Years perfecting our craft in clothing and promotional products—backed by full in-house embroidery, screen-printing, and digital production with zero reliance on third parties.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onBrowseCatalog}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#e11d24] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#c0141b] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Browse Complete Catalog</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('about-story')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Our Story</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Anchor Line */}
          <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between border-t border-white/15 pt-4 text-xs text-zinc-300">
            <span>Custom Outerwear · Fleece · Streetwear · Sportswear · Promotional Goods</span>
            <span className="tabular-nums font-semibold text-white">
              Scroll to explore
            </span>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. WHO WE ARE & SUPPLIER STORY (Editorial Split + Scroll Parallax)    */}
      {/* ===================================================================== */}
      <section
        id="about-story"
        aria-label="Our story and manufacturing capabilities"
        className="relative w-full bg-[#f5f3ee] px-5 py-20 sm:px-10 sm:py-28"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-center gap-7 lg:col-span-6">
            <RevealOnScroll reducedMotion={reducedMotion}>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
                01. About Custom Apparel
              </p>
              <h2
                className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.02em] text-[#0f1012]"
                style={{ textWrap: 'balance' }}
              >
                Your Trusted Clothing &amp; Promotional Goods Supplier
              </h2>
            </RevealOnScroll>

            <RevealOnScroll delay={90} reducedMotion={reducedMotion} className="space-y-4 text-sm sm:text-base leading-relaxed text-zinc-700 max-w-[65ch]">
              <p>
                At Custom Apparel, we have spent years perfecting our craft in clothing and promotional products, gaining extensive industry knowledge along the way. With our in-house embroidery, screen-printing, and digital services, we ensure complete control over production—eliminating reliance on third parties. This allows us to offer competitive pricing while meeting your deadlines with efficiency.
              </p>
              <p>
                As a leading supplier of clothing and promotional goods, we partner with top-tier wholesale suppliers to bring you a wide range of high-quality products at fantastic prices. Our expertise enables us to recommend the best products for your needs, ensuring both quality and value.
              </p>
              <p>
                We also offer a specialized consultation service—our experienced sales team is ready to assist you in finding the right products tailored to your requirements. Plus, we stand behind our quality: if there is ever an issue, we replace the item immediately.
              </p>
            </RevealOnScroll>

            <RevealOnScroll delay={160} reducedMotion={reducedMotion}>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-black/12 pt-5 text-xs font-semibold text-[#0f1012]">
                <span>100% In-House Production</span>
                <span className="text-black/25" aria-hidden="true">·</span>
                <span>Zero Third-Party Reliance</span>
                <span className="text-black/25" aria-hidden="true">·</span>
                <span>Immediate Replacement Guarantee</span>
              </div>
            </RevealOnScroll>
          </div>

          <div className="lg:col-span-6 flex items-center">
            <div
              ref={storyImgRef}
              className="relative w-full overflow-hidden rounded-2xl border border-black/10 bg-[#0f1012] shadow-[0_24px_60px_rgba(15,16,18,0.12)]"
            >
              <div
                className="aspect-[16/10] w-full overflow-hidden"
              >
                <div
                  className="h-[114%] w-full -mt-[7%] will-change-transform"
                  style={{
                    transform: `translate3d(0, ${storyParallaxY}px, 0)`,
                  }}
                >
                  <ResilientPhoto
                    src={CA_BRAND_ASSETS.qcShowroom}
                    alt="Custom Apparel quality control and global showroom with the golden CA logo"
                    fallbackTitle="Sialkot Production Facility"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-5 py-4 border-t border-black/10">
                <div>
                  <p className="font-display text-sm font-bold text-[#0f1012]">
                    Custom Apparel Factory HQ
                  </p>
                  <p className="text-xs text-zinc-600">
                    Akbra Bad Road, Opp Masjid, Noor Ullah, Sialkot, 51310 – Pakistan
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#e11d24]">
                  Est. 13+ Years
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. PINNED SCROLL-DRIVEN PRODUCTION CAPABILITIES (Home-Style Runway)   */}
      {/* ===================================================================== */}
      <section
        ref={pillarsRef}
        aria-label="In-house embroidery, screen-printing, and digital services"
        className="relative h-[250vh] w-full bg-[#0d0e11] text-white"
      >
        <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-between overflow-hidden pt-[72px] sm:pt-[94px] pb-3 sm:pb-6 px-4 sm:px-10">
          {/* Header & Step Controls */}
          <div className="mx-auto flex w-full max-w-7xl flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-2 sm:gap-4 border-b border-white/12 pb-2 sm:pb-3">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#e11d24] truncate">
                02. In-House Manufacturing Craft
              </p>
              <h2 className="mt-0.5 sm:mt-1 font-display text-lg sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white truncate">
                Embroidery, Printing &amp; Digital
              </h2>
            </div>

            <div className="flex w-full sm:w-auto flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar rounded-lg bg-white/10 p-1">
              {PILLAR_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => scrollToPillar(idx)}
                  className={`shrink-0 rounded-md px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    idx === activePillarIdx
                      ? 'bg-[#e11d24] text-white'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {s.index} · {s.id === 'embroidery' ? 'Embroidery' : s.id === 'screen-printing' ? 'Printing' : 'Consultation'}
                </button>
              ))}
            </div>
          </div>

          {/* Main Split Stage: Crossfading Full-Bleed Craft Photo + Editorial Copy */}
          <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center content-center gap-3 sm:gap-8 py-2 sm:py-4 lg:grid-cols-12 min-h-0">
            {/* Left Photo Frame */}
            <div className="relative lg:col-span-6 h-[175px] sm:h-[360px] lg:h-[460px] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#16181d] shadow-[0_30px_70px_rgba(0,0,0,0.45)]">
              {PILLAR_SLIDES.map((slide, idx) => {
                const isActive = idx === activePillarIdx;
                return (
                  <div
                    key={slide.id}
                    style={{
                      opacity: isActive ? 1 : 0,
                      transform: isActive ? 'scale(1)' : 'scale(1.04)',
                      zIndex: isActive ? 20 : 10,
                    }}
                    className="pointer-events-none absolute inset-0 transition-all duration-700 ease-out will-change-[opacity,transform]"
                  >
                    <ResilientPhoto
                      src={slide.imageUrl}
                      alt={slide.imageAlt}
                      fallbackTitle={slide.title}
                      className={`h-full w-full object-cover ${slide.objectPos ?? 'object-center'}`}
                    />
                  </div>
                );
              })}
            </div>

            {/* Right Active Capability Details */}
            <div className="lg:col-span-6 flex flex-col justify-center gap-2.5 sm:gap-5">
              <div className="space-y-1.5 sm:space-y-3">
                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#e11d24]">
                  {activePillar.index} · {activePillar.kicker}
                </p>
                <h3
                  className="font-display text-lg sm:text-3xl lg:text-4xl font-extrabold text-white"
                  style={{ textWrap: 'balance' }}
                >
                  {activePillar.title}
                </h3>
                <p className="text-xs sm:text-base leading-relaxed text-zinc-300 max-w-[60ch] line-clamp-3 sm:line-clamp-none">
                  {activePillar.body}
                </p>
              </div>

              <ul className="space-y-1.5 sm:space-y-2.5 border-t border-white/12 pt-2.5 sm:pt-5">
                {activePillar.highlights.map((h, i) => (
                  <li
                    key={h}
                    className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm font-medium text-zinc-100"
                  >
                    <span className="font-mono text-[10px] sm:text-xs font-bold text-[#e11d24] tabular-nums">
                      0{i + 1}
                    </span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="hidden sm:flex flex-wrap items-center gap-2 pt-2 text-xs text-zinc-400">
                <span>Workflow:</span>
                {MANUFACTURING_PROCESS_BANNER.steps.slice(0, 4).map((step, i) => (
                  <span key={step} className="inline-flex items-center gap-2">
                    <span className="text-zinc-200 font-medium">{step}</span>
                    {i < 3 && <span className="text-[#e11d24]">→</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Progress Strip */}
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 border-t border-white/12 pt-2 sm:pt-3 text-[11px] sm:text-xs text-zinc-400">
            <span className="font-mono tabular-nums font-semibold text-white shrink-0">
              {activePillar.index} / 0{PILLAR_SLIDES.length}
            </span>
            <span className="truncate">
              <span className="sm:hidden">Scroll to explore craft stages</span>
              <span className="hidden sm:inline">At Custom Apparel, we combine experience, innovation, and craftsmanship to bring your brand to life.</span>
            </span>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. MISSION STATEMENT + CORE COMMITMENTS + ANIMATED COUNTERS           */}
      {/* ===================================================================== */}
      <section
        aria-label="Our mission and commitments"
        className="relative w-full bg-white px-5 py-20 sm:px-10 sm:py-28 border-b border-black/10"
      >
        <div className="mx-auto max-w-7xl">
          <RevealOnScroll reducedMotion={reducedMotion} className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
              03. Our Mission
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.02em] text-[#0f1012]"
              style={{ textWrap: 'balance' }}
            >
              “To Serve You, To Comfort You — We Are All For You.”
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-600">
              Let&apos;s create something amazing together. Every garment leaves our facility inspected, matched to your exact specifications, and built for everyday wear.
            </p>
          </RevealOnScroll>

          {/* 3 Clean Hairline-Separated Mission Commitments (Zero card-in-card nesting) */}
          <div className="mt-14 grid grid-cols-1 gap-10 border-t border-black/12 pt-10 md:grid-cols-3">
            {MISSION_PILLARS.map((pillar, idx) => (
              <RevealOnScroll
                key={pillar.number}
                delay={idx * 90}
                reducedMotion={reducedMotion}
                className="space-y-3"
              >
                <span className="font-mono text-xs font-bold tracking-wider text-[#e11d24] tabular-nums">
                  {pillar.number}
                </span>
                <h3 className="font-display text-xl font-extrabold text-[#0f1012]">
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-600">
                  {pillar.body}
                </p>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Full-Width Animated Milestone Counter Strip */}
      <section
        ref={statsRef}
        aria-label="Custom Apparel milestones"
        className="w-full bg-[#0f1012] px-5 py-16 text-white sm:px-10 sm:py-20"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-8 lg:grid-cols-4">
          {STATS.map((stat, idx) => (
            <RevealOnScroll
              key={stat.label}
              delay={idx * 70}
              reducedMotion={reducedMotion}
              className="flex flex-col gap-1 border-t border-white/15 pt-5"
            >
              <p className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white">
                <AnimatedCounter
                  value={stat.value}
                  suffix={stat.suffix}
                  active={statsVisible}
                  reducedMotion={reducedMotion}
                />
              </p>
              <p className="text-xs sm:text-sm font-medium text-zinc-400">
                {stat.label}
              </p>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. LEADERSHIP TEAM (Real Portraits from customiseapparels.biz)        */}
      {/* ===================================================================== */}
      <section
        aria-label="Custom Apparel leadership team"
        className="w-full bg-[#f5f3ee] px-5 py-20 sm:px-10 sm:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <RevealOnScroll reducedMotion={reducedMotion} className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-black/12 pb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
                04. Our Team
              </p>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] text-[#0f1012]">
                Leadership Across Pakistan, USA &amp; France
              </h2>
            </div>
            <p className="max-w-md text-sm text-zinc-600">
              Dedicated leadership coordinating production, quality control, and international brand partnerships.
            </p>
          </RevealOnScroll>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {TEAM_MEMBERS.map((member, idx) => (
              <RevealOnScroll
                key={member.name}
                delay={idx * 90}
                reducedMotion={reducedMotion}
                className="group flex flex-col items-center rounded-2xl border border-black/10 bg-white px-6 py-8 text-center transition-transform duration-300 hover:-translate-y-1.5 shadow-[0_14px_38px_rgba(15,16,18,0.06)]"
              >
                <div className="h-44 w-44 overflow-hidden rounded-full border border-black/10 bg-[#f5f3ee]">
                  <ResilientPhoto
                    src={member.imageUrl}
                    alt={member.alt}
                    fallbackTitle={member.name}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-6 font-display text-xl font-extrabold text-[#0f1012]">
                  {member.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-[#e11d24]">
                  {member.role}
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  {member.location}
                </p>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 6. SERVICE GUARANTEES + GLOBAL OFFICES & CONTACT                      */}
      {/* ===================================================================== */}
      <section
        aria-label="Shipping guarantees and global offices"
        className="w-full bg-white px-5 py-20 sm:px-10 sm:py-24 border-t border-black/10"
      >
        <div className="mx-auto max-w-7xl space-y-16">
          {/* 3 Real Service Guarantees */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 border-b border-black/12 pb-14">
            {SERVICE_GUARANTEES.map((g, idx) => {
              const Icon = g.icon;
              return (
                <RevealOnScroll
                  key={g.title}
                  delay={idx * 70}
                  reducedMotion={reducedMotion}
                  className="flex items-start gap-4"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0f1012] text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-extrabold text-[#0f1012]">
                      {g.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                      {g.body}
                    </p>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>

          {/* Global Offices & Direct Contact */}
          <div>
            <RevealOnScroll reducedMotion={reducedMotion} className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e11d24]">
                05. Global Presence
              </p>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] text-[#0f1012]">
                Visit or Contact Our Global Offices
              </h2>
            </RevealOnScroll>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {GLOBAL_OFFICES.map((office, idx) => (
                <RevealOnScroll
                  key={office.country}
                  delay={idx * 80}
                  reducedMotion={reducedMotion}
                  className="flex flex-col justify-between gap-5 rounded-2xl border border-black/10 bg-[#f5f3ee] p-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className="text-[#e11d24] uppercase tracking-wider">
                        {office.region}
                      </span>
                      <Globe className="h-4 w-4 text-zinc-500" />
                    </div>
                    <h3 className="font-display text-xl font-extrabold text-[#0f1012]">
                      {office.country}
                    </h3>
                    <p className="text-xs font-semibold text-zinc-700">
                      {office.attn}
                    </p>
                    <div className="flex items-start gap-2.5 text-sm text-zinc-600">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0f1012]" />
                      <span>{office.address}</span>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-black/10 pt-4 text-xs text-zinc-700">
                    {office.phone && (
                      <a
                        href={`tel:${office.phone.replace(/\s+/g, '')}`}
                        className="flex items-center gap-2 font-semibold hover:text-[#e11d24] transition-colors"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#e11d24]" />
                        <span className="tabular-nums">{office.phone}</span>
                      </a>
                    )}
                    <a
                      href={`mailto:${office.email}`}
                      className="flex items-center gap-2 font-semibold hover:text-[#e11d24] transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#e11d24]" />
                      <span>{office.email}</span>
                    </a>
                    <div className="flex items-center gap-2 text-zinc-500">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{office.hours}</span>
                    </div>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </div>

          {/* Closing CTA Banner */}
          <RevealOnScroll reducedMotion={reducedMotion}>
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0f1012] px-7 py-10 text-white sm:flex-row sm:items-center sm:px-10">
              <div className="space-y-2 max-w-xl">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#e11d24]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Ready to Manufacture</span>
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  Let&apos;s create something amazing together.
                </h2>
                <p className="text-sm text-zinc-300">
                  Explore over 260 blank custom silhouettes across jackets, streetwear, fitness, sportswear, and ready-to-ship stock.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onBrowseCatalog}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#e11d24] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#c0141b] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Browse Catalog</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onGoHome}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Try-On Home</span>
                </button>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <SiteFooter
        onNavigatePage={onNavigatePage}
        onSelectCategory={onSelectCategory}
        onSelectWholesale={onBrowseCatalog}
      />
    </div>
  );
}
