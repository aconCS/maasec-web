/**
 * Pieces every handler shares: the environment, the Sheet and Resend
 * plumbing, and the small parsers for fields that every lead form sends.
 */

/**
 * The Workers Rate Limiting binding, typed structurally so this Worker needs
 * no Cloudflare types package. Optional: if it is ever unbound, the in-memory
 * limiter in limits.ts still applies.
 */
export type RateLimiter = {
  limit(options: { key: string }): Promise<{ success: boolean }>;
};

export type Env = {
  /** Comma-separated list of origins allowed to POST here. */
  ALLOWED_ORIGINS: string;
  /** Verified Resend sender, e.g. "MaaSec <noreply@maasec.com>". */
  MAIL_FROM: string;
  /** Where applications land. */
  MAIL_TO: string;
  /** Where AI pentest requests land; falls back to MAIL_TO. */
  PENTEST_MAIL_TO?: string;
  /**
   * Google Apps Script web app that appends each lead to the leads Sheet,
   * and the shared token it checks. Both are secrets (`wrangler secret put`);
   * while either is missing, leads are only emailed.
   */
  SHEET_WEBHOOK_URL?: string;
  SHEET_TOKEN?: string;
  /** Resend API key — set via `wrangler secret put`, never in wrangler.jsonc. */
  RESEND_API_KEY?: string;
  /**
   * Optional KV namespace; when bound, enables per-IP rate limiting. Typed
   * structurally so this Worker needs no Cloudflare types package.
   */
  RATE_LIMIT?: {
    get(key: string): Promise<string | null>;
    put(
      key: string,
      value: string,
      options?: { expirationTtl?: number },
    ): Promise<void>;
  };
  /** Rate Limiting bindings from wrangler.jsonc (`ratelimits`). */
  TOOL_LIMITER?: RateLimiter;
  LEAD_LIMITER?: RateLimiter;
};

/** The part of the Workers runtime context this Worker uses. */
export type Ctx = { waitUntil(promise: Promise<unknown>): void };

/** Public site, for links in emails. */
export const SITE_URL = "https://maasec.com";

export function json(
  body: unknown,
  status: number,
  cors: Record<string, string>,
  extra: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...cors, ...extra },
  });
}

/** Page version a form reports (nl, en or ww), recorded with the lead. */
export type FormLang = "nl" | "en" | "ww";

export function formLang(input: unknown, fallback: FormLang): FormLang {
  return input === "nl" || input === "en" || input === "ww" ? input : fallback;
}

/**
 * Language of the text a tool returns. Only Dutch pages need a translation;
 * the international (ww) pages are English.
 */
export type TextLang = "en" | "nl";

export function textLang(input: unknown): TextLang {
  return input === "nl" ? "nl" : "en";
}

/** Picks the visitor's language from an inline pair, so both stay side by side. */
export function tr(lang: TextLang, text: { en: string; nl: string }): string {
  return text[lang];
}

export const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Deliberately loose: the real check is whether the reply lands. */
export function validEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

/**
 * Cookie-banner answer the form copies along. Anything unexpected becomes
 * "" (unknown), so the Sheet never claims consent nobody gave.
 */
export type Consent = "granted" | "denied" | "";

export function parseConsent(input: unknown): Consent {
  return input === "granted" || input === "denied" ? input : "";
}

/**
 * Free text that goes into the Sheet or an email: control characters
 * stripped (they can break the Sheet or smuggle header-like lines), then
 * capped.
 */
export function cleanText(input: unknown, max: number): string {
  return str(input)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u2028\u2029]/g, "")
    .slice(0, max);
}

