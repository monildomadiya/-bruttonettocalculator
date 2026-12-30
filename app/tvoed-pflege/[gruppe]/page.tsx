import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TarifGruppenSeite, { tarifMetadata } from "@/components/TarifGruppenSeite";
import { tarifGruppe, tarifSlugs } from "@/lib/tarifGruppen";

// Inhalt und Aufbau: components/TarifGruppenSeite.tsx, Daten: lib/tarifGruppen.ts
export const dynamicParams = false;

type Props = { params: Promise<{ gruppe: string }> };

export function generateStaticParams() {
  return tarifSlugs("pflege").map((gruppe) => ({ gruppe }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return tarifMetadata("pflege", (await params).gruppe);
}

export default async function Page({ params }: Props) {
  const g = tarifGruppe("pflege", (await params).gruppe);
  if (!g) notFound();
  return <TarifGruppenSeite g={g} />;
}
