import type { Metadata } from "next";
import { ArchIndexPage } from "@/components/photography-architecture-pages";

export const metadata: Metadata = {
  title: "Photography",
  description: "Travel and project photography by Gabriel Demargne.",
  alternates: {
    canonical: "/photography",
  },
};

export default function PhotographyPage() {
  return <ArchIndexPage base="/photography" variant="c" />;
}
