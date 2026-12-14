import { getAllDrops } from "@/lib/drops";
import { NotFoundView } from "@/components/LegalPageViews";

export default function NotFound() {
  const latestId = getAllDrops()[0]?.id ?? "014";
  return <NotFoundView latestId={latestId} />;
}
