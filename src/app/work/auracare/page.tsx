import type { Metadata } from "next";
import { AuraCareDetailView } from "@/components/auracare-detail-view";

export const metadata: Metadata = {
  title: "AuraCare",
  description: "AuraCare — a collaborative Flutter healthcare mobile application.",
};

export default function AuraCarePage() {
  return <AuraCareDetailView />;
}
