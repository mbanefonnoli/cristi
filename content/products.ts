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

/**
 * Product photography.
 *
 * These are Enagic's own official product photographs, taken from
 * enagic.com and re-encoded to WebP by scripts/optimize-images.mjs.
 *
 * PERMISSION: they are Enagic's copyrighted images. Distributors normally
 * receive them through an official media kit. Using them here is covered by
 * the same Enagic/upline approval that is blocker #1 in
 * LAUNCH_CHECKLIST.md — if that approval does not come, these must be
 * replaced or removed.
 */
function productImages(slug: string, name: string): Product['images'] {
  return [1, 2, 3].map((n) => ({
    src: `/products/${slug}/0${n}.webp`,
    alt: {
      en: `${name}, official Enagic product photograph ${n} of 3`,
      ro: `${name}, fotografie oficială de produs Enagic ${n} din 3`,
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
type AirSpecValues = Partial<{
  coverage: LocalizedText;
  battery: LocalizedText;
  batteryLife: LocalizedText;
  charging: LocalizedText;
  operation: LocalizedText;
  suppliedAs: LocalizedText;
  warranty: LocalizedText;
}>;

function airSpecs(values: AirSpecValues = {}): ProductSpec[] {
  const rows: [keyof AirSpecValues, LocalizedText, string][] = [
    ['coverage', { en: 'Coverage per unit', ro: 'Acoperire per unitate' }, 'stated coverage diameter'],
    ['battery', { en: 'Battery', ro: 'Baterie' }, 'battery type and capacity'],
    ['batteryLife', { en: 'Battery life', ro: 'Autonomie' }, 'hours of continuous use per charge'],
    ['charging', { en: 'Charging', ro: 'Încărcare' }, 'how it charges'],
    ['operation', { en: 'Operation', ro: 'Utilizare' }, 'how it is operated'],
    ['suppliedAs', { en: 'Supplied as', ro: 'Livrat ca' }, 'what is in the box'],
    ['warranty', { en: 'Warranty', ro: 'Garanție' }, 'warranty length and terms'],
  ];

  return rows.map(([key, label, hint]) => ({
    label,
    value: values[key] ?? todo(hint),
  }));
}

function airCare(): LocalizedText[] {
  return [
    {
      en: 'There are no filters and no consumable parts. Enagic states the unit needs no setup and no maintenance.',
      ro: 'Nu are filtre și nu are piese consumabile. Enagic precizează că aparatul nu necesită instalare și nici întreținere.',
    },
    {
      en: 'The only upkeep is charging it. A full charge gives up to 72 hours of continuous use, over the USB-C cable supplied.',
      ro: 'Singura întreținere este încărcarea. O încărcare completă oferă până la 72 de ore de utilizare continuă, prin cablul USB-C inclus.',
    },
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
    photosAvailable: true,
    images: productImages(entry.slug, entry.name),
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
      en: 'Five types of water from one machine, with eight electrode plates and a touchscreen in ten languages.',
      ro: 'Cinci tipuri de apă de la un singur aparat, cu opt plăci electrod și ecran tactil în zece limbi.',
    },
    description: {
      en: 'The LeveLuk K8 filters your tap water and then uses electrolysis to produce five types of water, from acidic to alkaline, including Kangen Water® for drinking and cooking.\n\nEight platinum-coated titanium plates give it the largest ionisation surface in the LeveLuk range. The touchscreen gives voice guidance in ten languages, the cleaning cycle runs by itself, and the machine tells you when the filter needs changing. It works on any mains supply worldwide and switches itself off when it is not in use.\n\nThe five settings are Strong Acidic Water (pH 2.5), the setting Enagic calls Beauty Water (pH 6.0), Clean Water (pH 7.0), Kangen Water® (pH 8.5–9.5) and Strong Kangen Water (pH 11.0 and above). It is built in Japan under ISO-certified manufacturing and holds its pH output even at higher flow rates.',
      ro: 'LeveLuk K8 filtrează apa de la robinet și apoi folosește electroliza pentru a produce cinci tipuri de apă, de la acidă la alcalină, inclusiv Kangen Water® pentru băut și gătit.\n\nOpt plăci de titan placate cu platină îi dau cea mai mare suprafață de ionizare din gama LeveLuk. Ecranul tactil oferă ghidare vocală în zece limbi, ciclul de curățare pornește singur, iar aparatul vă anunță când trebuie schimbat filtrul. Funcționează la orice rețea electrică din lume și se oprește singur când nu este folosit.\n\nCele cinci setări sunt apă puternic acidă (pH 2,5), setarea pe care Enagic o numește Beauty Water (pH 6,0), apă curată (pH 7,0), Kangen Water® (pH 8,5–9,5) și Kangen Water puternică (pH 11,0 și peste). Este fabricat în Japonia, în regim de producție certificat ISO, și își menține pH-ul chiar și la debite mai mari.',
    },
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
      en: 'The original Ultimate Home Use model: seven plates, one language, five-year warranty.',
      ro: 'Modelul original Ultimate Home Use: șapte plăci, o limbă, garanție de cinci ani.',
    },
    description: {
      en: 'The SD501 is Enagic\'s original Ultimate Home Use model. Enagic describes it as the finest machine in its class, with the highest quality built-in electrolysis chamber on the market.\n\nIt uses seven platinum-coated titanium plates, draws 230 watts, produces five types of water and carries a five-year warranty — the same core as the SD501 Platinum.\n\nThe practical difference between the two is the styling and the voice guidance: the SD501 speaks one language, the Platinum five. If you do not need the Platinum\'s panel or its extra languages, this is the same machine underneath.',
      ro: 'SD501 este modelul original Ultimate Home Use de la Enagic. Enagic îl descrie drept cel mai bun aparat din clasa sa, cu cea mai bună cameră de electroliză încorporată de pe piață.\n\nFolosește șapte plăci de titan placate cu platină, consumă 230 de wați, produce cinci tipuri de apă și are garanție de cinci ani — același nucleu ca SD501 Platinum.\n\nDiferența practică dintre cele două este designul și ghidarea vocală: SD501 vorbește o singură limbă, Platinum cinci. Dacă nu aveți nevoie de panoul Platinum sau de limbile suplimentare, este același aparat pe dedesubt.',
    },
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
      en: 'The Ultimate Home Use model, restyled for a modern kitchen and speaking five languages.',
      ro: 'Modelul Ultimate Home Use, redesenat pentru o bucătărie modernă și vorbind cinci limbi.',
    },
    description: {
      en: 'Enagic calls the SD501 Platinum the leader of its range: the Ultimate Home Use model, with a revamped design meant to sit comfortably in a modern kitchen.\n\nInside is a seven-plate platinum-coated titanium electrolysis chamber, producing between 4.5 and 7.6 litres of Kangen Water® a minute, with a negative ORP of -631 mV and a pH range of 2.5 to 11.5.\n\nIt is fully automatic. A large LCD panel and clear voice prompts take you through it in five languages — English, German, French, Italian and Spanish. Cleaning runs periodically under microcomputer control, and the machine alerts you when the filter needs replacing. Five-year warranty.',
      ro: 'Enagic numește SD501 Platinum vârful gamei sale: modelul Ultimate Home Use, cu un design reînnoit, gândit să se potrivească într-o bucătărie modernă.\n\nÎn interior se află o cameră de electroliză cu șapte plăci de titan placate cu platină, care produce între 4,5 și 7,6 litri de Kangen Water® pe minut, cu un ORP negativ de -631 mV și un interval de pH între 2,5 și 11,5.\n\nEste complet automat. Un panou LCD mare și mesaje vocale clare vă ghidează în cinci limbi — engleză, germană, franceză, italiană și spaniolă. Curățarea se face periodic, controlată de microcomputer, iar aparatul vă avertizează când trebuie schimbat filtrul. Garanție de cinci ani.',
    },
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
      en: 'A shower and bath system, not a drinking water machine. Filters chlorine and adds minerals from Japanese stone.',
      ro: 'Un sistem pentru duș și baie, nu un aparat pentru apă de băut. Filtrează clorul și adaugă minerale din piatră japoneză.',
    },
    description: {
      en: 'The Anespa DX is a home spa system that fits to your bath or shower. It is not a drinking water machine, and it is not an ionizer — there are no electrode plates and it uses no electricity.\n\nWater passes through dual-stage filtration, active charcoal and Futamata ceramic layers, which filters out chlorine and other tap water impurities before the water reaches your skin and hair. The DX carries a larger ceramic cartridge than the model it replaced, holding more ceramic balls, and a redesigned base that makes changing it easier.\n\nTwo stones do the mineral work: tufa stone taken from the Futamata hot spring in Hokkaido, Japan, and maifan stone. Enagic calls the result Mineral Ion Water. The unit comes with an adjustable massage shower head, produces 2.6 litres a minute and carries a three-year warranty.',
      ro: 'Anespa DX este un sistem spa de casă care se montează la cadă sau la duș. Nu este un aparat pentru apă de băut și nu este un ionizator — nu are plăci electrod și nu folosește electricitate.\n\nApa trece printr-o filtrare în două trepte, cu straturi de carbon activ și ceramică Futamata, care rețin clorul și alte impurități din apa de la robinet înainte ca apa să ajungă pe piele și pe păr. Modelul DX are un cartuș ceramic mai mare decât cel pe care îl înlocuiește, cu mai multe bile ceramice, și o bază reproiectată care ușurează schimbarea lui.\n\nDouă pietre asigură partea minerală: piatră de tuf adusă de la izvorul termal Futamata din Hokkaido, Japonia, și piatră maifan. Enagic numește rezultatul Mineral Ion Water. Aparatul vine cu un cap de duș cu masaj reglabil, are un debit de 2,6 litri pe minut și garanție de trei ani.',
    },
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
      en: 'Not a water product. A compact, battery-powered Enagic device, sold in pairs.',
      ro: 'Nu este un produs pentru apă. Un dispozitiv Enagic compact, cu baterie, vândut în pereche.',
    },
    /**
     * COMPLIANCE: Enagic's own copy calls this a "personal environmental
     * harmonizing device" that "supports a more balanced space" and gives
     * "comfort and peace of mind". That wording is not reproduced here. It
     * describes an effect on the person, which is exactly the kind of claim
     * this site must not make. What follows is limited to the physical
     * product and is explicit that no claim is being made.
     */
    description: {
      en: 'emGuarde is the one product here with no water function at all. It is included because people ask about it at demos.\n\nIt is a small, battery-powered device that Enagic sells for the electromagnetic environment of a room, and positions alongside the attention people already give to air quality and drinking water. Harmonized Home makes no claim about what it does for you. What can be stated factually is what Enagic publishes: each unit covers approximately 9.8 feet — about 3 metres — in diameter, and using more units extends the area covered.\n\nIt is sold in pairs. Each unit has a 5,000 mAh rechargeable lithium battery giving up to 72 hours of continuous use per charge, charges over USB-C with a cable included, and is operated by a single button with no setup and no maintenance. Compact, matte black, one-year warranty.',
      ro: 'emGuarde este singurul produs de aici care nu are nicio funcție legată de apă. Apare pe site pentru că oamenii întreabă despre el la demonstrații.\n\nEste un dispozitiv mic, cu baterie, pe care Enagic îl vinde pentru mediul electromagnetic dintr-o încăpere și pe care îl așază lângă atenția pe care oamenii o acordă deja calității aerului și apei de băut. Harmonized Home nu face nicio afirmație despre ce face acest aparat pentru dumneavoastră. Ce se poate spune în mod factual este ceea ce publică Enagic: fiecare unitate acoperă aproximativ 9,8 picioare — circa 3 metri — în diametru, iar folosirea mai multor unități extinde suprafața acoperită.\n\nSe vinde în pereche. Fiecare unitate are o baterie reîncărcabilă litiu de 5.000 mAh, care oferă până la 72 de ore de utilizare continuă per încărcare, se încarcă prin USB-C cu cablul inclus și se folosește cu un singur buton, fără instalare și fără întreținere. Compact, negru mat, garanție de un an.',
    },
    /**
     * Values from Enagic's CURRENT emGuarde page, which describes a
     * portable battery unit sold in pairs. Older Enagic material describes
     * a mains-powered room unit instead — a different product with
     * different figures. Cristi must confirm which one he distributes in
     * Romania before launch; if it is the older unit, every row here is
     * wrong. See LAUNCH_CHECKLIST.md.
     */
    specs: airSpecs({
      coverage: {
        en: 'Approximately 3 m (9.8 ft) in diameter',
        ro: 'Aproximativ 3 m (9,8 picioare) în diametru',
      },
      battery: {
        en: '5,000 mAh rechargeable lithium',
        ro: 'Litiu reîncărcabilă, 5.000 mAh',
      },
      batteryLife: {
        en: 'Up to 72 hours continuous per charge',
        ro: 'Până la 72 de ore de utilizare continuă per încărcare',
      },
      charging: {
        en: 'USB-C, cable included',
        ro: 'USB-C, cablu inclus',
      },
      operation: {
        en: 'One button. No setup, no maintenance',
        ro: 'Un singur buton. Fără instalare, fără întreținere',
      },
      suppliedAs: {
        en: 'Two units with two USB-C charging cables',
        ro: 'Două unități cu două cabluri de încărcare USB-C',
      },
      warranty: { en: '1 year', ro: '1 an' },
    }),
  }),
];

export const productSlugs = products.map((p) => p.slug);

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

/** The four products that actually involve water. Excludes emGuarde. */
export const waterProducts = products.filter((p) => p.kind !== 'air');
