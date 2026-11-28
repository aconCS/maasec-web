import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { scamPath } from "@/components/scams/paths";
import { ScamPage } from "@/components/scams/scam-page";
import { getScamEn, scamsEn } from "@/components/scams/scams-en";

type Params = { slug: string };

// Only the pages listed in components/scams/scams-en.ts exist; anything else 404s.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return scamsEn.map((scam) => ({ slug: scam.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const scam = getScamEn((await params).slug);
  if (!scam) return {};
  return {
    title: scam.metaTitle,
    description: scam.description,
    alternates: { canonical: scamPath("en", scam.slug) },
    openGraph: { title: scam.metaTitle, description: scam.description },
  };
}

export default async function EnglishScamPage({ params }: { params: Promise<Params> }) {
  const scam = getScamEn((await params).slug);
  if (!scam) notFound();
  return <ScamPage scam={scam} lang="en" />;
}
