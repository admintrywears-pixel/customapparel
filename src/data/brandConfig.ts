export const SITE_BRAND = {
  name: 'Custom Apparel',
  domain: 'www.customapparels.biz',
  websiteUrl: 'https://www.customapparels.biz',
  logoLightUrl: '/assets/brand/ca_logo_light.webp?v=2',
  logoDarkUrl: '/assets/brand/ca_logo_dark.webp?v=2',
  primaryEmail: 'sales@customapparels.biz',
  secondaryOrderEmail: 'howwebus@gmail.com', // Internal background CC only — never displayed in UI
  orderEmails: ['sales@customapparels.biz'] as const,
  phoneDisplay: '+92 300 6237666',
  phoneHref: 'tel:+923006237666',
  whatsappDisplay: '+92 300 6237666',
  whatsappNumber: '923006237666',
  whatsappBaseUrl: 'https://wa.me/923006237666',
  instagramUrl: 'https://www.instagram.com/customiseapparel?knvt=dWJuYWViN3FoOGZ5&utm_source=qr',
  tiktokUrl: 'https://www.tiktok.com/@custom.apparel7?_r=1&_t=ZS-9CcmSmYn05u',
  creditLabel: 'Powered by Howweb Digital Experts',
} as const;

export interface GlobalOffice {
  region: string;
  country: string;
  attn: string;
  address: string;
  phone: string | null;
  whatsapp?: string;
  email: string;
  hours: string;
}

export const RESTORED_GLOBAL_OFFICES: readonly GlobalOffice[] = [
  {
    region: 'Manufacturing Headquarters',
    country: 'Pakistan (Sialkot HQ)',
    attn: 'Factory & Export Division',
    address: 'Industrial Estate Area, Sialkot 51310, Punjab, Pakistan',
    phone: '+92 300 6237666',
    whatsapp: '+92 300 6237666',
    email: 'sales@customapparels.biz',
    hours: 'Mon – Sat · 8:00 AM – 6:00 PM PKT',
  },
  {
    region: 'North America Office',
    country: 'United States (Virginia)',
    attn: 'US Sales & Client Support',
    address: 'Herndon, VA 20170, United States',
    phone: '+92 300 6237666',
    email: 'sales@customapparels.biz',
    hours: 'Mon – Fri · 9:00 AM – 5:00 PM EST',
  },
  {
    region: 'Europe Coordination',
    country: 'France (Cepoy)',
    attn: 'EU Distribution Desk',
    address: 'Cepoy, 45120 Centre-Val de Loire, France',
    phone: null,
    email: 'sales@customapparels.biz',
    hours: 'Mon – Fri · 9:00 AM – 5:00 PM CET',
  },
];

export const LEADERSHIP_TEAM = [
  {
    role: 'Chief Executive Officer',
    title: 'Production & Export Strategy',
    bio: 'Oversees direct-factory manufacturing standards, international partnerships, and private-label quality assurance.',
  },
  {
    role: 'Head of Manufacturing',
    title: 'Cut, Sew & Finishing Floor',
    bio: 'Directs pattern grading, fabric sourcing, embroidery calibration, and pre-dispatch inspection across every custom batch.',
  },
  {
    role: 'Global Client Director',
    title: 'USA, UK & EU Accounts',
    bio: 'Coordinates tech pack reviews, sample approvals, and door-to-door DHL Express logistics for wholesale brands.',
  },
] as const;

export function buildOrderMailtoUrl(subject: string, body: string): string {
  return `mailto:${SITE_BRAND.primaryEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildWhatsAppOrderUrl(text: string): string {
  return `${SITE_BRAND.whatsappBaseUrl}?text=${encodeURIComponent(text)}`;
}
