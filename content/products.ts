/**
 * Product data for the five Enagic machines sold by Harmonized Home.
 *
 * COMPLIANCE: every string here is shown to the public. Descriptions, specs,
 * FAQ answers and alt text must never mention health, medical, cure,
 * prevention or disease effects, and must never promise earnings. Fill the
 * TODO strings from Enagic's official brochures only, and keep the wording
 * factual (what the machine is, what it does mechanically, what it needs).
 *
 * `price` is intentionally nullable: while it is null the UI shows
 * "Ask for the current price" and the Product JSON-LD omits `offers`.
 */

export type LocalizedText = {
  en: string;
  ro: string;
};

export type ProductSpec = {
  /** Spec row label, e.g. "Plates". */
  label: LocalizedText;
  value: LocalizedText;
};

export type ProductFaq = {
  question: LocalizedText;
  answer: LocalizedText;
};

export type Product = {
  slug: string;
  name: string;
  /** Short line used on cards and in meta descriptions. */
  tagline: LocalizedText;
  description: LocalizedText;
  /** Price in RON, or null when it must be requested. */
  price: number | null;
  currency: 'RON';
  /** Number of frames in public/products/<slug>/360/. 0 = no sequence yet. */
  threeSixtyFrames: number;
  /**
   * False while the files listed in `images` do not exist yet. The gallery
   * then renders labelled placeholders instead of broken <Image> tags.
   * Flip to true for a product once its WebP photos are in /public.
   */
  photosAvailable: boolean;
  /** Still images used for the thumbnail strip and as the 360 fallback. */
  images: { src: string; alt: LocalizedText }[];
  specs: ProductSpec[];
  care: LocalizedText[];
  faq: ProductFaq[];
};

const todo = (what: string): LocalizedText => ({
  en: `TODO (EN): ${what} — fill from the official Enagic brochure.`,
  ro: `TODO (RO): ${what} — de completat din broșura oficială Enagic.`,
});

function placeholderImages(slug: string, name: string): Product['images'] {
  return [1, 2, 3].map((n) => ({
    src: `/products/${slug}/0${n}.webp`,
    alt: {
      en: `${name} — product photo ${n} (placeholder)`,
      ro: `${name} — fotografie produs ${n} (temporară)`,
    },
  }));
}

function placeholderSpecs(): ProductSpec[] {
  return [
    { label: { en: 'Electrode plates', ro: 'Plăci electrod' }, value: todo('plate count and material') },
    { label: { en: 'Water settings', ro: 'Setări de apă' }, value: todo('selectable water types') },
    { label: { en: 'Flow rate', ro: 'Debit' }, value: todo('litres per minute per setting') },
    { label: { en: 'Power supply', ro: 'Alimentare' }, value: todo('voltage and power draw') },
    { label: { en: 'Dimensions', ro: 'Dimensiuni' }, value: todo('width x height x depth in mm') },
    { label: { en: 'Weight', ro: 'Greutate' }, value: todo('weight in kg') },
    { label: { en: 'Installation', ro: 'Instalare' }, value: todo('how it connects to the tap') },
    { label: { en: 'Warranty', ro: 'Garanție' }, value: todo('warranty length and terms') },
  ];
}

function placeholderCare(): LocalizedText[] {
  return [
    todo('filter type and expected replacement interval'),
    todo('cleaning cycle and how often to run it'),
    todo('what Cristi handles vs. what the owner does'),
  ];
}

function placeholderFaq(name: string): ProductFaq[] {
  return [
    {
      question: { en: `Does the ${name} fit a standard kitchen tap?`, ro: `Se potrivește ${name} la o baterie standard de bucătărie?` },
      answer: todo('tap compatibility and what the installation needs'),
    },
    {
      question: { en: 'How long does the installation take?', ro: 'Cât durează instalarea?' },
      answer: todo('installation time and who does it'),
    },
    {
      question: { en: 'What does it cost to keep running?', ro: 'Ce costuri are în funcționare?' },
      answer: todo('filter cost and replacement interval'),
    },
    {
      question: { en: 'Can I pay monthly?', ro: 'Pot plăti lunar?' },
      answer: {
        en: 'Monthly payment options are available. The terms depend on the model and on the plan you choose, so ask at your demo and you will get the current figures in writing before you decide anything.',
        ro: 'Există opțiuni de plată lunară. Condițiile depind de model și de planul alegerii dumneavoastră, așa că întrebați la demonstrație și veți primi cifrele actuale în scris înainte de a decide ceva.',
      },
    },
  ];
}

export const products: Product[] = [
  {
    slug: 'k8',
    name: 'Kangen K8',
    tagline: {
      en: 'TODO (EN): one-line summary of the K8.',
      ro: 'TODO (RO): rezumat într-o linie pentru K8.',
    },
    description: todo('full K8 description, 2-3 paragraphs'),
    price: null,
    currency: 'RON',
    threeSixtyFrames: 0,
    photosAvailable: false,
    images: placeholderImages('k8', 'Kangen K8'),
    specs: placeholderSpecs(),
    care: placeholderCare(),
    faq: placeholderFaq('K8'),
  },
  {
    slug: 'sd501',
    name: 'Kangen SD501',
    tagline: {
      en: 'TODO (EN): one-line summary of the SD501.',
      ro: 'TODO (RO): rezumat într-o linie pentru SD501.',
    },
    description: todo('full SD501 description, 2-3 paragraphs'),
    price: null,
    currency: 'RON',
    threeSixtyFrames: 0,
    photosAvailable: false,
    images: placeholderImages('sd501', 'Kangen SD501'),
    specs: placeholderSpecs(),
    care: placeholderCare(),
    faq: placeholderFaq('SD501'),
  },
  {
    slug: 'sd501-platinum',
    name: 'Kangen SD501 Platinum',
    tagline: {
      en: 'TODO (EN): one-line summary of the SD501 Platinum.',
      ro: 'TODO (RO): rezumat într-o linie pentru SD501 Platinum.',
    },
    description: todo('full SD501 Platinum description, 2-3 paragraphs'),
    price: null,
    currency: 'RON',
    threeSixtyFrames: 0,
    photosAvailable: false,
    images: placeholderImages('sd501-platinum', 'Kangen SD501 Platinum'),
    specs: placeholderSpecs(),
    care: placeholderCare(),
    faq: placeholderFaq('SD501 Platinum'),
  },
  {
    slug: 'anespa-dx',
    name: 'Anespa DX',
    tagline: {
      en: 'TODO (EN): one-line summary of the Anespa DX.',
      ro: 'TODO (RO): rezumat într-o linie pentru Anespa DX.',
    },
    description: todo('full Anespa DX description, 2-3 paragraphs'),
    price: null,
    currency: 'RON',
    threeSixtyFrames: 0,
    photosAvailable: false,
    images: placeholderImages('anespa-dx', 'Anespa DX'),
    specs: placeholderSpecs(),
    care: placeholderCare(),
    faq: placeholderFaq('Anespa DX'),
  },
  {
    slug: 'emguard',
    name: 'E-Mguard',
    tagline: {
      en: 'TODO (EN): one-line summary of the E-Mguard.',
      ro: 'TODO (RO): rezumat într-o linie pentru E-Mguard.',
    },
    description: todo('full E-Mguard description, 2-3 paragraphs'),
    price: null,
    currency: 'RON',
    threeSixtyFrames: 0,
    photosAvailable: false,
    images: placeholderImages('emguard', 'E-Mguard'),
    specs: placeholderSpecs(),
    care: placeholderCare(),
    faq: placeholderFaq('E-Mguard'),
  },
];

export const productSlugs = products.map((p) => p.slug);

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
