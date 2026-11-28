/**
 * The free tools: link checker, website check and the Pwned Passwords
 * range proxy. None of them create a lead.
 */

import { json, textLang, tr } from "./common";
import { isPublicHostName, parseTarget } from "./hosts";
import { readCached, writeCached } from "./limits";
import { type LinkCheckResult, checkLink } from "./linkcheck";
import { SiteCheckError, type SiteCheckResult, checkSite } from "./sitecheck";

type Cors = Record<string, string>;

export async function handleLinkCheck(data: Record<string, unknown>, cors: Cors): Promise<Response> {
  const lang = textLang(data.lang);
  const target = parseTarget(data.url);
  if (!target) {
    return json({ error: tr(lang, {
      en: "That doesn't look like a link or website name. Paste the whole link, for example https://example.com/page.",
      nl: "Dat lijkt geen link of websitenaam. Plak de hele link, bijvoorbeeld https://voorbeeld.nl/pagina.",
    }) }, 400, cors);
  }
  // The path and query do not change any signal, so one cache entry per host
  // and the parts that do (scheme, user info) is enough.
  const { url } = target;
  const key = `linkcheck:${lang}:${target.schemeGiven ? url.protocol : "default"}:${url.username ? "at" : ""}:${url.hostname}`;
  const cached = await readCached<LinkCheckResult>(key);
  if (cached) return json({ ...cached, input: url.href }, 200, cors);
  const result = await checkLink(target, lang, new Date());
  // A failed RDAP lookup is often a blip; do not pin it for the full hour.
  const ageMissed = result.signals.some((s) => s.id === "age-unknown");
  await writeCached(key, result, ageMissed ? 300 : 3600);
  return json(result, 200, cors);
}

/** Host for the website check, or null if it is not a public website name. */
export function siteHost(input: unknown): string | null {
  const target = parseTarget(input);
  if (!target) return null;
  const host = target.url.hostname.replace(/\.$/, "");
  return isPublicHostName(host) ? host : null;
}

export type SiteCheckOutcome =
  | { ok: true; result: SiteCheckResult }
  | { ok: false; status: number; error: string };

/** Runs or reuses a website check; shared with the emailed report. */
export async function runSiteCheck(input: unknown, mode: "full" | "email", langInput: unknown): Promise<SiteCheckOutcome> {
  const lang = textLang(langInput);
  const host = siteHost(input);
  const badInput = tr(lang, {
    en: "Enter a public website address, for example example.com.",
    nl: "Vul een openbaar websiteadres in, bijvoorbeeld voorbeeld.nl.",
  });
  if (!host) return { ok: false, status: 400, error: badInput };

  const key = `sitecheck:${mode}:${lang}:${host}`;
  const cached = await readCached<SiteCheckResult>(key);
  if (cached) return { ok: true, result: cached };

  try {
    const result = await checkSite(host, mode, lang, new Date());
    // A DNS lookup that timed out shows as "info"; keep that out of the cache.
    const dnsMissed = result.findings.some((f) => f.area === "email" && f.status === "info");
    if (!dnsMissed) await writeCached(key, result);
    return { ok: true, result };
  } catch (error) {
    if (error instanceof SiteCheckError && error.message === "blocked") {
      return { ok: false, status: 400, error: badInput };
    }
    console.info("[sitecheck] unreachable", host, error instanceof Error ? error.message : "");
    return {
      ok: false,
      status: 422,
      error: mode === "email"
        ? tr(lang, {
            en: `We couldn't find the domain ${host}. Check the spelling and try again.`,
            nl: `We konden het domein ${host} niet vinden. Controleer de spelling en probeer het opnieuw.`,
          })
        : tr(lang, {
            en: `We couldn't reach ${host}. Check the address, or try again in a minute if the site is slow.`,
            nl: `We konden ${host} niet bereiken. Controleer het adres, of probeer het over een minuut opnieuw als de site traag is.`,
          }),
    };
  }
}

export async function handleSiteCheck(data: Record<string, unknown>, cors: Cors): Promise<Response> {
  const mode = data.mode === "email" ? "email" : "full";
  const outcome = await runSiteCheck(data.url, mode, data.lang);
  if (!outcome.ok) return json({ error: outcome.error }, outcome.status, cors);
  return json(outcome.result, 200, cors);
}

const PWNED_TTL_SECONDS = 86_400;

/**
 * Proxies one k-anonymity range lookup. Only the 5-character prefix of the
 * SHA-1 ever reaches us; the padding header makes response sizes useless
 * for guessing which prefix was asked for.
 */
export async function handlePwnedRange(data: Record<string, unknown>, cors: Cors): Promise<Response> {
  const prefix = typeof data.prefix === "string" ? data.prefix : "";
  if (!/^[0-9A-Fa-f]{5}$/.test(prefix)) {
    return json({ error: "Invalid request." }, 400, cors);
  }
  const upper = prefix.toUpperCase();
  const key = `pwned:${upper}`;
  const cached = await readCached<string>(key);
  if (cached !== null) return json({ ok: true, range: cached }, 200, cors);
  try {
    const response = await fetch(`https://api.pwnedpasswords.com/range/${upper}`, {
      headers: { "Add-Padding": "true", "User-Agent": "MaaSec-PasswordCheck/1.0 (+https://maasec.com)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(String(response.status));
    const range = await response.text();
    await writeCached(key, range, PWNED_TTL_SECONDS);
    return json({ ok: true, range }, 200, cors);
  } catch {
    return json({ error: "The password check is unavailable right now. Try again shortly." }, 502, cors);
  }
}
