import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { ButtonLink } from "@/components/ui/button";
import { toolPaths, type ToolLang } from "@/components/tools/paths";

export type Section = { heading: string; paragraphs?: string[]; list?: string[] };
export type Faq = { q: string; a: string };
export type PageContent = { sections: Section[]; faq: Faq[] };

const UI = {
  en: {
    eyebrow: "Free tool",
    language: "Language",
    faq: "Frequently asked questions",
    pentest: {
      title: "Want volunteers to go deeper?",
      body: "Request a free AI pentest of your website. Our volunteer cybersecurity specialists check every finding and send you a plain-language report on what to fix first.",
      button: "Request the free AI pentest",
    },
    more: "More free tools",
  },
  nl: {
    eyebrow: "Gratis tool",
    language: "Taal",
    faq: "Veelgestelde vragen",
    pentest: {
      title: "Wil je dat vrijwilligers dieper kijken?",
      body: "Vraag een gratis AI-pentest aan voor je website. Onze vrijwillige cybersecurityspecialisten controleren elke bevinding en sturen je een rapport in duidelijke taal over wat je als eerste aanpakt.",
      button: "Vraag de gratis AI-pentest aan",
    },
    more: "Meer gratis tools",
  },
} as const;

/** Metadata with canonical and, for an EN/NL pair, hreflang like the students pages. */
export function toolMetadata(opts: {
  title: string;
  description: string;
  paths: Record<ToolLang, string> | string;
  lang?: ToolLang;
}): Metadata {
  const { paths, lang = "en" } = opts;
  const alternates: Metadata["alternates"] =
    typeof paths === "string"
      ? { canonical: paths }
      : {
          canonical: paths[lang],
          languages: { en: paths.en, nl: paths.nl, "x-default": paths.en },
        };
  return {
    title: opts.title,
    description: opts.description,
    alternates,
    openGraph: { title: opts.title, description: opts.description },
  };
}

export function toolThanksMetadata(opts: {
  title: string;
  paths: Record<ToolLang, string>;
  lang: ToolLang;
}): Metadata {
  return {
    title: opts.title,
    robots: { index: false, follow: false },
    alternates: {
      canonical: opts.paths[opts.lang],
      languages: { en: opts.paths.en, nl: opts.paths.nl, "x-default": opts.paths.en },
    },
  };
}

export function ToolLangSwitch({
  current,
  paths,
}: {
  current: ToolLang;
  paths: Record<ToolLang, string>;
}) {
  const langs: ToolLang[] = ["nl", "en"];
  return (
    <nav
      aria-label={UI[current].language}
      className="flex items-center gap-2 font-mono text-[12px] leading-none font-medium tracking-[0.14em]"
    >
      {langs.map((l, i) => (
        <span key={l} className="flex items-center gap-2">
          {i > 0 && (
            <span aria-hidden className="text-gray-400">
              |
            </span>
          )}
          {l === current ? (
            <span aria-current="true" className="text-blue-900">
              {l.toUpperCase()}
            </span>
          ) : (
            <a
              href={paths[l]}
              hrefLang={l}
              lang={l}
              className="text-blue-600 underline underline-offset-4 hover:text-blue-800"
            >
              {l.toUpperCase()}
            </a>
          )}
        </span>
      ))}
    </nav>
  );
}

const body = "font-body text-[17px] leading-[1.7] text-gray-800";
const h2 =
  "font-display text-[clamp(24px,2.6vw,30px)] leading-[1.2] font-bold tracking-[-0.02em] text-blue-900 text-balance";

export function PentestCta({ lang }: { lang: ToolLang }) {
  const t = UI[lang].pentest;
  return (
    <aside className="flex flex-col gap-4 rounded-card bg-blue-900 p-6 md:p-8">
      <h2 className="font-display text-[24px] leading-tight font-bold text-white">{t.title}</h2>
      <p className="font-body text-[16px] leading-relaxed text-blue-100">{t.body}</p>
      <div>
        <ButtonLink href={toolPaths.pentest[lang]} variant="outline" size="lg">
          {t.button}
        </ButtonLink>
      </div>
    </aside>
  );
}

/**
 * Layout shared by every tool page: heading and intro, the interactive tool
 * (children), then the plain-language explanation and FAQ that make the page
 * useful on its own, and the free AI pentest call to action.
 */
