/**
 * Everything that is a fact about HA Campus rather than page wording lives here, once.
 * Every value below was taken from the live site (ha-campus.co.il, 27 Dec 2026), the public
 * booking form or the CRM configuration. Do not add claims that are not verified.
 */
export const site = {
  name: { he: 'הקמפוס', ar: 'الكامبوس', en: 'HA Campus' },
  legalName: { he: 'מכללת הקמפוס', ar: 'كلية الكامبوس' },
  tagline: { he: 'המסלול המהיר לאקדמיה', ar: 'المسار السريع للأكاديمية' },
  url: 'https://www.ha-campus.co.il',
  /** The mobile number shown on the site; also the WhatsApp line. */
  phone: { display: '050-9393274', e164: '+972509393274', digits: '972509393274' },
  /** Office line used by the booking confirmations (CRM default). */
  officePhone: { display: '077-2057001', e164: '+97277205700 1'.replace(' ', '') },
  email: 'sd@shalomcoll.co.il',
  whatsapp: 'https://wa.me/972509393274',
  branches: [
    {
      key: 'beer_sheva',
      name: { he: 'סניף דרום', ar: 'الفرع الجنوبي' },
      address: {
        he: 'קניון עזריאלי הנגב, באר שבע, קומה 2, בניין המשרדים',
        ar: 'مركز عزريئيلي النقب التجاري، بئر السبع، الطابق 2، مبنى المكاتب',
      },
      short: { he: 'קניון עזריאלי הנגב, באר שבע', ar: 'عزريئيلي النقب، بئر السبع' },
      city: { he: 'באר שבע', ar: 'بئر السبع' },
      mapQuery: 'קניון עזריאלי הנגב, באר שבע',
    },
    {
      key: 'karmiel',
      name: { he: 'סניף צפון', ar: 'الفرع الشمالي' },
      address: { he: 'קניון לב כרמיאל, כרמיאל', ar: 'مركز ليف كرميئيل التجاري، كرميئيل' },
      short: { he: 'קניון לב כרמיאל', ar: 'ليف كرميئيل' },
      city: { he: 'כרמיאל', ar: 'كرميئيل' },
      mapQuery: 'קניון לב כרמיאל',
    },
  ],
  /** Consultation meetings as the public booking form describes them. */
  consultation: {
    minutes: 30,
    days: { he: 'ימים א׳–ה׳', ar: 'الأحد – الخميس' },
    hours: '09:30–14:30',
  },
  social: {
    facebook: 'https://www.facebook.com/hacampus.il/',
    instagram: 'https://www.instagram.com/the_campus.negev/',
  },
  external: {
    studentsPortal: 'https://app.ha-campus.co.il/',
    /** The CRM's own public booking calendar (appointments land in the CRM; it reminds by WhatsApp/e-mail). */
    booking: 'https://hacampus-crm.vercel.app/booking',
    /** The same calendar without header/footer, for the iframe on /booking (frame-ancestors: ha-campus.co.il). */
    crmBookingEmbed: 'https://hacampus-crm.vercel.app/booking?embed=1',
    /** The third-party booking app the old site linked to – no longer used, kept for reference. */
    bookingLegacy: 'https://beautiful-campus-book-flow.base44.app/',
    bagrutCalculator: '/bagrut/',
    internalCalculator: 'https://pan.ha-campus.co.il/',
    usaCampus: 'https://www.usacampus.com/',
  },
  /** Academic institutions whose logos the current site shows under "in partnership with leading academic institutions". */
  partners: [
    { key: 'haifa', name: { he: 'אוניברסיטת חיפה', ar: 'جامعة حيفا' }, file: 'prt_hifa.png' },
    { key: 'beitberl', name: { he: 'המכללה האקדמית בית ברל', ar: 'كلية بيت بيرل الأكاديمية' }, file: 'prt_beitberl.png' },
    { key: 'oranim', name: { he: 'מכללת אורנים', ar: 'كلية أورانيم' }, file: 'prt_oranim.png' },
    { key: 'sapir', name: { he: 'המכללה האקדמית ספיר', ar: 'كلية سابير الأكاديمية' }, file: 'prt_sapir.png' },
    { key: 'alqasemi', name: { he: 'מכללת אלקאסמי', ar: 'كلية القاسمي' }, file: 'prt_alk.png' },
    { key: 'arabhaifa', name: { he: 'המכללה האקדמית הערבית לחינוך בישראל – חיפה', ar: 'الكلية الأكاديمية العربية للتربية في إسرائيل – حيفا' }, file: 'prt_arhifa.png' },
  ],
  /** The three figures the current site animates on the home page. */
  stats: [
    { value: 95, suffix: '%', label: { he: 'השתלבות מהירה', ar: 'اندماج سريع' } },
    { value: 2, suffix: '', label: { he: 'שנים לתואר ראשון', ar: 'سنتان للقب الأول' } },
    { value: 100, suffix: '%', label: { he: 'ליווי ויחס אישי', ar: 'مرافقة شخصية' } },
  ],
  /**
   * Where leads go. The static site posts JSON to `${apiBase}/lead`; the worker in /api forwards it to the
   * HA Campus CRM (POST /api/webhooks/lead with x-webhook-secret). Empty apiBase = no API yet: the forms
   * fall back to a prefilled WhatsApp message so no lead is ever lost.
   */
  api: {
    base: import.meta.env.PUBLIC_API_BASE ?? '',
    turnstileSiteKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? '',
  },
  analytics: {
    ga4: import.meta.env.PUBLIC_GA4_ID ?? '',
    metaPixel: import.meta.env.PUBLIC_META_PIXEL_ID ?? '',
  },
  foundedCopyrightYear: 2026,
} as const;

export type Lang = 'he' | 'ar';
export const LANGS: Lang[] = ['he', 'ar'];
export const DEFAULT_LANG: Lang = 'he';
export const localeTag: Record<Lang, string> = { he: 'he-IL', ar: 'ar-IL' };
export const dir = (_lang: Lang) => 'rtl' as const;

/** Build the path of a page in a language. Hebrew lives at the root (the current URLs), Arabic under /ar. */
export function localePath(lang: Lang, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const p = clean === '/' ? '' : clean.replace(/\/$/, '');
  return lang === 'he' ? `${p}/` : `/ar${p}/`;
}

/** The same page in the other language. */
export function switchLangPath(currentPath: string, to: Lang): string {
  let p = currentPath.replace(/\/+$/, '') || '/';
  if (p.startsWith('/ar/') || p === '/ar') p = p.slice(3) || '/';
  return localePath(to, p);
}

export function pathLang(pathname: string): Lang {
  return pathname === '/ar' || pathname.startsWith('/ar/') ? 'ar' : 'he';
}
