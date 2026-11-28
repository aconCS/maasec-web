import Link from "next/link";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { copy, type Lang } from "@/components/scams/copy";
import { scamBase, scamPath } from "@/components/scams/paths";
import type { Scam } from "@/components/scams/types";

/** The /scams and /oplichting index: every page with a one-line summary. */
export function ScamIndex({ scams, lang }: { scams: Scam[]; lang: Lang }) {
  const t = copy[lang];
  const other: Lang = lang === "en" ? "nl" : "en";

  return (
    <>
      <Nav />
      <main id="main-content" tabIndex={-1} className="px-6 pt-28 pb-20 md:px-14">
        <div className="mx-auto flex max-w-[760px] flex-col gap-10">
          <header className="flex flex-col gap-5">
            <span className="font-mono text-[11px] leading-none font-medium tracking-[0.16em] text-blue-600 uppercase">
              {t.eyebrow}
            </span>
            <h1 className="font-display text-[clamp(36px,5vw,56px)] leading-[1.05] font-extrabold tracking-[-0.04em] text-blue-900 text-balance">
              {t.indexH1}
            </h1>
            <p className="font-body text-[19px] leading-[1.65] text-gray-700">{t.indexIntro}</p>
          </header>

          <ul className="flex flex-col gap-4">
            {scams.map((scam) => (
              <li key={scam.slug}>
                <Link
                  href={scamPath(lang, scam.slug)}
                  className="flex flex-col gap-1.5 rounded-card border border-blue-200 bg-white p-5 transition-colors duration-[180ms] hover:border-blue-600 hover:bg-blue-50"
                >
                  <span className="font-display text-[20px] leading-tight font-bold text-blue-900">
                    {scam.name}
                  </span>
                  <span className="font-body text-[15.5px] leading-relaxed text-gray-700">
                    {scam.summary}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="font-body text-[16px] leading-relaxed text-gray-700">
            {t.otherLangIntro}{" "}
            <Link
              href={scamBase[other]}
              className="font-medium text-blue-700 underline underline-offset-[3px] hover:text-blue-900"
            >
              {t.otherLangLabel}
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
