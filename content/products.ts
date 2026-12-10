/**
 * Product data for the five Enagic products sold by Harmonized Home.
 *
 * COMPLIANCE: every string here is shown to the public. Descriptions, specs,
 * FAQ answers and alt text must never mention health, medical, cure,
 * prevention or disease effects, and must never promise earnings. Fill the
 * TODO strings from Enagic's official brochures only, and keep the wording
 * factual (what the product is, what it does mechanically, what it needs).
 *
 * NOT ALL FIVE ARE WATER MACHINES. See `ProductKind`:
 *   - 'ionizer' — K8, SD501, SD501 Platinum: plumbed drinking-water units
 *   - 'bathing' — Anespa DX: a shower/bath system, not a drinking unit
 *   - 'air'     — emGuarde: an electromagnetic wave reduction device, with
 *                 no water function at all
 * Each kind gets its own spec rows, care notes and FAQ. Do not describe an
 * 'air' or 'bathing' product as a water machine anywhere.
 *
 * `price` is intentionally nullable: while it is null the UI shows
 * "Ask for the current price" and the Product JSON-LD omits `offers`.
 */

export type LocalizedText = {
  en: string;
  ro: string;
};

export type ProductKind = 'ionizer' | 'bathing' | 'air';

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
  /** Determines which spec/care/FAQ template applies. See ProductKind. */
  kind: ProductKind;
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

const monthlyFaq: ProductFaq = {
  question: { en: 'Can I pay monthly?', ro: 'Pot plăti lunar?' },
  answer: {
    en: 'Monthly payment options are available. The terms depend on the model and on the plan you choose, so ask at your demo and you will get the current figures in writing before you decide anything.',
    ro: 'Există opțiuni de plată lunară. Condițiile depind de model și de planul pe care îl alegeți, așa că întrebați la demonstrație și veți primi cifrele actuale în scris înainte de a decide ceva.',
  },
};

const warrantySpec: ProductSpec = {
  label: { en: 'Warranty', ro: 'Garanție' },
  value: todo('warranty length and terms'),
};

const sizeSpecs: ProductSpec[] = [
  {
    label: { en: 'Dimensions', ro: 'Dimensiuni' },
    value: todo('width x height x depth in mm'),
  },
  { label: { en: 'Weight', ro: 'Greutate' }, value: todo('weight in kg') },
  {
    label: { en: 'Power supply', ro: 'Alimentare' },
    value: todo('voltage and power draw'),
  },
];

// ------------------------------------------------- Drinking water ionizers

function ionizerSpecs(): ProductSpec[] {
  return [
    {
      label: { en: 'Electrode plates', ro: 'Plăci electrod' },
      value: todo('plate count and material'),
    },
    {
      label: { en: 'Water settings', ro: 'Setări de apă' },
      value: todo('selectable water types'),
    },
    {
      label: { en: 'Flow rate', ro: 'Debit' },
      value: todo('litres per minute per setting'),
    },
    ...sizeSpecs,
    {
      label: { en: 'Installation', ro: 'Instalare' },
      value: todo('how it connects to the tap'),
    },
    warrantySpec,
  ];
}

function ionizerCare(): LocalizedText[] {
  return [
    todo('filter type and expected replacement interval'),
    todo('cleaning cycle and how often to run it'),
    todo('what Cristi handles vs. what the owner does'),
  ];
}

function ionizerFaq(name: string): ProductFaq[] {
  return [
    {
      question: {
        en: `Does the ${name} fit a standard kitchen tap?`,
        ro: `Se potrivește ${name} la o baterie standard de bucătărie?`,
      },
      answer: todo('tap compatibility and what the installation needs'),
    },
    {
      question: {
        en: 'How long does the installation take?',
        ro: 'Cât durează instalarea?',
      },
      answer: todo('installation time and who does it'),
    },
    {
      question: {
        en: 'What does it cost to keep running?',
        ro: 'Ce costuri are în funcționare?',
      },
      answer: todo('filter cost and replacement interval'),
    },
    monthlyFaq,
  ];
}

// --------------------------------------------------- Bathing system (Anespa)

function bathingSpecs(): ProductSpec[] {
  return [
    {
      label: { en: 'Cartridge type', ro: 'Tip cartuș' },
      value: todo('cartridge contents and what it filters'),
    },
    {
      label: { en: 'Flow rate', ro: 'Debit' },
      value: todo('litres per minute'),
    },
    {
      label: { en: 'Connection', ro: 'Racordare' },
      value: todo('which shower or bath fittings it attaches to'),
    },
    ...sizeSpecs,
    warrantySpec,
  ];
}

function bathingCare(): LocalizedText[] {
  return [
    todo('cartridge replacement interval'),
    todo('cleaning routine'),
    todo('what Cristi handles vs. what the owner does'),
  ];
}

function bathingFaq(name: string): ProductFaq[] {
  return [
    {
      question: {
        en: `Is the ${name} for drinking water?`,
        ro: `${name} este pentru apă de băut?`,
      },
      answer: todo(
        'state plainly that this is a shower/bath system, and what it is for',
      ),
    },
    {
      question: {
        en: 'Will it fit my shower?',
        ro: 'Se potrivește la dușul meu?',
      },
      answer: todo('fitting compatibility and what the installation needs'),
    },
    {
      question: {
        en: 'What does it cost to keep running?',
        ro: 'Ce costuri are în funcționare?',
      },
      answer: todo('cartridge cost and replacement interval'),
    },
    monthlyFaq,
  ];
}

// ------------------------------------------- Electromagnetic wave reduction

