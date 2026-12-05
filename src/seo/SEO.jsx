import { useEffect } from "react";
import { SITE_URL, SITE_NAME, DEFAULT_TITLE, DEFAULT_DESCRIPTION, DEFAULT_LOGO, absoluteUrl } from "./seoConfig";

function meta(selector, attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = String(content);
}
function canonical(url) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) { el = document.createElement("link"); el.rel = "canonical"; document.head.appendChild(el); }
  el.href = url;
}
function jsonLd(data) {
  let el = document.getElementById("karashop-seo-jsonld");
  if (!el) { el = document.createElement("script"); el.id = "karashop-seo-jsonld"; el.type = "application/ld+json"; document.head.appendChild(el); }
  el.textContent = JSON.stringify(data);
}

export default function SEO({
  title = DEFAULT_TITLE, description = DEFAULT_DESCRIPTION, path = "/",
  image, type = "website", noindex = false, product,
}) {
  useEffect(() => {
    const url = new URL(path, SITE_URL).toString();
    const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
    const img = absoluteUrl(image) || DEFAULT_LOGO;

    document.title = fullTitle;
    meta('meta[name="description"]', "name", "description", description);
    meta('meta[name="robots"]', "name", "robots", noindex ? "noindex,nofollow" : "index,follow");
    meta('meta[property="og:type"]', "property", "og:type", type);
    meta('meta[property="og:site_name"]', "property", "og:site_name", SITE_NAME);
    meta('meta[property="og:title"]', "property", "og:title", fullTitle);
    meta('meta[property="og:description"]', "property", "og:description", description);
    meta('meta[property="og:url"]', "property", "og:url", url);
    meta('meta[property="og:image"]', "property", "og:image", img);
    meta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    meta('meta[name="twitter:title"]', "name", "twitter:title", fullTitle);
    meta('meta[name="twitter:description"]', "name", "twitter:description", description);
    meta('meta[name="twitter:image"]', "name", "twitter:image", img);
    canonical(url);

    const graph = [
      { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL,
        logo: { "@type": "ImageObject", url: DEFAULT_LOGO } },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: SITE_URL,
        publisher: { "@id": `${SITE_URL}/#organization` }, inLanguage: "fr-CM" },
    ];
    if (product?.name && product?.url && Number(product?.price) > 0) {
      graph.push({
        "@type": "Product", name: product.name, description: product.description || description,
        image: product.image ? [absoluteUrl(product.image)] : undefined,
        url: absoluteUrl(product.url), brand: { "@type": "Brand", name: SITE_NAME },
        offers: { "@type": "Offer", url: absoluteUrl(product.url), price: Number(product.price),
          priceCurrency: "XAF", availability: "https://schema.org/InStock" },
      });
    }
    jsonLd({ "@context": "https://schema.org", "@graph": graph });
  }, [title, description, path, image, type, noindex, product]);
  return null;
}
