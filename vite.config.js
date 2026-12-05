import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";

function seoDomainPlugin(rawSiteUrl = "") {
  const siteUrl = rawSiteUrl.trim().replace(/\/+$/, "");

  return {
    name: "seo-domain-plugin",

    // Подставляем домен в index.html при сборке
    transformIndexHtml(html) {
      const robotsTag = siteUrl
        ? `<meta name="robots" content="index, follow, max-image-preview:large" />`
        : `<meta name="robots" content="noindex, nofollow" />`;

      const canonicalTag = siteUrl
        ? `<link rel="canonical" href="${siteUrl}/" />`
        : "";

      const ogUrlTag = siteUrl
        ? `<meta property="og:url" content="${siteUrl}/" />`
        : "";

      const jsonLdUrlLine = siteUrl ? `"url": "${siteUrl}/",` : "";

      return html
        .replace("<!-- __SEO_ROBOTS__ -->", robotsTag)
        .replace("<!-- __SEO_CANONICAL__ -->", canonicalTag)
        .replace("<!-- __SEO_OG_URL__ -->", ogUrlTag)
        .replace('"__SEO_JSONLD_URL__"', jsonLdUrlLine)
        .replaceAll("__SITE_URL__", siteUrl);
    },

    // Автоматически генерируем robots.txt и sitemap.xml в dist/
    generateBundle() {
      const today = new Date().toISOString().split("T")[0];

      const robotsTxt = siteUrl
        ? `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
        : `User-agent: *\nDisallow: /\n`;

      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: robotsTxt,
      });

      if (siteUrl) {
        const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: sitemapXml,
        });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [vue(), seoDomainPlugin(env.VITE_SITE_URL)],
  };
});