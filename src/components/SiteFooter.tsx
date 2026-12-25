import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { BRAND_INFO, MAIN_CATEGORIES } from '../data/catalog';
import { GLOBAL_OFFICES, SitePageId } from '../data/sitePages';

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
        {/* Main 4-Column Storefront Footer */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 pb-12 border-b border-white/10">
          {/* Brand & Direct Contact */}
          <div className="space-y-5 lg:col-span-4">
            <button
              type="button"
              onClick={() => onNavigatePage('home')}
              className="flex items-center gap-3 text-left cursor-pointer group"
            >
              <img
                src={BRAND_INFO.logoDarkBgUrl}
                alt={BRAND_INFO.name}
                referrerPolicy="no-referrer"
                className="h-11 w-auto object-contain"
              />
            </button>

            <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
              Your trusted custom clothing &amp; promotional goods manufacturer—in-house embroidery, screen-printing, and digital production serving brands worldwide.
            </p>

            <div className="space-y-2.5 text-xs">
              <a
                href="tel:+923006237666"
                className="flex items-center gap-2.5 font-semibold text-zinc-200 hover:text-[#f5c542] transition-colors"
              >
                <Phone className="h-4 w-4 text-[#d4a017] shrink-0" />
                <span className="tabular-nums">+92 300 6237666</span>
              </a>
              <a
                href="mailto:sales@customapparels.biz"
                className="flex items-center gap-2.5 font-semibold text-zinc-200 hover:text-[#f5c542] transition-colors"
              >
                <Mail className="h-4 w-4 text-[#d4a017] shrink-0" />
                <span>sales@customapparels.biz</span>
              </a>
              <div className="flex items-start gap-2.5 text-zinc-400">
                <MapPin className="mt-0.5 h-4 w-4 text-[#d4a017] shrink-0" />
                <span>Akbra Bad Road, Opp Masjid, Noor Ullah, Sialkot, 51310 – Pakistan</span>
              </div>
            </div>
          </div>

          {/* Shop Categories */}
          <div className="lg:col-span-2 space-y-4">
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

          {/* Global Offices */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-[#f5c542]">
              Offices
            </h3>
            <div className="space-y-4 text-xs text-zinc-400">
              {GLOBAL_OFFICES.slice(1).map((office) => (
                <div key={office.country} className="space-y-1">
                  <p className="font-semibold text-zinc-200">{office.country}</p>
                  <p className="leading-relaxed">{office.address}</p>
                </div>
              ))}
              <p className="pt-1 text-zinc-500">
                Mon – Sat · 8:00 AM – 6:00 PM
              </p>
            </div>
          </div>
        </div>

        {/* Quiet Bottom Bar */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {BRAND_INFO.name} ({BRAND_INFO.domain}). All rights reserved.
          </p>
          <p className="text-zinc-400">
            Visa · Mastercard · Amex · PayPal · Bank Transfer · DHL Express
          </p>
        </div>

        {/* Agency Credit & Direct WhatsApp */}
        <div className="mt-5 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-5 text-xs text-zinc-400 sm:flex-row sm:items-center">
          <p className="flex flex-wrap items-center gap-1.5">
            <span>Designed &amp; Developed by</span>
            <a
              href="https://www.howweb.us"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white hover:text-[#f5c542] transition-colors inline-flex items-center gap-1"
            >
              <span>Howweb Digital Experts</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#d4a017]" />
            </a>
            <span className="text-zinc-600" aria-hidden="true">·</span>
            <a
              href="https://www.howweb.us"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-white transition-colors"
            >
              www.howweb.us
            </a>
          </p>

          <a
            href="https://wa.me/923409587680"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message Howweb Digital Experts on WhatsApp +923409587680"
            className="inline-flex items-center gap-2 rounded-lg border border-[#25D366]/35 bg-[#25D366]/10 px-3 py-1.5 text-xs font-semibold text-[#25D366] hover:bg-[#25D366] hover:text-[#0d0e11] transition-colors whitespace-nowrap"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.8 14.01c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.58.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.69-.17 1.37Z" />
            </svg>
            <span className="tabular-nums">+92 340 9587680</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
