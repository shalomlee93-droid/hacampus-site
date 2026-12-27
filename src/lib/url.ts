import { site } from '@/config/site';

export const telHref = () => `tel:${site.phone.e164}`;
export const mailHref = (subject?: string) => `mailto:${site.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
export const waHref = (text?: string) => `${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const mapsHref = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
