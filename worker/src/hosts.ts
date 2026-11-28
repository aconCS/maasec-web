/**
 * Turning what a visitor typed into a host, finding the registered domain,
 * and deciding whether a host is one this Worker may contact at all.
 */

/**
 * Public suffixes with two labels that people actually meet. A full Public
 * Suffix List would be a 200 KB dependency for a rounding error; the generic
 * rule below catches most of the rest.
 */
const TWO_LEVEL_SUFFIXES = new Set([
  "co.uk", "org.uk", "ac.uk", "gov.uk", "me.uk", "ltd.uk", "plc.uk", "net.uk", "sch.uk", "nhs.uk", "police.uk",
  "com.au", "net.au", "org.au", "edu.au", "gov.au", "asn.au", "id.au",
  "co.nz", "org.nz", "net.nz", "govt.nz", "ac.nz",
  "co.za", "org.za", "gov.za", "ac.za",
  "com.br", "net.br", "org.br", "gov.br",
  "co.jp", "ne.jp", "or.jp", "ac.jp", "go.jp",
  "co.in", "net.in", "org.in", "gov.in", "ac.in",
  "com.mx", "org.mx", "gob.mx",
  "com.tr", "org.tr", "gov.tr",
  "com.sg", "org.sg", "gov.sg", "edu.sg",
  "com.hk", "org.hk", "gov.hk",
  "co.kr", "or.kr", "go.kr",
  "com.cn", "net.cn", "org.cn", "gov.cn",
  "com.tw", "org.tw", "com.my", "com.ph", "com.pk", "com.ng", "com.eg", "com.sa",
  "com.ar", "com.co", "com.pe", "com.ua", "co.il", "co.id", "co.th", "com.vn",
]);

/**
 * Hosting platforms where anyone can claim a subdomain. The registered
 * domain is then the visitor-chosen part (paypal.github.io), which must
 * never count as the brand's own site.
 */
export const PLATFORM_SUFFIXES = new Set([
  "github.io", "blogspot.com", "pages.dev", "workers.dev", "netlify.app", "vercel.app",
  "herokuapp.com", "web.app", "firebaseapp.com", "azurewebsites.net", "wixsite.com",
  "weebly.com", "glitch.me", "onrender.com", "r2.dev", "ngrok.io", "ngrok-free.app",
]);

/** Second-level labels that, under a two-letter country code, act as a suffix. */
const GENERIC_SECOND_LEVEL = new Set(["co", "com", "net", "org", "gov", "ac", "edu", "or", "ne", "go"]);

/** example.co.uk for shop.example.co.uk; the host itself if it is too short. */
export function registeredDomain(host: string): string {
  const labels = host.split(".");
  if (labels.length <= 2) return host;
  const lastTwo = labels.slice(-2).join(".");
  const tld = labels[labels.length - 1];
  const second = labels[labels.length - 2];
  const twoLevel =
    TWO_LEVEL_SUFFIXES.has(lastTwo) || PLATFORM_SUFFIXES.has(lastTwo) || (tld.length === 2 && GENERIC_SECOND_LEVEL.has(second));
  return labels.slice(twoLevel ? -3 : -2).join(".");
}

/** Hosts the URL parser left as an IPv4 or IPv6 literal. */
export function isIpHost(host: string): boolean {
  return host.startsWith("[") || /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
}

/** Names that never point at the public internet. */
const PRIVATE_SUFFIXES = [
  ".local", ".internal", ".lan", ".home", ".arpa", ".test", ".localhost",
  ".example", ".invalid", ".intranet", ".corp", ".home.arpa",
];

export type Target = {
  url: URL;
  /** Whether the visitor typed a scheme (so "no HTTPS" is their link, not our guess). */
  schemeGiven: boolean;
};

/**
 * Accepts a full link or a bare website name. The WHATWG parser does the
 * heavy lifting: it lower-cases, converts IDN to punycode and rewrites
 * decimal, octal and hex IPv4 forms (2130706433, 0x7f.1) to dotted quads,
 * which is what makes the IP check below reliable.
 */
