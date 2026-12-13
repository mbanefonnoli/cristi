/**
 * Legal page drafts.
 *
 * EVERY PAGE HERE IS MARKED "DRAFT — review before launch". These are
 * plain-language drafts written to be read, not lawyer-reviewed text. Cristi
 * must read them, fill the remaining TODO placeholders (postal address,
 * the withdrawal window, the warranty claim procedure) and
 * confirm they match what he actually does before the site goes live.
 *
 * If the site ever changes what it collects, who processes it, or starts
 * setting a non-essential cookie, these pages must change with it.
 */

import type { Locale } from '@/i18n/routing';
import { site } from '@/config/site';

export type LegalSection = {
  heading: string;
  /** Paragraphs of body text. */
  body: string[];
  /** Optional bullet list rendered after the paragraphs. */
  list?: string[];
};

export type LegalDoc = {
  /** ISO date; shown as "last updated". */
  updated: string;
  intro: string[];
  sections: LegalSection[];
};

export type LegalSlug = 'privacy' | 'terms' | 'returns' | 'cookies';

const UPDATED = '2026-12-06';

/**
 * The postal address is still unset. Rather than print the placeholder on
 * four public, indexable pages, the address sentence is simply omitted
 * until a real one exists. Set `site.legalAddress` and it appears
 * everywhere automatically.
 */
const hasAddress = !site.legalAddress.startsWith('TODO');

const ADDRESS_EN = hasAddress ? ` Postal address: ${site.legalAddress}.` : '';
const ADDRESS_RO = hasAddress ? ` Adresa poștală: ${site.legalAddress}.` : '';

const OPERATOR_EN = `This site is run by ${site.legalName}, a private individual based in ${site.city}, ${site.country}, acting as an independent Enagic distributor.${ADDRESS_EN} Contact: ${site.email}, ${site.phoneDisplay}. Harmonized Home is not Enagic Co., Ltd. and does not speak for it.`;

const OPERATOR_RO = `Acest site este administrat de ${site.legalName}, persoană fizică din ${site.city}, ${site.country}, în calitate de distribuitor independent Enagic.${ADDRESS_RO} Contact: ${site.email}, ${site.phoneDisplay}. Harmonized Home nu este Enagic Co., Ltd. și nu vorbește în numele acesteia.`;

// ---------------------------------------------------------------- English

