"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { readTracking } from "@/components/pentest/request-form";
import { Button } from "@/components/ui/button";
import { ConsentBox, readConsent } from "@/components/ui/consent-box";
import { Input } from "@/components/ui/field";
import { toolPaths, type ToolLang } from "@/components/tools/paths";
import { APPLY_ENDPOINT, callWorker } from "@/components/tools/worker";
import { ChecklistBox } from "@/components/ww/checklist-box";
import { site } from "@/lib/site";

type Signal = {
  id: string;
  level: "high" | "medium" | "info";
  title: string;
  detail: string;
};

type LinkResult = {
  ok: true;
  input: string;
  host: string;
  domain: string;
  verdict: "warning" | "caution" | "none";
  age: { registered: string; days: number; registrar?: string } | null;
  signals: Signal[];
};

const COPY = {
  en: {
    label: "Paste a link or a website name",
    placeholder: "https://example.com/page or example.com",
    button: "Check this link",
    working: "Checking…",
    busy: "Checking the address and the public registration record…",
    unavailable: "This check is not available right now. You can email us at",
    privacy:
      "We never open the link. We only look at its address and at the public registration record of the domain name. Nothing is stored beyond a short cache. No checker can guarantee that a link is safe.",
    verdict: {
      warning: (n: number) => `${n} warning ${n === 1 ? "sign" : "signs"}`,
      caution: "A few things to be careful about",
      none: "No known problems found",
    },
    noneNote:
      "That does not mean the link is safe. New scams often have no known problems yet.",
    age: (days: number, date: string) => {
      const when =
        days <= 0
          ? "today"
          : days === 1
            ? "1 day ago"
            : days < 60
              ? `${days} days ago`
              : days < 730
                ? `${Math.round(days / 30)} months ago`
                : `${Math.floor(days / 365)} years ago`;
      return `This website's name was registered ${when} (${date}).`;
    },
    levels: { high: "Warning", medium: "Careful", info: "Note" },
    next: "What to do next",
    steps: {
      warning: [
        "Do not enter passwords, card details or personal information on this website, and do not download anything from it.",
        "If the link came in a message, do not reply to it. To reach the organisation it claims to be from, type its address yourself or use its official app.",
        "If you already entered something, change that password right away on the real website and contact your bank if you shared payment details.",
      ],
      caution: [
        "Look closely at the address in your browser bar. Does it match the organisation you expect, letter for letter?",
        "Do not log in or pay on this website unless you got there by typing the address yourself.",
        "Ask the sender through another channel, such as a phone call to a number you already have, whether they really sent it.",
      ],
      none: [
        "Treat the message with the same care as before. A scammer can start using a link before any checker has seen it.",
        "If the message is urgent, unexpected or asks for money or a password, contact the sender through another channel first.",
        "For banking and important accounts, type the address yourself or use the official app instead of following links.",
      ],
    },
    checklistNote: null,
    scam: {
      title: "Report this as a scam",
      intro:
        "Think this link is a scam? Tell our volunteers. We use reports to see which scams are going around and to write better guides.",
      comment: "What made you suspicious?",
      optional: "(optional, one line)",
      button: "Report this as a scam",
      sending: "Sending…",
      done: "Thank you. We have received your report.",
      fallback: "Email the link to",
    },
    links: {
      guide: "Read the guide: how to check if a link is safe",
      pentest: "Run an organisation? Request the free AI pentest",
    },
  },
  nl: {
    label: "Plak een link of een websitenaam",
    placeholder: "https://voorbeeld.nl/pagina of voorbeeld.nl",
    button: "Controleer deze link",
    working: "Controleren…",
    busy: "Bezig met het controleren van het adres en het openbare registratiegegeven…",
    unavailable: "Deze check is nu niet beschikbaar. Je kunt ons mailen op",
    privacy:
      "We openen de link nooit. We kijken alleen naar het adres en naar het openbare registratiegegeven van de domeinnaam. Er wordt niets bewaard behalve een korte cache. Geen enkele checker kan garanderen dat een link veilig is.",
    verdict: {
      warning: (n: number) => `${n} ${n === 1 ? "waarschuwingssignaal" : "waarschuwingssignalen"}`,
      caution: "Een paar dingen om voorzichtig mee te zijn",
      none: "Geen bekende problemen gevonden",
    },
    noneNote:
      "Dat betekent niet dat de link veilig is. Nieuwe oplichting heeft vaak nog geen bekende problemen.",
    age: (days: number, date: string) => {
      const when =
        days <= 0
          ? "vandaag"
          : days === 1
            ? "1 dag geleden"
            : days < 60
              ? `${days} dagen geleden`
              : days < 730
                ? `${Math.round(days / 30)} maanden geleden`
                : `${Math.floor(days / 365)} jaar geleden`;
      return `De naam van deze website is ${when} geregistreerd (${date}).`;
    },
    levels: { high: "Waarschuwing", medium: "Let op", info: "Opmerking" },
    next: "Wat doe je nu?",
    steps: {
      warning: [
        "Vul op deze website geen wachtwoorden, bankgegevens of persoonlijke gegevens in en download er niets van.",
        "Kwam de link in een bericht? Reageer er dan niet op. Wil je de organisatie bereiken die zogenaamd de afzender is, typ dan zelf het adres in of gebruik de officiële app.",
        "Heb je al iets ingevuld? Wijzig dan meteen dat wachtwoord op de echte website en neem contact op met je bank als je betaalgegevens hebt gedeeld.",
      ],
      caution: [
        "Bekijk het adres in de adresbalk goed. Klopt het, letter voor letter, met de organisatie die je verwacht?",
        "Log niet in en betaal niet op deze website, tenzij je er via een zelf getypt adres bent gekomen.",
        "Vraag de afzender via een ander kanaal, bijvoorbeeld door te bellen naar een nummer dat je al hebt, of hij of zij het echt heeft gestuurd.",
      ],
      none: [
        "Ga net zo voorzichtig met het bericht om als eerder. Een oplichter kan een link gebruiken voordat een checker hem kent.",
        "Is het bericht dringend, onverwacht of vraagt het om geld of een wachtwoord? Neem dan eerst via een ander kanaal contact op met de afzender.",
        "Typ voor bankzaken en belangrijke accounts het adres zelf in of gebruik de officiële app in plaats van een link te volgen.",
      ],
    },
    checklistNote: "De checklist hieronder is in het Engels.",
    scam: {
      title: "Meld dit als oplichting",
      intro:
        "Denk je dat deze link oplichting is? Vertel het onze vrijwilligers. We gebruiken meldingen om te zien welke oplichting rondgaat en om betere gidsen te schrijven.",
      comment: "Wat maakte je argwanend?",
      optional: "(optioneel, één regel)",
      button: "Meld dit als oplichting",
      sending: "Versturen…",
      done: "Bedankt. We hebben je melding ontvangen.",
      fallback: "Mail de link naar",
    },
    links: {
      guide: "Lees de gids (in het Engels): hoe check je of een link veilig is",
      pentest: "Een organisatie beheerd? Vraag de gratis AI-pentest aan",
    },
  },
} as const;

