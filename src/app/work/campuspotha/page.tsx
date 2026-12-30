import type { Metadata } from "next";
import { CampusPothaDetailView } from "@/components/campuspotha-detail-view";

export const metadata: Metadata = {
  title: "CampusPotha",
  description:
    "CampusPotha — Zero-backend Sri Lanka State University course finder built on the 2025/2026 UGC Student Handbook and 2024/2025 cut-off Z-scores.",
};

export default function CampusPothaPage() {
  return <CampusPothaDetailView />;
}
