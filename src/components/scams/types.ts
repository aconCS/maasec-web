/** One linked source at the bottom of a scam page. */
export type Source = { label: string; href: string };

/**
 * One scam page. Text fields support [links](/path), **bold** and `code`
 * (same mini-markup as the guides). Examples are plain text: no real
 * numbers, no working links (defanged as example-name[.]com).
 */
export type Scam = {
  slug: string;
  /** Short name used in the H1 ("<name>: is it real?") and the index. */
  name: string;
  /** <title> without the site suffix; keep it under 50 characters. */
  metaTitle: string;
  /** Meta description, 155 characters at most. */
  description: string;
  /** One line for the index page. */
  summary: string;
  /** The short answer, one bold sentence (include the ** markers). */
  answer: string;
  /** Typed example of the scam message, one string per line. */
  example: string[];
  howToTell: string[];
  /** Numbered steps. */
  steps: string[];
  /** Report routes that apply to this scam only (shown before the shared list). */
  reportExtra?: string[];
  /** Brands named on the page, for the "not affiliated" line. */
  brands: string[];
  sources: Source[];
};

/** Reporting routes per country. Shared by every page of a language. */
export type ReportRoute = { region: string; lines: string[] };
