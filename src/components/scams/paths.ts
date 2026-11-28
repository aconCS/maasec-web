import type { Lang } from "@/components/scams/copy";

/** Routes of the scam library: /scams (English) and /oplichting (Dutch). */
export const scamBase: Record<Lang, string> = { en: "/scams", nl: "/oplichting" };

export const scamPath = (lang: Lang, slug: string) => `${scamBase[lang]}/${slug}`;
