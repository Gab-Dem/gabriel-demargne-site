import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { ArchGalleryPage, archGalleryParams, archGalleryTitle } from "@/components/photography-architecture-pages";

// Project galleries: /photography/projects/<slug>. Criterium and Reuben Stovold used to
// have their own pages; they are now chapters of Road Race, so their old addresses
// forward there.

const movedToRoadRace = ["criterium", "reuben-stovold"];

export const dynamicParams = false;

export function generateStaticParams() {
  return [...archGalleryParams("Projects"), ...movedToRoadRace.map((slug) => ({ slug }))];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const title = archGalleryTitle(slug, "Projects");

  return title
    ? {
        title: `${title} — Photography`,
        description: `${title} photography by Gabriel Demargne.`,
        alternates: { canonical: `/photography/projects/${slug}` },
      }
    : {};
}

export default async function PhotographyProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (movedToRoadRace.includes(slug)) permanentRedirect("/photography/projects/road-race");
  return <ArchGalleryPage slug={slug} kind="Projects" base="/photography" variant="c" />;
}
