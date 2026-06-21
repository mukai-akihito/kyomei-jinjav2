import ObservatoryApp from "@/components/ObservatoryApp";
import { getMockTrendSnapshot } from "@/lib/trendService";

export default async function Home() {
  const snapshot = await getMockTrendSnapshot();
  return <ObservatoryApp snapshot={snapshot} />;
}