/** URL parameters the landing page forwards for ad attribution. */
const TRACKING_KEYS = [
  "gclid",
  "gbraid",
  "wbraid",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

export function parseTracking(input: unknown): Record<string, string> {
  if (typeof input !== "object" || input === null) return {};
  const data = input as Record<string, unknown>;
  const tracking: Record<string, string> = {};
  for (const key of TRACKING_KEYS) {
    const value = data[key];
    if (typeof value !== "string") continue;
    // Printable characters only, so nothing odd ends up in the email.
    const clean = value.replace(/[^\x20-\x7E -￿]/g, "").trim().slice(0, 512);
    if (clean) tracking[key] = clean;
  }
  return tracking;
}

/** Path of the page a form was sent from, e.g. /grants/ai-pentest/ww. */
export function parseSourcePage(input: unknown): string {
  if (typeof input !== "string") return "";
  const value = input.trim();
  return /^\/[\w\-./]{0,199}$/.test(value) ? value : "";
}

/** Fields every lead form sends besides its own. */
export type LeadMeta = {
  lang: FormLang;
  sourcePage: string;
  tracking: Record<string, string>;
  consent: Consent;
};

export function parseLeadMeta(data: Record<string, unknown>, fallback: FormLang): LeadMeta {
  return {
    lang: formLang(data.lang, fallback),
    sourcePage: parseSourcePage(data.source_page),
    tracking: parseTracking(data.tracking),
    consent: parseConsent(data.consent),
  };
}

/**
 * One row for the leads Sheet. Keys must match the Sheet's columns exactly;
 * missing values are empty strings.
 */
export type SheetLead = Record<
  | "received_at" | "lang" | "name" | "email" | "organisation" | "orgType"
  | "website" | "location" | "message" | "authorised"
  | "gclid" | "gbraid" | "wbraid"
  | "utm_source" | "utm_medium" | "utm_campaign" | "utm_term" | "utm_content"
  | "lead_type" | "source_page" | "newsletter" | "consent",
  string
>;

export function sheetTracking(tracking: Record<string, string>) {
  const keys = ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
  return Object.fromEntries(keys.map((key) => [key, tracking[key] ?? ""])) as Pick<SheetLead, (typeof keys)[number]>;
}

/** A Sheet row with every column present, so callers only name what they fill. */
export function sheetRow(
  meta: LeadMeta,
  receivedAt: Date,
  leadType: string,
  fields: Partial<SheetLead>,
): SheetLead {
  return {
    received_at: receivedAt.toISOString(),
    lang: meta.lang,
    name: "",
    email: "",
    organisation: "",
    orgType: "",
    website: "",
    location: "",
    message: "",
    authorised: "",
    ...sheetTracking(meta.tracking),
    lead_type: leadType,
    source_page: meta.sourcePage,
    newsletter: "",
    consent: meta.consent,
    ...fields,
  };
}

/**
 * Copies a lead to the Sheet in the background, after the email has gone
 * out. Never delays or fails the form: errors are swallowed, and nothing
 * here logs the token.
 */
export function postToSheet(lead: SheetLead, env: Env, ctx: Ctx): void {
  if (!env.SHEET_WEBHOOK_URL || !env.SHEET_TOKEN) return;
  ctx.waitUntil(
    fetch(env.SHEET_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: env.SHEET_TOKEN, lead }),
    }).catch(() => {}),
  );
}

export async function sendResend(
  env: Env,
  tag: string,
  message: { to: string; subject: string; text: string; reply_to?: string },
): Promise<boolean> {
  if (!env.RESEND_API_KEY) {
    console.info(`[${tag}] RESEND_API_KEY unset — would have sent to ${message.to}:\n${message.text}`);
    return true;
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: env.MAIL_FROM, ...message }),
  });
  if (!response.ok) {
    console.error(`[${tag}] Resend error`, response.status, await response.text());
    return false;
  }
  return true;
}

/** Inbox for lead notices: the pentest coordinator, else the shared inbox. */
export function boardInbox(env: Env): string {
  return env.PENTEST_MAIL_TO || env.MAIL_TO;
}

/** Indented ad/utm tag lines for a board notice. */
export function trackingLines(tracking: Record<string, string>): string[] {
  const lines = Object.entries(tracking).map(([key, value]) => `  ${key.padEnd(13)} ${value}`);
  return lines.length > 0 ? lines : ["  (no ad or utm tags)"];
}