const privacyEn: LegalDoc = {
  updated: UPDATED,
  intro: [
    'This page explains what happens to your details if you contact me through this site. It is written to be understood, not to cover me.',
    OPERATOR_EN,
  ],
  sections: [
    {
      heading: 'Who is responsible for your data',
      body: [
        'I am. As a private person running this site, I am the data controller for anything you send me through it. There is no company behind it and no marketing team with access to your details.',
      ],
    },
    {
      heading: 'What I collect, and only when you send it',
      body: [
        'The only way this site collects personal data is the demo request form. If you do not fill it in, I have nothing about you. When you do fill it in, I receive:',
      ],
      list: [
        'your name',
        'your phone number',
        'your email address',
        'which machines you ticked, if any',
        'whether the demo is for a home, a business or online',
        'how you would prefer to be contacted',
        'any days or times you told me suit you',
        'anything you wrote in the message box',
        'whether you asked to hear about monthly payments',
        'the language you were using and the page you sent the form from',
        'campaign tags (utm_*) if you arrived from a link that carried them',
        'the fact that you ticked the consent box, and the version of the wording you agreed to',
      ],
    },
    {
      heading: 'What I do not collect',
      body: [
        'I do not store your IP address. To stop the form being flooded, the site counts submissions against a one-way scrambled version of your IP, which cannot be turned back into an address and is deleted within 24 hours.',
        'I do not ask for and do not want health information. Please do not send me any in the message box. There is no advertising tracking on this site, no profiling, and no automated decision-making.',
      ],
    },
    {
      heading: 'Why I need it, and on what legal basis',
      body: [
        'I use your details for one thing: to get back to you about the demo you asked for, and to answer your questions about the machines and the payment options.',
        'The legal basis is your consent (GDPR Article 6(1)(a)) — the box you ticked on the form. It is never ticked for you in advance. You can withdraw it at any time and I will stop contacting you and delete your details, unless I am legally required to keep something.',
        'I will not add you to a mailing list, and I will not pass your details to anyone to sell you something unrelated.',
      ],
    },
    {
      heading: 'How long I keep it',
      body: [
        'I delete a demo request 24 months after our last contact about it. If you ask me to delete it sooner, I will.',
      ],
    },
    {
      heading: 'Who else processes it',
      body: [
        'I use a few services to run the site and to reach you. They process your details on my instructions only, and I use them because they are needed to make the form work:',
      ],
      list: [
        'Supabase — stores the form submissions. The database is in the EU (Frankfurt, Germany).',
        'Resend — sends the alert email to me and the confirmation email to you.',
        'Twilio — sends me a short SMS saying a request came in. It contains your name and phone number only.',
        'Cloudflare — hosts the site, provides the Turnstile anti-spam check on the form, and provides cookieless visit statistics that do not identify anyone.',
      ],
    },
    {
      heading: 'Transfers outside the EU',
      body: [
        'Supabase stores the form submissions in the EU (Frankfurt, Germany), so that data does not leave the Union.',
        'Resend, Twilio and Cloudflare are US-based. These providers rely on the standard safeguards in Chapter V of the GDPR — Standard Contractual Clauses and, where applicable, the EU–US Data Privacy Framework.',
      ],
    },
    {
      heading: 'Your rights',
      body: [
        'Under the GDPR you can ask me to:',
      ],
      list: [
        'tell you what I hold about you, and give you a copy',
        'correct anything that is wrong',
        'delete it',
        'stop using it while a complaint is sorted out',
        'send it to you in a portable format',
        'stop processing it, or withdraw your consent',
      ],
    },
    {
      heading: 'How to exercise them, and how to complain',
      body: [
        `Email ${site.email} and say what you want. You will get a reply within 30 days. There is no form to fill in and no charge.`,
        'If you are not satisfied with how I handled it, you can complain to the Romanian data protection authority, ANSPDCP (Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal), B-dul G-ral. Gheorghe Magheru 28–30, 010336 Bucharest, www.dataprotection.ro. You can also complain to them directly, without contacting me first.',
      ],
    },
  ],
};

const termsEn: LegalDoc = {
  updated: UPDATED,
  intro: [
    'These terms cover how you may use this website. They do not cover buying a machine — nothing is sold here.',
    OPERATOR_EN,
  ],
  sections: [
    {
      heading: 'What this site is',
      body: [
        'This site describes Enagic machines and lets you ask for a free, in-person demonstration. It is a presentation site, not a shop.',
        'There is no checkout, no payment and no ordering on this site. You cannot buy anything here and no contract is formed by using it. If you decide to go ahead after a demo, the purchase is arranged separately and in writing.',
      ],
    },
    {
      heading: 'Prices and payment options',
      body: [
        'Any price or monthly payment option mentioned here is for information only and may change. The figures that count are the ones I give you in writing before you commit to anything, including the total you would pay. If a price is missing, it is because I would rather tell you the current figure than show you an old one.',
      ],
    },
    {
      heading: 'What I do and do not claim',
      body: [
        'I describe what the machines do mechanically and what they need to keep running. Nothing on this site is a medical claim: the machines are not presented as treating, curing, preventing or diagnosing anything, and you should not read them that way.',
        'Nothing on this site is an earnings claim or a business opportunity offer.',
        'I try to keep the technical details accurate and taken from Enagic\'s own documentation, but I am one person and mistakes happen. If something here contradicts Enagic\'s official documentation, the official documentation is correct. Tell me and I will fix the page.',
      ],
    },
    {
      heading: 'Enagic trademarks',
      body: [
        'Enagic® and Kangen Water® are trademarks of Enagic Co., Ltd. I am an independent distributor and use them to describe the products I distribute. This site is mine, not Enagic\'s, and the opinions and wording on it are my own.',
      ],
    },
    {
      heading: 'The demo itself',
      body: [
        'A demo is free and carries no obligation. Asking for one does not commit either of us to anything. I may need to reschedule, and so may you — a phone call is enough.',
      ],
    },
    {
      heading: 'Your use of the site',
      body: [
        'Please do not use the form to send abuse, spam, or anyone else\'s personal details without their knowledge. I may stop responding to a request that is abusive or clearly automated.',
      ],
    },
    {
      heading: 'Liability',
      body: [
        'I provide this site as it is. I am not liable for losses caused by relying on information on it that later turns out to be out of date, beyond what Romanian law does not allow me to exclude. Nothing here limits your rights as a consumer.',
      ],
    },
    {
      heading: 'Applicable law',
      body: [
        'Romanian law applies, and the courts of Romania have jurisdiction. If any part of these terms cannot be enforced, the rest still stands.',
      ],
    },
  ],
};

