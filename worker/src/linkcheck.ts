/**
 * "Is this link a scam?" checker. Looks only at the link itself plus one
 * RDAP lookup for the domain's age. It never opens the checked page: a
 * phishing kit would see our request, and a shortener would count a click.
 */

import { type TextLang, tr } from "./common";
import { PLATFORM_SUFFIXES, type Target, isIpHost, registeredDomain } from "./hosts";

type Level = "high" | "medium" | "info";

export type Signal = { id: string; level: Level; title: string; detail: string };

export type DomainAge = { registered: string; days: number; registrar: string };

export type LinkCheckResult = {
  ok: true;
  input: string;
  host: string;
  domain: string;
  verdict: "warning" | "caution" | "none";
  age: DomainAge | null;
  signals: Signal[];
};

const SHORTENERS = new Set([
  "bit.ly", "bitly.com", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "rebrand.ly",
  "cutt.ly", "shorturl.at", "tiny.cc", "rb.gy", "lnkd.in", "t.ly", "s.id", "v.gd", "bl.ink",
  "short.io", "tiny.one", "shorturl.com", "qrco.de", "linktr.ee", "x.gd", "urlz.fr", "surl.li",
  "u.to", "clck.ru", "shrtco.de", "trib.al", "dlvr.it", "amzn.to", "youtu.be", "fb.me", "wa.me",
]);

/** Names scammers borrow most, with how each is written for people. */
const BRANDS: Record<string, string> = {
  paypal: "PayPal", amazon: "Amazon", apple: "Apple", microsoft: "Microsoft", google: "Google",
  netflix: "Netflix", usps: "USPS", fedex: "FedEx", ups: "UPS", dhl: "DHL", royalmail: "Royal Mail",
  evri: "Evri", hmrc: "HMRC", facebook: "Facebook", instagram: "Instagram", whatsapp: "WhatsApp",
  postnl: "PostNL", ing: "ING", rabobank: "Rabobank", abnamro: "ABN AMRO", digid: "DigiD",
  belastingdienst: "Belastingdienst", cjib: "CJIB", marktplaats: "Marktplaats", vinted: "Vinted",
  tikkie: "Tikkie",
};

/**
 * Domains a brand really owns whose name is not simply "<brand>.<tld>".
 * Without these, googleusercontent.com would trip the look-alike check.
 */
const BRAND_OWNED = new Set([
  "googleusercontent.com", "googleapis.com", "googlemail.com", "googlevideo.com", "googletagmanager.com",
  "googlesyndication.com", "google-analytics.com", "amazonaws.com", "amazon-adsystem.com",
  "microsoftonline.com", "microsoft365.com", "facebookmail.com", "whatsapp.net", "instagramcdn.com",
  "applecloud.com", "apple-cloudkit.com", "netflixtechblog.com", "paypal-community.com",
  "paypalobjects.com", "ing.nl", "abnamro.com", "rabobank.com", "ups.com", "dhl.de",
]);

/**
 * Short brand names are only matched as whole words: "ing" and "ups" hide
 * inside thousands of ordinary words ("shopping", "groups").
 */
const WHOLE_WORD_ONLY = new Set(["apple", "usps", "fedex", "ups", "dhl", "evri", "hmrc", "ing", "digid", "cjib"]);

const ODD_TLDS = new Set([
  "top", "xyz", "click", "icu", "cfd", "sbs", "rest", "zip", "mov", "tk", "ml", "ga", "cf", "gq",
  "buzz", "live", "quest", "monster", "cyou", "lol",
]);

/** Undo the digit-for-letter swaps in look-alikes such as "paypa1" or "amaz0n". */
function unleet(s: string): string {
  return s.replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/5/g, "s").replace(/4/g, "a");
}

function mentionsBrand(label: string, brand: string): boolean {
  const words = label.split(/[-_]/);
  if (WHOLE_WORD_ONLY.has(brand)) return words.includes(brand) || words.map(unleet).includes(brand);
  return label.includes(brand) || unleet(label).includes(brand);
}

