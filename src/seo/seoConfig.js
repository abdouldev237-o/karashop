
export const SITE_URL = "https://karashop-cm.vercel.app";

export const SITE_NAME = "KaraShop";

export const DEFAULT_TITLE =
  "KaraShop — Achetez et vendez des PDF au Cameroun";

export const DEFAULT_DESCRIPTION =
  "Découvrez KaraShop, la marketplace camerounaise de PDF : cours, exposés, modèles de CV, ebooks, business plans et ressources numériques.";

// Change this if your existing logo has a different public URL.
export const DEFAULT_LOGO = `${SITE_URL}/logo.png`;

/**
 * Converts a relative or absolute URL
 * into an absolute KaraShop URL.
 */
export function absoluteUrl(value) {
  if (!value || typeof value !== "string") {
    return undefined;
  }

  try {
    return new URL(value, SITE_URL).toString();
  } catch {
    return undefined;
  }
}