const returnsEn: LegalDoc = {
  updated: UPDATED,
  intro: [
    'This page explains the position on returns and cancellations, including the part most people actually want to know: what happens if you change your mind.',
    OPERATOR_EN,
  ],
  sections: [
    {
      heading: 'Nothing is bought on this site',
      body: [
        'This site has no checkout. You cannot place an order or pay here, so no distance purchase is made through it and no return can arise from using it.',
      ],
    },
    {
      heading: 'Cancelling a demo booking',
      body: [
        'A demo is free. Cancel or move it by calling, messaging or emailing me — no notice period and no reason needed.',
      ],
    },
    {
      heading: 'If you buy a machine',
      body: [
        'A purchase is arranged after the demo, in writing, and is a contract with Enagic through me as an independent distributor — not a purchase from this website. The return, warranty and cancellation terms that apply are Enagic\'s, together with your rights under Romanian and EU consumer law.',
        'In practice that usually includes a 14-day right to withdraw from a contract concluded at a distance or away from business premises, under Romanian OUG 34/2014 — a demo at your kitchen table counts as away from business premises. The exact window, who the contract is with and how to return a machine are set out in the paperwork you are given before you sign, and Cristi will go through them with you.',
        'I will give you the applicable terms in writing before you sign anything. If I cannot answer a question about them, I will find out rather than guess.',
      ],
    },
    {
      heading: 'Warranty and faults',
      body: [
        'Warranty is handled through Enagic. The lengths Enagic publishes are five years for the Kangen K8 and the SD501 Platinum, three years for the Anespa DX, and one year for emGuarde.',
        'If something goes wrong with a machine I sold you, call me first. Chasing a warranty claim is part of what I do, and it is easier to sort out with one phone call than through a form.',
      ],
    },
    {
      heading: 'Complaints',
      body: [
        `Email ${site.email} or call ${site.phoneDisplay}. If we cannot resolve it between us, you can contact ANPC (Autoritatea Națională pentru Protecția Consumatorilor), anpc.ro, which handles consumer complaints in Romania.`,
      ],
    },
  ],
};

const cookiesEn: LegalDoc = {
  updated: UPDATED,
  intro: [
    'Short version: this site has no cookie banner because it sets nothing that needs one. Here is exactly what it does store.',
    OPERATOR_EN,
  ],
  sections: [
    {
      heading: 'No tracking, no advertising, no analytics cookies',
      body: [
        'There are no advertising cookies, no social media pixels, no Google Analytics and no cross-site tracking of any kind on this site.',
        'Visit statistics come from Cloudflare Web Analytics, which is cookieless: it stores nothing in your browser and does not build a profile of you.',
      ],
    },
    {
      heading: 'What is stored in your browser',
      body: [
        'Two things, both strictly necessary for the site to work as you asked it to:',
      ],
      list: [
        'A language cookie (NEXT_LOCALE). Set when you choose English or Romanian with the language switch, so the site remembers your choice. Without it the site would reset to your browser\'s language on every visit.',
        'Cloudflare Turnstile. The anti-spam check on the demo form stores a short-lived token in your browser while it runs the check. It is there to tell a person from a bot, not to identify you, and it is not used for advertising.',
      ],
    },
    {
      heading: 'Why there is no consent banner',
      body: [
        'Under the EU ePrivacy rules and Romanian Law 506/2004, consent is needed for storage that is not strictly necessary. A cookie that remembers a language you explicitly selected, and an anti-spam check that protects a form you chose to use, both fall within the strictly necessary exemption. Everything else that would require consent simply is not here.',
        'This also means the obligation runs the other way: if anything that sets a non-essential cookie is ever added to this site — an embedded video, a chat widget, an advertising pixel, a different analytics tool — a consent banner becomes mandatory and this page must be updated at the same time. Do not add one without the other.',
      ],
    },
    {
      heading: 'Clearing them',
      body: [
        'Your browser settings let you delete or block site storage at any time. If you clear the language cookie the site will simply ask your browser again which language you prefer; nothing else is affected.',
      ],
    },
  ],
};

