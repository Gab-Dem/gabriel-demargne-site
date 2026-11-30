import { readdirSync } from "node:fs";
import { join } from "node:path";
import costaRicaPhotos from "@/data/costa-rica-photos.json";
import imageDimensions from "@/data/photography-image-dimensions.json";

// Data for the experimental "Architecture Style" photography pages.
// Reads the same folders as the live photography routes; the live pages are untouched.

const dimensions: Record<string, { width: number; height: number }> = imageDimensions;

export type ArchPhoto = {
  src: string;
  ratio: number;
  group?: string;
  // A set of photos that belong together and are shown side by side in one row.
  parts?: readonly { src: string; ratio: number }[];
};

// Some Japan files are old composites: several photos joined with white strips so they
// would appear as a row. These pages use the photos cut back apart (in japan-split/, made
// from the composites) and keep them together as a set. The live gallery still reads the
// composites, which are left untouched.
const photoSets: Record<string, readonly string[]> = {
  "/photography-places/japan/Tokyo/Group-18.png": [
    "/photography-places/japan-split/Tokyo/Group-18-1.jpg",
    "/photography-places/japan-split/Tokyo/Group-18-2.jpg",
  ],
  "/photography-places/japan/Tokyo/ns4.png": [
    "/photography-places/japan-split/Tokyo/ns4-1.jpg",
    "/photography-places/japan-split/Tokyo/ns4-2.jpg",
    "/photography-places/japan-split/Tokyo/ns4-3.jpg",
  ],
  "/photography-places/japan/Japanese-Alps/Group-6.png": [
    "/photography-places/japan-split/Japanese-Alps/Group-6-1.jpg",
    "/photography-places/japan-split/Japanese-Alps/Group-6-2.jpg",
  ],
  "/photography-places/japan/Nara/Group-5.png": [
    "/photography-places/japan-split/Nara/Group-5-1.jpg",
    "/photography-places/japan-split/Nara/Group-5-2.jpg",
  ],
};

function photoAt(src: string, group?: string): ArchPhoto {
  const set = photoSets[src];
  if (!set) return { src, ratio: ratioOf(src), group };

  const parts = set.map((part) => ({ src: part, ratio: ratioOf(part) }));
  // The set's overall proportion (gaps aside) decides its orientation, like a single photo.
  const ratio = parts.reduce((sum, part) => sum + part.ratio, 0);
  return { src: parts[0].src, ratio, group, parts };
}

export type ArchCollection = {
  slug: string;
  title: string;
  kind: "Places" | "Projects";
  cover: string;
  root: string;
  // Subfolders read in this order and named in captions; omitted means a flat folder.
  chapters?: readonly { title: string; folder: string }[];
};