function brandOwns(domain: string, brand: string): boolean {
  if (BRAND_OWNED.has(domain)) return true;
  const suffix = domain.slice(domain.indexOf(".") + 1);
  if (PLATFORM_SUFFIXES.has(suffix)) return false;
  return domain.split(".")[0] === brand;
}

function daysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / 86_400_000);
}

type RdapEntity = { roles?: string[]; vcardArray?: [string, [string, unknown, string, unknown][]] };
type Rdap = { events?: { eventAction?: string; eventDate?: string }[]; entities?: RdapEntity[] };

/**
 * Registration date and registrar from RDAP. rdap.org redirects to the
 * registry that is authoritative for the TLD. Any failure (no RDAP for the
 * TLD, timeout, odd JSON) gives null; the caller says the age is unknown.
 */
export async function lookupAge(domain: string, now: Date): Promise<DomainAge | null> {
  try {
    const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      // rdap.org answers 403 to requests without a User-Agent.
      headers: { Accept: "application/rdap+json, application/json", "User-Agent": "MaaSec-LinkCheck/1.0 (+https://maasec.com)" },
      redirect: "follow",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as Rdap;
    const event = data.events?.find((e) => e.eventAction === "registration");
    if (!event?.eventDate) return null;
    const registered = new Date(event.eventDate);
    if (Number.isNaN(registered.getTime())) return null;
    const registrarEntity = data.entities?.find((e) => e.roles?.includes("registrar"));
    const fn = registrarEntity?.vcardArray?.[1]?.find((field) => field[0] === "fn");
    return {
      registered: registered.toISOString().slice(0, 10),
      days: Math.max(0, daysBetween(registered, now)),
      registrar: typeof fn?.[3] === "string" ? fn[3].slice(0, 120) : "",
    };
  } catch {
    return null;
  }
}

function ageText(days: number, lang: TextLang): string {
  if (days < 1) return tr(lang, { en: "today", nl: "vandaag" });
  if (days === 1) return tr(lang, { en: "yesterday", nl: "gisteren" });
  if (days < 60) return tr(lang, { en: `${days} days ago`, nl: `${days} dagen geleden` });
  const months = Math.floor(days / 30);
  if (days < 730) return tr(lang, { en: `${months} months ago`, nl: `${months} maanden geleden` });
  const years = Math.floor(days / 365);
  return tr(lang, { en: `over ${years} years ago`, nl: `meer dan ${years} jaar geleden` });
}

