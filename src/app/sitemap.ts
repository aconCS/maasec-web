import type { MetadataRoute } from "next";
import { guides } from "@/components/ww/guides";
import { wwPaths } from "@/components/ww/paths";
import { getLearnEntries } from "@/lib/content";
import { site } from "@/lib/site";

// Required by `output: "export"` — see the note in robots.ts.
export const dynamic = "force-static";

// Hardcoded on purpose: the scam pages live in their own modules.
const scamSlugs = ["unpaid-toll-text", "package-delivery-text", "tech-support-pop-up", "hi-mum-message", "i-have-your-password-email", "bank-fraud-alert-text", "amazon-suspicious-order-call", "job-offer-text", "storage-full-email", "renewal-invoice-email"];
const oplichtingSlugs = ["helpdeskfraude", "bankhelpdeskfraude", "betaalverzoek-marktplaats-vinted", "postnl-sms", "cjib-boete-sms", "hoi-mam-whatsapp"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = [
    "",
    "/about",
    "/team",
    "/ctf",
    "/software",
    "/projects",
    "/hiring",
    "/events",
    "/learn",
    "/join",
    "/join/students",
    "/join/studenten",
    "/grants/ai-pentest/nl",
    "/grants/ai-pentest/en",
    wwPaths.pentest,
    wwPaths.checklist,
    ...guides.map((guide) => wwPaths.guide(guide.slug)),
    "/tools",
    "/tools/website-check",
    "/tools/website-check/nl",
    "/tools/email-spoofing-check",
    "/tools/link-checker",
    "/tools/link-checker/nl",
    "/tools/website-checker",
    "/tools/website-checker/nl",
    "/tools/password-checker",
    "/scams",
    ...scamSlugs.map((slug) => `/scams/${slug}`),
    "/oplichting",
    ...oplichtingSlugs.map((slug) => `/oplichting/${slug}`),
    "/schools",
    "/workshops",
    "/workshops/nl",
    "/privacy",
    "/code-of-conduct",
  ].map((path) => ({
    url: `${site.url}${path}`,
    lastModified: new Date(),
  }));

  const learnEntries = await getLearnEntries();
  const entries = learnEntries.map((entry) => ({
    url: `${site.url}/learn/${entry.slug}`,
    lastModified: new Date(entry.date),
  }));

  return [...routes, ...entries];
}
