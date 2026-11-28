import type { Metadata } from "next";
import { copy } from "@/components/scams/copy";
import { ScamIndex } from "@/components/scams/scam-index";
import { scamsNl } from "@/components/scams/scams-nl";

export const metadata: Metadata = {
  title: copy.nl.indexMeta.title,
  description: copy.nl.indexMeta.description,
  alternates: { canonical: "/oplichting" },
  openGraph: { title: copy.nl.indexMeta.title, description: copy.nl.indexMeta.description },
};

export default function OplichtingIndexPage() {
  return <ScamIndex scams={scamsNl} lang="nl" />;
}
