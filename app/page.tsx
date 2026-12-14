import { getAllDrops } from "@/lib/drops";
import { HomePageView } from "@/components/HomePageView";

export default function HomePage() {
  const drops = getAllDrops();
  return <HomePageView drops={drops} />;
}
