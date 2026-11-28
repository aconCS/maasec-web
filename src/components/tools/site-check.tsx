"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { readTracking } from "@/components/pentest/request-form";
import { Button } from "@/components/ui/button";
import { ConsentBox, readConsent } from "@/components/ui/consent-box";
import { Input } from "@/components/ui/field";
import { toolPaths, type ToolLang } from "@/components/tools/paths";
import { APPLY_ENDPOINT, callWorker } from "@/components/tools/worker";
import { site } from "@/lib/site";

type Finding = {
  id: string;
  area: string;
  status: "pass" | "warn" | "fail" | "info";
  title: string;
  detail: string;
  fix?: string;
};

type SiteCheckResult = {
  ok: true;
  host: string;
  grade: "A" | "B" | "C" | "D" | "F";
  score: number;
  checked_at: string;
  findings: Finding[];
};

type Mode = "full" | "email";

const COPY = {
  en: {
    label: "Your website address",
    placeholderFull: "example.org",
    labelEmail: "Your domain name",
    button: "Check my website",
    working: "Checking…",
    buttonEmail: "Check my domain",
    busy: "Checking… this can take up to 15 seconds.",
    own: "Check only a website you own or run.",
    unavailable: "This check is not available right now. You can still email us at",
    grade: "Grade",
    score: (n: number) => `Score ${n} out of 100`,
    worst: "The three things to look at first",
    emailResults: "Your email setup",
    noIssues:
      "None of the checks we ran found a problem. That does not mean the site has no weaknesses: a free check only looks at a few things from the outside.",
    fixLabel: "How to fix it",
    status: { pass: "OK", warn: "Could be better", fail: "Needs fixing", info: "Note" },
    report: {
      title: "Email me the full report with step-by-step fixes",
      intro:
        "The report lists every check, what passed and what did not, and how to fix each problem step by step. It is free.",
      email: "Email",
      org: "Organisation",
      optional: "(optional)",
      send: "Email me the report",
      sending: "Sending…",
      done: "Thanks. Check your inbox for the report.",
      privacy: "We email you the report and our volunteers see your request. We never share your address. See our",
      privacyLink: "privacy page",
      fallback: "Email",
      fallbackAfter: "and we will send you a report.",
    },
  },
  nl: {
    label: "Het adres van je website",
    placeholderFull: "voorbeeld.nl",
    labelEmail: "Je domeinnaam",
    button: "Controleer mijn website",
    working: "Controleren…",
    buttonEmail: "Controleer mijn domein",
    busy: "Bezig met controleren… dit kan tot 15 seconden duren.",
    own: "Controleer alleen een website die van jou is of die je beheert.",
    unavailable: "Deze check is nu niet beschikbaar. Je kunt ons ook mailen op",
    grade: "Cijfer",
    score: (n: number) => `Score ${n} van de 100`,
    worst: "De drie dingen om als eerste te bekijken",
    emailResults: "Je e-mailinstellingen",
    noIssues:
      "Geen van de checks die we uitvoerden vond een probleem. Dat betekent niet dat de website geen zwakke plekken heeft: een gratis check kijkt van buitenaf maar naar een paar dingen.",
    fixLabel: "Zo los je het op",
    status: { pass: "In orde", warn: "Kan beter", fail: "Aanpassen", info: "Opmerking" },
    report: {
      title: "Mail me het volledige rapport met stap-voor-stap oplossingen",
      intro:
        "Het rapport laat elke check zien, wat goed en wat niet goed ging, en hoe je elk probleem stap voor stap oplost. Het is gratis.",
      email: "E-mail",
      org: "Organisatie",
      optional: "(optioneel)",
      send: "Mail me het rapport",
      sending: "Versturen…",
      done: "Bedankt. Kijk in je inbox voor het rapport.",
      privacy: "We mailen je het rapport en onze vrijwilligers zien je aanvraag. We delen je adres nooit. Zie onze",
      privacyLink: "privacypagina",
      fallback: "Mail",
      fallbackAfter: "en we sturen je een rapport.",
    },
  },
} as const;