/** The checks that need nothing but the parsed link. */
export function linkSignals(target: Target, lang: TextLang): Signal[] {
  const { url, schemeGiven } = target;
  const host = url.hostname.replace(/\.$/, "");
  const signals: Signal[] = [];
  const add = (id: string, level: Level, title: { en: string; nl: string }, detail: { en: string; nl: string }) =>
    signals.push({ id, level, title: tr(lang, title), detail: tr(lang, detail) });

  if (url.username || url.password) {
    add(
      "at-trick",
      "high",
      { en: "The link contains an @ sign", nl: "De link bevat een @-teken" },
      {
        en: `Everything before the @ is ignored by your browser. This link really goes to ${host}, whatever the first part says. This is a common trick to disguise a link.`,
        nl: `Alles vóór de @ negeert je browser. Deze link gaat echt naar ${host}, wat het eerste deel ook zegt. Dit is een bekende truc om een link te vermommen.`,
      },
    );
  }

  if (schemeGiven && url.protocol === "http:") {
    add(
      "no-https",
      "medium",
      { en: "The link does not use a secure connection", nl: "De link gebruikt geen beveiligde verbinding" },
      {
        en: "The link starts with http:// instead of https://, so anything you type on that page could be read along the way. Never enter a password or payment details on such a page.",
        nl: "De link begint met http:// in plaats van https://, dus wat je op die pagina invult kan onderweg worden meegelezen. Vul daar nooit een wachtwoord of betaalgegevens in.",
      },
    );
  }

  if (isIpHost(host)) {
    add(
      "ip-host",
      "high",
      { en: "The link uses a number instead of a website name", nl: "De link gebruikt een nummer in plaats van een websitenaam" },
      {
        en: "Real companies send you to a website name, not to a bare internet address like this one. Links like this often point to a hacked or temporary computer.",
        nl: "Echte bedrijven sturen je naar een websitenaam, niet naar een kaal internetadres zoals dit. Zulke links wijzen vaak naar een gehackte of tijdelijke computer.",
      },
    );
    return signals;
  }

  const domain = registeredDomain(host);
  const labels = host.split(".");
  const subLabels = labels.slice(0, labels.length - domain.split(".").length);

  if (labels.some((l) => l.startsWith("xn--"))) {
    add(
      "punycode",
      "medium",
      { en: "The website name uses special characters", nl: "De websitenaam gebruikt speciale tekens" },
      {
        en: "Part of this name is written with non-English letters. That is normal for some languages, but scammers also use letters that look like ordinary ones (a Cyrillic \"а\" instead of \"a\") to copy a well-known name.",
        nl: "Een deel van deze naam is geschreven met niet-Engelse letters. Dat is normaal in sommige talen, maar oplichters gebruiken ook letters die op gewone letters lijken (een Cyrillische \"а\" in plaats van \"a\") om een bekende naam na te maken.",
      },
    );
  }

  if (SHORTENERS.has(host) || SHORTENERS.has(domain)) {
    add(
      "shortener",
      "medium",
      { en: `This is a shortened link (${domain})`, nl: `Dit is een verkorte link (${domain})` },
      {
        en: `${domain} is a link shortener: it hides where the link really goes. We did not open it. If you did not expect this link, ask the sender through another channel where it leads.`,
        nl: `${domain} is een linkverkorter: die verbergt waar de link echt naartoe gaat. Wij hebben hem niet geopend. Verwachtte je deze link niet, vraag de afzender dan via een ander kanaal waar hij heen gaat.`,
      },
    );
  }

  if (subLabels.length >= 4) {
    add(
      "long-subdomain",
      "medium",
      { en: "The website name is unusually long", nl: "De websitenaam is ongewoon lang" },
      {
        en: `The real website here is ${domain}; everything in front of it is chosen by whoever owns that name. Very long names like this are often used to push the real name out of view on a phone screen.`,
        nl: `De echte website is hier ${domain}; alles daarvoor kiest de eigenaar van die naam zelf. Zulke lange namen worden vaak gebruikt om de echte naam buiten beeld te duwen op een telefoonscherm.`,
      },
    );
  }

  const domainLabel = domain.split(".")[0];
  for (const [brand, name] of Object.entries(BRANDS)) {
    const inName = [...subLabels, domainLabel].some((l) => mentionsBrand(l, brand));
    if (inName && !brandOwns(domain, brand)) {
      add(
        "brand-in-subdomain",
        "high",
        { en: `Uses the name ${name}, but is not an official ${name} website`, nl: `Gebruikt de naam ${name}, maar is geen website van ${name}` },
        {
          en: `The link mentions ${name}, but the website it really points to is ${domain}, which is not an address of ${name}. Scammers do this to look trustworthy. Go to ${name} by typing its address yourself or using its app.`,
          nl: `De link noemt ${name}, maar de website waar hij echt naartoe gaat is ${domain}, en dat is geen adres van ${name}. Oplichters doen dit om betrouwbaar over te komen. Ga naar ${name} door het adres zelf in te typen of de app te gebruiken.`,
        },
      );
      break;
    }
  }

  const tld = labels[labels.length - 1];
  if (ODD_TLDS.has(tld)) {
    add(
      "odd-tld",
      "info",
      { en: `The address ends in .${tld}`, nl: `Het adres eindigt op .${tld}` },
      {
        en: `.${tld} addresses are cheap and quick to register, so they turn up often in scam links. Many honest websites use them too, so this alone says little.`,
        nl: `.${tld}-adressen zijn goedkoop en snel te registreren, dus ze komen vaak voor in oplichterslinks. Veel eerlijke websites gebruiken ze ook, dus dit alleen zegt weinig.`,
      },
    );
  }

  return signals;
}

