"use client";

import type { WorkshopLang } from "@/components/workshops/copy";

/**
 * NL | EN switch for the workshop pages. Switching keeps the query string, so
 * a visitor who arrived from an ad (?gclid=…, ?utm_…) is still counted as a
 * conversion after changing language.
 */
export function WorkshopLangSwitch({
  current,
  paths,
}: {
  current: WorkshopLang;
  paths: Record<WorkshopLang, string>;
}) {
  const langs: WorkshopLang[] = ["nl", "en"];
  return (
    <nav
      aria-label={current === "nl" ? "Taal" : "Language"}
      className="flex items-center gap-2 font-mono text-[12px] leading-none font-medium tracking-[0.14em]"
    >
      {langs.map((lang, i) => (
        <span key={lang} className="flex items-center gap-2">
          {i > 0 && (
            <span aria-hidden className="text-gray-400">
              |
            </span>
          )}
          {lang === current ? (
            <span aria-current="true" className="text-blue-900">
              {lang.toUpperCase()}
            </span>
          ) : (
            <a
              href={paths[lang]}
              hrefLang={lang}
              lang={lang}
              onClick={(event) => {
                if (!window.location.search) return;
                event.preventDefault();
                window.location.assign(paths[lang] + window.location.search);
              }}
              className="text-blue-600 underline underline-offset-4 hover:text-blue-800"
            >
              {lang.toUpperCase()}
            </a>
          )}
        </span>
      ))}
    </nav>
  );
}
