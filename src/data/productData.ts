export type VariantId = '50ml' | '100ml';

export interface PerfumeVariant {
  id: VariantId;
  label: string;
  volumeMl: number;
  flOz: string;
  pricePkr: number;
  compareAtPkr: number;
  campaignDealPkr: number;
  deliveryText: string;
  perMlPkr: number;
  supplyEstimate: string;
  badge: string;
  labelEditionTitle: string;
  labelTextureUrl: string;
  labelMrTextureUrl: string;
  modelUrl: string;
  bottleScale: number;
}

export interface CinematicSequenceItem {
  id: 'hero' | 'craft' | 'editions';
  title: string;
  subtitle: string;
  desktopMp4: string;
  mobileMp4: string;
  desktopWebm: string;
  posterWebp: string;
  durationSec: number;
}

export interface ScentTier {
  id: 'top' | 'heart' | 'base';
  stage: string;
  title: string;
  notes: string[];
  description: string;
  imageWebp: string;
  accentHex: string;
  timeWindow: string;
}

export interface GalleryRenderItem {
  id: string;
  title: string;
  caption: string;
  srcWebp: string;
  srcPng: string;
  alt: string;
}

export const BRAND_INFO = {
  brandName: 'Al Jayyid Galleria',
  monogram: 'AJ',
  productTitle: 'CEO — Office Perfume for Men',
  concentration: 'Extrait de Parfum',
  tagline: 'Presence, Bottled.',
  founderQuote:
    'CEO is our own original creation — formulated, bottled, and sold by Al Jayyid Galleria in Karachi with a 30-day, 100% refund warranty.',
  founderName: 'M. Afnan',
  founderRole: 'Founder, Al Jayyid Galleria',
  officialUrl: 'https://aljayyidgalleria.com/pages/ceo-deal',
  campaignUrl: 'https://aljayyidgalleria.com/pages/ceobestdeal-v2',
  whatsapp: '0336-8485804',
  outlets: [
    'Tariq Road — Shop #2, Ali Centre, Block 2 PECHS, Karachi',
    'Millennium Mall — 118 F-1 Main, Rashid Minhas Rd, Gulshan-e-Iqbal, Karachi',
  ],
  longevity: '8–10 Hours on Skin',
  projection: 'Strong First 2 Hours · Office-Safe Trail',
  recommendedSprays: '2–3 Sprays',
  deliverySummary: 'Karachi within 24 hrs · Rest of Pakistan in 4 working days (Leopards / PostEx / Trax)',
  warrantySummary: '30-day returns & 100% refund warranty · Cash on Delivery available on official store',
  isDemoNotice:
    'Interactive 3D Commerce Demo — cart & checkout simulate order staging locally. Verified product details & pricing from aljayyidgalleria.com (accessed 2026-12-03).',
} as const;

export const PERFUME_VARIANTS: Record<VariantId, PerfumeVariant> = {
  '50ml': {
    id: '50ml',
    label: '50 ML',
    volumeMl: 50,
    flOz: '1.7 fl.oz',
    pricePkr: 2999,
    compareAtPkr: 3500,
    campaignDealPkr: 2799,
    deliveryText: '+ Rs. 300 delivery (Pakistan)',
    perMlPkr: 60,
    supplyEstimate: '3+ months of daily wear',
    badge: 'Signature Classic',
    labelEditionTitle: 'C.E.O — Inspired by Office for Men',
    labelTextureUrl: '/assets/textures/label-50ml-4k.webp',
    labelMrTextureUrl: '/assets/textures/label-50ml-mr.png',
    modelUrl: '/models/ceo-bottle-50ml.glb',
    bottleScale: 0.96,
  },
  '100ml': {
    id: '100ml',
    label: '100 ML',
    volumeMl: 100,
    flOz: '3.4 fl.oz',
    pricePkr: 5499,
    compareAtPkr: 7000,
    campaignDealPkr: 4999,
    deliveryText: 'FREE Delivery Included',
    perMlPkr: 55,
    supplyEstimate: '6+ months · Lowest per-ml',
    badge: 'Best Value',
    labelEditionTitle: 'C.E.O — Signature by Afnan',
    labelTextureUrl: '/assets/textures/label-100ml-4k.webp',
    labelMrTextureUrl: '/assets/textures/label-100ml-mr.png',
    modelUrl: '/models/ceo-bottle-100ml.glb',
    bottleScale: 1.0,
  },
};

export const SCENT_TIERS: ScentTier[] = [
  {
    id: 'top',
    stage: '01 · Opening',
    title: 'First Impression',
    notes: ['Bergamot', 'Sicilian Lemon', 'Lavender'],
    description:
      'Crisp citrus zest lifted by aromatic lavender — engineered for a sharp, clean entrance into morning boardrooms.',
    imageWebp: '/assets/notes/note-top-citrus-lavender.webp',
    accentHex: '#D8C27A',
    timeWindow: '0 – 45 min',
  },
  {
    id: 'heart',
    stage: '02 · Heart',
    title: 'The Character',
    notes: ['Clary Sage', 'Violet Leaf', 'Nutmeg'],
    description:
      'Herbal sage meets spiced nutmeg and cool violet — poised, structured, and quietly commanding without harsh sweetness.',
    imageWebp: '/assets/notes/note-heart-sage-nutmeg.webp',
    accentHex: '#9C88B8',
    timeWindow: '45 min – 4 hrs',
  },
  {
    id: 'base',
    stage: '03 · Drydown',
    title: 'All-Day Trail',
    notes: ['Warm Musk', 'Golden Amber', 'Executive Woods'],
    description:
      'Settles into a confident skin-close aura of amber resin, dry woods, and clean musk lasting 8 to 10 hours.',
    imageWebp: '/assets/notes/note-base-amber-woods.webp',
    accentHex: '#C7AA78',
    timeWindow: '4 – 10 hrs',
  },
];

