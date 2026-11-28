/**
 * Lead forms added with the tools: the emailed website-check report,
 * teacher sign-ups for CyberDesk, workshop requests and scam reports.
 */

import {
  type Ctx,
  type Env,
  type LeadMeta,
  SITE_URL,
  boardInbox,
  cleanText,
  json,
  parseLeadMeta,
  postToSheet,
  sendResend,
  sheetRow,
  str,
  textLang,
  tr,
  trackingLines,
  validEmail,
} from "./common";
import { runSiteCheck } from "./tools";

type Cors = Record<string, string>;
type Text = { en: string; nl: string };

const MSG = {
  invalid: { en: "Invalid request.", nl: "Ongeldige aanvraag." },
  email: { en: "Enter a valid email address.", nl: "Vul een geldig e-mailadres in." },
  name: { en: "Tell us your name.", nl: "Vul je naam in." },
  school: { en: "Tell us the name of your school.", nl: "Vul de naam van je school in." },
  organisation: { en: "Tell us your organisation's name.", nl: "Vul de naam van je organisatie in." },
  subject: { en: "Nothing to report.", nl: "Er is niets om te melden." },
  sendFailed: { en: "We couldn't send that right now. Try again shortly.", nl: "We konden dit nu niet versturen. Probeer het zo opnieuw." },
} satisfies Record<string, Text>;

function metaLines(meta: LeadMeta, receivedAt: Date): string[] {
  return [
    `Language:      ${meta.lang}`,
    `Page:          ${meta.sourcePage || "(unknown)"}`,
    `Consent:       ${meta.consent || "(not given)"}`,
    `Received:      ${receivedAt.toISOString()}`,
    "",
    "Source:",
    ...trackingLines(meta.tracking),
  ];
}

/**
 * "Email me the full report" on the website check. The report text is
 * built only from the check result, never from free text the visitor
 * typed, so the form cannot be used to mail a stranger a message of the
 * sender's choosing.
 */
export async function handleSiteCheckReport(data: Record<string, unknown>, env: Env, ctx: Ctx, cors: Cors): Promise<Response> {
  const meta = parseLeadMeta(data, "en");
  const lang = textLang(meta.lang);
  const email = str(data.email);
  if (!validEmail(email)) return json({ error: tr(lang, MSG.email) }, 400, cors);
  const organisation = cleanText(data.organisation, 160);

  const outcome = await runSiteCheck(data.url, "full", lang);
  if (!outcome.ok) return json({ error: outcome.error }, outcome.status, cors);
  const r = outcome.result;
  const receivedAt = new Date();

  const label = { pass: tr(lang, { en: "OK", nl: "OK" }), warn: tr(lang, { en: "Improve", nl: "Verbeteren" }), fail: tr(lang, { en: "Fix", nl: "Oplossen" }), info: tr(lang, { en: "Note", nl: "Let op" }) };
  const findingLines = r.findings.flatMap((f) => [
    `[${label[f.status]}] ${f.title}`,
    `  ${f.detail}`,
    ...(f.status === "pass" ? [] : [`  ${tr(lang, { en: "How to fix", nl: "Zo los je het op" })}: ${f.fix}`]),
    "",
  ]);
  const pentestUrl = `${SITE_URL}/grants/ai-pentest/${lang === "nl" ? "nl" : "ww"}`;

  const text = [
    tr(lang, { en: "Hi,", nl: "Hoi," }),
    "",
    tr(lang, {
      en: `Here is the full website check for ${r.host}, run on ${r.checked_at.slice(0, 10)}.`,
      nl: `Hier is de volledige websitecontrole voor ${r.host}, uitgevoerd op ${r.checked_at.slice(0, 10)}.`,
    }),
    "",
    tr(lang, { en: `Grade: ${r.grade} (${r.score} out of 100)`, nl: `Cijfer: ${r.grade} (${r.score} van de 100)` }),
    "",
    ...findingLines,
    tr(lang, {
      en: "This was a passive, non-intrusive check of public information: we loaded your homepage once, as any visitor's browser does, and looked up your public DNS records. It cannot find every problem, and a good grade is not a guarantee.",
      nl: "Dit was een passieve, niet-ingrijpende controle van openbare informatie: we hebben je homepage één keer geladen, zoals de browser van elke bezoeker doet, en je openbare DNS-records opgezocht. Zo vind je niet elk probleem, en een goed cijfer is geen garantie.",
    }),
    "",
    tr(lang, {
      en: "Want a deeper look? Our volunteer cybersecurity specialists offer small organisations a free AI penetration test:",
      nl: "Wil je dieper kijken? Onze vrijwillige cybersecurityspecialisten bieden kleine organisaties een gratis AI-pentest aan:",
    }),
    pentestUrl,
    "",
    tr(lang, {
      en: "MaaSec, a volunteer-run cybersecurity non-profit association from Maastricht, the Netherlands.",
      nl: "MaaSec, een door vrijwilligers gerunde cybersecurityvereniging zonder winstoogmerk uit Maastricht.",
    }),
    "",
    tr(lang, {
      en: "You received this because this address was entered on maasec.com. If that wasn't you, ignore this email and we won't contact you again.",
      nl: "Je ontvangt dit omdat dit adres is ingevuld op maasec.com. Was jij dat niet, negeer deze e-mail dan; we nemen geen contact meer op.",
    }),
  ].join("\n");

  const sent = await sendResend(env, "sitecheck-report", {
    to: email,
    subject: tr(lang, { en: `Website check for ${r.host}: grade ${r.grade}`, nl: `Websitecontrole voor ${r.host}: cijfer ${r.grade}` }),
    reply_to: env.MAIL_TO,
    text,
  });
  if (!sent) return json({ error: tr(lang, MSG.sendFailed) }, 502, cors);

  const worst = r.findings.filter((f) => f.status === "fail" || f.status === "warn").slice(0, 5);
  ctx.waitUntil(
    sendResend(env, "sitecheck-notice", {
      to: boardInbox(env),
      subject: `[Website check] ${r.host} — grade ${r.grade} (${r.score})`,
      text: [
        `Website:       ${r.host}`,
        `Grade:         ${r.grade} (${r.score})`,
        `Email:         ${email}`,
        `Organisation:  ${organisation || "(none)"}`,
        "",
        "Worst findings:",
        ...(worst.length > 0 ? worst.map((f) => `  [${f.status}] ${f.id}`) : ["  (none)"]),
        "",
        ...metaLines(meta, receivedAt),
      ].join("\n"),
    }).catch(() => false),
  );
  postToSheet(
    sheetRow(meta, receivedAt, "sitecheck", { email, organisation, website: r.host, message: `Grade ${r.grade} (${r.score})` }),
    env,
    ctx,
  );
  return json({ ok: true }, 200, cors);
}