export function ToolPage({
  lang,
  title,
  intro,
  switchPaths,
  content,
  children,
  afterContent,
}: {
  lang: ToolLang;
  title: string;
  intro: string;
  switchPaths?: Record<ToolLang, string>;
  content: PageContent;
  children: ReactNode;
  afterContent?: ReactNode;
}) {
  const t = UI[lang];
  return (
    <>
      <Nav />
      <main id="main-content" tabIndex={-1} className="px-6 pt-28 pb-20 md:px-14">
        <article className="mx-auto flex max-w-[760px] flex-col gap-10">
          <header className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <span className="font-mono text-[11px] leading-none font-medium tracking-[0.16em] text-blue-600 uppercase">
                {t.eyebrow}
              </span>
              {switchPaths && <ToolLangSwitch current={lang} paths={switchPaths} />}
            </div>
            <h1 className="font-display text-[clamp(36px,5vw,56px)] leading-[1.05] font-extrabold tracking-[-0.04em] text-blue-900 text-balance">
              {title}
            </h1>
            <p className="font-body text-[19px] leading-[1.65] text-gray-700">{intro}</p>
          </header>

          {children}

          {content.sections.map((section) => (
            <section key={section.heading} className="flex flex-col gap-5">
              <h2 className={h2}>{section.heading}</h2>
              {section.paragraphs?.map((p, i) => (
                <p key={i} className={body}>
                  {p}
                </p>
              ))}
              {section.list && (
                <ul className="flex flex-col gap-2.5 pl-1">
                  {section.list.map((item, i) => (
                    <li key={i} className="flex gap-3">
                      <span
                        aria-hidden
                        className="mt-[11px] h-1.5 w-1.5 flex-none rounded-full bg-blue-600"
                      />
                      <span className={body}>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="flex flex-col gap-5">
            <h2 className={h2}>{t.faq}</h2>
            <dl className="flex flex-col gap-6">
              {content.faq.map((item) => (
                <div key={item.q} className="flex flex-col gap-2">
                  <dt>
                    <h3 className="font-display text-[19px] leading-snug font-bold text-blue-900">
                      {item.q}
                    </h3>
                  </dt>
                  <dd className={body}>{item.a}</dd>
                </div>
              ))}
            </dl>
          </section>

          {afterContent}

          <PentestCta lang={lang} />

          <nav aria-label={t.more} className="border-t border-blue-200 pt-6">
            <Link
              href={toolPaths.index}
              className="font-body text-[16px] font-medium text-blue-700 underline underline-offset-[3px] hover:text-blue-900"
            >
              {t.more}
            </Link>
          </nav>
        </article>
      </main>
      <Footer />
    </>
  );
}

/** Conversion page after an emailed report. Not indexed. */
export function ThanksPage({
  lang,
  switchPaths,
}: {
  lang: ToolLang;
  switchPaths: Record<ToolLang, string>;
}) {
  const c =
    lang === "nl"
      ? {
          title: "Check je inbox",
          body: "We hebben het volledige rapport naar je gemaild. Het kan een paar minuten duren voor het aankomt. Zie je niets, kijk dan in je spammap.",
          next: "Wil je dat vrijwilligers dieper kijken?",
          more: "Meer gratis tools",
        }
      : {
          title: "Check your inbox",
          body: "We have emailed you the full report. It can take a few minutes to arrive. If you do not see it, look in your spam folder.",
          next: "Want volunteers to go deeper?",
          more: "More free tools",
        };
  return (
    <>
      <Nav />
      <main id="main-content" tabIndex={-1}>
        <section className="bg-blue-50 px-6 pt-28 pb-24 md:px-14">
          <div className="mx-auto flex max-w-[720px] flex-col gap-8">
            <div className="flex items-center justify-between gap-6">
              <span
                aria-hidden
                className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-[26px] text-white"
              >
                ✓
              </span>
              <ToolLangSwitch current={lang} paths={switchPaths} />
            </div>
            <h1 className="font-display text-[clamp(36px,5vw,56px)] leading-[1.05] font-extrabold tracking-[-0.04em] text-blue-900 text-balance">
              {c.title}
            </h1>
            <p className="font-body text-[18px] leading-relaxed text-gray-700">{c.body}</p>
            <div className="flex flex-col gap-3 rounded-card border border-blue-200 bg-white p-6">
              <h2 className="font-display text-[20px] leading-tight font-bold text-blue-900">
                {c.next}
              </h2>
              <p className="font-body text-[15px] leading-relaxed text-gray-700">
                {UI[lang].pentest.body}
              </p>
              <div>
                <ButtonLink href={toolPaths.pentest[lang]} variant="ghost" size="md">
                  {UI[lang].pentest.button}
                </ButtonLink>
              </div>
            </div>
            <Link
              href={toolPaths.index}
              className="font-body text-[16px] font-medium text-blue-700 underline underline-offset-[3px] hover:text-blue-900"
            >
              {c.more}
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
