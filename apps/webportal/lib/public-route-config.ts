export const PUBLIC_ROUTES = [
  "/",
  "/portfolio",
  "/offres",
  "/assistance-maintenance",
  "/tarifs",
  "/panier",
  // Le configurateur vit sous `/formules/<code>` : sans cette entree, seule
  // la page d'index serait reconnue comme publique et la page de
  // configuration basculerait sur l'entete « espace client ».
  "/formules",
  "/souscription",
  "/diagnostic",
  "/ressources",
  "/test-restauration-sauvegarde",
  "/solutions",
  "/a-propos",
  "/qualifications",
  // La route d’image Next.js ne doit pas être cherchée comme article du CMS.
  "/opengraph-image",
  "/infrastructure",
  "/contact",
  // La même route reste l'espace « Mes services » sur l'hôte dashboard.
  // AppShell sélectionne le shell selon l'hôte pour préserver ce parcours.
  "/services",
  "/vpn-ou-bureau-a-distance-que-choisir",
  "/wiki",
  "/decouvrir-espace-client",
  "/mentions-legales",
  "/politique-confidentialite",
  "/demander-mes-donnees",
  "/cgv",
  "/signup",
  "/set-password",
] as const;

export const PUBLIC_SITE_URL = "https://zachary-it.fr";
export const PORTFOLIO_URL = "https://portfolio.zacharyhounsa.ovh/";
export const WIKI_PUBLIC_HOST = "wiki.zacharyhounsa.ovh";
export const WIKI_INTERNAL_HOST = "wiki.home.bzh";

export type PortalArea = "public" | "client" | "admin" | "local";
export type PortalRole = "client_user" | "internal_admin";
export type WikiHostKind = "canonical" | "internal";

const PORTAL_FAMILIES = {
  "zachary-it.fr": {
    public: "zachary-it.fr",
    publicAliases: new Set(["zachary-it.fr", "www.zachary-it.fr"]),
    // `www` reste un alias de transition : le canonique commercial est
    // l'apex `zachary-it.fr`.
    canonicalRedirects: new Set(["www.zachary-it.fr"]),
    client: "dashboard.zachary-it.fr",
    admin: "administration.zachary-it.fr",
  },
  "zacharyhounsa.ovh": {
    public: "www.zacharyhounsa.ovh",
    publicAliases: new Set(["zacharyhounsa.ovh", "www.zacharyhounsa.ovh"]),
    // Alias publics servis en 301 vers `public` : un seul hote doit
    // repondre 200, sinon l'indexation se dilue sur deux domaines.
    canonicalRedirects: new Set(["zacharyhounsa.ovh"]),
    client: "dashboard.zacharyhounsa.ovh",
    admin: "administration.zacharyhounsa.ovh",
  },
  "home.bzh": {
    public: "www.home.bzh",
    publicAliases: new Set(["home.bzh", "www.home.bzh", "portail.home.bzh"]),
    canonicalRedirects: new Set(["home.bzh"]),
    client: "dashboard.home.bzh",
    admin: "administration.home.bzh",
  },
} as const;

/**
 * Les validations ACME restent servies par l'hote interroge : les sites de
 * redirection IIS et nginx appliquent deja cette exemption.
 */
const ACME_CHALLENGE_PREFIX = "/.well-known/acme-challenge/";

