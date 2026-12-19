import type { Metadata } from "next";
import { StructuredData } from "../../components/StructuredData";
import { site } from "../../lib/site";
import { MangoSky } from "./MangoSky";
import { assets } from "./story";

const title = "Mango Sky — iPhone Adventure Game by Luke Cassady-Dorion";
const description = "Help a young elephant find his family among the rice terraces and rivers of northern Thailand in Mango Sky, a hand-painted adventure game coming to iPhone.";
const url = `${site.url}/games/mango-sky`;
const share = {
  title: "Mango Sky — A Lost Elephant’s Journey Home",
  description: "A hand-painted adventure game set in the mountains of northern Thailand, coming soon to iPhone.",
  images: [{
    url: site.url + assets + "mango-sky-share.jpg", width: 1200, height: 630,
    alt: "Mango Sky. A young elephant runs across the rice terraces at sunrise.",
  }],
};

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: { ...share, url, siteName: site.name, type: "website" },
  twitter: { ...share, card: "summary_large_image" },
  icons: { icon: assets + "icon.webp" },
};

export default function MangoSkyPage() {
  return <>
    <StructuredData data={{
      "@context": "https://schema.org", "@type": "WebPage",
      "@id": url + "#page", url, name: title, description,
      isPartOf: { "@id": site.url + "/#website" },
      mainEntity: {
        "@type": "VideoGame", name: "Mango Sky", url, description, image: share.images[0].url,
        creator: { "@id": site.url + "/#person" },
        gamePlatform: "iPhone", operatingSystem: "iOS", genre: "Adventure",
      },
    }} />
    <MangoSky />
  </>;
}
