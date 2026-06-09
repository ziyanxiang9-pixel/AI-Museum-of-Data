import {
  createExhibitionMetadata,
  ExhibitionPage,
} from "@/app/exhibition-page";

export const metadata =
  createExhibitionMetadata("random-worlds");

export default function RandomWorldsPage() {
  return <ExhibitionPage slug="random-worlds" />;
}