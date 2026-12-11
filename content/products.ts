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

/**
 * A placeholder for something only Cristi can answer — his own service
 * policy, his local knowledge — as opposed to a figure from a brochure.
 * Pointing these at Enagic documentation would send him looking in the
 * wrong place.
 */
const todoCristi = (what: string): LocalizedText => ({
  en: `TODO (EN): ${what} — Cristi's own policy, not a brochure figure.`,
  ro: `TODO (RO): ${what} — politica proprie a lui Cristi, nu o cifră din broșură.`,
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

/**
 * Spec rows for the drinking water ionizers.
 *
 * The row set and their order mirror Enagic's own published specification
 * table, so a customer comparing this page against Enagic's sees the same
 * fields in the same order. Do not invent extra rows or rename these.
 *
 * COMPLIANCE: these are physical measurements and nothing more. "Negative
 * ORP" in particular is a measured electrical property in millivolts — state
 * the number and stop. Never attach an explanation of what ORP supposedly
 * does for the body, which is the usual route into a prohibited health claim.
 *
 * Pass only the values you have. Anything omitted renders as a TODO with the
 * correct label, so an unfilled row is visible rather than invented.
 */
type IonizerSpecValues = Partial<{
  plates: LocalizedText;
  plateSize: LocalizedText;
  negativeOrp: LocalizedText;
  phRange: LocalizedText;
  generates: LocalizedText;
  wattage: LocalizedText;
  weight: LocalizedText;
  dimensions: LocalizedText;
  productionRate: LocalizedText;
  easeOfUse: LocalizedText;
  languages: LocalizedText;
  warranty: LocalizedText;
}>;

/** Same string in both languages — numbers, dimensions and the like. */
const both = (value: string): LocalizedText => ({ en: value, ro: value });

function ionizerSpecs(values: IonizerSpecValues = {}): ProductSpec[] {
  const rows: [keyof IonizerSpecValues, LocalizedText, string][] = [
    ['plates', { en: 'Electrode plates', ro: 'Plăci electrod' }, 'number of electrode plates'],
    ['plateSize', { en: 'Plate size (mm)', ro: 'Dimensiunea plăcilor (mm)' }, 'plate size in mm'],
    ['negativeOrp', { en: 'Negative ORP (mV)', ro: 'ORP negativ (mV)' }, 'negative ORP in mV'],
    ['phRange', { en: 'pH range', ro: 'Interval pH' }, 'pH range'],
    ['generates', { en: 'Generates', ro: 'Generează' }, 'how many water types it produces'],
    ['wattage', { en: 'Wattage (W)', ro: 'Putere (W)' }, 'wattage'],
    ['weight', { en: 'Total weight (kg)', ro: 'Greutate totală (kg)' }, 'total weight in kg'],
    ['dimensions', { en: 'Dimensions W x H x D (mm)', ro: 'Dimensiuni L x Î x A (mm)' }, 'dimensions in mm'],
    ['productionRate', { en: 'Production rate (l/min)', ro: 'Debit de producție (l/min)' }, 'production rate per water type'],
    ['easeOfUse', { en: 'Ease of use', ro: 'Ușurință în utilizare' }, 'operating summary'],
    ['languages', { en: 'Languages', ro: 'Limbi' }, 'number of voice guidance languages'],
    ['warranty', { en: 'Warranty', ro: 'Garanție' }, 'warranty length and terms'],
  ];

  return rows.map(([key, label, todoHint]) => ({
    label,
    value: values[key] ?? todo(todoHint),
  }));
}

/**
 * Care notes for the drinking water ionizers.
 *
 * Sourced from Enagic's own FAQ. Kept to what the owner physically does and
 * when — no claims about what the water does.
 */
function ionizerCare(): LocalizedText[] {
  return [
    {
      en: 'The current filter is the FC1. If you see an older machine fitted with an HG-N or F8 filter, both have been discontinued and the FC1 replaces them.',
      ro: 'Filtrul actual este FC1. Dacă vedeți un aparat mai vechi cu filtru HG-N sau F8, ambele au fost scoase din producție, iar FC1 le înlocuiește.',
    },
    {
      en: 'You do not have to track the filter yourself. The machine counts the water it has produced and tells you on its display when it reaches 1,500 US gallons — roughly 5,700 litres. How long that takes depends entirely on how much you use it.',
      ro: 'Nu trebuie să urmăriți dumneavoastră filtrul. Aparatul numără apa produsă și vă anunță pe ecran când ajunge la 1.500 de galoane americane — aproximativ 5.700 de litri. Cât durează depinde în întregime de cât îl folosiți.',
    },
    {
      en: 'The machine cleans itself. Its automatic cleaning cycle runs for 20 seconds whenever continuous electrolysis reaches 15 minutes. There is nothing for you to start.',
      ro: 'Aparatul se curăță singur. Ciclul automat de curățare pornește timp de 20 de secunde ori de câte ori electroliza continuă atinge 15 minute. Nu aveți nimic de pornit.',
    },
    {
      en: 'Where the water is hard, Enagic suggests running the setting it calls "beauty water" for 30 seconds once a day, which helps keep the electrolysis cell clear.',
      ro: 'Acolo unde apa este dură, Enagic recomandă să folosiți zilnic, timp de 30 de secunde, setarea pe care o numește „beauty water”, ceea ce ajută la menținerea curată a celulei de electroliză.',
    },
    todoCristi(
      'how hard the water is in and around Constanța, and what that means for filter life here',
    ),
    todoCristi(
      'what Cristi does for you — filter supply, fitting, reminders — and what the owner does',
    ),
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

type BathingSpecValues = Partial<{
  cartridge: LocalizedText;
  productionRate: LocalizedText;
  connection: LocalizedText;
  dimensions: LocalizedText;
  weight: LocalizedText;
  power: LocalizedText;
  warranty: LocalizedText;
}>;

function bathingSpecs(values: BathingSpecValues = {}): ProductSpec[] {
  const rows: [keyof BathingSpecValues, LocalizedText, string][] = [
    ['cartridge', { en: 'Cartridge', ro: 'Cartuș' }, 'cartridge contents and what it filters'],
    ['productionRate', { en: 'Production rate (l/min)', ro: 'Debit (l/min)' }, 'litres per minute'],
    ['connection', { en: 'Connection', ro: 'Racordare' }, 'which shower or bath fittings it attaches to'],
    ['dimensions', { en: 'Dimensions (mm)', ro: 'Dimensiuni (mm)' }, 'dimensions in mm'],
    ['weight', { en: 'Total weight (kg)', ro: 'Greutate totală (kg)' }, 'weight in kg'],
    ['power', { en: 'Power supply', ro: 'Alimentare' }, 'whether it needs electricity'],
    ['warranty', { en: 'Warranty', ro: 'Garanție' }, 'warranty length and terms'],
  ];

  return rows.map(([key, label, hint]) => ({
    label,
    value: values[key] ?? todo(hint),
  }));
}

function bathingCare(): LocalizedText[] {
  return [
    {
      en: 'The Anespa DX uses a single ceramic cartridge containing active charcoal and Futamata ceramic layers.',
      ro: 'Anespa DX folosește un singur cartuș ceramic care conține straturi de carbon activ și ceramică Futamata.',
    },
    {
      en: 'The DX base was redesigned specifically to make changing that cartridge easier than on the earlier model.',
      ro: 'Baza modelului DX a fost reproiectată tocmai pentru a face schimbarea cartușului mai ușoară decât la modelul anterior.',
    },
    {
      en: 'There is no electrical maintenance: the unit does not use electricity at all.',
      ro: 'Nu există întreținere electrică: aparatul nu folosește deloc electricitate.',
    },
    todo(
      'cartridge replacement interval — Enagic does not publish one on its product page, so take it from the manual',
    ),
    todoCristi(
      'what Cristi does for you — cartridge supply, fitting, reminders — and what the owner does',
    ),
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

/**
 * Left as placeholders on purpose — see the note on the emGuarde entry.
 * Until Cristi confirms which emGuarde he distributes, we do not know
 * whether it is a mains unit or a rechargeable one, so we cannot say what
 * looking after it involves.
 */
function airCare(): LocalizedText[] {
  return [
    todo(
      'any part that needs replacing or recharging, and how often — depends which emGuarde this is',
    ),
    todo('cleaning routine'),
    todoCristi('what Cristi does for you and what the owner does'),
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
  entry: Pick<Product, 'slug' | 'name' | 'kind' | 'tagline' | 'description'> & {
    /** Real spec rows, where known. Falls back to the kind's TODO template. */
    specs?: ProductSpec[];
  },
): Product {
  const template = templates[entry.kind];
  const { specs, ...rest } = entry;
  return {
    ...rest,
    price: null,
    currency: 'RON',
    threeSixtyFrames: 0,
    photosAvailable: false,
    images: placeholderImages(entry.slug, entry.name),
    specs: specs ?? template.specs(),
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
    // Values taken from Enagic's published K8 specification table.
    specs: ionizerSpecs({
      plates: both('8'),
      plateSize: both('135 x 75'),
      negativeOrp: both('-722'),
      phRange: both('2.5 - 11.5'),
      generates: { en: 'Five water types', ro: 'Cinci tipuri de apă' },
      wattage: both('230'),
      weight: both('5'),
      dimensions: both('279 x 345 x 147'),
      productionRate: {
        en: 'Kangen Water®: 4.5 - 7.6\nAcidic Water: 1.5 - 2.6\nStrong Acidic Water: 0.6 - 1.1',
        ro: 'Kangen Water®: 4,5 - 7,6\nApă acidă: 1,5 - 2,6\nApă puternic acidă: 0,6 - 1,1',
      },
      easeOfUse: {
        en: 'Fully automatic, very simple to operate',
        ro: 'Complet automat, foarte simplu de utilizat',
      },
      languages: both('10'),
      warranty: { en: '5 years', ro: '5 ani' },
    }),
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
    /**
     * PARTIALLY FILLED. Only these four come from Enagic's own machine
     * comparison table. The remaining rows are left as TODO on purpose: the
     * SD501 does not have its own published spec table on enagic.com, and
     * copying the Platinum's figures across would be a guess, not a source.
     * Get them from the SD501 brochure or Enagic directly.
     */
    specs: ionizerSpecs({
      plates: both('7'),
      generates: { en: 'Five water types', ro: 'Cinci tipuri de apă' },
      wattage: both('230'),
      languages: both('1'),
      warranty: { en: '5 years', ro: '5 ani' },
    }),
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
    // Values from Enagic's published SD501 Platinum specification table.
    specs: ionizerSpecs({
      plates: both('7'),
      plateSize: both('135 x 75'),
      negativeOrp: both('-631'),
      phRange: both('2.5 - 11.5'),
      generates: { en: 'Five water types', ro: 'Cinci tipuri de apă' },
      wattage: both('230'),
      weight: both('6.3'),
      dimensions: both('264 x 338 x 171'),
      productionRate: {
        en: 'Kangen Water®: 4.5 - 7.6\nAcidic Water: 1.5 - 2.6\nStrong Acidic Water: 0.6 - 1.1',
        ro: 'Kangen Water®: 4,5 - 7,6\nApă acidă: 1,5 - 2,6\nApă puternic acidă: 0,6 - 1,1',
      },
      easeOfUse: {
        en: 'Fully automatic, very simple to operate',
        ro: 'Complet automat, foarte simplu de utilizat',
      },
      languages: both('5'),
      warranty: { en: '5 years', ro: '5 ani' },
    }),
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
    // Values from Enagic's published Anespa DX page. Kept strictly physical:
    // no wellness or relaxation framing, which is where this product's
    // marketing usually drifts into health claims.
    specs: bathingSpecs({
      cartridge: {
        en: 'Dual-stage: active charcoal and Futamata ceramic',
        ro: 'În două trepte: carbon activ și ceramică Futamata',
      },
      productionRate: both('2.6'),
      dimensions: {
        en: '130 x 346 (width x diameter)',
        ro: '130 x 346 (lățime x diametru)',
      },
      weight: both('4.2'),
      power: {
        en: 'None — it does not use electricity',
        ro: 'Niciuna — nu folosește electricitate',
      },
      warranty: { en: '3 years', ro: '3 ani' },
      // Connection left TODO: confirm which shower fittings it suits in Romania.
    }),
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
    /**
     * SPECS DELIBERATELY LEFT BLANK — do not fill these from a web search.
     *
     * Enagic's current emGuarde page describes a portable, battery-powered
     * unit sold in pairs (rechargeable battery, USB-C, ~3 m coverage,
     * 1-year warranty). Older material describes a mains-powered unit that
     * covers a whole room. These are not the same product and their specs
     * do not overlap.
     *
     * Cristi must confirm which emGuarde he actually distributes in Romania
     * before any figure goes here. Publishing the wrong one would be a false
     * product claim, not a typo.
     */
  }),
];

export const productSlugs = products.map((p) => p.slug);

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

/** The four products that actually involve water. Excludes emGuarde. */
export const waterProducts = products.filter((p) => p.kind !== 'air');
