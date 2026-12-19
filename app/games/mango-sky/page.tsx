import type { Metadata } from "next";
import { StructuredData } from "../../components/StructuredData";
import { site } from "../../lib/site";
import { MangoSky } from "./MangoSky";
import { assets } from "./story";

const title = "Mango Sky — iPhone Adventure Game by Luke Cassady-Dorion";
const description = "Help a young elephant find his family among the rice terraces and rivers of northern Thailand in Mango Sky, a hand-painted adventure game coming to iPhone.";
const url = `${site.url}/games/mango-sky`;
const images = [{ url: site.url + assets + "summit-valley.jpg", width: 2048, height: 1020, alt: "A little elephant high above the rice terraces at sunrise." }];

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: { title, description, url, siteName: site.name, images, type: "website" },
  twitter: { card: "summary_large_image", title, description, images },
  icons: { icon: assets + "icon.webp" },
};

export default function MangoSkyPage() {
  return <>
    <StructuredData data={{
      "@context": "https://schema.org", "@type": "WebPage",
      "@id": url + "#page", url, name: title, description,
      isPartOf: { "@id": site.url + "/#website" },
      mainEntity: {
        "@type": "VideoGame", name: "Mango Sky", url, description, image: images[0].url,
        creator: { "@id": site.url + "/#person" },
        gamePlatform: "iPhone", operatingSystem: "iOS", genre: "Adventure",
      },
    }} />
    <MangoSky />
  </>;
}
