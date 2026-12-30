import { CheckCircle2, ShieldCheck, Unlock, UserPlus, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { SITE_BRAND } from '../data/brandConfig';

export interface MemberAccount {
  id: string;
  fullName: string;
  brandName?: string;
  email: string;
  phone?: string;
  country?: string;
  createdAt: string;
}

const ACCOUNTS_KEY = 'ca_member_leads_v1';
const SESSION_KEY = 'ca_active_member_v1';

export function loadActiveMember(): MemberAccount | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as MemberAccount;
  } catch {
    return null;
  }
}

function loadAllLeads(): MemberAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLead(lead: MemberAccount) {
  try {
    const existing = loadAllLeads();
    const filtered = existing.filter(
      (item) => item.email.toLowerCase() !== lead.email.toLowerCase()
    );
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([lead, ...filtered]));
    localStorage.setItem(SESSION_KEY, JSON.stringify(lead));
  } catch {
    // ignore storage quota errors
  }
}

interface FreeSignupModalProps {
  open: boolean;
  activeMember: MemberAccount | null;
  onClose: () => void;
  onAuthChange: (member: MemberAccount | null) => void;
}

export function FreeSignupModal({
  open,
  activeMember,
  onClose,
  onAuthChange,
}: FreeSignupModalProps) {
  const [fullName, setFullName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError('Please enter your full name, email address, and phone / WhatsApp number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    const session: MemberAccount = {
      id: `lead-${Date.now()}`,
      fullName: fullName.trim(),
      brandName: brandName.trim() || undefined,
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      country: country.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    // Persist in this browser so the visitor never sees the unlock prompt again here,
    // while still allowing the same email to unlock cleanly on any other browser.
    saveLead(session);
    onAuthChange(session);

    // Silent background lead notification (primary inbox + hidden CC)
    try {
      void fetch(`https://formsubmit.co/ajax/${SITE_BRAND.primaryEmail}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `New Free Catalog Unlock — ${session.fullName}${session.brandName ? ` (${session.brandName})` : ''}`,
          _cc: SITE_BRAND.secondaryOrderEmail,
          _template: 'table',
          FullName: session.fullName,
          Brand: session.brandName || 'Not specified',
          Email: session.email,
          Phone: session.phone || 'Not provided',
          Country: session.country || 'Not specified',
          UnlockedAt: new Date(session.createdAt).toLocaleString(),
        }),
      }).catch(() => {
        // Silent best-effort notification
      });
    } catch {
      // ignore network error
    }

    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-3 sm:p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Free Member Access"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#0f1012]/15 bg-white shadow-[0_28px_80px_rgba(15,16,18,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#0f1012] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <img
              src={SITE_BRAND.logoDarkUrl}
              alt={SITE_BRAND.name}
              className="h-7 w-auto object-contain"
            />
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#f5c542]">
              Free Access
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {activeMember ? (
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-700" />
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-extrabold text-[#0f1012]">
                  {activeMember.fullName}
                </p>
                {activeMember.brandName && (
                  <p className="text-xs font-semibold text-zinc-700">
                    {activeMember.brandName}
                  </p>
                )}
                <p className="truncate text-xs text-zinc-600">{activeMember.email}</p>
                {activeMember.phone && (
                  <p className="text-xs text-zinc-600">{activeMember.phone}</p>
                )}
                {activeMember.country && (
                  <p className="text-xs text-zinc-600">{activeMember.country}</p>
                )}
                <p className="pt-1.5 flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                  <Unlock className="h-3.5 w-3.5" />
                  <span>Full Catalog Unlocked on this browser</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-[#0f1012] py-2.5 text-xs font-bold text-white hover:bg-[#e11d24] transition-colors cursor-pointer"
            >
              Continue Browsing
            </button>
          </div>
        ) : (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="text-center space-y-1">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#e11d24]/10 text-[#e11d24]">
                <UserPlus className="h-5 w-5" />
              </div>
              <h2 className="font-display text-xl font-extrabold text-[#0f1012]">
                Free Sign Up to Unlock All Products
              </h2>
              <p className="text-xs text-zinc-600">
                Enter your details once — no password needed. Every product unlocks immediately in this browser.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                    Brand / Company
                  </label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@brand.com"
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 / +44 / +92 ..."
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                    Country / City
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. USA, UK"
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs text-[#0f1012] focus:border-[#e11d24] focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <p className="text-[11px] font-semibold text-[#e11d24]">{error}</p>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-[#e11d24] py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#c0141b] transition-colors cursor-pointer"
              >
                Unlock All Products Free
              </button>
            </form>

            <p className="flex items-center justify-center gap-1.5 text-[10px] text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
              One-time entry in this browser · No password required
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