// ---------------------------------------------------------------- Romanian

const privacyRo: LegalDoc = {
  updated: UPDATED,
  intro: [
    'Această pagină explică ce se întâmplă cu datele dumneavoastră dacă mă contactați prin acest site. Este scrisă ca să fie înțeleasă, nu ca să mă acopere.',
    OPERATOR_RO,
  ],
  sections: [
    {
      heading: 'Cine răspunde pentru datele dumneavoastră',
      body: [
        'Eu. Ca persoană fizică care administrează acest site, sunt operatorul de date pentru tot ce îmi trimiteți prin el. Nu există nicio firmă în spate și niciun departament de marketing care să aibă acces la datele dumneavoastră.',
      ],
    },
    {
      heading: 'Ce colectez, și numai când îmi trimiteți dumneavoastră',
      body: [
        'Singurul mod în care acest site colectează date personale este formularul de solicitare a unei demonstrații. Dacă nu îl completați, nu am nimic despre dumneavoastră. Când îl completați, primesc:',
      ],
      list: [
        'numele dumneavoastră',
        'numărul de telefon',
        'adresa de email',
        'aparatele pe care le-ați bifat, dacă ați bifat vreunul',
        'dacă demonstrația este pentru o casă, o firmă sau online',
        'cum preferați să fiți contactat',
        'zilele sau intervalele orare care v-ar conveni',
        'orice ați scris în câmpul de mesaj',
        'dacă ați cerut informații despre plata în rate',
        'limba în care navigați și pagina de pe care ați trimis formularul',
        'etichetele de campanie (utm_*), dacă ați ajuns de pe un link care le conținea',
        'faptul că ați bifat caseta de consimțământ și versiunea textului cu care ați fost de acord',
      ],
    },
    {
      heading: 'Ce nu colectez',
      body: [
        'Nu stochez adresa dumneavoastră IP. Pentru a împiedica inundarea formularului cu mesaje automate, site-ul numără trimiterile pe baza unei versiuni criptate ireversibil a adresei IP, care nu poate fi transformată înapoi într-o adresă și care se șterge în 24 de ore.',
        'Nu solicit și nu îmi doresc informații despre sănătate. Vă rog să nu îmi trimiteți astfel de informații în câmpul de mesaj. Pe acest site nu există urmărire publicitară, nu se creează profiluri și nu se iau decizii automatizate.',
      ],
    },
    {
      heading: 'De ce am nevoie de ele și pe ce bază legală',
      body: [
        'Folosesc datele dumneavoastră pentru un singur lucru: să vă contactez în legătură cu demonstrația pe care ați cerut-o și să răspund la întrebările despre aparate și despre opțiunile de plată.',
        'Baza legală este consimțământul dumneavoastră (art. 6 alin. (1) lit. (a) din GDPR) — caseta pe care ați bifat-o în formular. Nu este niciodată bifată în avans pentru dumneavoastră. Îl puteți retrage oricând, iar eu voi înceta să vă contactez și voi șterge datele, cu excepția situațiilor în care legea mă obligă să păstrez ceva.',
        'Nu vă voi adăuga pe nicio listă de newsletter și nu voi transmite datele dumneavoastră nimănui care să vă vândă altceva.',
      ],
    },
    {
      heading: 'Cât timp le păstrez',
      body: [
        'Șterg o solicitare de demonstrație la 24 de luni de la ultimul contact pe acest subiect. Dacă îmi cereți să o șterg mai repede, o șterg.',
      ],
    },
    {
      heading: 'Cine altcineva le prelucrează',
      body: [
        'Folosesc câteva servicii pentru a ține site-ul în funcțiune și pentru a vă putea contacta. Acestea prelucrează datele dumneavoastră exclusiv la instrucțiunile mele și le folosesc pentru că sunt necesare ca formularul să funcționeze:',
      ],
      list: [
        'Supabase — stochează formularele trimise. Baza de date se află în Uniunea Europeană (Frankfurt, Germania).',
        'Resend — trimite emailul de alertă către mine și emailul de confirmare către dumneavoastră.',
        'Twilio — îmi trimite un SMS scurt care anunță că a venit o solicitare. Conține doar numele și numărul dumneavoastră de telefon.',
        'Cloudflare — găzduiește site-ul, asigură verificarea anti-spam Turnstile de pe formular și oferă statistici de vizitare fără cookie-uri, care nu identifică nicio persoană.',
      ],
    },
    {
      heading: 'Transferuri în afara UE',
      body: [
        'Supabase stochează formularele trimise în Uniunea Europeană (Frankfurt, Germania), deci acele date nu părăsesc Uniunea.',
        'Resend, Twilio și Cloudflare sunt furnizori din Statele Unite. Acești furnizori se bazează pe garanțiile standard prevăzute în Capitolul V din GDPR — clauzele contractuale standard și, după caz, Cadrul UE–SUA privind protecția datelor.',
      ],
    },
    {
      heading: 'Drepturile dumneavoastră',
      body: ['Conform GDPR, îmi puteți cere să:'],
      list: [
        'vă spun ce date dețin despre dumneavoastră și să vă dau o copie',
        'corectez ce este greșit',
        'le șterg',
        'nu le mai folosesc până la soluționarea unei contestații',
        'vi le trimit într-un format portabil',
        'încetez prelucrarea sau să vă retrag consimțământul',
      ],
    },
    {
      heading: 'Cum le exercitați și cum faceți o plângere',
      body: [
        `Scrieți la ${site.email} și spuneți ce doriți. Veți primi un răspuns în termen de 30 de zile. Nu există niciun formular de completat și nicio taxă.`,
        'Dacă nu sunteți mulțumit de modul în care am tratat solicitarea, puteți depune o plângere la autoritatea română de protecție a datelor, ANSPDCP (Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal), B-dul G-ral. Gheorghe Magheru 28–30, 010336 București, www.dataprotection.ro. Puteți face plângere direct la ANSPDCP, fără să mă contactați mai întâi.',
      ],
    },
  ],
};