export const archCollections: readonly ArchCollection[] = [
  {
    slug: "japan",
    title: "Japan",
    kind: "Places",
    cover: "/photography-places/japan/Hiroshima/D15D8278-2057-4F99-BDEB-1F5C798EE646_1_201_a.jpg",
    root: "photography-places/japan",
    chapters: [
      { title: "Tokyo", folder: "Tokyo" },
      { title: "Japanese Alps", folder: "Japanese-Alps" },
      { title: "Kanazawa", folder: "Kanazawa" },
      { title: "Naoshima", folder: "Naoshima" },
      { title: "Naoshima - Beppu", folder: "Naoshima-Bepu" },
      { title: "Kyushu", folder: "Kyushu" },
      { title: "Kagoshima", folder: "Kagoshima" },
      { title: "Yakushima", folder: "Yakushima" },
      { title: "Hiroshima", folder: "Hiroshima" },
      { title: "Nara", folder: "Nara" },
    ],
  },
  {
    slug: "warsaw",
    title: "Warsaw",
    kind: "Places",
    cover: "/photography-places/warsaw/E34ED853-74AE-409B-A006-8C34BCC51F2E_1_201_a.jpg",
    root: "photography-places/warsaw",
  },
  {
    slug: "costa-brava",
    title: "Costa Brava",
    kind: "Places",
    cover: "/photography-places/costa-brava/0E508DFB-94C9-4488-951E-DA2D8CDAC40A_1_201_a.jpg",
    root: "photography-places/costa-brava",
  },
  {
    slug: "costa-rica",
    title: "Costa Rica",
    kind: "Places",
    cover: `/photography-places/costa-rica/${costaRicaPhotos.cover}`,
    root: "photography-places/costa-rica",
  },
  {
    slug: "lisbon",
    title: "Lisbon",
    kind: "Places",
    cover: "/photography-places/lisbon/26CF21C4-F7C1-487B-A37A-066BDFDF447C_1_105_c.jpg",
    root: "photography-places/lisbon",
  },
  {
    slug: "sweden",
    title: "Stockholm",
    kind: "Places",
    cover: "/photography-places/sweden/039E8535-03AF-4D46-9EE4-E42D74AE10FB_1_201_a.jpg",
    root: "photography-places/sweden",
  },
  {
    slug: "road-race",
    title: "Road Race",
    kind: "Projects",
    cover: "/photography-projects/road-race/criterium/76B028D9-F334-48A9-A8ED-71589ACF19B7_1_201_a.jpeg",
    root: "photography-projects/road-race",
    chapters: [
      { title: "Criterium", folder: "criterium" },
      { title: "Reuben Stovold", folder: "reuben-stovold" },
    ],
  },
  {
    slug: "olivia",
    title: "Olivia Lerjestad",
    kind: "Projects",
    cover: "/photography-projects/olivia/DSCF1643.JPG",
    root: "photography-projects/olivia",
  },
  {
    slug: "abstract",
    title: "Abstract",
    kind: "Projects",
    cover: "/photography-projects/abstract/1CE87F4D-DEF7-4429-87E2-C0B45562E321_1_201_a.jpeg",
    root: "photography-projects/abstract",
  },
  {
    slug: "wedding-photography",
    title: "Wedding",
    kind: "Projects",
    cover: "/photography-projects/weddings/1E92316D-4A5C-4791-9EFA-A279BFC2B61B_1_201_a.jpeg",
    root: "photography-projects/weddings",
  },
];

export function ratioOf(src: string) {
  const size = dimensions[src];
  return size ? size.width / size.height : 1.5;
}

function listImages(root: string) {
  try {
    return readdirSync(join(process.cwd(), "public", root))
      .filter((file) => /\.(?:jpe?g|png)$/i.test(file))
      .sort();
  } catch {
    return [];
  }
}

function flatFiles(collection: ArchCollection) {
  const files = listImages(collection.root);

  if (collection.slug === "warsaw") {
    return files.filter((file) => file !== "671A68B6-A4D0-4865-BFF9-1D289EAE65B2_1_105_c.jpg");
  }

  if (collection.slug === "costa-rica") {
    return [
      ...costaRicaPhotos.order.filter((file) => files.includes(file)),
      ...files.filter((file) => !costaRicaPhotos.order.includes(file)),
    ].filter((file) => !costaRicaPhotos.hidden.includes(file));
  }

  return files;
}

export function getArchPhotos(collection: ArchCollection): ArchPhoto[] {
  const photos: ArchPhoto[] = collection.chapters
    ? collection.chapters.flatMap((chapter) =>
        listImages(`${collection.root}/${chapter.folder}`).map((file) =>
          photoAt(`/${collection.root}/${chapter.folder}/${file}`, chapter.title),
        ),
      )
    : flatFiles(collection).map((file) => photoAt(`/${collection.root}/${file}`));

  // The cover opens a flat collection, as it does on the index. Chaptered collections
  // keep chapter order, so the contents and photo numbers follow the chapters.
  if (collection.chapters) return photos;
  const coverIndex = photos.findIndex((photo) => photo.src === collection.cover);
  if (coverIndex > 0) photos.unshift(...photos.splice(coverIndex, 1));
  return photos;
}

// Photos in a collection, counting each photo of a set.
export function countPhotos(photos: readonly ArchPhoto[]) {
  return photos.reduce((count, photo) => count + (photo.parts?.length ?? 1), 0);
}