/** CyberDesk teacher sign-up from /schools. */
export async function handleTeacher(data: Record<string, unknown>, env: Env, ctx: Ctx, cors: Cors): Promise<Response> {
  const meta = parseLeadMeta(data, "en");
  const lang = textLang(meta.lang);
  const name = cleanText(data.name, 200);
  if (name.length < 1 || name.length > 120) return json({ error: tr(lang, MSG.name) }, 400, cors);
  const school = cleanText(data.school, 300);
  if (school.length < 1 || school.length > 160) return json({ error: tr(lang, MSG.school) }, 400, cors);
  const email = str(data.email);
  if (!validEmail(email)) return json({ error: tr(lang, MSG.email) }, 400, cors);
  const country = cleanText(data.country, 80);
  const classSize = cleanText(data.classSize, 40);
  const message = cleanText(data.message, 2000);
  const receivedAt = new Date();

  // Fixed text with links only, for the same reason as the checklist email.
  const text = [
    tr(lang, { en: "Hi,", nl: "Hoi," }),
    "",
    tr(lang, {
      en: "Thanks for your interest in CyberDesk, MaaSec's free classroom cybersecurity challenge.",
      nl: "Bedankt voor je interesse in CyberDesk, de gratis cybersecurity-uitdaging voor de klas van MaaSec.",
    }),
    "",
    tr(lang, {
      en: "A MaaSec volunteer will send you the teacher guide (lesson plan, answers and tips) by email. We send it by hand so the answers stay with teachers; that can take a few days.",
      nl: "Een vrijwilliger van MaaSec stuurt je de docentenhandleiding (lesplan, antwoorden en tips) per e-mail. Dat doen we handmatig, zodat de antwoorden bij docenten blijven; het kan een paar dagen duren.",
    }),
    "",
    tr(lang, { en: "Classroom link to share with your students:", nl: "Link voor de klas om met je leerlingen te delen:" }),
    `${SITE_URL}/schools/cyberdesk/`,
    "",
    tr(lang, {
      en: "Questions, or want a volunteer to join your lesson? Just reply to this email.",
      nl: "Vragen, of wil je dat een vrijwilliger bij je les aansluit? Beantwoord deze e-mail gewoon.",
    }),
    "",
    tr(lang, {
      en: "MaaSec, a volunteer-run cybersecurity non-profit association from Maastricht, the Netherlands.",
      nl: "MaaSec, een door vrijwilligers gerunde cybersecurityvereniging zonder winstoogmerk uit Maastricht.",
    }),
    "",
    tr(lang, {
      en: "You received this because this address was entered on maasec.com. If that wasn't you, ignore this email and we won't contact you again.",
      nl: "Je ontvangt dit omdat dit adres is ingevuld op maasec.com. Was jij dat niet, negeer deze e-mail dan; we nemen geen contact meer op.",
    }),
  ].join("\n");

  const sent = await sendResend(env, "teacher", {
    to: email,
    subject: tr(lang, { en: "Your CyberDesk teacher guide request", nl: "Je aanvraag voor de CyberDesk-docentenhandleiding" }),
    reply_to: env.MAIL_TO,
    text,
  });
  if (!sent) return json({ error: tr(lang, MSG.sendFailed) }, 502, cors);

  ctx.waitUntil(
    sendResend(env, "teacher-notice", {
      to: env.MAIL_TO,
      subject: `[Teacher] ${school} — ${name}`,
      reply_to: email,
      text: [
        "ACTION: reply to this email with the CyberDesk teacher guide attached (it is not published).",
        "",
        `Name:          ${name}`,
        `School:        ${school}`,
        `Email:         ${email}`,
        `Country:       ${country || "(none)"}`,
        `Class size:    ${classSize || "(none)"}`,
        "",
        "Message:",
        message || "(none provided)",
        "",
        ...metaLines(meta, receivedAt),
      ].join("\n"),
    }).catch(() => false),
  );
  postToSheet(
    sheetRow(meta, receivedAt, "teacher", {
      name,
      email,
      organisation: school,
      location: country,
      message: [classSize ? `Class size: ${classSize}` : "", message].filter(Boolean).join(" · "),
    }),
    env,
    ctx,
  );
  return json({ ok: true }, 200, cors);
}

