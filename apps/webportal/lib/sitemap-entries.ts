import type { MetadataRoute } from "next";

// Une page codée dans la vitrine peut aussi être référencée dans le CMS.
// Conserver la priorité de la route et la date fiable la plus récente.
export function uniqueSitemapEntries(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  const byUrl = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const entry of entries) {
    const previous = byUrl.get(entry.url);
    if (!previous) {
      byUrl.set(entry.url, entry);
    } else if (entry.lastModified && (!previous.lastModified
        || new Date(entry.lastModified) > new Date(previous.lastModified))) {
      byUrl.set(entry.url, { ...previous, lastModified: entry.lastModified });
    }
  }
  return [...byUrl.values()];
}
