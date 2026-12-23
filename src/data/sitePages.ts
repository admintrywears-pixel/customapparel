export type SitePageId =
  | 'home'
  | 'about'
  | 'why-us'
  | 'contact'
  | 'delivery'
  | 'refund'
  | 'service-policy'
  | 'privacy'
  | 'terms'
  | 'complaints'
  | 'track-order';

export const CA_BRAND_ASSETS = {
  factoryFacade: '/assets/about/ca-new-factory-facade.webp',
  embroideryFloor: '/assets/about/ca-new-embroidery-floor.webp',
  screenPrinting: '/assets/about/ca-new-screen-printing.webp',
  designConsultation: '/assets/about/ca-new-design-consultation.webp',
  packingShipping: '/assets/about/ca-new-packing-shipping.webp',
  qcShowroom: '/assets/about/ca-new-qc-showroom.webp',
} as const;

export const GLOBAL_OFFICES = [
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
] as const;

export interface WhyUsChapter {
  id: string;
  index: string;
  label: string;
  title: string;
  subtitle: string;
  body: string;
  bullets: string[];
  imageUrl: string;
  imageAlt: string;
}

export const WHY_US_CHAPTERS: WhyUsChapter[] = [
  {
    id: 'factory-view',
    index: '01',
    label: 'Factory View',
    title: 'Direct-From-Factory Production Headquarters',
    subtitle: 'Full vertical control inside our Sialkot manufacturing campus.',
    body: 'We operate our own in-house production facility—eliminating third-party bottlenecks so every custom run keeps consistent fabric quality, competitive factory pricing, and predictable turnaround timelines.',
    bullets: [
      'Complete cut-and-sew production under one roof',
      '13+ years of clothing & promotional goods craft',
      'Low MOQ runs for startups and scalable bulk capacity',
    ],
    imageUrl: CA_BRAND_ASSETS.factoryFacade,
    imageAlt: 'Custom Apparel modern manufacturing headquarters bearing the golden CA crest logo',
  },
  {
    id: 'embroidery',
    index: '02',
    label: 'Embroidery',
    title: 'Industrial Multi-Head Embroidery Floor',
    subtitle: 'Crisp high-density stitching across heavy, textured & curved goods.',
    body: 'Our state-of-the-art multi-head embroidery machines and skilled operators execute flat stitch, 3D puff, chenille varsity patches, and intricate crests on jackets, hoodies, caps, and bags.',
    bullets: [
      'Small batches & high-volume runs handled in-house',
      'Compatible with wool, leather, satin, twill & fleece',
      'Exact thread color calibration across repeat orders',
    ],
    imageUrl: CA_BRAND_ASSETS.embroideryFloor,
    imageAlt: 'Multi-head embroidery machine stitching golden CA logo onto dark navy satin jacket',
  },
  {
    id: 'printing',
    index: '03',
    label: 'Printing',
    title: 'Automated Screen-Printing & Digital Studio',
    subtitle: 'Razor-sharp ink coverage, color accuracy & durable wash-fastness.',
    body: 'From crisp lightweight tees to oversized heavyweight streetwear graphics, our automated carousel screen-printing and digital DTF lines deliver vibrant exact-match prints built to last.',
    bullets: [
      'Fine-detail registration & exact Pantone matching',
      'Large front, back & sleeve graphic capabilities',
      'Bulk screen-printing paired with fast DTF customization',
    ],
    imageUrl: CA_BRAND_ASSETS.screenPrinting,
    imageAlt: 'Custom Apparel screen-printing press workshop with golden CA emblem on wall',
  },
  {
    id: 'packing',
    index: '04',
    label: 'Packing & Accessories',
    title: 'Export Packing & Private-Label Accessories',
    subtitle: 'Custom tissue, woven neck labels, hang tags & branded export cartons.',
    body: 'Every finished batch passes through careful trimming, pressing, woven labeling, and protective tissue folding inside rigid matte export cartons engineered for safe global transit.',
    bullets: [
      'Custom hang tags, woven labels & polybag presentation',
      'Reinforced double-wall cartons for international freight',
      'Pre-dispatch quality check with immediate replacement policy',
    ],
    imageUrl: CA_BRAND_ASSETS.packingShipping,
    imageAlt: 'Stacked matte black export boxes and folded garments stamped with the golden CA logo',
  },
  {
    id: 'shipping',
    index: '05',
    label: 'Shipping',
    title: 'Global Express Dispatch via DHL, FedEx, UPS & USPS',
    subtitle: 'Door-to-door international delivery with full shipment tracking.',
    body: 'We ship worldwide to brands, clubs, and retailers across North America, Europe, UK, Middle East, and Australia. Choose DHL Express for rapid 3–5 day delivery or economical air freight in 7–10 business days.',
    bullets: [
      'Domestic (Pakistan): 3–7 business days',
      'International DHL Express: 3–5 business days',
      'Standard International Via: 7–10 business days',
    ],
    imageUrl: CA_BRAND_ASSETS.qcShowroom,
    imageAlt: 'Custom Apparel quality control and global showroom with blank jackets and golden CA emblem',
  },
  {
    id: 'location',
    index: '06',
    label: 'Location',
    title: 'Global Reach Across Pakistan, USA & France',
    subtitle: 'Local sales representatives connected directly to our factory floor.',
    body: 'From fabric swatches and Pantone consultation to final shipment delivery, our headquarters in Sialkot works hand-in-hand with offices in Herndon, Virginia (USA) and Cepoy (France).',
    bullets: [
      'HQ: Akbra Bad Road, Opp Masjid, Noor Ullah, Sialkot, 51310 – Pakistan',
      'USA Office: 2220 Astoria Circle 106, Herndon, VA 20170',
      'France Office: 29 rue saint Antoine, 45120 Cepoy',
    ],
    imageUrl: CA_BRAND_ASSETS.designConsultation,
    imageAlt: 'Fabric swatch consultation worktable with golden CA Custom Apparel spec folder',
  },
];