const termsRo: LegalDoc = {
  updated: UPDATED,
  intro: [
    'Acești termeni se referă la modul în care puteți folosi acest site. Nu se referă la cumpărarea unui aparat — aici nu se vinde nimic.',
    OPERATOR_RO,
  ],
  sections: [
    {
      heading: 'Ce este acest site',
      body: [
        'Acest site descrie aparate Enagic și vă permite să cereți o demonstrație gratuită, în persoană. Este un site de prezentare, nu un magazin.',
        'Pe acest site nu există coș de cumpărături, nu există plată și nu se pot plasa comenzi. Nu puteți cumpăra nimic aici și nu se încheie niciun contract prin simpla folosire a site-ului. Dacă decideți să continuați după demonstrație, achiziția se aranjează separat și în scris.',
      ],
    },
    {
      heading: 'Prețuri și opțiuni de plată',
      body: [
        'Orice preț sau opțiune de plată lunară menționată aici are caracter informativ și se poate modifica. Cifrele care contează sunt cele pe care vi le dau în scris înainte să vă angajați la ceva, inclusiv totalul pe care l-ați plăti. Dacă un preț lipsește, este pentru că prefer să vă spun cifra actuală decât să vă arăt una veche.',
      ],
    },
    {
      heading: 'Ce afirm și ce nu afirm',
      body: [
        'Descriu ce fac aparatele din punct de vedere tehnic și de ce au nevoie pentru a funcționa. Nimic de pe acest site nu constituie o afirmație medicală: aparatele nu sunt prezentate ca tratând, vindecând, prevenind sau diagnosticând ceva și nu trebuie interpretate astfel.',
        'Nimic de pe acest site nu constituie o promisiune de câștiguri sau o ofertă de oportunitate de afaceri.',
        'Încerc să păstrez detaliile tehnice corecte și preluate din documentația oficială Enagic, dar sunt un singur om și pot apărea greșeli. Dacă ceva de aici contrazice documentația oficială Enagic, documentația oficială este cea corectă. Spuneți-mi și corectez pagina.',
      ],
    },
    {
      heading: 'Mărcile Enagic',
      body: [
        'Enagic® și Kangen Water® sunt mărci înregistrate ale Enagic Co., Ltd. Sunt distribuitor independent și le folosesc pentru a descrie produsele pe care le distribui. Acest site este al meu, nu al Enagic, iar opiniile și formulările de pe el îmi aparțin.',
      ],
    },
    {
      heading: 'Despre demonstrație',
      body: [
        'Demonstrația este gratuită și nu implică nicio obligație. Solicitarea unei demonstrații nu ne obligă la nimic, nici pe dumneavoastră, nici pe mine. Se poate întâmpla să fiu nevoit să reprogramez, la fel și dumneavoastră — un telefon este suficient.',
      ],
    },
    {
      heading: 'Folosirea site-ului',
      body: [
        'Vă rog să nu folosiți formularul pentru a trimite mesaje abuzive, spam sau datele personale ale altcuiva fără știrea persoanei respective. Pot să nu răspund unei solicitări abuzive sau evident automatizate.',
      ],
    },
    {
      heading: 'Răspundere',
      body: [
        'Pun acest site la dispoziție în forma în care se află. Nu răspund pentru pierderi cauzate de folosirea unor informații de pe site care se dovedesc ulterior depășite, dincolo de limitele pe care legea română nu îmi permite să le exclud. Nimic de aici nu vă limitează drepturile de consumator.',
      ],
    },
    {
      heading: 'Legea aplicabilă',
      body: [
        'Se aplică legea română, iar instanțele din România sunt competente. Dacă o parte din acești termeni nu poate fi aplicată, restul rămâne valabil.',
      ],
    },
  ],
};