export async function checkLink(target: Target, lang: TextLang, now: Date): Promise<LinkCheckResult> {
  const host = target.url.hostname.replace(/\.$/, "");
  const ip = isIpHost(host);
  const domain = ip ? host : registeredDomain(host);
  const signals = linkSignals(target, lang);

  const platform = PLATFORM_SUFFIXES.has(domain.slice(domain.indexOf(".") + 1));
  const age = ip || platform ? null : await lookupAge(domain, now);

  if (!ip) {
    if (!age) {
      signals.push({
        id: "age-unknown",
        level: "info",
        title: tr(lang, { en: "We could not find out how old this website is", nl: "We konden niet nagaan hoe oud deze website is" }),
        detail: platform
          ? tr(lang, {
              en: `${domain} is a page on a hosting service where anyone can create a site in minutes, so its age tells you nothing about who runs it.`,
              nl: `${domain} is een pagina op een hostingdienst waar iedereen in een paar minuten een site kan maken, dus de leeftijd zegt niets over wie hem beheert.`,
            })
          : tr(lang, {
              en: "The registry for this address did not tell us when it was registered. That happens for some countries' addresses and is not a warning in itself.",
              nl: "Het register van dit adres vertelde ons niet wanneer het is geregistreerd. Dat gebeurt bij adressen uit sommige landen en is op zich geen waarschuwing.",
            }),
      });
    } else if (age.days < 30) {
      signals.push({
        id: "new-domain",
        level: "high",
        title: tr(lang, { en: `Registered ${ageText(age.days, "en")}`, nl: `Geregistreerd ${ageText(age.days, "nl")}` }),
        detail: tr(lang, {
          en: `${domain} was registered on ${age.registered}. Scam websites are usually brand new because they get reported and shut down within weeks. Be very careful with a site this young.`,
          nl: `${domain} is geregistreerd op ${age.registered}. Oplichterssites zijn meestal gloednieuw, omdat ze binnen enkele weken worden gemeld en offline gehaald. Wees heel voorzichtig met zo'n jonge site.`,
        }),
      });
    } else if (age.days < 180) {
      signals.push({
        id: "young-domain",
        level: "medium",
        title: tr(lang, { en: `Registered ${ageText(age.days, "en")}`, nl: `Geregistreerd ${ageText(age.days, "nl")}` }),
        detail: tr(lang, {
          en: `${domain} is less than six months old (registered on ${age.registered}). New websites are not always bad, but most scam sites are this young.`,
          nl: `${domain} is minder dan zes maanden oud (geregistreerd op ${age.registered}). Nieuwe websites zijn niet altijd slecht, maar de meeste oplichterssites zijn zo jong.`,
        }),
      });
    } else if (age.days > 730) {
      signals.push({
        id: "established-domain",
        level: "info",
        title: tr(lang, { en: `Registered ${ageText(age.days, "en")}`, nl: `Geregistreerd ${ageText(age.days, "nl")}` }),
        detail: tr(lang, {
          en: `${domain} has existed since ${age.registered}. An older name is a good sign, but old websites do get hacked, so still check what the page asks of you.`,
          nl: `${domain} bestaat sinds ${age.registered}. Een oudere naam is een goed teken, maar ook oude websites worden gehackt, dus kijk nog steeds goed wat de pagina van je vraagt.`,
        }),
      });
    }
  }

  // A cheap address is only worth weighing when something else is off too.
  const oddTld = signals.find((s) => s.id === "odd-tld");
  if (oddTld && age && age.days < 365) oddTld.level = "medium";

  const order: Record<Level, number> = { high: 0, medium: 1, info: 2 };
  signals.sort((a, b) => order[a.level] - order[b.level]);

  const verdict = signals.some((s) => s.level === "high")
    ? "warning"
    : signals.some((s) => s.level === "medium")
      ? "caution"
      : "none";

  return { ok: true, input: target.url.href, host, domain, verdict, age, signals };
}
