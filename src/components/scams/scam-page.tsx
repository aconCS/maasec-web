import Link from "next/link";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { ChecklistBox } from "@/components/ww/checklist-box";
import { copy, type Lang } from "@/components/scams/copy";
import { GotThisToo } from "@/components/scams/got-this-too";
import { scamBase } from "@/components/scams/paths";
import { reportRoutesEn, reportRoutesNl } from "@/components/scams/report-routes";
import { rich } from "@/components/scams/rich";
import type { Scam } from "@/components/scams/types";

const body = "font-body text-[17px] leading-[1.7] text-gray-800";
const h2 =
  "font-display text-[clamp(24px,2.6vw,30px)] leading-[1.2] font-bold tracking-[-0.02em] text-blue-900 text-balance";

function joinBrands(brands: readonly string[], and: string): string {
  if (brands.length <= 1) return brands.join("");
  return `${brands.slice(0, -1).join(", ")} ${and} ${brands[brands.length - 1]}`;
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-2.5 pl-1">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden className="mt-[11px] h-1.5 w-1.5 flex-none rounded-full bg-blue-600" />
          <span className={body}>{rich(item)}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * One scam page, in English (/scams/<slug>) or Dutch (/oplichting/<slug>).
 * Same structure on every page: short answer, example, how to tell, what to
 * do, where to report, link checker, checklist, "I got this too", sources.
 */
export function ScamPage({ scam, lang }: { scam: Scam; lang: Lang }) {
  const t = copy[lang];
  const routes = lang === "nl" ? reportRoutesNl : reportRoutesEn;

  return (
    <>
      <Nav />
      <main id="main-content" tabIndex={-1} className="px-6 pt-28 pb-20 md:px-14">
        <article className="mx-auto flex max-w-[760px] flex-col gap-10">
          <header className="flex flex-col gap-5">
            <Link
              href={scamBase[lang]}
              className="font-mono text-[11px] leading-none font-medium tracking-[0.16em] text-blue-600 uppercase hover:text-blue-800"
            >
              {t.eyebrow}
            </Link>
            <h1 className="font-display text-[clamp(36px,5vw,56px)] leading-[1.05] font-extrabold tracking-[-0.04em] text-blue-900 text-balance">
              {t.h1(scam.name)}
            </h1>
            <p className="font-body text-[20px] leading-[1.55] text-blue-900">{rich(scam.answer)}</p>
          </header>

          <section className="flex flex-col gap-5">
            <h2 className={h2}>{t.looksLike}</h2>
            <figure className="flex flex-col gap-3 rounded-card border border-dashed border-gray-400 bg-gray-100 p-5">
              <figcaption className="font-mono text-[11px] leading-none font-medium tracking-[0.14em] text-gray-600 uppercase">
                {t.exampleLabel}
              </figcaption>
              <div className="flex flex-col gap-1.5 font-mono text-[14px] leading-relaxed break-words text-gray-800">
                {scam.example.map((line, i) => (
                  <span key={i}>{line}</span>
                ))}
              </div>
              <p className="font-body text-[13px] text-gray-600">{t.exampleNote}</p>
            </figure>
          </section>

          <section className="flex flex-col gap-5">
            <h2 className={h2}>{t.howToTell}</h2>
            <Bullets items={scam.howToTell} />
          </section>

          <section className="flex flex-col gap-5">
            <h2 className={h2}>{t.whatToDo}</h2>
            <p className={body}>{t.whatToDoIntro}</p>
            <ol className="flex flex-col gap-3">
              {scam.steps.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span className="mt-[3px] flex h-7 w-7 flex-none items-center justify-center rounded-full bg-blue-600 font-display text-[13px] font-bold text-white">
                    {i + 1}
                  </span>
                  <span className={body}>{rich(step)}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="flex flex-col gap-5">
            <h2 className={h2}>{t.whereToReport}</h2>
            <p className={body}>{t.whereToReportIntro}</p>
            {scam.reportExtra && <Bullets items={scam.reportExtra} />}
            <dl className="flex flex-col gap-4">
              {routes.map((route) => (
                <div key={route.region} className="flex flex-col gap-1">
                  <dt className="font-display text-[17px] font-bold text-blue-900">{route.region}</dt>
                  <dd className="flex flex-col gap-1.5">
                    {route.lines.map((line, i) => (
                      <p key={i} className="font-body text-[16px] leading-[1.65] text-gray-800">
                        {rich(line)}
                      </p>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className={h2}>{t.different}</h2>
            <p className={body}>{rich(t.differentBody)}</p>
          </section>

          {t.checklistNote && <p className={body}>{t.checklistNote}</p>}
          <ChecklistBox />

          <GotThisToo subject={`${lang === "nl" ? "oplichting" : "scams"}/${scam.slug}`} lang={lang} />

          <footer className="flex flex-col gap-5 border-t border-blue-200 pt-8">
            <p className="font-body text-[14px] leading-relaxed text-gray-700">
              {scam.brands.length > 0 ? t.footer(joinBrands(scam.brands, t.and)) : t.footerNoBrands}
            </p>
            <div className="flex flex-col gap-2">
              <h2 className="font-display text-[18px] font-bold text-blue-900">{t.sources}</h2>
              <ul className="flex flex-col gap-1.5">
                {scam.sources.map((source) => (
                  <li key={source.href}>
                    <a
                      href={source.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-body text-[14px] text-blue-700 underline underline-offset-[3px] hover:text-blue-900"
                    >
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </footer>
        </article>
      </main>
      <Footer />
    </>
  );
}
