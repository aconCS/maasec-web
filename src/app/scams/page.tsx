import type { Metadata } from "next";
import { copy } from "@/components/scams/copy";
import { ScamIndex } from "@/components/scams/scam-index";
import { scamsEn } from "@/components/scams/scams-en";

export const metadata: Metadata = {
  title: copy.en.indexMeta.title,
  description: copy.en.indexMeta.description,
  alternates: { canonical: "/scams" },
  openGraph: { title: copy.en.indexMeta.title, description: copy.en.indexMeta.description },
};

export default function ScamLibraryPage() {
  return <ScamIndex scams={scamsEn} lang="en" />;
}
