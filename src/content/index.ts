import type { Lang } from '@/config/site';
import type { Copy } from './types';
import { he } from './he';
import { ar } from './ar';

export const copy: Record<Lang, Copy> = { he, ar };
export const getCopy = (lang: Lang): Copy => copy[lang];
export type { Copy, Program, CertCategory, Faq } from './types';