/**
 * emGuarde specs.
 *
 * COMPLIANCE WARNING — read before filling these in. emGuarde is the single
 * highest-risk product on this site. It is NOT a water machine and it has no
 * health function. Describe only what it physically does: it is a unit that
 * is designed to reduce electromagnetic wave levels within a stated radius.
 *
 * Do NOT write, or let Cristi write, anything suggesting it protects health,
 * reduces symptoms, helps sleep, relieves fatigue, counters "EMF sensitivity"
 * or prevents any condition. That is a health claim and it is prohibited
 * everywhere on this site, including in specs, FAQ answers and alt text.
 */
function airSpecs(): ProductSpec[] {
  return [
    {
      label: { en: 'Coverage area', ro: 'Suprafață acoperită' },
      value: todo('stated coverage radius or room size, in metres'),
    },
    {
      label: { en: 'What it acts on', ro: 'Asupra a ce acționează' },
      value: todo(
        'the frequency range Enagic states, factually and with no health claim',
      ),
    },
    ...sizeSpecs,
    {
      label: { en: 'Placement', ro: 'Amplasare' },
      value: todo('where the unit is meant to be positioned in a room'),
    },
    warrantySpec,
  ];
}

function airCare(): LocalizedText[] {
  return [
    todo('any filter or part that needs replacing, and how often'),
    todo('cleaning routine'),
    todo('what Cristi handles vs. what the owner does'),
  ];
}

function airFaq(name: string): ProductFaq[] {
  return [
    {
      question: {
        en: `Is the ${name} a water machine?`,
        ro: `${name} este un aparat de apă?`,
      },
      answer: {
        en: 'No. It is the one product here that has nothing to do with water. It is a separate Enagic device that is designed to reduce electromagnetic wave levels in a room, and it is included because people ask about it at demos.',
        ro: 'Nu. Este singurul produs de aici care nu are legătură cu apa. Este un dispozitiv Enagic separat, conceput pentru a reduce nivelul undelor electromagnetice dintr-o încăpere, și apare aici pentru că oamenii întreabă despre el la demonstrații.',
      },
    },
    {
      question: {
        en: 'What does it actually do?',
        ro: 'Ce face, mai exact?',
      },
      answer: todo(
        'factual, mechanical description from the brochure — NO health claims of any kind',
      ),
    },
    {
      question: {
        en: 'Where does it need to go in the room?',
        ro: 'Unde trebuie amplasat în încăpere?',
      },
      answer: todo('placement and power requirements'),
    },
    monthlyFaq,
  ];
}

const templates: Record<
  ProductKind,
  {
    specs: () => ProductSpec[];
    care: () => LocalizedText[];
    faq: (name: string) => ProductFaq[];
  }
> = {
  ionizer: { specs: ionizerSpecs, care: ionizerCare, faq: ionizerFaq },
  bathing: { specs: bathingSpecs, care: bathingCare, faq: bathingFaq },
  air: { specs: airSpecs, care: airCare, faq: airFaq },
};

function build(
  entry: Pick<Product, 'slug' | 'name' | 'kind' | 'tagline' | 'description'>,
): Product {
  const template = templates[entry.kind];
  return {
    ...entry,
    price: null,
    currency: 'RON',
    threeSixtyFrames: 0,
    photosAvailable: false,
    images: placeholderImages(entry.slug, entry.name),
    specs: template.specs(),
    care: template.care(),
    faq: template.faq(entry.name),
  };
}

export const products: Product[] = [
  build({
    slug: 'k8',
    name: 'Kangen K8',
    kind: 'ionizer',
    tagline: {
      en: 'TODO (EN): one-line summary of the K8.',
      ro: 'TODO (RO): rezumat într-o linie pentru K8.',
    },
    description: todo('full K8 description, 2-3 paragraphs'),
  }),
  build({
    slug: 'sd501',
    name: 'Kangen SD501',
    kind: 'ionizer',
    tagline: {
      en: 'TODO (EN): one-line summary of the SD501.',
      ro: 'TODO (RO): rezumat într-o linie pentru SD501.',
    },
    description: todo('full SD501 description, 2-3 paragraphs'),
  }),
  build({
    slug: 'sd501-platinum',
    name: 'Kangen SD501 Platinum',
    kind: 'ionizer',
    tagline: {
      en: 'TODO (EN): one-line summary of the SD501 Platinum.',
      ro: 'TODO (RO): rezumat într-o linie pentru SD501 Platinum.',
    },
    description: todo('full SD501 Platinum description, 2-3 paragraphs'),
  }),
  build({
    slug: 'anespa-dx',
    name: 'Anespa DX',
    kind: 'bathing',
    tagline: {
      en: 'TODO (EN): one-line summary of the Anespa DX. Make clear it is for showering and bathing, not drinking.',
      ro: 'TODO (RO): rezumat într-o linie pentru Anespa DX. Precizați clar că este pentru duș și baie, nu pentru băut.',
    },
    description: todo(
      'full Anespa DX description, 2-3 paragraphs, stating clearly that it is a shower/bath system',
    ),
  }),
  build({
    slug: 'emguarde',
    name: 'emGuarde',
    kind: 'air',
    tagline: {
      en: 'TODO (EN): one-line summary of emGuarde. Not a water product — see the compliance warning in this file.',
      ro: 'TODO (RO): rezumat într-o linie pentru emGuarde. Nu este un produs pentru apă — vedeți avertismentul de conformitate din acest fișier.',
    },
    description: todo(
      'full emGuarde description, 2-3 paragraphs, factual only and with NO health claims',
    ),
  }),
];

export const productSlugs = products.map((p) => p.slug);

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

/** The four products that actually involve water. Excludes emGuarde. */
export const waterProducts = products.filter((p) => p.kind !== 'air');
