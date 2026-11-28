import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { scamPath } from "@/components/scams/paths";
import { ScamPage } from "@/components/scams/scam-page";
import { getScamNl, scamsNl } from "@/components/scams/scams-nl";

type Params = { slug: string };

// Alleen de pagina's in components/scams/scams-nl.ts bestaan; de rest geeft een 404.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return scamsNl.map((scam) => ({ slug: scam.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const scam = getScamNl((await params).slug);
  if (!scam) return {};
  return {
    title: scam.metaTitle,
    description: scam.description,
    alternates: { canonical: scamPath("nl", scam.slug) },
    openGraph: { title: scam.metaTitle, description: scam.description },
  };
}

export default async function DutchScamPage({ params }: { params: Promise<Params> }) {
  const scam = getScamNl((await params).slug);
  if (!scam) notFound();
  return <ScamPage scam={scam} lang="nl" />;
}
