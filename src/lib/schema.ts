import { site, localePath, type Lang } from '@/config/site';
import type { Copy, Program } from '@/content/types';

const abs = (p: string) => new URL(p, site.url).toString();

export function organization(lang: Lang, c: Copy) {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${site.url}/#org`,
    name: site.legalName[lang],
    alternateName: ['HA Campus', 'הקמפוס', 'الكامبوس'],
    url: site.url,
    logo: abs('/brand/logo-dark.png'),
    image: abs('/og.jpg'),
    description: c.footer.about,
    telephone: site.phone.e164,
    email: site.email,
    sameAs: [site.social.facebook, site.social.instagram],
    address: site.branches.map((b) => ({
      '@type': 'PostalAddress',
      streetAddress: b.address[lang],
      addressLocality: b.city[lang],
      addressCountry: 'IL',
    })),
    contactPoint: [{ '@type': 'ContactPoint', telephone: site.phone.e164, contactType: 'admissions', availableLanguage: ['he', 'ar'] }],
  };
}

export function website(lang: Lang, c: Copy) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    url: site.url,
    name: `${site.name[lang]} – ${site.tagline[lang]}`,
    inLanguage: lang === 'he' ? 'he-IL' : 'ar-IL',
    publisher: { '@id': `${site.url}/#org` },
  };
}

export function breadcrumbs(lang: Lang, items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(localePath(lang, it.path)) })),
  };
}

export function faqPage(faq: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function course(lang: Lang, p: Program) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: p.title,
    description: p.summary,
    url: abs(localePath(lang, `/courses/${p.slug}`)),
    inLanguage: lang === 'he' ? 'he-IL' : 'ar-IL',
    provider: { '@id': `${site.url}/#org` },
    educationalCredentialAwarded: p.facts.find((f) => /מקבלים|تحصلون/.test(f.label))?.value ?? p.title,
    timeRequired: p.slug === 'ba-multidisciplinary' ? 'P2Y' : p.slug === 'ba-teaching' ? 'P2Y6M' : p.slug === 'teaching-conversion' ? 'P1Y' : undefined,
    hasCourseInstance: [{ '@type': 'CourseInstance', courseMode: ['Blended', 'Onsite', 'Online'], location: site.branches.map((b) => ({ '@type': 'Place', name: b.short[lang] })) }],
    offers: { '@type': 'Offer', category: 'Subsidized', availability: 'https://schema.org/InStock', url: abs(localePath(lang, '/contact')) },
  };
}

export function localBusinesses(lang: Lang) {
  return site.branches.map((b) => ({
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: `${site.legalName[lang]} – ${b.name[lang]}`,
    parentOrganization: { '@id': `${site.url}/#org` },
    address: { '@type': 'PostalAddress', streetAddress: b.address[lang], addressLocality: b.city[lang], addressCountry: 'IL' },
    telephone: site.phone.e164,
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '09:30', closes: '14:30' }],
  }));
}
