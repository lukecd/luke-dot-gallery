import type { Metadata } from "next";
import { site } from "../../lib/site";
import { MangoSky } from "./MangoSky";
import { assets } from "./story";

const title = "Mango Sky — An iPhone game by Luke Cassady-Dorion";
const description = "Help a little elephant find his family. Run, leap and somersault across the rice terraces and village markets of northern Thailand in Mango Sky, coming to iOS.";
const url = `${site.url}/games/mango-sky`;
const images = [{ url: assets + "theatre.jpg", width: 1920, height: 956, alt: "A little elephant running through a golden shadow theatre." }];

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: { title, description, url, images, type: "website" },
  twitter: { card: "summary_large_image", title, description, images },
  icons: { icon: assets + "icon.webp" },
};

export default function MangoSkyPage() {
  return <MangoSky />;
}