export const CRAFT_SPECS = [
  {
    label: 'Flacon Architecture',
    value: 'Heavy-Base Crystal Glass',
    detail:
      'Solid crystal floor featuring a 36-flute radial sunburst punt on 50ML and smooth contoured plinth with wide shoulder collar on 100ML.',
  },
  {
    label: 'Cap & Collar',
    value: 'Precision Push-On Obsidian Cap',
    detail: 'Glossy cylindrical push-on cap seating flush over a tiered black collar and fine-mist atomizer nozzle.',
  },
  {
    label: 'Shoulder Band',
    value: 'Matte Charcoal & Gold Foil',
    detail: 'Velvety charcoal-black wrap band hot-stamped with metallic serif C.E.O lettering and lower glass AJ monogram.',
  },
  {
    label: 'Concentration & Care',
    value: 'Extrait de Parfum · 2–3 Sprays',
    detail: 'High-oil concentration calibrated for warm climates; 2–3 sprays deliver full 8–10 hour workday longevity.',
  },
];

export const CINEMATIC_SEQUENCES: Record<CinematicSequenceItem['id'], CinematicSequenceItem> = {
  hero: {
    id: 'hero',
    title: 'Signature Orbit · 100ML',
    subtitle: 'Studio lighting sweep across optical glass, visible dip tube & matte gold-foil C.E.O label.',
    desktopMp4: '/assets/videos/ceo-hero-1080p.mp4',
    mobileMp4: '/assets/videos/ceo-hero-mobile.mp4',
    desktopWebm: '/assets/videos/ceo-hero-1080p.webm',
    posterWebp: '/assets/renders/ceo-hero-front-4k.webp',
    durationSec: 2.7,
  },
  craft: {
    id: 'craft',
    title: 'Cap Lift & Atomizer Mist',
    subtitle: 'Natural-speed macro reveal of the tiered black collar, precision nozzle & fine Extrait spray.',
    desktopMp4: '/assets/videos/ceo-craft-1080p.mp4',
    mobileMp4: '/assets/videos/ceo-craft-mobile.mp4',
    desktopWebm: '/assets/videos/ceo-craft-1080p.webm',
    posterWebp: '/assets/renders/ceo-atomizer-macro-4k.webp',
    durationSec: 2.7,
  },
  editions: {
    id: 'editions',
    title: '50ML & 100ML Real Silhouettes',
    subtitle: 'Side-by-side comparison showing 50ML radial crystal base & 100ML full-width shoulder plinth.',
    desktopMp4: '/assets/videos/ceo-editions-1080p.mp4',
    mobileMp4: '/assets/videos/ceo-editions-mobile.mp4',
    desktopWebm: '/assets/videos/ceo-editions-1080p.webm',
    posterWebp: '/assets/renders/ceo-duo-sizes-4k.webp',
    durationSec: 2.7,
  },
};

export const GALLERY_RENDERS: GalleryRenderItem[] = [
  {
    id: 'hero-front',
    title: '100ML Signature Flacon',
    caption: 'Centered studio profile showing C.E.O gold foil band & radial glass punt.',
    srcWebp: '/assets/renders/ceo-hero-front-4k.webp',
    srcPng: '/assets/renders/ceo-hero-front-4k.png',
    alt: '4K studio front render of CEO 100ML perfume bottle by Al Jayyid Galleria',
  },
  {
    id: 'atomizer-macro',
    title: 'Atomizer & Collar Detail',
    caption: 'Push-on obsidian cap lifted cleanly along the neck axis revealing the spray actuator.',
    srcWebp: '/assets/renders/ceo-atomizer-macro-4k.webp',
    srcPng: '/assets/renders/ceo-atomizer-macro-4k.png',
    alt: '4K studio macro render showing CEO bottle with cap removed and atomizer exposed',
  },
  {
    id: 'obsidian-box',
    title: 'Flacon & Extrait Packaging',
    caption: 'Paired with the diagonal-ribbed matte black Al Jayyid Galleria Extrait de Parfum box.',
    srcWebp: '/assets/renders/ceo-studio-obsidian-4k.webp',
    srcPng: '/assets/renders/ceo-studio-obsidian-4k.png',
    alt: '4K editorial obsidian studio scene with CEO bottle and black Extrait de Parfum box',
  },
  {
    id: 'duo-sizes',
    title: '50ML & 100ML Editions',
    caption: 'Both verified editions side by side: 50ML Office For Men & 100ML Signature by Afnan.',
    srcWebp: '/assets/renders/ceo-duo-sizes-4k.webp',
    srcPng: '/assets/renders/ceo-duo-sizes-4k.png',
    alt: '4K studio comparison render of 50ML and 100ML CEO perfume bottles',
  },
  {
    id: 'fluted-base',
    title: '36-Flute Crystal Base',
    caption: 'Tilted low-angle profile highlighting the heavy solid glass floor and golden amber sheen.',
    srcWebp: '/assets/renders/ceo-base-flute-4k.webp',
    srcPng: '/assets/renders/ceo-base-flute-4k.png',
    alt: '4K tilted studio profile highlighting CEO perfume heavy fluted crystal glass base',
  },
];

export function formatPkr(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}
