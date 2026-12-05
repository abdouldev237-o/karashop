
import { writeFile } from "node:fs/promises";

const SITE_URL = "https://karashop-cm.vercel.app";

const API_BASE_URL = (
  process.env.VITE_API_URL ||
  "https://karashop-backend.vercel.app/api/"
).replace(/\/?$/, "/");

const SITEMAP_PATH = "public/sitemap.xml";
const MAX_PRODUCT_PAGES = 100;

const urls = new Map();

function addUrl(path, lastModified = null) {
  const url = new URL(path, SITE_URL).toString();
  urls.set(url, lastModified || null);
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function extractProducts(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function safeDate(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? null
    : date.toISOString().slice(0, 10);
}

async function fetchPublicProducts() {
  let nextUrl = new URL("products/", API_BASE_URL).toString();
  let pageCount = 0;

  while (nextUrl && pageCount < MAX_PRODUCT_PAGES) {
    pageCount++;

    const response = await fetch(nextUrl, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      throw new Error(
        `Products API returned HTTP ${response.status}: ${nextUrl}`
      );
    }

    const payload = await response.json();
    const products = extractProducts(payload);

    for (const product of products) {
      if (!product?.slug) continue;

      // Exclude non-approved products when status is provided.
      if (product.status && product.status !== "approved") continue;

      addUrl(
        `/product/${encodeURIComponent(product.slug)}`,
        product.updated_at || product.created_at || null
      );
    }

    nextUrl =
      !Array.isArray(payload) && payload?.next
        ? new URL(payload.next, nextUrl).toString()
        : null;
  }

  if (nextUrl) {
    console.warn(
      `Stopped after ${MAX_PRODUCT_PAGES} product API pages.`
    );
  }
}

async function main() {
  // Always include the homepage.
  addUrl("/", new Date().toISOString());

  try {
    await fetchPublicProducts();
  } catch (error) {
    console.warn(
      "Could not fetch product URLs. Creating a homepage-only sitemap:",
      error.message
    );
  }

  const entries = [...urls.entries()]
    .map(([loc, lastModified]) => {
      const date = safeDate(lastModified);

      const lastmod = date
        ? `\n    <lastmod>${date}</lastmod>`
        : "";

      return `  <url>
    <loc>${escapeXml(loc)}</loc>${lastmod}
  </url>`;
    })
    .join("\n");

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${entries}\n` +
    `</urlset>\n`;

  await writeFile(SITEMAP_PATH, xml, "utf8");

  console.log(
    `Generated ${SITEMAP_PATH} with ${urls.size} URL(s).`
  );
}

main().catch((error) => {
  console.error("Sitemap generation failed:", error);
  process.exitCode = 1;
});