const returnsRo: LegalDoc = {
  updated: UPDATED,
  intro: [
    'Această pagină explică situația returului și a anulării, inclusiv partea care interesează cel mai mult: ce se întâmplă dacă vă schimbați părerea.',
    OPERATOR_RO,
  ],
  sections: [
    {
      heading: 'Pe acest site nu se cumpără nimic',
      body: [
        'Acest site nu are coș de cumpărături. Nu puteți plasa o comandă și nu puteți plăti aici, deci prin el nu se încheie nicio achiziție la distanță și nu poate apărea niciun retur din folosirea lui.',
      ],
    },
    {
      heading: 'Anularea unei demonstrații programate',
      body: [
        'Demonstrația este gratuită. O puteți anula sau muta printr-un telefon, un mesaj sau un email — fără termen de preaviz și fără să fie nevoie de un motiv.',
      ],
    },
    {
      heading: 'Dacă achiziționați un aparat',
      body: [
        'Achiziția se aranjează după demonstrație, în scris, și reprezintă un contract cu Enagic prin intermediul meu, ca distribuitor independent — nu o achiziție de pe acest site. Condițiile de retur, garanție și anulare aplicabile sunt cele ale Enagic, împreună cu drepturile dumneavoastră conform legislației române și europene privind protecția consumatorilor.',
        'În practică, acestea includ de regulă un drept de retragere de 14 zile pentru contractele încheiate la distanță sau în afara spațiilor comerciale, conform OUG 34/2014 — o demonstrație la masa din bucătărie se încadrează la „în afara spațiilor comerciale”. Termenul exact, cu cine se încheie contractul și modul de returnare a aparatului sunt prevăzute în documentele pe care le primiți înainte de semnare, iar Cristi le parcurge împreună cu dumneavoastră.',
        'Vă voi pune la dispoziție condițiile aplicabile în scris înainte să semnați orice. Dacă nu pot răspunde la o întrebare despre ele, mă informez, nu presupun.',
      ],
    },
    {
      heading: 'Garanție și defecte',
      body: [
        'Garanția se rezolvă prin Enagic. Duratele publicate de Enagic sunt de cinci ani pentru Kangen K8 și SD501 Platinum, trei ani pentru Anespa DX și un an pentru emGuarde.',
        'Dacă apare o problemă la un aparat pe care vi l-am vândut, sunați-mă pe mine mai întâi. Urmărirea unei cereri de garanție face parte din ceea ce fac, iar un telefon rezolvă lucrurile mai ușor decât un formular.',
      ],
    },
    {
      heading: 'Reclamații',
      body: [
        `Scrieți la ${site.email} sau sunați la ${site.phoneDisplay}. Dacă nu putem rezolva situația între noi, puteți contacta ANPC (Autoritatea Națională pentru Protecția Consumatorilor), anpc.ro, care se ocupă de reclamațiile consumatorilor în România.`,
      ],
    },
  ],
};

