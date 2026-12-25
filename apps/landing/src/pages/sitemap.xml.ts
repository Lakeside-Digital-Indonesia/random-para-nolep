import type { APIRoute } from "astro";

/** Every indexable page, taken from the pages folder so new ones cannot be forgotten. */
const paths = Object.keys(import.meta.glob("./**/*.astro"))
  .filter((file) => !file.endsWith("/404.astro"))
  .map((file) => file.replace(/^\./, "").replace(/(index)?\.astro$/, "").replace(/([^/])$/, "$1/"));

export const GET: APIRoute = ({ site }) => {
  const urls = site ? paths.map((path) => `<url><loc>${new URL(path, site)}</loc></url>`).join("") : "";
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { "content-type": "application/xml" },
  });
};
