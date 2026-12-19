import type { Metadata } from "next";
import { WebsitePrivacyContent } from "../components/WebsitePrivacyContent";

export const metadata: Metadata = {
  title: "Privacy — luke.gallery",
  description: "Optional website analytics, browser choices, Mango Sky launch emails and contact messages on luke.gallery.",
  alternates: { canonical: "https://luke.gallery/privacy" },
};

export default function PrivacyPage() { return <WebsitePrivacyContent />; }
