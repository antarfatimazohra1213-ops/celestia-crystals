type HeadMeta = { title?: string; name?: string; property?: string; content?: string };

/** Per-route title and share text; the page also refreshes these in the visitor's language. */
export function pageHead(title: string, description: string): { meta: HeadMeta[] } {
  const full = `${title} | Celestia Store`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
