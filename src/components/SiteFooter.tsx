import { ArrowUpRight } from 'lucide-react';
import { MAIN_CATEGORIES } from '../data/catalog';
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
          {/* Overview (logo, phone, email, and address hidden) */}
          <div className="space-y-4 lg:col-span-5">
            <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
              Custom clothing &amp; promotional goods manufacturing—in-house embroidery, screen-printing, and digital production serving brands worldwide.
            </p>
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

        {/* Quiet Bottom Bar */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} All rights reserved.</p>
          <p className="text-zinc-400">
            Visa · Mastercard · Amex · PayPal · Bank Transfer · DHL Express
          </p>
        </div>
      </div>
    </footer>
  );
}
