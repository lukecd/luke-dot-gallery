import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { StructuredData } from "../../components/StructuredData";
import { libraryMetadata, site } from "../../lib/site";
import { BooksExperience } from "../components/BooksExperience";
import { routes } from "../catalog";

type Props = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function resolvePage({ params, searchParams }: Props) {
  const { path = [] } = await params;
  // Metadata and page rendering can supply decoded and escaped segments respectively.
  const pathname = ["/books", ...path.map(segment => segment.includes("%") ? segment : encodeURIComponent(segment))].join("/");
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") search.set(key, value);
    else if (value?.length) search.set(key, value[0]);
  }
  const url = pathname + (search.size ? "?" + search : "");
  const state = routes.read(url);
  if (!state || (state.view === "connections" && !routes.paths.has(state.focusId))) notFound();
  const destination = routes.url(state);
  const clean = destination.split("?")[0];
  if (pathname !== clean) permanentRedirect(destination);
  const book = routes.titles.get(clean);
  const label = state.author || state.series || state.topic;
  const byline = book?.authors.length ? " by " + book.authors.join(", ") : "";
  const name = book ? book.title + byline : label || (state.view === "next" ? "What’s next" : "");
  const title = name ? name + " | Luke Cassady-Dorion’s Library" : libraryMetadata.title;
  const description = book?.summary ?? (book
    ? `Explore the connections between ${name} and the books in Luke Cassady-Dorion’s library.`
    : label ? `${label} in Luke Cassady-Dorion’s reading history. Browse the books and follow their connections.`
    : state.view === "next" ? "More books from the authors and series in Luke Cassady-Dorion’s library." : libraryMetadata.description);
  return { url, canonical: site.url + clean, title, description, book };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { canonical, title, description, book } = await resolvePage(props);
  const image = book?.cover ? { url: book.cover, alt: "Cover of " + book.title } : libraryMetadata.image;
  return {
    title, description, alternates: { canonical },
    openGraph: { type: "website", url: canonical, siteName: site.name, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function BooksPage(props: Props) {
  const { url, canonical, title, description, book } = await resolvePage(props);
  return <>
    <StructuredData data={{
      "@context": "https://schema.org", "@type": book ? "WebPage" : "CollectionPage",
      "@id": canonical + "#page", url: canonical, name: title, description,
      isPartOf: { "@id": site.url + "/#website" }, author: { "@id": site.url + "/#person" },
      mainEntity: book && {
        "@type": "Book", name: book.title, description: book.summary,
        author: book.authors.map(name => ({ "@type": "Person", name })),
        image: book.cover ? site.url + book.cover : undefined,
      },
    }} />
    <BooksExperience initialUrl={url} />
  </>;
}
