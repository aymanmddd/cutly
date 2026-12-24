export const SITE_URL = "https://portable-cutly-video-flow.base44.app";
export const SITE_NAME = "Cutly";
export const OG_IMAGE =
  "https://media.base44.com/images/public/6b2c66b128c235d2c090941f/f65376f538160001a5cf1ec3b300fdda_generated_image.png";

export function metaFor({ title, description, path = "/" }) {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "es_ES" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: `${SITE_URL}${path}` },
    { property: "og:image", content: OG_IMAGE },
    { property: "og:image:alt", content: "Cutly: menos silencio, más vídeo" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: OG_IMAGE },
  ];
}