const cookiesRo: LegalDoc = {
  updated: UPDATED,
  intro: [
    'Pe scurt: acest site nu are banner de cookie-uri pentru că nu stochează nimic care să necesite unul. Mai jos este exact ce stochează.',
    OPERATOR_RO,
  ],
  sections: [
    {
      heading: 'Fără urmărire, fără publicitate, fără cookie-uri de analiză',
      body: [
        'Pe acest site nu există cookie-uri publicitare, pixeli de rețele sociale, Google Analytics sau urmărire între site-uri de niciun fel.',
        'Statisticile de vizitare provin de la Cloudflare Web Analytics, care funcționează fără cookie-uri: nu stochează nimic în browserul dumneavoastră și nu construiește un profil despre dumneavoastră.',
      ],
    },
    {
      heading: 'Ce se stochează în browserul dumneavoastră',
      body: [
        'Două lucruri, ambele strict necesare pentru ca site-ul să funcționeze așa cum i-ați cerut:',
      ],
      list: [
        'Un cookie de limbă (NEXT_LOCALE). Se setează atunci când alegeți româna sau engleza din comutatorul de limbă, pentru ca site-ul să rețină alegerea. Fără el, site-ul ar reveni la limba browserului la fiecare vizită.',
        'Cloudflare Turnstile. Verificarea anti-spam de pe formularul de demonstrație stochează în browser un token de scurtă durată cât timp rulează verificarea. Scopul este să distingă o persoană de un robot, nu să vă identifice, și nu este folosit pentru publicitate.',
      ],
    },
    {
      heading: 'De ce nu există banner de consimțământ',
      body: [
        'Conform normelor europene ePrivacy și Legii nr. 506/2004, consimțământul este necesar pentru stocarea care nu este strict necesară. Un cookie care reține o limbă pe care ați selectat-o explicit și o verificare anti-spam care protejează un formular pe care ați ales să îl folosiți se încadrează amândouă în excepția de strictă necesitate. Tot ce ar necesita consimțământ pur și simplu nu există aici.',
        'Asta înseamnă că obligația funcționează și în sens invers: dacă pe acest site se adaugă vreodată ceva care setează un cookie neesențial — un video încorporat, un widget de chat, un pixel publicitar, un alt instrument de analiză — bannerul de consimțământ devine obligatoriu, iar această pagină trebuie actualizată în același timp. Nu adăugați una fără cealaltă.',
      ],
    },
    {
      heading: 'Cum le ștergeți',
      body: [
        'Setările browserului vă permit oricând să ștergeți sau să blocați stocarea pentru acest site. Dacă ștergeți cookie-ul de limbă, site-ul va întreba din nou browserul ce limbă preferați; nimic altceva nu este afectat.',
      ],
    },
  ],
};

export const legalDocs: Record<LegalSlug, Record<Locale, LegalDoc>> = {
  privacy: { en: privacyEn, ro: privacyRo },
  terms: { en: termsEn, ro: termsRo },
  returns: { en: returnsEn, ro: returnsRo },
  cookies: { en: cookiesEn, ro: cookiesRo },
};
