/**
 * Passive website check: one homepage fetch chain, one plain-HTTP request
 * and a few DNS lookups. Nothing here probes paths, ports or forms; it only
 * reads what every visitor's browser already receives.
 */

import { type TextLang, tr } from "./common";
import { isFetchableUrl, registeredDomain, resolveCheck, txtRecords } from "./hosts";

type Status = "pass" | "warn" | "fail" | "info";
type Area = "https" | "headers" | "cookies" | "exposure" | "email";

export type Finding = { id: string; area: Area; status: Status; title: string; detail: string; fix: string };

export type SiteCheckResult = {
  ok: true;
  host: string;
  grade: "A" | "B" | "C" | "D" | "F";
  score: number;
  checked_at: string;
  findings: Finding[];
};

export class SiteCheckError extends Error {}

const USER_AGENT = "MaaSec-SiteCheck/1.0 (+https://maasec.com/tools/website-check)";
const MAX_REDIRECTS = 3;
const MAX_BODY_BYTES = 250_000;
const REQUEST_TIMEOUT_MS = 8000;

/** How much each finding counts towards the score. Info findings never count. */
const WEIGHTS: Record<string, number> = {
  https: 20,
  "https-redirect": 10,
  hsts: 10,
  csp: 8,
  "x-frame-options": 6,
  "x-content-type-options": 4,
  "referrer-policy": 3,
  "cookie-flags": 8,
  "mixed-content": 8,
  "server-version": 3,
  "generator-version": 3,
  spf: 10,
  dmarc: 10,
};

type Fetched = { response: Response; url: URL };

/**
 * One request with the SSRF guard applied first. Redirects are never
 * followed by the runtime: each Location is checked here before we go there.
 */
