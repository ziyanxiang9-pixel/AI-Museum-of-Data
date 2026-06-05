import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExhibitionPageShell } from "@/components/exhibition/ExhibitionPageShell";
import {
  getExhibitionBySlug,
  type ExhibitionSlug,
} from "@/data/exhibitions";

type Props = {
  slug: ExhibitionSlug;
};

export function createExhibitionMetadata(slug: ExhibitionSlug): Metadata {
  const exhibition = getExhibitionBySlug(slug);
  if (!exhibition) return { title: "Gallery | AI Museum of Data" };

  return {
    title: `${exhibition.title} | AI Museum of Data`,
    description: exhibition.pageSubtitle,
  };
}

export function ExhibitionPage({ slug }: Props) {
  const exhibition = getExhibitionBySlug(slug);
  if (!exhibition) notFound();
  return <ExhibitionPageShell exhibition={exhibition} />;
}
