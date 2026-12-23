/**
 * The site's public address, used for canonical, sitemap and Open Graph URLs.
 * It has to be an address that really works: link previews on LinkedIn, X and
 * Slack load their image from it.
 *
 * On Vercel this is the project's production domain, so adding a custom domain
 * there is enough: the next deploy picks it up. NEXT_PUBLIC_SITE_URL overrides
 * it. Builds that know neither (local, CI) use a placeholder.
 */
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const netlifyUrl = process.env.NETLIFY === "true" ? process.env.URL : undefined;
const known = process.env.NEXT_PUBLIC_SITE_URL || (vercelDomain ? `https://${vercelDomain}` : netlifyUrl);

export const SITE_URL = (known ?? "http://localhost:3000").replace(/\/+$/, "");

/**
 * The address as people should read it ("example.com"), or undefined when
 * there's no domain of its own to show, e.g. on a *.vercel.app address.
 */
export const SITE_DOMAIN =
  known && !/\.vercel\.app$|localhost/.test(new URL(SITE_URL).host) ? new URL(SITE_URL).host : undefined;
