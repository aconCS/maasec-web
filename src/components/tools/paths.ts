/** Routes of the free tool pages (and the pages they link to). */
export type ToolLang = "en" | "nl";

export const toolPaths = {
  index: "/tools",
  websiteCheck: { en: "/tools/website-check", nl: "/tools/website-check/nl" },
  websiteCheckThanks: {
    en: "/tools/website-check/thanks",
    nl: "/tools/website-check/nl/bedankt",
  },
  emailCheck: "/tools/email-spoofing-check",
  linkChecker: { en: "/tools/link-checker", nl: "/tools/link-checker/nl" },
  websiteChecker: { en: "/tools/website-checker", nl: "/tools/website-checker/nl" },
  passwordChecker: "/tools/password-checker",
  pentest: { en: "/grants/ai-pentest/ww", nl: "/grants/ai-pentest/nl" },
  guideLink: "/grants/ai-pentest/ww/is-this-link-safe",
  guidePasswords: "/grants/ai-pentest/ww/strong-passwords",
} as const;