const WORKSHOP_FORMATS = ["in-person", "online"] as const;

/** Workshop request: goes to the board, who reply personally. */
export async function handleWorkshop(data: Record<string, unknown>, env: Env, ctx: Ctx, cors: Cors): Promise<Response> {
  const meta = parseLeadMeta(data, "en");
  const lang = textLang(meta.lang);
  const name = cleanText(data.name, 200);
  if (name.length < 1 || name.length > 120) return json({ error: tr(lang, MSG.name) }, 400, cors);
  const email = str(data.email);
  if (!validEmail(email)) return json({ error: tr(lang, MSG.email) }, 400, cors);
  const organisation = cleanText(data.organisation, 300);
  if (organisation.length < 1 || organisation.length > 160) {
    return json({ error: tr(lang, MSG.organisation) }, 400, cors);
  }
  const orgType = cleanText(data.orgType, 60);
  const groupSize = cleanText(data.groupSize, 40);
  const format = (WORKSHOP_FORMATS as readonly string[]).includes(str(data.format)) ? str(data.format) : "";
  const location = cleanText(data.location, 120);
  const message = cleanText(data.message, 2000);
  const receivedAt = new Date();

  const sent = await sendResend(env, "workshop", {
    to: env.MAIL_TO,
    subject: `[Workshop request] ${organisation} — ${name}`,
    reply_to: email,
    text: [
      `Organisation:  ${organisation}${orgType ? ` (${orgType})` : ""}`,
      `Contact:       ${name}`,
      `Email:         ${email}`,
      `Group size:    ${groupSize || "(none)"}`,
      `Format:        ${format || "(no preference)"}`,
      `Location:      ${location || "(none)"}`,
      "",
      "Message:",
      message || "(none provided)",
      "",
      ...metaLines(meta, receivedAt),
    ].join("\n"),
  });
  if (!sent) return json({ error: tr(lang, MSG.sendFailed) }, 502, cors);

  postToSheet(
    sheetRow(meta, receivedAt, "workshop", {
      name,
      email,
      organisation,
      orgType,
      location,
      message: [format, groupSize ? `Group: ${groupSize}` : "", message].filter(Boolean).join(" · "),
    }),
    env,
    ctx,
  );
  return json({ ok: true }, 200, cors);
}

/**
 * "Report this scam" / "I got this too". Anonymous and Sheet-only: no email
 * goes anywhere, so there is nothing to abuse beyond a spreadsheet row.
 */
export async function handleScamReport(data: Record<string, unknown>, env: Env, ctx: Ctx, cors: Cors): Promise<Response> {
  const meta = parseLeadMeta(data, "en");
  const lang = textLang(meta.lang);
  const subject = cleanText(data.subject, 300);
  if (subject.length < 1) return json({ error: tr(lang, MSG.subject) }, 400, cors);
  const comment = cleanText(data.comment, 500);
  // Sheets runs anything starting with = + - @ as a formula.
  const safe = (s: string) => (/^[=+\-@]/.test(s) ? `'${s}`.slice(0, s.length) : s);
  postToSheet(
    sheetRow(meta, new Date(), "scam_report", { website: safe(subject), message: safe(comment) }),
    env,
    ctx,
  );
  return json({ ok: true }, 200, cors);
}