const RANK = { fail: 0, warn: 1, info: 2, pass: 3 } as const;
const labelClass = "font-body text-[13px] font-medium text-blue-900";

const statusStyle: Record<Finding["status"], string> = {
  fail: "border-[var(--color-danger)]/40 bg-white text-[var(--color-danger)]",
  warn: "border-yellow-500 bg-yellow-100 text-blue-900",
  info: "border-blue-200 bg-blue-50 text-blue-800",
  pass: "border-green-500 bg-green-100 text-blue-900",
};

const gradeStyle: Record<SiteCheckResult["grade"], string> = {
  A: "bg-green-500 text-blue-900",
  B: "bg-green-400 text-blue-900",
  C: "bg-yellow-500 text-blue-900",
  D: "bg-yellow-500 text-blue-900",
  F: "bg-[var(--color-danger)] text-white",
};

function FindingCard({
  finding,
  lang,
}: {
  finding: Finding;
  lang: ToolLang;
}) {
  const t = COPY[lang];
  return (
    <li className="flex flex-col gap-2 rounded-card border border-gray-300 bg-white p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`rounded-sm border px-2 py-1 font-mono text-[11px] leading-none font-medium tracking-[0.1em] uppercase ${statusStyle[finding.status]}`}
        >
          {t.status[finding.status]}
        </span>
        <h4 className="font-display text-[17px] leading-snug font-bold text-blue-900">
          {finding.title}
        </h4>
      </div>
      <p className="font-body text-[15px] leading-relaxed text-gray-700">{finding.detail}</p>
    </li>
  );
}

function ReportForm({
  lang,
  url,
}: {
  lang: ToolLang;
  url: string;
}) {
  const t = COPY[lang].report;
  const id = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    // Honeypot: bots get an inline confirmation, never the thanks page.
    if (data.get("company")) {
      setStatus("done");
      return;
    }

    setStatus("sending");
    setError("");
    const result = await callWorker(
      {
        kind: "sitecheck-report",
        lead_type: "sitecheck",
        lang,
        source_page: window.location.pathname,
        tracking: readTracking(),
        consent: readConsent(data),
        company: "",
        url,
        email: data.get("email"),
        organisation: data.get("organisation") ?? "",
      },
      lang,
    );
    if (!result.ok) {
      setStatus("error");
      setError(result.error);
      return;
    }
    // Full page load: Google Ads counts a visit to the thanks page.
    window.location.assign(toolPaths.websiteCheckThanks[lang]);
  }

  if (status === "done") {
    return (
      <p role="status" className="font-body text-[15px] leading-relaxed text-gray-700">
        {t.done}
      </p>
    );
  }

  return (
    <aside
      aria-label={t.title}
      className="flex flex-col gap-5 rounded-card border border-blue-200 bg-blue-50 p-6 md:p-8"
    >
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-[24px] leading-tight font-bold tracking-[-0.02em] text-blue-900 text-balance">
          {t.title}
        </h3>
        <p className="font-body text-[15px] leading-relaxed text-gray-700">{t.intro}</p>
      </div>
      {!APPLY_ENDPOINT ? (
        <p className="font-body text-[15px] leading-relaxed text-gray-700">
          {t.fallback}{" "}
          <a
            href={`mailto:${site.email}`}
            className="font-semibold text-blue-700 underline underline-offset-4"
          >
            {site.email}
          </a>{" "}
          {t.fallbackAfter}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-email`} className={labelClass}>
                {t.email}
              </label>
              <Input
                id={`${id}-email`}
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.org"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-org`} className={labelClass}>
                {t.org} <span className="text-gray-600">{t.optional}</span>
              </label>
              <Input id={`${id}-org`} name="organisation" autoComplete="organization" />
            </div>
          </div>

          <input
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <ConsentBox lang={lang} />

          <Button type="submit" size="lg" disabled={status === "sending"}>
            {status === "sending" ? t.sending : t.send}
          </Button>

          {status === "error" && (
            <p role="alert" className="font-body text-[13px] text-[var(--color-danger)]">
              {error}
            </p>
          )}

          <p className="font-body text-[12.5px] leading-relaxed text-gray-600">
            {t.privacy}{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-blue-800">
              {t.privacyLink}
            </Link>
            .
          </p>
        </form>
      )}
    </aside>
  );
}

