import type { Metadata } from "next";
import { ArchGalleryPage, archGalleryParams, archGalleryTitle } from "@/components/photography-architecture-pages";

// Place galleries: /photography/<slug>.

export const dynamicParams = false;

export function generateStaticParams() {
  return archGalleryParams("Places");
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const title = archGalleryTitle(slug, "Places");

  return title
    ? {
        title: `${title} — Photography`,
        description: `${title} photography by Gabriel Demargne.`,
        alternates: { canonical: `/photography/${slug}` },
      }
    : {};
}

export default async function PhotographyPlacePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ArchGalleryPage slug={slug} kind="Places" base="/photography" variant="c" />;
}
