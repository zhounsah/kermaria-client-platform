import type { Metadata } from "next";

import { BRAND_NAME } from "@/lib/brand-identity";
import { PUBLIC_SITE_URL } from "@/lib/public-route-config";
import { getShareImage } from "@/lib/share-cards";

// Le suffixe des titres et le `og:site_name` portent le nom commercial, pas
// la denomination juridique : c'est le nom du site que Google doit retenir.
export const PUBLIC_BRAND_NAME = BRAND_NAME;
export const PUBLIC_SITE_NAME = BRAND_NAME;

/**
 * Directive robots d'une page vitrine dont le contenu administrable n'a pas pu
 * etre lu.
 *
 * La page repond quand meme 200 avec un `ErrorState` — c'est le bon
 * comportement pour un visiteur, qui voit une explication plutot qu'une page
 * blanche. Pour un robot, en revanche, une reponse 200 portant une canonical
 * legitime et un corps « temporairement indisponible » est un soft-404 : la
 * panne entre dans l'index a la place de la page.
 *
 * `follow: true` est deliberé : les liens de navigation restent valables, seul
 * cet instantane ne doit pas etre indexe. La page redevient indexable au
 * passage suivant, sans intervention.
 */
export const CONTENT_UNAVAILABLE_ROBOTS = {
  index: false,
  follow: true,
} as const;

type PublicMetadataOptions = {
  title: string;
  description?: string;
  path: string;
  robots?: Metadata["robots"];
  type?: "article" | "website";
};

export function buildPublicMetadata({
  title,
  description,
  path,
  robots,
  type = "website",
}: PublicMetadataOptions): Metadata {
  // Le layout ajoute deja la marque aux pages enfants. Certains contenus CMS
  // historiques portent eux-memes ce suffixe : le retirer ici evite un titre
  // HTML « ... | Zachary IT | Zachary IT » sans modifier la valeur stockee.
  const brandSuffix = ` | ${PUBLIC_BRAND_NAME}`;
  const pageTitle = title.endsWith(brandSuffix)
    ? title.slice(0, -brandSuffix.length)
    : title;
  const image = getShareImage(path);
  return {
    title: pageTitle,
    ...(description ? { description } : {}),
    alternates: { canonical: path },
    openGraph: {
      title: pageTitle,
      ...(description ? { description } : {}),
      url: path,
      images: [image],
      type,
      siteName: PUBLIC_SITE_NAME,
      locale: "fr_FR",
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      images: [image],
      ...(description ? { description } : {}),
    },
    ...(robots ? { robots } : {}),
  };
}

export function absolutePublicUrl(path: string): string {
  return new URL(path, PUBLIC_SITE_URL).toString();
}