/**
 * The website security check and (mode "email") the SPF/DMARC check. One
 * passive request per run through the Worker; shows the grade and the worst
 * findings, then offers the full report by email.
 */
export function SiteCheck({ lang, mode = "full" }: { lang: ToolLang; mode?: Mode }) {
  const t = COPY[lang];
  const id = useId();
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "done">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<SiteCheckResult | null>(null);
  const [checked, setChecked] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = value.trim();
    if (!url) return;
    setStatus("loading");
    setError("");
    setResult(null);
    const response = await callWorker<SiteCheckResult>(
      mode === "email" ? { kind: "sitecheck", url, mode, lang } : { kind: "sitecheck", url, lang },
      lang,
    );
    if (!response.ok) {
      setStatus("error");
      setError(response.error);
      return;
    }
    setChecked(url);
    setResult(response.data);
    setStatus("done");
  }

  let shown: Finding[] = [];
  if (result) {
    if (mode === "email") {
      shown = result.findings.filter((f) => f.id === "spf" || f.id === "dmarc");
    } else {
      shown = result.findings
        .filter((f) => f.status !== "pass")
        .sort((a, b) => RANK[a.status] - RANK[b.status])
        .slice(0, 3);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section
        aria-label={mode === "email" ? t.labelEmail : t.label}
        className="flex flex-col gap-4 rounded-card border border-gray-300 bg-white p-6 shadow-[0_12px_30px_rgba(13,36,56,.08)] md:p-8"
      >
        {!APPLY_ENDPOINT ? (
          <p className="font-body text-[15px] leading-relaxed text-gray-700">
            {t.unavailable}{" "}
            <a
              href={`mailto:${site.email}`}
              className="font-semibold text-blue-700 underline underline-offset-4"
            >
              {site.email}
            </a>
            .
          </p>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-url`} className={labelClass}>
                {mode === "email" ? t.labelEmail : t.label}
              </label>
              <Input
                id={`${id}-url`}
                name="url"
                type="text"
                inputMode="url"
                required
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={t.placeholderFull}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </div>
            <Button type="submit" size="lg" disabled={status === "loading"}>
              {status === "loading" ? t.working : mode === "email" ? t.buttonEmail : t.button}
            </Button>
            <p className="font-body text-[13px] leading-relaxed text-gray-600">{t.own}</p>
          </form>
        )}

        <div aria-live="polite" className="flex flex-col gap-5">
          {status === "loading" && (
            <p role="status" className="font-body text-[15px] text-gray-700">
              {t.busy}
            </p>
          )}
          {status === "error" && (
            <p role="alert" className="font-body text-[15px] text-[var(--color-danger)]">
              {error}
            </p>
          )}
          {status === "done" && result && (
            <div className="flex flex-col gap-5 border-t border-gray-300 pt-5">
              <div className="flex items-center gap-5">
                <span
                  aria-label={`${t.grade} ${result.grade}`}
                  className={`flex h-24 w-24 flex-none items-center justify-center rounded-card font-display text-[64px] leading-none font-extrabold ${gradeStyle[result.grade]}`}
                >
                  {result.grade}
                </span>
                <div className="flex flex-col gap-1">
                  <span className="font-display text-[20px] font-bold break-all text-blue-900">
                    {result.host}
                  </span>
                  <span className="font-body text-[15px] text-gray-700">
                    {t.score(result.score)}
                  </span>
                </div>
              </div>
              <h3 className="font-display text-[19px] font-bold text-blue-900">
                {mode === "email" ? t.emailResults : t.worst}
              </h3>
              {shown.length > 0 ? (
                <ul className="flex flex-col gap-3">
                  {shown.map((finding) => (
                    <FindingCard key={finding.id} finding={finding} lang={lang} />
                  ))}
                </ul>
              ) : (
                <p className="font-body text-[15px] leading-relaxed text-gray-700">{t.noIssues}</p>
              )}
            </div>
          )}
        </div>
      </section>

      {status === "done" && result && <ReportForm lang={lang} url={checked} />}
    </div>
  );
}
