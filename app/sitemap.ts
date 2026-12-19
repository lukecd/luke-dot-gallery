import type { MetadataRoute } from "next";
import { site } from "./lib/site";
import { routes } from "./books/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  // Only canonical public pages. Filters and private API routes are not pages.
  return ["/", "/games/mango-sky", "/books", "/privacy", "/books/next", ...routes.titles.keys(), ...routes.groups.keys()]
    .map(path => ({ url: site.url + path }));
}