export interface PolicySection {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
  list?: string[];
}

export interface PolicyPageContent {
  id: Exclude<SitePageId, 'home' | 'about' | 'why-us' | 'contact' | 'track-order'>;
  kicker: string;
  title: string;
  subtitle: string;
  heroImage: string;
  heroAlt: string;
  metaNote: string;
  sections: PolicySection[];
}

export const POLICY_PAGES: Record<PolicyPageContent['id'], PolicyPageContent> = {
  delivery: {
    id: 'delivery',
    kicker: 'Worldwide Logistics',
    title: 'Delivery Information & Shipping Policy',
    subtitle:
      'At Custom Apparel, we strive to deliver high-quality custom products to our customers in a timely, tracked, and efficient manner worldwide.',
    heroImage: CA_BRAND_ASSETS.packingShipping,
    heroAlt: 'Custom Apparel matte black export cartons ready for DHL Express dispatch',
    metaNote: 'DHL Express · FedEx · UPS · USPS',
    sections: [
      {
        id: 'overview',
        number: '01',
        title: 'Shipping Policy Overview',
        paragraphs: [
          'Our shipping policy outlines our procedures and guidelines for dispatching both domestic and international custom apparel orders safely from our Sialkot headquarters.',
        ],
      },
      {
        id: 'methods',
        number: '02',
        title: 'Reputable Shipping Carriers',
        paragraphs: [
          'We partner exclusively with established global courier networks to keep your shipments fast, trackable, and insured from door to door:',
        ],
        list: [
          'USPS (United States Postal Service)',
          'UPS (United Parcel Service)',
          'FedEx',
          'DHL Express',
        ],
      },
      {
        id: 'rates',
        number: '03',
        title: 'Shipping Rates',
        paragraphs: [
          'Our shipping rates vary depending on the destination country, total package weight, carton dimensions, and chosen courier service.',
          'You can request a tailored shipping estimate directly from our customer support team based on your order quantity and timeline.',
        ],
      },
      {
        id: 'times',
        number: '04',
        title: 'Estimated Delivery Times',
        paragraphs: [
          'Once quality control and export packing are complete, estimated transit times are as follows:',
        ],
        list: [
          'Domestic (within Pakistan): 3–7 business days',
          'International via DHL Express: 3–5 business days',
          'International standard via carrier: 7–10 business days',
        ],
      },
    ],
  },
  refund: {
    id: 'refund',
    kicker: 'Buyer Protection',
    title: 'Refund & Returns Policy',
    subtitle:
      'Transparent 7-day return and exchange guidelines designed to protect your orders while maintaining fairness on bespoke custom-made goods.',
    heroImage: CA_BRAND_ASSETS.qcShowroom,
    heroAlt: 'Custom Apparel quality control inspection table and blank garment showroom',
    metaNote: '7-Day Return Window · Defective Item Replacement',
    sections: [
      {
        id: 'overview',
        number: '01',
        title: 'Overview & Eligibility',
        paragraphs: [
          'Our refund and returns policy lasts 7 days. If 7 days have passed since your purchase delivery, we cannot offer you a full refund or exchange.',
          'To be eligible for a return, your item must be unused, unworn, and in the same condition that you received it, inside the original packaging with a valid receipt or proof of purchase.',
          'Customized types of goods are exempt from being returned unless there is a verified manufacturing fault.',
        ],
      },
      {
        id: 'refunds',
        number: '02',
        title: 'Refund Processing',
        paragraphs: [
          'Once your return is received and inspected, we will email you to confirm receipt and notify you of the approval or rejection of your refund.',
          'If approved, your refund will be processed automatically to your credit card or original method of payment within 7 business days.',
        ],
      },
      {
        id: 'late-refunds',
        number: '03',
        title: 'Late or Missing Refunds',
        paragraphs: [
          'If you have not received a refund yet, first check your bank account again, then contact your credit card company—it may take extra time before a refund officially posts.',
          'Next, contact your bank, as processing delays often occur. If you have completed these steps and still have not received your refund, email us at sales@customiseapparels.biz.',
        ],
      },
      {
        id: 'sale-exchanges',
        number: '04',
        title: 'Sale Items, Exchanges & Gifts',
        paragraphs: [
          'Only regular-priced items may be refunded; sale items cannot be refunded.',
          'We only replace items if they are defective or damaged. To request an exchange for the same item, contact sales@customiseapparels.biz before dispatching your return.',
          'If an item was marked as a gift and shipped directly to you, you will receive a gift credit for the value of your return. Otherwise, the refund is issued to the original gift giver.',
        ],
      },
      {
        id: 'return-shipping',
        number: '05',
        title: 'Shipping Returns',
        paragraphs: [
          'You will be responsible for paying your own shipping costs when returning an item. Shipping costs are non-refundable, and return shipping fees are deducted if a refund is issued.',
          'For higher-value shipments, consider using a trackable shipping service or purchasing shipping insurance, as we cannot guarantee receipt of untracked returned items.',
        ],
      },
    ],
  },
  'service-policy': {
    id: 'service-policy',
    kicker: 'Service Standards',
    title: 'Customer Service Policy',
    subtitle:
      'At Custom Apparel, we strive to provide high-quality products and responsive service from initial order confirmation through final delivery.',
    heroImage: CA_BRAND_ASSETS.designConsultation,
    heroAlt: 'Custom Apparel consultation desk with swatches and golden CA folder',
    metaNote: '24-Hour Inquiry Response · 5–7 Day Production',
    sections: [
      {
        id: 'processing',
        number: '01',
        title: 'Order Processing',
        paragraphs: [
          'Clear communication keeps every custom production run predictable and stress-free:',
        ],
        list: [
          'Order Receipt: Confirmation email sent within 24 hours of receiving your order.',
          'Order Processing Time: Standard order processing takes 3–5 business days.',
          'Order Status Updates: Regular updates delivered via email or phone.',
        ],
      },
      {
        id: 'production-shipping',
        number: '02',
        title: 'Production & Shipping',
        paragraphs: [
          'Every item moves directly through our in-house cutting, printing, embroidery, and inspection lines before dispatch:',
        ],
        list: [
          'Standard Production Time: 5–7 business days.',
          'Shipping Methods: Reputable carriers including USPS, UPS, FedEx, and DHL Express.',
          'Estimated Transit: 3–7 business days domestic, 3–5 business days express international, and 7–10 business days standard international.',
        ],
      },
      {
        id: 'quality',
        number: '03',
        title: 'Quality Guarantee',
        paragraphs: [
          'We stand behind every stitch and print that leaves our facility. If you receive a defective or damaged product, contact us within 7 days of delivery and we will provide a replacement or refund as applicable.',
        ],
      },
      {
        id: 'support',
        number: '04',
        title: 'Customer Support',
        paragraphs: [
          'Reach our support specialists via email (sales@customiseapparels.biz), phone (+92 300 6237666), or our regional offices.',
        ],
        list: [
          'Response Time: We respond to inquiries within 24 hours.',
          'Support Hours: Monday – Friday, 9:00 AM – 5:00 PM (PST), with extended HQ availability Mon–Sat 8:00 AM – 6:00 PM.',
        ],
      },
      {
        id: 'refunds-cancel',
        number: '05',
        title: 'Refunds & Cancellations',
        paragraphs: [
          'Approved refunds are issued back to the original payment method within 5–7 business days.',
          'Orders may be cancelled within 24 hours of placement by contacting our customer support team promptly.',
        ],
      },
    ],
  },
  privacy: {
    id: 'privacy',
    kicker: 'Data Protection',
    title: 'Privacy Policy',
    subtitle:
      'At Custom Apparel, we value your trust and are committed to safeguarding your personal information across every order and inquiry.',
    heroImage: CA_BRAND_ASSETS.factoryFacade,
    heroAlt: 'Custom Apparel headquarters exterior with golden CA crest logo',
    metaNote: 'SSL Encrypted · Zero Data Selling',
    sections: [
      {
        id: 'collection',
        number: '01',
        title: 'Collection of Personal Data',
        paragraphs: [
          'We collect personal data when you place an order, create an account, contact us via email, phone, or social media, or participate in promotions or surveys. Data collected may include:',
        ],
        list: [
          'Full name, email address, and phone number',
          'Billing and international shipping addresses',
          'Payment details processed through secure payment gateways',
          'Order history, sizing, and branding preferences',
        ],
      },
      {
        id: 'use',
        number: '02',
        title: 'How We Use Personal Data',
        paragraphs: ['We use your information strictly to serve your orders and improve your experience:'],
        list: [
          'Processing, manufacturing, and fulfilling your custom orders',
          'Communicating production updates, quotes, and account notices',
          'Personalizing product recommendations and catalog support',
          'Improving our website, manufacturing quality, and legal compliance',
        ],
      },
      {
        id: 'protection',
        number: '03',
        title: 'Protection & Security Measures',
        paragraphs: [
          'We apply practical administrative and technical safeguards against unauthorized access, disclosure, or loss:',
        ],
        list: [
          'Encryption of sensitive data in transit and at rest',
          'Secure Socket Layer (SSL) protection across our store',
          'Firewalls, monitoring, and strict staff access controls',
        ],
      },
      {
        id: 'sharing',
        number: '04',
        title: 'Sharing of Personal Data',
        paragraphs: [
          'We may share necessary order data only with our affiliates, trusted logistics carriers (such as DHL, FedEx, UPS, USPS), payment processors, or legal authorities when required by law.',
          'We will never sell, rent, or trade your personal data with third parties for marketing purposes.',
        ],
      },
      {
        id: 'rights',
        number: '05',
        title: 'Your Rights & Contact',
        paragraphs: [
          'You have the right to access, correct, or request deletion of your personal data, object to processing, or lodge a complaint with an applicable supervisory authority.',
          'We may update this Privacy Policy from time to time; updates take effect immediately upon posting. For questions, contact sales@customiseapparels.biz or +92 300 6237666.',
        ],
      },
    ],
  },
  terms: {
    id: 'terms',
    kicker: 'Legal Agreement',
    title: 'Terms & Conditions',
    subtitle:
      'These Terms govern the use of Custom Apparel’s website, custom manufacturing services, and products worldwide.',
    heroImage: CA_BRAND_ASSETS.screenPrinting,
    heroAlt: 'Custom Apparel screen-printing production facility',
    metaNote: 'Governed by the Laws of Pakistan · Updated 2026',
    sections: [
      {
        id: 'intro',
        number: '01',
        title: 'Introduction & Definitions',
        paragraphs: [
          'These Terms and Conditions govern your access to and use of Custom Apparel’s website, services, and products. By using our services, you agree to be bound by these Terms.',
          '“We”, “us”, and “our” refer to Custom Apparel. “You” and “your” refer to the customer or buyer placing an inquiry or order.',
        ],
      },
      {
        id: 'orders-payment',
        number: '02',
        title: 'Order Acceptance & Payment',
        paragraphs: [
          'We reserve the right to accept or decline any order. Order acceptance is formally confirmed once we issue a confirmation email to you.',
          'Payment terms are specified on our website or quotation invoice. Accepted payment methods include major credit cards (Visa, Mastercard, Amex), PayPal, and international bank transfers.',
        ],
      },
      {
        id: 'ip',
        number: '03',
        title: 'Intellectual Property',
        paragraphs: [
          'All content on our website—including designs, product photography, the golden CA emblem, logos, and editorial copy—is owned by Custom Apparel or licensed to us.',
          'You agree not to reproduce, distribute, or commercially display any content from this website without our prior written consent.',
        ],
      },
      {
        id: 'liability',
        number: '04',
        title: 'Disclaimer & Limitation of Liability',
        paragraphs: [
          'Except as expressly guaranteed in our quality replacement commitments, we disclaim implied warranties regarding third-party usage outside agreed specifications.',
          'Our liability for damages or losses arising from our services or products is limited strictly to the amount paid by you. We are not liable for indirect, incidental, or consequential damages.',
        ],
      },
      {
        id: 'cancellation-returns',
        number: '05',
        title: 'Cancellation, Return & Refund Policy',
        paragraphs: [
          'Orders may be cancelled within 24 hours of placement by contacting our customer service team.',
          'Eligible returns are accepted within 7 days of delivery. Once inspected and approved, refunds are issued back to the original payment method within 7 business days.',
        ],
      },
      {
        id: 'governing-law',
        number: '06',
        title: 'Governing Law, Updates & Contact',
        paragraphs: [
          'These Terms shall be governed by and construed in accordance with the laws of Pakistan. Any disputes arising from these Terms shall be resolved through arbitration in accordance with the rules of the Pakistan Arbitration Council.',
          'We reserve the right to update these Terms at any time; changes take effect immediately upon posting. Questions may be directed to sales@customiseapparels.biz, +92 300 6237666, or Akbra Bad Road, Opp Masjid, Noor Ullah, Sialkot, 51310 – Pakistan.',
        ],
      },
    ],
  },
  complaints: {
    id: 'complaints',
    kicker: 'Quality Resolution',
    title: 'Complaints & Order Resolution',
    subtitle:
      'Direct escalation pathway for defective, incorrect, or delayed shipments—plus our clear 24-hour cancellation window.',
    heroImage: CA_BRAND_ASSETS.embroideryFloor,
    heroAlt: 'Custom Apparel embroidery machine head with golden CA logo',
    metaNote: '7-Day Response SLA · Evidence Required for Defects',
    sections: [
      {
        id: 'how-to-submit',
        number: '01',
        title: 'How to File a Complaint or Query',
        paragraphs: [
          'For any complaints or queries regarding this website, our products, or our service, reach us directly by phone at +92 300 6237666 or by email at sales@customiseapparels.biz.',
          'We use our best endeavors to respond to every complaint or query within 7 days of receipt.',
        ],
      },
      {
        id: 'evidence',
        number: '02',
        title: 'Defective or Incorrect Product Evidence',
        paragraphs: [
          'In case of a complaint for any defective or incorrect product, please ensure you share proper and complete evidence so our quality team can act immediately:',
        ],
        list: [
          'Order receipt or confirmation invoice',
          'Clear high-resolution pictures showing the defect or mismatch',
          'Short video walkthrough of the affected items and packaging when applicable',
        ],
      },
      {
        id: 'cancellations',
        number: '03',
        title: 'Order Cancellations',
        paragraphs: [
          'You may cancel any order within 24 hours of placement.',
          'Once the 24-hour period expires and fabric cutting or logo setup enters production, no cancellation requests can be entertained.',
        ],
      },
    ],
  },
};