async function guardedFetch(url: URL): Promise<Response> {
  if (!isFetchableUrl(url)) throw new SiteCheckError("blocked");
  const resolved = await resolveCheck(url.hostname);
  if (resolved === "private") throw new SiteCheckError("blocked");
  if (resolved === "none") throw new SiteCheckError("unreachable");
  return fetch(url.href, {
    method: "GET",
    redirect: "manual",
    headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

async function fetchChain(start: URL): Promise<Fetched> {
  let url = start;
  for (let hop = 0; ; hop++) {
    let response: Response;
    try {
      response = await guardedFetch(url);
    } catch (error) {
      // A public site redirecting somewhere we refuse to go is "cannot
      // check this site" for the visitor, not "you typed a bad address".
      if (hop > 0 && error instanceof SiteCheckError) throw new SiteCheckError("redirect-blocked");
      throw error;
    }
    const location = response.headers.get("Location");
    if (response.status >= 300 && response.status < 400 && location) {
      if (hop >= MAX_REDIRECTS) return { response, url };
      await response.body?.cancel();
      url = new URL(location, url);
      continue;
    }
    return { response, url };
  }
}

/** Reads at most MAX_BODY_BYTES; a huge or endless page cannot hold us up. */
async function readCapped(response: Response): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (total < MAX_BODY_BYTES) {
    const { done, value } = await reader.read();
    if (done || !value) break;
    chunks.push(value);
    total += value.byteLength;
  }
  await reader.cancel().catch(() => {});
  const bytes = new Uint8Array(Math.min(total, MAX_BODY_BYTES));
  let offset = 0;
  for (const chunk of chunks) {
    const part = chunk.subarray(0, bytes.length - offset);
    bytes.set(part, offset);
    offset += part.length;
    if (offset >= bytes.length) break;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}

function setCookies(headers: Headers): string[] {
  const withGetter = headers as Headers & { getSetCookie?: () => string[] };
  if (typeof withGetter.getSetCookie === "function") return withGetter.getSetCookie();
  const single = headers.get("Set-Cookie");
  return single ? [single] : [];
}

type Builder = (id: string, area: Area, status: Status, title: { en: string; nl: string }, detail: { en: string; nl: string }, fix: { en: string; nl: string }) => void;

function headerFindings(add: Builder, response: Response, finalUrl: URL, httpsOk: boolean): void {
  const h = response.headers;

  const hsts = h.get("Strict-Transport-Security");
  const maxAge = Number(/max-age\s*=\s*"?(\d+)/i.exec(hsts ?? "")?.[1] ?? "0");
  if (!httpsOk) {
    // HSTS only means something on an HTTPS response; the https finding covers it.
  } else if (!hsts) {
    add("hsts", "headers", "fail",
      { en: "Browsers are not told to always use HTTPS", nl: "Browsers krijgen niet de opdracht altijd HTTPS te gebruiken" },
      { en: "Without the HSTS header, a visitor on public Wi-Fi can be quietly sent to an insecure copy of your site before the secure one loads.", nl: "Zonder de HSTS-header kan een bezoeker op openbare wifi ongemerkt naar een onbeveiligde versie van je site worden gestuurd voordat de beveiligde laadt." },
      { en: "Add the header Strict-Transport-Security: max-age=31536000; includeSubDomains in your web server or hosting settings (many hosts have an \"HSTS\" switch).", nl: "Voeg de header Strict-Transport-Security: max-age=31536000; includeSubDomains toe in je webserver- of hostinginstellingen (veel hosts hebben een \"HSTS\"-schakelaar)." });
  } else if (maxAge < 15_552_000) {
    add("hsts", "headers", "warn",
      { en: "HTTPS is enforced, but only briefly", nl: "HTTPS wordt afgedwongen, maar slechts kort" },
      maxAge < 86400
        ? { en: "The HSTS header is there, but browsers forget it within a day, which leaves gaps for returning visitors.", nl: "De HSTS-header is er, maar browsers vergeten hem binnen een dag, waardoor terugkerende bezoekers gaten houden." }
        : { en: `The HSTS header is there, but browsers forget it after ${Math.round(maxAge / 86400)} days, which leaves gaps for returning visitors.`, nl: `De HSTS-header is er, maar browsers vergeten hem na ${Math.round(maxAge / 86400)} dagen, waardoor terugkerende bezoekers gaten houden.` },
      { en: "Raise max-age to at least 15552000 (180 days); 31536000 (one year) is common.", nl: "Verhoog max-age naar minstens 15552000 (180 dagen); 31536000 (een jaar) is gebruikelijk." });
  } else {
    add("hsts", "headers", "pass",
      { en: "Browsers are told to always use HTTPS", nl: "Browsers krijgen de opdracht altijd HTTPS te gebruiken" },
      { en: "The HSTS header is set with a long lifetime.", nl: "De HSTS-header staat ingesteld met een lange looptijd." },
      { en: "Nothing to do.", nl: "Niets te doen." });
  }

  const csp = h.get("Content-Security-Policy");
  const cspReportOnly = h.get("Content-Security-Policy-Report-Only");
  if (csp) {
    const weak = /script-src[^;]*'unsafe-inline'/i.test(csp) && !/'nonce-|'strict-dynamic'|'sha(256|384|512)-/i.test(csp);
    add("csp", "headers", weak ? "warn" : "pass",
      weak
        ? { en: "A content security policy is set, but allows inline scripts", nl: "Er is een contentbeveiligingsbeleid, maar het staat inline scripts toe" }
        : { en: "A content security policy is set", nl: "Er is een contentbeveiligingsbeleid ingesteld" },
      weak
        ? { en: "The policy allows 'unsafe-inline' scripts, which removes most of its protection against injected code.", nl: "Het beleid staat 'unsafe-inline'-scripts toe, waardoor het meeste van de bescherming tegen ingevoegde code wegvalt." }
        : { en: "The Content-Security-Policy header limits where scripts and other content may load from, which makes injected code much harder to run.", nl: "De Content-Security-Policy-header beperkt waar scripts en andere inhoud vandaan mogen komen, waardoor ingevoegde code veel moeilijker uit te voeren is." },
      weak
        ? { en: "Replace 'unsafe-inline' with nonces or hashes for the scripts you need.", nl: "Vervang 'unsafe-inline' door nonces of hashes voor de scripts die je nodig hebt." }
        : { en: "Nothing to do; review it when you add new third-party services.", nl: "Niets te doen; kijk er opnieuw naar als je nieuwe externe diensten toevoegt." });
  } else {
    add("csp", "headers", "warn",
      cspReportOnly
        ? { en: "The content security policy is only in test mode", nl: "Het contentbeveiligingsbeleid staat alleen in testmodus" }
        : { en: "No content security policy", nl: "Geen contentbeveiligingsbeleid" },
      { en: "A Content-Security-Policy header tells browsers which sources of scripts to trust. Without an enforced policy, code injected into a page (for example through a vulnerable plugin) runs freely.", nl: "Een Content-Security-Policy-header vertelt browsers welke scriptbronnen te vertrouwen zijn. Zonder afgedwongen beleid draait code die in een pagina wordt gezet (bijvoorbeeld via een kwetsbare plug-in) zonder beperking." },
      { en: "Start with Content-Security-Policy-Report-Only to see what your site loads, then switch to an enforced Content-Security-Policy. Even frame-ancestors 'self'; object-src 'none' is a useful first step.", nl: "Begin met Content-Security-Policy-Report-Only om te zien wat je site laadt en schakel daarna over op een afgedwongen Content-Security-Policy. Zelfs frame-ancestors 'self'; object-src 'none' is een nuttige eerste stap." });
  }

  const xfo = (h.get("X-Frame-Options") ?? "").toUpperCase();
  const frameAncestors = /frame-ancestors/i.test(csp ?? "");
  if (frameAncestors || xfo.includes("DENY") || xfo.includes("SAMEORIGIN")) {
    add("x-frame-options", "headers", "pass",
      { en: "Other sites cannot frame your pages", nl: "Andere sites kunnen je pagina's niet insluiten" },
      { en: "Your site tells browsers not to show it inside another website, which blocks click-jacking tricks.", nl: "Je site vertelt browsers hem niet binnen een andere website te tonen, wat click-jacking-trucs blokkeert." },
      { en: "Nothing to do.", nl: "Niets te doen." });
  } else {
    add("x-frame-options", "headers", "warn",
      { en: "Other sites can show your pages inside theirs", nl: "Andere sites kunnen je pagina's in die van hen tonen" },
      { en: "A malicious site could load your pages invisibly and trick visitors into clicking buttons on them (click-jacking).", nl: "Een kwaadaardige site kan je pagina's onzichtbaar laden en bezoekers verleiden op knoppen te klikken (click-jacking)." },
      { en: "Add X-Frame-Options: SAMEORIGIN, or frame-ancestors 'self' in your Content-Security-Policy.", nl: "Voeg X-Frame-Options: SAMEORIGIN toe, of frame-ancestors 'self' in je Content-Security-Policy." });
  }

  const nosniff = (h.get("X-Content-Type-Options") ?? "").toLowerCase().includes("nosniff");
  add("x-content-type-options", "headers", nosniff ? "pass" : "warn",
    nosniff
      ? { en: "Browsers are told not to guess file types", nl: "Browsers krijgen de opdracht bestandstypes niet te raden" }
      : { en: "Browsers may guess file types", nl: "Browsers mogen bestandstypes raden" },
    nosniff
      ? { en: "The X-Content-Type-Options header is set to nosniff.", nl: "De X-Content-Type-Options-header staat op nosniff." }
      : { en: "Without X-Content-Type-Options: nosniff, a browser can treat an uploaded file as a script, which some attacks rely on.", nl: "Zonder X-Content-Type-Options: nosniff kan een browser een geüpload bestand als script behandelen, waar sommige aanvallen op leunen." },
    nosniff
      ? { en: "Nothing to do.", nl: "Niets te doen." }
      : { en: "Add the header X-Content-Type-Options: nosniff.", nl: "Voeg de header X-Content-Type-Options: nosniff toe." });

  const referrer = (h.get("Referrer-Policy") ?? "").toLowerCase();
  const leaky = referrer.includes("unsafe-url") || referrer.includes("no-referrer-when-downgrade");
  add("referrer-policy", "headers", referrer && !leaky ? "pass" : "warn",
    referrer && !leaky
      ? { en: "Links to other sites share little about your pages", nl: "Links naar andere sites delen weinig over je pagina's" }
      : { en: "Links may share full page addresses with other sites", nl: "Links kunnen volledige paginaadressen met andere sites delen" },
    referrer && !leaky
      ? { en: `The Referrer-Policy is "${referrer}".`, nl: `Het Referrer-Policy is "${referrer}".` }
      : { en: "When a visitor clicks a link to another site, their browser can tell that site the full address of your page, including anything in it such as search terms or reset tokens.", nl: "Als een bezoeker op een link naar een andere site klikt, kan de browser die site het volledige adres van je pagina doorgeven, inclusief wat erin staat zoals zoektermen of resetcodes." },
    referrer && !leaky
      ? { en: "Nothing to do.", nl: "Niets te doen." }
      : { en: "Add Referrer-Policy: strict-origin-when-cross-origin.", nl: "Voeg Referrer-Policy: strict-origin-when-cross-origin toe." });

  const cookies = setCookies(h);
  if (cookies.length === 0) {
    add("cookie-flags", "cookies", "info",
      { en: "No cookies set on the homepage", nl: "Geen cookies op de homepage" },
      { en: "Your homepage did not set any cookies, so there were none to check. Login or shop pages may still set some.", nl: "Je homepage zette geen cookies, dus er viel niets te controleren. Inlog- of winkelpagina's kunnen dat nog wel doen." },
      { en: "Make sure any cookies set elsewhere carry Secure, HttpOnly and SameSite.", nl: "Zorg dat cookies die elders worden gezet Secure, HttpOnly en SameSite hebben." });
  } else {
    const names = (pred: (c: string) => boolean) =>
      cookies.filter(pred).map((c) => c.split("=")[0].trim().slice(0, 40));
    const noSecure = finalUrl.protocol === "https:" ? names((c) => !/;\s*secure/i.test(c)) : [];
    const noHttpOnly = names((c) => !/;\s*httponly/i.test(c));
    const noSameSite = names((c) => !/;\s*samesite\s*=/i.test(c));
    const problems = new Set([...noSecure, ...noHttpOnly, ...noSameSite]);
    if (problems.size === 0) {
      add("cookie-flags", "cookies", "pass",
        { en: "Cookies are set with the protective flags", nl: "Cookies hebben de beschermende vlaggen" },
        { en: `All ${cookies.length} cookie(s) on the homepage use Secure, HttpOnly and SameSite.`, nl: `Alle ${cookies.length} cookie(s) op de homepage gebruiken Secure, HttpOnly en SameSite.` },
        { en: "Nothing to do.", nl: "Niets te doen." });
    } else {
      const list = [...problems].join(", ");
      add("cookie-flags", "cookies", noSecure.length > 0 ? "fail" : "warn",
        { en: "Some cookies lack protective flags", nl: "Sommige cookies missen beschermende vlaggen" },
        {
          en: `These cookies are missing one or more flags: ${list}. Without Secure a cookie can travel over an insecure connection; without HttpOnly any script on the page can read it; without SameSite other sites can send it along with their requests.`,
          nl: `Deze cookies missen een of meer vlaggen: ${list}. Zonder Secure kan een cookie over een onbeveiligde verbinding gaan; zonder HttpOnly kan elk script op de pagina hem lezen; zonder SameSite kunnen andere sites hem meesturen met hun verzoeken.`,
        },
        { en: "Set Secure and SameSite=Lax on every cookie, and HttpOnly on every cookie your own JavaScript does not need to read. Most CMSs and frameworks have a setting for this.", nl: "Zet Secure en SameSite=Lax op elke cookie, en HttpOnly op elke cookie die je eigen JavaScript niet hoeft te lezen. De meeste CMS'en en frameworks hebben hier een instelling voor." });
    }
  }

  const disclosed = ["Server", "X-Powered-By", "X-AspNet-Version", "X-AspNetMvc-Version"]
    .map((name) => [name, h.get(name) ?? ""] as const)
    .filter(([, value]) => /\d+\.\d+/.test(value))
    .map(([name, value]) => `${name}: ${value.slice(0, 80)}`);
  add("server-version", "exposure", disclosed.length > 0 ? "warn" : "pass",
    disclosed.length > 0
      ? { en: "Your server announces its software versions", nl: "Je server maakt zijn softwareversies bekend" }
      : { en: "Your server does not announce software versions", nl: "Je server maakt geen softwareversies bekend" },
    disclosed.length > 0
      ? { en: `Every response says ${disclosed.join("; ")}. That tells attackers exactly which known vulnerabilities to try.`, nl: `Elk antwoord zegt ${disclosed.join("; ")}. Daarmee weten aanvallers precies welke bekende kwetsbaarheden ze kunnen proberen.` }
      : { en: "No version numbers were found in the Server or X-Powered-By headers.", nl: "Er staan geen versienummers in de Server- of X-Powered-By-headers." },
    disclosed.length > 0
      ? { en: "Turn off version banners (for example ServerTokens Prod in Apache, server_tokens off in nginx, expose_php = Off in PHP) and keep the software itself up to date.", nl: "Zet versiebanners uit (bijvoorbeeld ServerTokens Prod in Apache, server_tokens off in nginx, expose_php = Off in PHP) en houd de software zelf up-to-date." }
      : { en: "Nothing to do.", nl: "Niets te doen." });
}

function htmlFindings(add: Builder, html: string, finalUrl: URL): void {
  if (finalUrl.protocol === "https:") {
    const active: string[] = [];
    const passive: string[] = [];
    const tagRe = /<(script|link|img|iframe|frame|embed|source|video|audio)\b[^>]*>/gi;
    for (const match of html.matchAll(tagRe)) {
      const tag = match[0];
      const name = match[1].toLowerCase();
      const attr = /\b(?:src|href)\s*=\s*["']?\s*(http:\/\/[^"'\s>]+)/i.exec(tag)?.[1];
      if (!attr) continue;
      if (name === "link" && !/rel\s*=\s*["']?[^"'>]*(stylesheet|preload|modulepreload|icon)/i.test(tag)) continue;
      (name === "img" || name === "source" || name === "video" || name === "audio" ? passive : active).push(attr.slice(0, 120));
    }
    if (active.length + passive.length === 0) {
      add("mixed-content", "https", "pass",
        { en: "All page resources load securely", nl: "Alle onderdelen van de pagina laden beveiligd" },
        { en: "We found no scripts, styles, images or frames on the homepage loaded over plain http://.", nl: "We vonden op de homepage geen scripts, stijlen, afbeeldingen of frames die via gewoon http:// laden." },
        { en: "Nothing to do.", nl: "Niets te doen." });
    } else {
      const examples = [...active, ...passive].slice(0, 3).join(", ");
      add("mixed-content", "https", active.length > 0 ? "fail" : "warn",
        { en: "Parts of the page load over an insecure connection", nl: "Delen van de pagina laden via een onbeveiligde verbinding" },
        {
          en: `${active.length + passive.length} resource(s) load over plain http:// on a secure page, for example ${examples}. Browsers block insecure scripts and styles (breaking the page) and show warnings for images; anyone on the network can tamper with them.`,
          nl: `${active.length + passive.length} onderdeel/onderdelen laden via gewoon http:// op een beveiligde pagina, bijvoorbeeld ${examples}. Browsers blokkeren onbeveiligde scripts en stijlen (de pagina gaat dan stuk) en waarschuwen bij afbeeldingen; iedereen op het netwerk kan ermee knoeien.`,
        },
        { en: "Change these addresses to https:// (or to relative paths). In WordPress, a search-and-replace of http://yourdomain to https://yourdomain in the database usually fixes it.", nl: "Verander deze adressen in https:// (of in relatieve paden). In WordPress lost een zoek-en-vervang van http://jouwdomein naar https://jouwdomein in de database dit meestal op." });
    }
  }

  const generatorTag = /<meta\b[^>]*name\s*=\s*["']?generator["']?[^>]*>/i.exec(html)?.[0] ?? "";
  const generator = /content\s*=\s*["']([^"']{1,120})["']/i.exec(generatorTag)?.[1]?.trim() ?? "";
  if (generator && /\d+\.\d+/.test(generator)) {
    add("generator-version", "exposure", "warn",
      { en: "The page says which CMS version it runs", nl: "De pagina vermeldt welke CMS-versie hij draait" },
      { en: `The page contains <meta name="generator" content="${generator}">. A version number makes it easy to look up known weaknesses in exactly that release.`, nl: `De pagina bevat <meta name="generator" content="${generator}">. Met een versienummer zijn bekende zwakke plekken in precies die versie makkelijk op te zoeken.` },
      { en: "Remove the generator tag (in WordPress a small security plugin or one line in functions.php does this) and keep the CMS and its plugins updated.", nl: "Verwijder de generator-tag (in WordPress doet een kleine beveiligingsplug-in of één regel in functions.php dit) en houd het CMS en de plug-ins bijgewerkt." });
  } else {
    add("generator-version", "exposure", "pass",
      { en: "The page does not reveal a CMS version", nl: "De pagina verraadt geen CMS-versie" },
      { en: generator ? `The page names its software (${generator}) but no version number.` : "No generator tag with a version number was found.", nl: generator ? `De pagina noemt de software (${generator}), maar geen versienummer.` : "Er is geen generator-tag met een versienummer gevonden." },
      { en: "Nothing to do.", nl: "Niets te doen." });
  }
}

async function emailFindings(add: Builder, domain: string): Promise<boolean> {
  const [spf, dmarc] = await Promise.all([txtRecords(domain), txtRecords(`_dmarc.${domain}`)]);
  if (spf && !spf.exists) return false;

  if (!spf) {
    add("spf", "email", "info",
      { en: "We could not look up SPF", nl: "We konden SPF niet opzoeken" },
      { en: "The DNS lookup did not answer in time.", nl: "De DNS-opvraging antwoordde niet op tijd." },
      { en: "Try the check again later.", nl: "Probeer de controle later opnieuw." });
  } else {
    const records = spf.records.filter((r) => /^v=spf1(\s|$)/i.test(r));
    const record = records[0] ?? "";
    if (records.length === 0) {
      add("spf", "email", "fail",
        { en: "No SPF record: anyone can send email as your domain", nl: "Geen SPF-record: iedereen kan mailen namens je domein" },
        { en: `${domain} does not list which servers may send its email, so receiving mail servers cannot spot forged messages that claim to come from you.`, nl: `${domain} vermeldt niet welke servers zijn e-mail mogen versturen, dus ontvangende mailservers kunnen vervalste berichten uit jouw naam niet herkennen.` },
        { en: "Add a TXT record at your domain such as v=spf1 include:<your mail provider> -all. Your email provider (Microsoft 365, Google Workspace, your host) documents the exact include.", nl: "Voeg een TXT-record toe aan je domein, zoals v=spf1 include:<je mailprovider> -all. Je e-mailprovider (Microsoft 365, Google Workspace, je host) beschrijft de precieze include." });
    } else if (records.length > 1) {
      add("spf", "email", "fail",
        { en: "More than one SPF record", nl: "Meer dan één SPF-record" },
        { en: "Mail servers treat two SPF records as an error and may ignore both, which is the same as having none.", nl: "Mailservers zien twee SPF-records als fout en kunnen ze allebei negeren, wat hetzelfde is als er geen hebben." },
        { en: "Merge them into a single v=spf1 record.", nl: "Voeg ze samen tot één v=spf1-record." });
    } else if (/(^|\s)\+all\b/i.test(record)) {
      add("spf", "email", "fail",
        { en: "SPF allows every server in the world", nl: "SPF staat elke server ter wereld toe" },
        { en: `The record ends in +all, which tells mail servers that anyone may send as ${domain}.`, nl: `Het record eindigt op +all, wat mailservers vertelt dat iedereen mag mailen als ${domain}.` },
        { en: "Change +all to -all (or ~all while you test).", nl: "Verander +all in -all (of ~all zolang je test)." });
    } else if (!/(^|\s)[-~]all\b/i.test(record) && !/redirect=/i.test(record)) {
      add("spf", "email", "warn",
        { en: "SPF does not say what to do with other senders", nl: "SPF zegt niet wat er met andere afzenders moet" },
        { en: `The SPF record (${record.slice(0, 120)}) does not end in -all or ~all, so forged mail is not clearly rejected.`, nl: `Het SPF-record (${record.slice(0, 120)}) eindigt niet op -all of ~all, dus vervalste mail wordt niet duidelijk geweigerd.` },
        { en: "End the record with -all (or ~all).", nl: "Sluit het record af met -all (of ~all)." });
    } else {
      add("spf", "email", "pass",
        { en: "SPF lists who may send your email", nl: "SPF vermeldt wie je e-mail mag versturen" },
        { en: `${domain} has an SPF record: ${record.slice(0, 160)}`, nl: `${domain} heeft een SPF-record: ${record.slice(0, 160)}` },
        { en: "Nothing to do; update it when you change email providers.", nl: "Niets te doen; werk het bij als je van e-mailprovider wisselt." });
    }
  }

  if (!dmarc) {
    add("dmarc", "email", "info",
      { en: "We could not look up DMARC", nl: "We konden DMARC niet opzoeken" },
      { en: "The DNS lookup did not answer in time.", nl: "De DNS-opvraging antwoordde niet op tijd." },
      { en: "Try the check again later.", nl: "Probeer de controle later opnieuw." });
  } else {
    const record = dmarc.records.find((r) => /^v=DMARC1/i.test(r)) ?? "";
    const policy = /(?:^|;)\s*p\s*=\s*(\w+)/i.exec(record)?.[1]?.toLowerCase() ?? "";
    if (!record) {
      add("dmarc", "email", "fail",
        { en: "No DMARC record", nl: "Geen DMARC-record" },
        { en: `There is no DMARC policy at _dmarc.${domain}, so mail servers are not told to reject messages that fake your address, and you get no reports when someone tries.`, nl: `Er staat geen DMARC-beleid op _dmarc.${domain}, dus mailservers krijgen geen opdracht berichten te weigeren die je adres vervalsen, en je krijgt geen meldingen als iemand het probeert.` },
        { en: `Add a TXT record at _dmarc.${domain}: v=DMARC1; p=none; rua=mailto:<your address>. Watch the reports for a few weeks, then move to p=quarantine and later p=reject.`, nl: `Voeg een TXT-record toe op _dmarc.${domain}: v=DMARC1; p=none; rua=mailto:<je adres>. Bekijk de rapporten een paar weken en ga dan naar p=quarantine en later p=reject.` });
    } else if (policy === "none" || !policy) {
      add("dmarc", "email", "warn",
        { en: "DMARC only watches, it does not block", nl: "DMARC kijkt alleen mee, het blokkeert niet" },
        { en: "Your DMARC policy is p=none: forged mail in your name is still delivered. That is fine for a first few weeks of monitoring, not as the final setting.", nl: "Je DMARC-beleid is p=none: vervalste mail uit jouw naam wordt nog steeds afgeleverd. Prima voor de eerste weken meekijken, niet als eindstand." },
        { en: "Once the reports show only your own senders, change p=none to p=quarantine, and later to p=reject.", nl: "Zodra de rapporten alleen je eigen afzenders tonen, verander je p=none in p=quarantine en later in p=reject." });
    } else {
      add("dmarc", "email", "pass",
        { en: `DMARC tells mail servers to ${policy === "reject" ? "reject" : "quarantine"} forged mail`, nl: `DMARC vraagt mailservers vervalste mail te ${policy === "reject" ? "weigeren" : "in quarantaine te zetten"}` },
        { en: `Your DMARC policy is p=${policy}.`, nl: `Je DMARC-beleid is p=${policy}.` },
        { en: "Nothing to do.", nl: "Niets te doen." });
    }
  }
  return true;
}

function grade(score: number): SiteCheckResult["grade"] {
  return score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : score >= 40 ? "D" : "F";
}

/**
 * Runs the check for one host. Throws SiteCheckError when the site (or, in
 * email mode, the domain) cannot be reached at all; the caller turns that
 * into a 422.
 */
export async function checkSite(host: string, mode: "full" | "email", lang: TextLang, now: Date): Promise<SiteCheckResult> {
  const findings: Finding[] = [];
  const add: Builder = (id, area, status, title, detail, fix) =>
    findings.push({ id, area, status, title: tr(lang, title), detail: tr(lang, detail), fix: tr(lang, fix) });
  const domain = registeredDomain(host);

  if (mode === "full") {
    // Both requests start together; the plain-HTTP one only reads a status.
    const [httpsResult, httpResult] = await Promise.allSettled([
      fetchChain(new URL(`https://${host}/`)),
      guardedFetch(new URL(`http://${host}/`)),
    ]);
    if (httpsResult.status === "rejected" && httpsResult.reason instanceof SiteCheckError && httpsResult.reason.message === "blocked") {
      throw new SiteCheckError("blocked");
    }

    let page: Fetched | null = null;
    let httpsOk = false;
    if (httpsResult.status === "fulfilled" && httpsResult.value.url.protocol === "https:") {
      page = httpsResult.value;
      httpsOk = true;
    } else if (httpsResult.status === "fulfilled") {
      // The HTTPS homepage redirected back to plain HTTP.
      page = httpsResult.value;
    } else {
      try {
        page = await fetchChain(new URL(`http://${host}/`));
        httpsOk = page.url.protocol === "https:";
      } catch {
        page = null;
      }
    }
    if (!page) throw new SiteCheckError("unreachable");

    add("https", "https", httpsOk ? "pass" : "fail",
      httpsOk
        ? { en: "The site works over HTTPS", nl: "De site werkt via HTTPS" }
        : { en: "The site does not work over HTTPS", nl: "De site werkt niet via HTTPS" },
      httpsOk
        ? { en: "Visitors get an encrypted connection with a certificate their browser accepts.", nl: "Bezoekers krijgen een versleutelde verbinding met een certificaat dat hun browser accepteert." }
        : { en: "We could not load your homepage over an encrypted connection. Browsers mark such sites \"Not secure\", and anything visitors type can be read along the way.", nl: "We konden je homepage niet via een versleutelde verbinding laden. Browsers markeren zulke sites als \"Niet beveiligd\", en wat bezoekers invullen kan onderweg worden meegelezen." },
      httpsOk
        ? { en: "Nothing to do; keep automatic certificate renewal switched on.", nl: "Niets te doen; laat het automatisch vernieuwen van het certificaat aan staan." }
        : { en: "Turn on a free certificate (Let's Encrypt, or the SSL option in your hosting panel) and make sure it renews automatically.", nl: "Zet een gratis certificaat aan (Let's Encrypt, of de SSL-optie in je hostingpaneel) en zorg dat het automatisch vernieuwt." });

    if (httpResult.status === "fulfilled") {
      const r = httpResult.value;
      const location = r.headers.get("Location") ?? "";
      await r.body?.cancel().catch(() => {});
      const redirected = r.status >= 300 && r.status < 400 && location !== "";
      let toHttps = redirected && /^https:\/\//i.test(location);
      if (redirected && !toHttps) {
        // http://example.com -> http://www.example.com -> https:// is common
        // and fine; follow the plain-HTTP hops (guarded) to see where they end.
        try {
          const end = await fetchChain(new URL(location, `http://${host}/`));
          await end.response.body?.cancel().catch(() => {});
          toHttps = end.url.protocol === "https:";
        } catch {
          toHttps = false;
        }
      }
      add("https-redirect", "https", toHttps ? "pass" : "fail",
        toHttps
          ? { en: "Plain HTTP visitors are sent to HTTPS", nl: "Bezoekers via gewoon HTTP gaan door naar HTTPS" }
          : { en: "The insecure version of the site stays open", nl: "De onbeveiligde versie van de site blijft open" },
        toHttps
          ? { en: `http://${host}/ redirects to the secure version.`, nl: `http://${host}/ stuurt door naar de beveiligde versie.` }
          : { en: `Someone who types ${host} without https:// gets the unencrypted site instead of being sent to the secure one.`, nl: `Wie ${host} zonder https:// intypt, krijgt de onversleutelde site in plaats van doorgestuurd te worden naar de beveiligde.` },
        toHttps
          ? { en: "Nothing to do.", nl: "Niets te doen." }
          : { en: "Add a permanent (301) redirect from http:// to https:// for every page; most hosting panels have a \"Force HTTPS\" switch.", nl: "Voeg een permanente (301) doorverwijzing van http:// naar https:// toe voor elke pagina; de meeste hostingpanelen hebben een \"HTTPS forceren\"-schakelaar." });
    } else if (httpsOk) {
      add("https-redirect", "https", "pass",
        { en: "No insecure version of the site", nl: "Geen onbeveiligde versie van de site" },
        { en: "The site did not answer on plain HTTP, so there is no unencrypted version to fall back to.", nl: "De site antwoordde niet via gewoon HTTP, dus er is geen onversleutelde versie om op terug te vallen." },
        { en: "Nothing to do.", nl: "Niets te doen." });
    }

    headerFindings(add, page.response, page.url, httpsOk);
    const type = page.response.headers.get("Content-Type") ?? "";
    const html = /html|xml/i.test(type) || !type ? await readCapped(page.response) : "";
    if (!html) await page.response.body?.cancel().catch(() => {});
    htmlFindings(add, html, page.url);
  }

  const domainExists = await emailFindings(add, domain);
  if (mode === "email" && !domainExists) throw new SiteCheckError("unreachable");

  let earned = 0;
  let total = 0;
  for (const f of findings) {
    const weight = WEIGHTS[f.id] ?? 0;
    if (f.status === "info" || weight === 0) continue;
    total += weight;
    earned += f.status === "pass" ? weight : f.status === "warn" ? weight / 2 : 0;
  }
  // Nothing gradable (DNS lookups failed in email mode): an F would be a lie.
  if (total === 0) throw new SiteCheckError("unreachable");
  const score = Math.round((100 * earned) / total);

  // Worst first: the page shows the top three.
  const order: Record<Status, number> = { fail: 0, warn: 1, info: 2, pass: 3 };
  findings.sort((a, b) => order[a.status] - order[b.status] || (WEIGHTS[b.id] ?? 0) - (WEIGHTS[a.id] ?? 0));

  return { ok: true, host, grade: grade(score), score, checked_at: now.toISOString(), findings };
}
