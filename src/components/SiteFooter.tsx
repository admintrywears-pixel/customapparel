import { ArrowUpRight, Mail, MapPin, MessageCircle } from 'lucide-react';
import { MAIN_CATEGORIES } from '../data/catalog';
import { SITE_BRAND } from '../data/brandConfig';
import { SitePageId } from '../data/sitePages';

interface SiteFooterProps {
  onNavigatePage: (page: SitePageId) => void;
  onSelectCategory: (mainCategoryId: string) => void;
  onSelectWholesale: () => void;
}

const COMPANY_LINKS: { id: SitePageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'why-us', label: 'Why Us' },
  { id: 'contact', label: 'Contact Us' },
  { id: 'track-order', label: 'Track Order' },
];

const POLICY_LINKS: { id: SitePageId; label: string }[] = [
  { id: 'delivery', label: 'Delivery Information' },
  { id: 'refund', label: 'Refund & Returns' },
  { id: 'service-policy', label: 'Service Policy' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms & Conditions' },
  { id: 'complaints', label: 'Complaints' },
];

export function SiteFooter({
  onNavigatePage,
  onSelectCategory,
  onSelectWholesale,
}: SiteFooterProps) {
  return (
    <footer className="relative z-10 w-full bg-[#0d0e11] text-zinc-300 border-t-2 border-[#d4a017]/55">
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8 lg:px-10">
        {/* Main Storefront Footer */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 pb-12 border-b border-white/10">
          {/* Brand Identity, Logo & Direct Channels */}
          <div className="space-y-4 lg:col-span-5">
            <img
              src={SITE_BRAND.logoDarkUrl}
              alt={SITE_BRAND.name}
              className="h-10 w-auto object-contain"
            />
            <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
              Custom clothing &amp; promotional goods manufacturing — in-house embroidery, screen-printing, and digital production serving brands worldwide.
            </p>
            <ul className="space-y-2 text-xs text-zinc-300 pt-1">
              <li className="flex items-center gap-2">
                <MessageCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <a
                  href={SITE_BRAND.whatsappBaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp: {SITE_BRAND.whatsappDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#f5c542] shrink-0" />
                <a
                  href={`mailto:${SITE_BRAND.primaryEmail}`}
                  className="hover:text-white transition-colors"
                >
                  {SITE_BRAND.primaryEmail}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#e11d24] shrink-0" />
                <span>Sialkot, Pakistan · Herndon, VA (USA) · Cepoy (France)</span>
              </li>
            </ul>
            <div className="flex items-center gap-2.5 pt-2">
              <a
                href={SITE_BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full text-white shadow-[0_2px_10px_rgba(220,39,67,0.35)] transition-transform duration-150 hover:scale-110"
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
                  className="h-[18px] w-[18px]"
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
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#010101] ring-1 ring-white/20 shadow-[0_2px_10px_rgba(37,244,238,0.22)] transition-transform duration-150 hover:scale-110"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[18px] w-[18px]"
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

          {/* Shop Categories */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-[#f5c542]">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm">
              {MAIN_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="text-left text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {cat.shortName}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onSelectWholesale}
                  className="inline-flex items-center gap-1 text-left font-semibold text-[#e11d24] hover:text-[#f5c542] transition-colors cursor-pointer"
                >
                  <span>Wholesale Catalog</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </li>
            </ul>
          </div>

          {/* Company Pages */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-[#f5c542]">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm">
              {COMPANY_LINKS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigatePage(item.id)}
                    className="text-left text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-[#f5c542]">
              Policies
            </h3>
            <ul className="space-y-2.5 text-sm">
              {POLICY_LINKS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigatePage(item.id)}
                    className="text-left text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {SITE_BRAND.name} ({SITE_BRAND.domain}). All rights reserved.
          </p>
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 backdrop-blur-sm">
            <span className="text-[11px] text-zinc-400">Powered by</span>
            <a
              href="https://www.howweb.us"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1 font-display text-xs font-extrabold tracking-tight text-white transition-colors hover:text-[#f5c542]"
            >
              <span>Howweb Digital Experts</span>
              <ArrowUpRight className="h-3 w-3 text-[#f5c542] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />
            <a
              href="https://wa.me/923409587680"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Message Howweb Digital Experts on WhatsApp"
              title="WhatsApp Howweb Digital Experts"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/40 transition-all hover:bg-emerald-500 hover:text-white hover:scale-105"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.01c-.24.68-1.41 1.31-1.95 1.39-.5.07-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1.01-2.41.26-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.58.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
