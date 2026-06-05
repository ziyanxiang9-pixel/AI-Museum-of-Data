import {
  createExhibitionMetadata,
  ExhibitionPage,
} from "@/app/exhibition-page";

export const metadata = createExhibitionMetadata("patterns-in-chaos");

export default function PatternsInChaosPage() {
  return <ExhibitionPage slug="patterns-in-chaos" />;
}
