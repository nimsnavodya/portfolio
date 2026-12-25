import type { Metadata } from "next";
import { SharevelDetailView } from "@/components/sharevel-detail-view";

export const metadata: Metadata = {
  title: "Sharevel",
  description: "Sharevel — Group expense and shared-debt management app.",
};

export default function SharevelPage() {
  return <SharevelDetailView />;
}
