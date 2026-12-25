import { defineConfig, passthroughImageService } from "astro/config";

export default defineConfig({
  // The public address, for example SITE_URL=https://example.org. Unset, pages skip absolute URLs.
  site: process.env.SITE_URL || undefined,
  // Shorter in the HTML than attributes, which keeps the page inside the first round trip.
  scopedStyleStrategy: "class",
  trailingSlash: "always",
  // build-plates.sh already sizes and compresses the art, so Astro only hashes the names.
  image: { service: passthroughImageService() },
  // Textures stay out of the HTML so pages without them pay nothing, and the footer script waits its turn.
  vite: { build: { assetsInlineLimit: (file) => (/\.(png|webp|avif)$|Footer\.astro/.test(file) ? false : undefined) } },
  build: { inlineStylesheets: "always" },
});