const UNSAFE_HOST_CHARACTER = /[/\\?#@\u0000-\u001f\u007f]/;

type PortalFamilyName = keyof typeof PORTAL_FAMILIES;

const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1"]);
const RAW_CONTROL_CHARACTER = /[\u0000-\u001f\u007f]/;
const ENCODED_SEPARATOR_OR_CONTROL =
  /%(?:0[0-9a-f]|1[0-9a-f]|7f|2f|5c)/i;
const PORTAL_APPLICATION_PREFIXES = [
  "/access-denied",
  "/admin",
  "/api",
  "/backups",
  "/commercial-documents",
  "/dashboard",
  "/downloads",
  "/invoices",
  "/login",
  "/notifications",
  "/password",
  "/profile",
  "/request-service",
  "/services",
  "/set-password",
  "/signup/verify",
  "/souscrire",
  "/support",
] as const;

function parsePortalUrl(value: string | null | undefined): URL | null {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    if (
      (url.protocol !== "http:" && url.protocol !== "https:")
      || url.username
      || url.password
    ) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

function normalizeHostname(hostname: string): string {
  const normalized = hostname.toLowerCase();
  return normalized.startsWith("[") && normalized.endsWith("]")
    ? normalized.slice(1, -1)
    : normalized;
}

/**
 * Le monohost de developpement est fourni par une couche serveur : ce module
 * reste pur et peut donc etre execute dans le navigateur sans y exposer la
 * configuration d'environnement. La comparaison d'origine (et non de suffixe
 * DNS) evite de reconnaitre un hote voisin ou un port inattendu comme local.
 */
function isLocalPortalOrigin(url: URL, localPortalOrigin?: string | null): boolean {
  const hostname = normalizeHostname(url.hostname);
  if (LOCAL_HOSTNAMES.has(hostname)) {
    return true;
  }

  const configured = parsePortalUrl(localPortalOrigin);
  return configured?.origin === url.origin;
}

function getConfiguredLocalPortalHostname(
  localPortalOrigin?: string | null,
): string | null {
  const configured = parsePortalUrl(localPortalOrigin);
  return configured ? normalizeHostname(configured.hostname) : null;
}

function getPortalFamily(hostname: string): PortalFamilyName | null {
  for (const familyName of Object.keys(PORTAL_FAMILIES) as PortalFamilyName[]) {
    const family = PORTAL_FAMILIES[familyName];
    if (
      family.publicAliases.has(hostname as never)
      || family.client === hostname
      || family.admin === hostname
    ) {
      return familyName;
    }
  }

  return null;
}

function isSafePortalPath(pathname: string): boolean {
  return (
    pathname.startsWith("/")
    && !pathname.startsWith("//")
    && !pathname.includes("\\")
    && !RAW_CONTROL_CHARACTER.test(pathname)
    && !ENCODED_SEPARATOR_OR_CONTROL.test(pathname)
  );
}

function resolvePublicSiteUrl(pathname: string, search = ""): string {
  const query = search && search !== "?"
    ? (search.startsWith("?") ? search : `?${search}`)
    : "";
  return new URL(`${pathname}${query}`, PUBLIC_SITE_URL).toString();
}

export function getPortalArea(
  origin: string | null | undefined,
  localPortalOrigin?: string | null,
): PortalArea | null {
  const url = parsePortalUrl(origin);
  if (!url) {
    return null;
  }

  const hostname = normalizeHostname(url.hostname);
  if (isLocalPortalOrigin(url, localPortalOrigin)) {
    return "local";
  }

  const familyName = getPortalFamily(hostname);
  if (!familyName) {
    return null;
  }

  const family = PORTAL_FAMILIES[familyName];
  if (family.publicAliases.has(hostname as never)) {
    return "public";
  }
  if (hostname === family.client) {
    return "client";
  }
  return hostname === family.admin ? "admin" : null;
}

/**
 * Domaine de cookie partageable entre les hotes public/client d'une meme
 * famille de portails. Les hotes locaux restent host-only.
 */
export function getPortalFamilyCookieDomain(
  hostname: string,
  localPortalOrigin?: string | null,
): string | null {
  const normalized = normalizeHostname(hostname);
  if (
    LOCAL_HOSTNAMES.has(normalized)
    || getConfiguredLocalPortalHostname(localPortalOrigin) === normalized
  ) {
    return null;
  }

  const familyName = getPortalFamily(normalized);
  return familyName ? `.${familyName}` : null;
}

export function resolvePortalAreaUrl(
  origin: string | null | undefined,
  area: PortalArea,
  pathname = "/",
  localPortalOrigin?: string | null,
): string | null {
  const url = parsePortalUrl(origin);
  if (!url || !isSafePortalPath(pathname)) {
    return null;
  }

  const hostname = normalizeHostname(url.hostname);
  if (isLocalPortalOrigin(url, localPortalOrigin)) {
    return `${url.origin}${pathname}`;
  }

  if (area === "local") {
    return null;
  }

  const familyName = getPortalFamily(hostname);
  if (!familyName) {
    return null;
  }

  if (area === "public") {
    return resolvePublicSiteUrl(pathname);
  }

  return `https://${PORTAL_FAMILIES[familyName][area]}${pathname}`;
}

function parseRequestHostname(host: string | null | undefined): string | null {
  if (!host) {
    return null;
  }

  const trimmed = host.trim();
  if (!trimmed || UNSAFE_HOST_CHARACTER.test(trimmed)) {
    return null;
  }

  const url = parsePortalUrl(`https://${trimmed}`);
  return url?.hostname ? normalizeHostname(url.hostname) : null;
}

export function getWikiHostKind(
  host: string | null | undefined,
): WikiHostKind | null {
  const hostname = parseRequestHostname(host);
  if (hostname === WIKI_PUBLIC_HOST) {
    return "canonical";
  }
  if (hostname === WIKI_INTERNAL_HOST) {
    return "internal";
  }
  return null;
}

export function isClientOrAdminPortalHost(
  host: string | null | undefined,
): boolean {
  const hostname = parseRequestHostname(host);
  if (!hostname) {
    return false;
  }

  const familyName = getPortalFamily(hostname);
  if (!familyName) {
    return false;
  }

  const family = PORTAL_FAMILIES[familyName];
  return hostname === family.client || hostname === family.admin;
}

export function resolveWikiCanonicalUrl(pathname: string, search = ""): string {
  const safePath = isSafePortalPath(pathname) ? pathname : "/";
  const query = search && search !== "?"
    ? (search.startsWith("?") ? search : `?${search}`)
    : "";
  return `https://${WIKI_PUBLIC_HOST}${safePath}${query}`;
}

export function resolveWikiRewritePath(pathname: string): string | null {
  if (!isSafePortalPath(pathname)) {
    return null;
  }

  if (pathname === "/") {
    return "/wiki";
  }

  if (pathname === "/wiki" || pathname.startsWith("/wiki/")) {
    return pathname;
  }

  return `/wiki${pathname}`;
}

/**
 * URL canonique absolue vers laquelle rediriger un alias public non
 * canonique (apex sans `www`), chemin et query conserves.
 *
 * Retourne `null` quand l'hote est deja canonique, local, inconnu, ou
 * quand la requete ne doit pas etre redirigee : l'appelant sert alors la
 * reponse normalement.
 */
export function resolveCanonicalPublicUrl(
  host: string | null | undefined,
  pathname: string,
  search = "",
): string | null {
  const hostname = parseRequestHostname(host);
  if (
    !hostname
    || !isSafePortalPath(pathname)
    || pathname.startsWith(ACME_CHALLENGE_PREFIX)
    || RAW_CONTROL_CHARACTER.test(search)
  ) {
    return null;
  }

  const familyName = getPortalFamily(hostname);
  if (!familyName) {
    return null;
  }

  const family = PORTAL_FAMILIES[familyName];
  if (!family.canonicalRedirects.has(hostname as never)) {
    return null;
  }

  const query = search && search !== "?"
    ? (search.startsWith("?") ? search : `?${search}`)
    : "";

  return `https://${family.public}${pathname}${query}`;
}

export function isPortalApplicationPath(pathname: string): boolean {
  return PORTAL_APPLICATION_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function isClientCheckoutContinuationPath(pathname: string): boolean {
  if (pathname === "/formules" || /^\/formules\/[a-z0-9-]+$/.test(pathname)) {
    return true;
  }

  const continuationUrl = new URL(pathname, "https://continuation.invalid");
  if (continuationUrl.pathname === "/souscription") {
    const cartId = continuationUrl.searchParams.get("cart");
    return (
      !continuationUrl.hash
      && ((cartId === null && continuationUrl.searchParams.size === 0)
        || (cartId !== null
          && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cartId)
          && continuationUrl.searchParams.size === 1))
    );
  }

  if (continuationUrl.pathname !== "/services/vps/choisir") {
    return false;
  }

  const serviceCode = continuationUrl.searchParams.get("serviceCode");
  const tierCode = continuationUrl.searchParams.get("tierCode");
  return (
    serviceCode !== null
    && tierCode !== null
    && /^[A-Z0-9-]{1,80}$/.test(serviceCode)
    && /^[A-Z0-9-]{1,80}$/.test(tierCode)
    && continuationUrl.searchParams.size === 2
  );
}

function isClientCheckoutPortalPath(pathname: string): boolean {
  return pathname === "/formules"
    || /^\/formules\/[a-z0-9-]+$/.test(pathname)
    || pathname === "/services/vps/choisir"
    || pathname === "/souscription";
}

export function resolveClientCheckoutContinuationPath(
  value: string | string[] | null | undefined,
): string | null {
  if (typeof value !== "string" || !isSafePortalPath(value)) {
    return null;
  }

  return isClientCheckoutContinuationPath(value) ? value : null;
}

export type SelfServiceVpsSignupContinuation = {
  continuationPath: string;
  serviceCode: string;
  tierCode: string;
};

export type SelfServiceCartSignupContinuation = {
  continuationPath: string;
  cartId: string;
};

/**
 * Seule continuation qui autorise l'ouverture immediate d'un compte pour
 * reprendre un Cart anonyme. Le secret de possession du Cart reste dans son
 * cookie HttpOnly : l'URL ne porte que son identifiant public opaque.
 */
export function resolveSelfServiceCartSignupContinuation(
  value: string | string[] | null | undefined,
): SelfServiceCartSignupContinuation | null {
  const continuationPath = resolveClientCheckoutContinuationPath(value);
  if (!continuationPath) {
    return null;
  }

  const continuationUrl = new URL(
    continuationPath,
    "https://continuation.invalid",
  );
  const cartId = continuationUrl.searchParams.get("cart");
  if (
    continuationUrl.pathname !== "/souscription"
    || continuationUrl.hash
    || continuationUrl.searchParams.size !== 1
    || cartId === null
    || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cartId)
  ) {
    return null;
  }

  return {
    continuationPath: `/souscription?cart=${encodeURIComponent(cartId)}`,
    cartId,
  };
}

/**
 * Extrait la seule continuation qui autorise l'inscription immediate du
 * configurateur VPS. Les valeurs techniques du brouillon ne passent jamais
 * ici : seules les intentions catalogue sont transportees dans l'URL puis
 * revalidees par API-INTERNAL.
 */
export function resolveSelfServiceVpsSignupContinuation(
  value: string | string[] | null | undefined,
): SelfServiceVpsSignupContinuation | null {
  const continuationPath = resolveClientCheckoutContinuationPath(value);
  if (!continuationPath) {
    return null;
  }

  const continuationUrl = new URL(
    continuationPath,
    "https://continuation.invalid",
  );
  const serviceCode = continuationUrl.searchParams.get("serviceCode");
  const tierCode = continuationUrl.searchParams.get("tierCode");
  if (
    continuationUrl.pathname !== "/services/vps/choisir"
    || continuationUrl.hash
    || continuationUrl.searchParams.size !== 2
    || serviceCode === null
    || tierCode === null
    || !/^[A-Z0-9-]{1,80}$/.test(serviceCode)
    || !/^[A-Z0-9-]{1,80}$/.test(tierCode)
  ) {
    return null;
  }

  return {
    continuationPath:
      `/services/vps/choisir?serviceCode=${encodeURIComponent(serviceCode)}`
      + `&tierCode=${encodeURIComponent(tierCode)}`,
    serviceCode,
    tierCode,
  };
}

/**
 * Les hotes client/admin ne doivent pas servir la vitrine en 200. Les routes
 * applicatives restent locales a leur zone, tout le reste bascule vers l'hote
 * public canonique afin de couvrir aussi les slugs editoriaux administrables.
 */
export function resolvePortalPublicRedirectUrl(
  host: string | null | undefined,
  pathname: string,
  search = "",
): string | null {
  const hostname = parseRequestHostname(host);
  if (
    !hostname
    || !isSafePortalPath(pathname)
    || pathname.startsWith(ACME_CHALLENGE_PREFIX)
    || RAW_CONTROL_CHARACTER.test(search)
  ) {
    return null;
  }

  if (
    pathname === "/"
    || pathname === "/robots.txt"
    || pathname === "/sitemap.xml"
    || isPortalApplicationPath(pathname)
  ) {
    return null;
  }

  const familyName = getPortalFamily(hostname);
  if (!familyName) {
    return null;
  }

  const family = PORTAL_FAMILIES[familyName];
  if (hostname !== family.client && hostname !== family.admin) {
    return null;
  }

  // Le configurateur Billing V2 peut rester sur l'hote client afin que le
  // BFF de souscription recoive le cookie de session host-only. Il ne reste
  // jamais local sur l'hote d'administration, et sa canonical demeure le
  // domaine public officiel.
  if (
    hostname === family.client
    && isClientCheckoutPortalPath(pathname)
  ) {
    return null;
  }

  return resolvePublicSiteUrl(pathname, search);
}

export function resolvePortalRoleUrl(
  origin: string | null | undefined,
  role: string | null | undefined,
  pathname?: string,
  localPortalOrigin?: string | null,
): string | null {
  if (role === "client_user") {
    return resolvePortalAreaUrl(
      origin,
      "client",
      pathname ?? "/dashboard",
      localPortalOrigin,
    );
  }
  if (role === "internal_admin") {
    return resolvePortalAreaUrl(
      origin,
      "admin",
      pathname ?? "/admin",
      localPortalOrigin,
    );
  }
  return null;
}

export function isPortalRoleAllowed(
  area: PortalArea | null | undefined,
  role: string | null | undefined,
): role is PortalRole {
  if (area === "local") {
    return role === "client_user" || role === "internal_admin";
  }
  return (
    (area === "client" && role === "client_user")
    || (area === "admin" && role === "internal_admin")
  );
}

export function isPublicRoute(pathname: string | null | undefined): boolean {
  if (!pathname) {
    return false;
  }

  if (pathname === "/") {
    return true;
  }

  const isKnownPublicRoute = PUBLIC_ROUTES.some(
    (route) =>
      route !== "/" && (pathname === route || pathname.startsWith(`${route}/`)),
  );

  if (isKnownPublicRoute) {
    return true;
  }

  return (
    /^\/[a-z0-9][a-z0-9-]*$/i.test(pathname)
    && !isPortalApplicationPath(pathname)
  );
}