const labelClass = "font-body text-[13px] font-medium text-blue-900";

const levelStyle: Record<Signal["level"], string> = {
  high: "border-[var(--color-danger)]/40 text-[var(--color-danger)]",
  medium: "border-yellow-500 bg-yellow-100 text-blue-900",
  info: "border-blue-200 bg-blue-50 text-blue-800",
};

function ScamReport({ lang, subject }: { lang: ToolLang; subject: string }) {
  const t = COPY[lang].scam;
  const id = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (data.get("company")) {
      setStatus("done");
      return;
    }
    setStatus("sending");
    setError("");
    const result = await callWorker(
      {
        kind: "scam-report",
        lead_type: "scam_report",
        lang,
        source_page: window.location.pathname,
        tracking: readTracking(),
        consent: readConsent(data),
        company: "",
        subject,
        comment: String(data.get("comment") ?? "").slice(0, 300),
      },
      lang,
    );
    if (!result.ok) {
      setStatus("error");
      setError(result.error);
      return;
    }
    setStatus("done");
  }

  return (
    <section
      aria-label={t.title}
      className="flex flex-col gap-4 rounded-card border border-gray-300 bg-white p-6 md:p-8"
    >
      <h2 className="font-display text-[24px] leading-tight font-bold tracking-[-0.02em] text-blue-900">
        {t.title}
      </h2>
      <p className="font-body text-[15px] leading-relaxed text-gray-700">{t.intro}</p>
      {!APPLY_ENDPOINT ? (
        <p className="font-body text-[15px] leading-relaxed text-gray-700">
          {t.fallback}{" "}
          <a
            href={`mailto:${site.email}?subject=${encodeURIComponent("Scam report")}`}
            className="font-semibold text-blue-700 underline underline-offset-4"
          >
            {site.email}
          </a>
          .
        </p>
      ) : status === "done" ? (
        <p role="status" className="font-body text-[15px] leading-relaxed text-gray-800">
          {t.done}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-comment`} className={labelClass}>
              {t.comment} <span className="text-gray-600">{t.optional}</span>
            </label>
            <Input id={`${id}-comment`} name="comment" maxLength={300} autoComplete="off" />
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
          <div>
            <Button type="submit" variant="ghost" size="lg" disabled={status === "sending"}>
              {status === "sending" ? t.sending : t.button}
            </Button>
          </div>
          {status === "error" && (
            <p role="alert" className="font-body text-[13px] text-[var(--color-danger)]">
              {error}
            </p>
          )}
        </form>
      )}
    </section>
  );
}

/**
 * Shared by the link checker and the website checker pages (only the
 * headings and copy around it differ). We never open the link: the Worker
 * parses the address and looks up the public registration record.
 */
export function LinkCheck({ lang }: { lang: ToolLang }) {
  const t = COPY[lang];
  const id = useId();
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "done">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<LinkResult | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = value.trim();
    if (!url) return;
    setStatus("loading");
    setError("");
    setResult(null);
    const response = await callWorker<LinkResult>({ kind: "linkcheck", url, lang }, lang);
    if (!response.ok) {
      setStatus("error");
      setError(response.error);
      return;
    }
    setResult(response.data);
    setStatus("done");
  }

  const concerns = result ? result.signals.filter((s) => s.level !== "info").length : 0;
  const verdictLine = result
    ? result.verdict === "warning"
      ? t.verdict.warning(Math.max(concerns, 1))
      : t.verdict[result.verdict]
    : "";

  return (
    <div className="flex flex-col gap-8">
      <section
        aria-label={t.label}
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
                {t.label}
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
                placeholder={t.placeholder}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </div>
            <Button type="submit" size="lg" disabled={status === "loading"}>
              {status === "loading" ? t.working : t.button}
            </Button>
          </form>
        )}
        <p className="font-body text-[13px] leading-relaxed text-gray-600">{t.privacy}</p>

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
              <div className="flex flex-col gap-1.5">
                <span className="font-body text-[14px] break-all text-gray-600">{result.input}</span>
                <h3
                  className={`font-display text-[clamp(26px,3.4vw,34px)] leading-tight font-extrabold tracking-[-0.02em] ${
                    result.verdict === "warning"
                      ? "text-[var(--color-danger)]"
                      : "text-blue-900"
                  }`}
                >
                  {verdictLine}
                </h3>
                {result.verdict === "none" && (
                  <p className="font-body text-[15px] leading-relaxed text-gray-700">
                    {t.noneNote}
                  </p>
                )}
                {result.age && (
                  <p className="font-body text-[16px] leading-relaxed text-gray-800">
                    {t.age(result.age.days, result.age.registered)}
                  </p>
                )}
              </div>

              {result.signals.length > 0 && (
                <ul className="flex flex-col gap-3">
                  {result.signals.map((signal) => (
                    <li
                      key={signal.id}
                      className="flex flex-col gap-2 rounded-card border border-gray-300 bg-white p-4"
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`rounded-sm border px-2 py-1 font-mono text-[11px] leading-none font-medium tracking-[0.1em] uppercase ${levelStyle[signal.level]}`}
                        >
                          {t.levels[signal.level]}
                        </span>
                        <h4 className="font-display text-[17px] leading-snug font-bold text-blue-900">
                          {signal.title}
                        </h4>
                      </div>
                      <p className="font-body text-[15px] leading-relaxed text-gray-700">
                        {signal.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-col gap-3 rounded-card bg-blue-50 p-5">
                <h3 className="font-display text-[19px] font-bold text-blue-900">{t.next}</h3>
                <ol className="flex flex-col gap-3">
                  {t.steps[result.verdict].map((step, i) => (
                    <li key={i} className="flex gap-4">
                      <span
                        aria-hidden
                        className="mt-[3px] flex h-7 w-7 flex-none items-center justify-center rounded-full bg-blue-600 font-display text-[13px] font-bold text-white"
                      >
                        {i + 1}
                      </span>
                      <span className="font-body text-[16px] leading-[1.6] text-gray-800">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      </section>

      {t.checklistNote && (
        <p lang="nl" className="font-body text-[16px] leading-relaxed text-gray-800">
          {t.checklistNote}
        </p>
      )}
      <ChecklistBox title="Email me the free 1-page scam and security checklist" />

      {status === "done" && result && <ScamReport lang={lang} subject={result.input} />}

      <ul className="flex flex-col gap-2.5">
        <li>
          <Link
            href={toolPaths.guideLink}
            className="font-body text-[16px] font-medium text-blue-700 underline underline-offset-[3px] hover:text-blue-900"
          >
            {t.links.guide}
          </Link>
        </li>
        <li>
          <Link
            href={toolPaths.pentest[lang]}
            className="font-body text-[16px] font-medium text-blue-700 underline underline-offset-[3px] hover:text-blue-900"
          >
            {t.links.pentest}
          </Link>
        </li>
      </ul>
    </div>
  );
}
