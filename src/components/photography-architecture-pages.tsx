import { notFound } from "next/navigation";
import { ArchFurniture, ArchContactLink, ArchRoot, ArchSiteHeader, archText, type ArchVariant } from "@/components/photography-architecture";
import {
  ArchScroller,
  type ArchContentsGroup,
  type ArchScrollEntry,
} from "@/components/photography-architecture-scroller";
import { archCollections, countPhotos, getArchPhotos, ratioOf } from "@/lib/photography-architecture";

// The photography pages (index and galleries) in the Architecture Style layout, fitted
// into the website (layout C). Places live at /photography/<slug>, projects at
// /photography/projects/<slug>, as before.

type ArchCollection = (typeof archCollections)[number];

export function archCollectionHref(base: string, collection: ArchCollection) {
  return collection.kind === "Projects" ? `${base}/projects/${collection.slug}` : `${base}/${collection.slug}`;
}

const toId = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function ArchIndexPage({ base, variant }: { base: string; variant: ArchVariant }) {
  const entries: ArchScrollEntry[] = archCollections.map((collection) => {
    const photos = getArchPhotos(collection);
    // Only name the cover when it adds something the title does not say.
    const coverGroup = photos.find((photo) => photo.src === collection.cover)?.group;

    return {
      id: collection.slug,
      section: collection.slug,
      src: collection.cover,
      ratio: ratioOf(collection.cover),
      alt: `${collection.title} photography`,
      href: archCollectionHref(base, collection),
      title: collection.title,
      lines: [...(coverGroup ? [coverGroup] : []), `${collection.kind}. ${countPhotos(photos)} photographs.`],
    };
  });

  const groups: ArchContentsGroup[] = (["Places", "Projects"] as const).map((kind) => ({
    heading: kind,
    items: archCollections
      .filter((collection) => collection.kind === kind)
      .map((collection) => ({
        label: collection.title,
        section: collection.slug,
        target: collection.slug,
        href: archCollectionHref(base, collection),
      })),
  }));

  return (
    <ArchRoot variant={variant}>
      {/* Return goes to the website's home page; galleries return to this index. */}
      {variant === "c" ? <ArchSiteHeader backHref="/" backLabel="Home" /> : <ArchFurniture back="/" />}
      <ArchScroller
        entries={entries}
        groups={groups}
        singles
        outro={variant === "c" ? <ArchContactLink /> : undefined}
        intro={
          <>
            <h1 className={archText.title}>Photography</h1>
            <p className={archText.muted}>Travel and project photography.</p>
          </>
        }
      />
    </ArchRoot>
  );
}

type ArchKind = ArchCollection["kind"];

export function archGalleryTitle(slug: string, kind: ArchKind) {
  return archCollections.find((item) => item.slug === slug && item.kind === kind)?.title;
}

export const archGalleryParams = (kind: ArchKind) =>
  archCollections.filter((collection) => collection.kind === kind).map((collection) => ({ slug: collection.slug }));

export function ArchGalleryPage({
  slug,
  kind,
  base,
  variant,
}: {
  slug: string;
  kind: ArchKind;
  base: string;
  variant: ArchVariant;
}) {
  const collection = archCollections.find((item) => item.slug === slug && item.kind === kind);
  if (!collection) notFound();

  const photos = getArchPhotos(collection);
  if (photos.length === 0) notFound();

  // Chapters that have photos, in order; they also form the contents.
  const chapters = (collection.chapters ?? [])
    .filter((chapter) => photos.some((photo) => photo.group === chapter.title))
    .map((chapter) => ({ ...chapter, section: toId(chapter.title) }));

  // A chapter is one group: one label with its first photo, the rest a tight gap apart.
  // A collection without chapters is a single group with no labels (its title is fixed).
  const entries: ArchScrollEntry[] = photos.map((photo, index) => {
    const chapter = chapters.find((item) => item.title === photo.group);
    const opensChapter = Boolean(chapter) && photos[index - 1]?.group !== photo.group;

    return {
      id: `photo-${index + 1}`,
      src: photo.src,
      ratio: photo.ratio,
      alt: `${collection.title}${photo.group ? `, ${photo.group}` : ""}, photograph ${index + 1}`,
      parts: photo.parts?.map((part, partIndex) => ({
        ...part,
        alt: `${collection.title}${photo.group ? `, ${photo.group}` : ""}, set ${index + 1}, photograph ${partIndex + 1} of ${photo.parts!.length}`,
      })),
      section: chapter?.section ?? "all",
      ...(opensChapter && chapter ? { title: chapter.title } : {}),
    };
  });

  // Chapters become the contents; each entry jumps to the chapter's first photo.
  const groups: ArchContentsGroup[] = chapters.length
    ? [
        {
          items: chapters.map((chapter) => ({
            label: chapter.title,
            section: chapter.section,
            target: entries.find((entry) => entry.section === chapter.section)!.id,
          })),
        },
      ]
    : [];

  return (
    <ArchRoot variant={variant}>
      {variant === "c" ? (
        <ArchSiteHeader backHref={base} backLabel="Photography" />
      ) : (
        <ArchFurniture back={base} backLabel="Collections" />
      )}
      <ArchScroller
        entries={entries}
        groups={groups}
        outro={variant === "c" ? <ArchContactLink /> : undefined}
        intro={
          <>
            <h1 className={archText.title}>{collection.title}</h1>
            <p className={archText.muted}>
              {collection.kind}. {countPhotos(photos)} photographs.
            </p>
          </>
        }
      />
    </ArchRoot>
  );
}
