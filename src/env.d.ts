/// <reference types="astro/client" />
interface ImportMetaEnv { readonly PUBLIC_SITE_URL?: string; readonly PUBLIC_API_BASE?: string; readonly PUBLIC_TURNSTILE_SITE_KEY?: string; readonly PUBLIC_GA4_ID?: string; readonly PUBLIC_META_PIXEL_ID?: string }
interface ImportMeta { readonly env: ImportMetaEnv }