export function parseTarget(input: unknown): Target | null {
  if (typeof input !== "string") return null;
  const raw = input.trim();
  if (raw.length < 1 || raw.length > 2000 || /\s/.test(raw)) return null;
  // Schemes that are not web links have nothing for us to look at.
  if (/^(mailto|javascript|data|tel|file|ftp|blob|about|vbscript):/i.test(raw)) return null;
  const schemeGiven = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw);
  let url: URL;
  try {
    url = new URL(schemeGiven ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.replace(/\.$/, "");
  if (!host) return null;
  if (!isIpHost(host)) {
    const labels = host.split(".");
    if (labels.length < 2) return null;
    if (!labels.every((l) => /^[a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?$/.test(l))) return null;
    // A real top-level domain is letters (or punycode), never digits.
    if (!/^([a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(labels[labels.length - 1])) return null;
  }
  return { url, schemeGiven };
}

/**
 * Whether a host is a public DNS name this Worker may request. Checked
 * again on every redirect hop, because a public site can redirect to an
 * internal one.
 */
export function isPublicHostName(host: string): boolean {
  const h = host.toLowerCase().replace(/\.$/, "");
  if (!h || h.length > 253 || !h.includes(".")) return false;
  if (isIpHost(h) || h.includes(":") || h.includes("[")) return false;
  // Any all-numeric or hex-looking last label could be read as an address.
  const last = h.slice(h.lastIndexOf(".") + 1);
  if (!/^([a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(last)) return false;
  if (h === "localhost" || PRIVATE_SUFFIXES.some((s) => h.endsWith(s))) return false;
  return /^[a-z0-9_.-]+$/.test(h);
}

/** Validates one hop of a fetch chain: scheme, port and host. */
export function isFetchableUrl(url: URL): boolean {
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  // The parser blanks the port when it is the scheme's default.
  if (url.port !== "") return false;
  if (url.username || url.password) return false;
  return isPublicHostName(url.hostname);
}

type DohAnswer = { type: number; data: string };
type DohResponse = { Status: number; Answer?: DohAnswer[] };

/** DNS-over-HTTPS JSON lookup via Cloudflare's resolver. */
export async function dohQuery(name: string, type: "A" | "AAAA" | "TXT"): Promise<DohResponse | null> {
  // The IP form is a fallback for networks whose resolver hides the DoH
  // host name (seen in local development); on Cloudflare the first works.
  for (const base of ["https://cloudflare-dns.com/dns-query", "https://1.1.1.1/dns-query"]) {
    try {
      const response = await fetch(`${base}?name=${encodeURIComponent(name)}&type=${type}`, {
        headers: { Accept: "application/dns-json" },
        signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) continue;
      return (await response.json()) as DohResponse;
    } catch {
      // Try the next resolver.
    }
  }
  return null;
}

/** TXT strings for a name, with the quoted chunks joined back together. */
export async function txtRecords(name: string): Promise<{ records: string[]; exists: boolean } | null> {
  const result = await dohQuery(name, "TXT");
  if (!result) return null;
  const records = (result.Answer ?? [])
    .filter((a) => a.type === 16)
    .map((a) => a.data.replace(/"\s+"/g, "").replace(/^"|"$/g, ""));
  // Status 3 is NXDOMAIN: the name does not exist at all.
  return { records, exists: result.Status !== 3 };
}

function privateV4(ip: string): boolean {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b] = p;
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 168 || b === 0)) ||
    (a === 198 && (b === 18 || b === 19))
  );
}

function privateV6(ip: string): boolean {
  const h = ip.toLowerCase();
  if (h === "::" || h === "::1") return true;
  if (h.startsWith("::ffff:")) return privateV4(h.slice(7));
  return /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(h) || h.startsWith("64:ff9b:") || h.startsWith("2001:db8");
}

/**
 * Whether a public-looking name resolves to a private or reserved address
 * (127.0.0.1.nip.io and friends). Cloudflare's edge cannot reach private
 * networks anyway, but `wrangler dev` runs on a laptop that can, and this
 * keeps the check honest in both places. A name with no addresses, or a
 * lookup that fails, is "none": we do not fetch it, and the caller reports
 * the site as unreachable rather than blocked.
 */
export async function resolveCheck(host: string): Promise<"public" | "private" | "none"> {
  const [a, aaaa] = await Promise.all([dohQuery(host, "A"), dohQuery(host, "AAAA")]);
  if (!a && !aaaa) return "none";
  const v4 = (a?.Answer ?? []).filter((x) => x.type === 1).map((x) => x.data);
  const v6 = (aaaa?.Answer ?? []).filter((x) => x.type === 28).map((x) => x.data);
  if (v4.length === 0 && v6.length === 0) return "none";
  return v4.some(privateV4) || v6.some(privateV6) ? "private" : "public";
}
