import type { ReportRoute } from "@/components/scams/types";

/**
 * Where to report a scam, per country. One list, shown identically on every
 * English scam page. Every route was checked against the official page named
 * in the comment on the day this list was written (28 November 2026).
 */
export const reportRoutesEn: ReportRoute[] = [
  {
    // consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams
    region: "United States",
    lines: [
      "Report it to the FTC at [ReportFraud.ftc.gov](https://reportfraud.ftc.gov).",
      "Forward scam texts to 7726 (SPAM). Forward phishing emails to reportphishing@apwg.org.",
    ],
  },
  {
    // ncsc.gov.uk/collection/phishing-scams/report-scam-text-message and /report-scam-email
    region: "United Kingdom",
    lines: [
      "Forward scam texts to 7726 (free). Forward scam emails to report@phishing.gov.uk.",
      "If you lost money or were hacked, report it to Report Fraud (the service that was called Action Fraud) at [reportfraud.police.uk](https://reportfraud.police.uk) or on 0300 123 2040. In Scotland, call Police Scotland on 101.",
    ],
  },
  {
    // antifraudcentre-centreantifraude.ca/report-signalez-eng.htm
    region: "Canada",
    lines: [
      "Report it to the Canadian Anti-Fraud Centre at [reportcyberandfraud.canada.ca](https://reportcyberandfraud.canada.ca) or on 1-888-495-8501.",
      "If you lost money, also contact your local police.",
    ],
  },
  {
    // portal.scamwatch.gov.au
    region: "Australia",
    lines: [
      "Report it to Scamwatch, run by the National Anti-Scam Centre, at [portal.scamwatch.gov.au](https://portal.scamwatch.gov.au). A Scamwatch report is not a police report. If you lost money to cybercrime, make a police report through [cyber.gov.au](https://www.cyber.gov.au).",
    ],
  },
  {
    // garda.ie/en/crime/cyber-crime/
    region: "Ireland",
    lines: [
      "Report it to your local Garda station. You can check a website or link first at [Scamchecker.ie](https://www.scamchecker.ie), run by FraudSMART.",
    ],
  },
];

/**
 * Where to report a scam in the Netherlands. Same list on every Dutch page.
 * Checked on 28 November 2026 against fraudehelpdesk.nl/valse-e-mail-melden/,
 * fraudehelpdesk.nl/fraude-melden/ and politie.nl.
 */
export const reportRoutesNl: ReportRoute[] = [
  {
    region: "Fraudehelpdesk",
    lines: [
      "Een verdachte e-mail met links of bijlagen stuur je door naar valse-email@fraudehelpdesk.nl.",
      "Een sms, een appje of een e-mail zonder link meld je via het formulier op [fraudehelpdesk.nl/fraude-melden](https://www.fraudehelpdesk.nl/fraude-melden/). Bellen kan ook: 088 - 7867372.",
    ],
  },
  {
    region: "Politie",
    lines: [
      "Ben je geld kwijt of heb je gegevens afgegeven? Doe dan aangifte, online of via 0900-8844. Is de oplichter nog bij je thuis of bij de deur, bel dan 112.",
    ],
  },
  {
    region: "Je bank",
    lines: [
      "Betaalde je of gaf je bankgegevens, bel dan eerst je bank, via het nummer op je pas of in de app.",
    ],
  },
];
