export type Lang = "en" | "nl";

/** Interface text for the scam pages. The scam content lives in scams-en.ts / scams-nl.ts. */
export const copy = {
  en: {
    eyebrow: "Scam library",
    h1: (name: string) => `${name}: is it real?`,
    exampleLabel: "Example of the scam",
    exampleNote: "Invented for this page. Not a real number or a working link.",
    looksLike: "What the message looks like",
    howToTell: "How to tell",
    whatToDo: "What to do if you clicked, paid or shared details",
    whatToDoIntro:
      "Do these in order. If money or card details are involved, contact your bank first.",
    whereToReport: "Where to report it",
    whereToReportIntro:
      "Reporting helps the authorities warn others. Pick the country you live in.",
    different: "Got a different message?",
    differentBody:
      "Paste the link from the message into our free [link checker](/tools/link-checker) to see warning signs in the web address. Never open a link you are unsure about.",
    checklistNote: "",
    sources: "Sources",
    footer: (brands: string) =>
      `Written by MaaSec volunteers. Last reviewed: November 2026. MaaSec is independent and not affiliated with ${brands}. The companies named are the ones scammers pretend to be.`,
    footerNoBrands:
      "Written by MaaSec volunteers. Last reviewed: November 2026. MaaSec is independent.",
    and: "and",
    indexH1: "Scam library: is this message real?",
    indexIntro:
      "One short page for each scam we see most often: what the message looks like, how to tell, what to do, and where to report it. Plain language, no jargon.",
    indexMeta: {
      title: "Scam library: is this message real?",
      description:
        "Short, plain-language pages on common scams: toll and parcel texts, tech support pop-ups, fake invoices and more. How to tell and what to do.",
    },
    otherLangLabel: "Nederlands",
    otherLangIntro: "Dutch scams (oplichting in Nederland):",
    back: "All scams",
  },
  nl: {
    eyebrow: "Oplichting herkennen",
    h1: (name: string) => `${name}: is het echt?`,
    exampleLabel: "Voorbeeld van de oplichting",
    exampleNote: "Verzonnen voor deze pagina. Geen echt nummer en geen werkende link.",
    looksLike: "Hoe het bericht eruitziet",
    howToTell: "Zo herken je het",
    whatToDo: "Wat te doen als je hebt geklikt, betaald of gegevens hebt gedeeld",
    whatToDoIntro:
      "Doe dit in deze volgorde. Gaat het om geld of bankgegevens, bel dan eerst je bank.",
    whereToReport: "Waar meld je het?",
    whereToReportIntro:
      "Melden helpt instanties om anderen te waarschuwen en om oplichters aan te pakken.",
    different: "Een ander bericht gekregen?",
    differentBody:
      "Plak de link uit het bericht in onze gratis [linkcontrole](/tools/link-checker/nl) om te zien of er waarschuwingssignalen in het webadres zitten. Open nooit een link waar je aan twijfelt.",
    checklistNote:
      "Let op: de checklist hieronder is in het Engels.",
    sources: "Bronnen",
    footer: (brands: string) =>
      `Geschreven door MaaSec-vrijwilligers. Laatst gecontroleerd: november 2026. MaaSec is onafhankelijk en niet verbonden aan ${brands}. De genoemde bedrijven zijn de bedrijven waarvan oplichters zich voordoen.`,
    footerNoBrands:
      "Geschreven door MaaSec-vrijwilligers. Laatst gecontroleerd: november 2026. MaaSec is onafhankelijk.",
    and: "en",
    indexH1: "Oplichting herkennen: is dit bericht echt?",
    indexIntro:
      "Eén korte pagina per soort oplichting die we vaak zien: hoe het bericht eruitziet, hoe je het herkent, wat je doet en waar je het meldt. In gewone taal.",
    indexMeta: {
      title: "Oplichting herkennen: is dit bericht echt?",
      description:
        "Korte pagina's over veelvoorkomende oplichting in Nederland: bankhelpdeskfraude, nep-sms van PostNL en CJIB, hulpvraagfraude en meer.",
    },
    otherLangLabel: "English",
    otherLangIntro: "Scams in English (US, UK, Canada, Australia, Ireland):",
    back: "Alle oplichting",
  },
} as const;
