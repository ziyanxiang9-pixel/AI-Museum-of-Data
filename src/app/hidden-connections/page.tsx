import {
  createExhibitionMetadata,
  ExhibitionPage,
} from "@/app/exhibition-page";

export const metadata = createExhibitionMetadata("hidden-connections");

export default function HiddenConnectionsPage() {
  return <ExhibitionPage slug="hidden-connections" />;
}
