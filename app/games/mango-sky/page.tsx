import type { Metadata } from "next";
import { site } from "../../lib/site";
import { MangoSky } from "./MangoSky";
import { assets } from "./story";

const title = "Mango Sky — An iPhone game by Luke Cassady-Dorion";
const description = "Mango Sky is a hand-painted adventure game for iPhone set in the mountains of northern Thailand. Guide a young elephant through rice terraces, village markets and winding rivers as he searches for his family.";
const url = `${site.url}/games/mango-sky`;
const images = [{ url: assets + "summit-valley.jpg", width: 2048, height: 1020, alt: "A little elephant high above the rice terraces at sunrise." }];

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
