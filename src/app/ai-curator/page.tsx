import {
  createExhibitionMetadata,
  ExhibitionPage,
} from "@/app/exhibition-page";

export const metadata = createExhibitionMetadata("ai-curator");

export default function AiCuratorPage() {
  return <ExhibitionPage slug="ai-curator" />;
}
