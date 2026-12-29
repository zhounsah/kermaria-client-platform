import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";
import { AnimatedPublicH1 } from "@/components/AnimatedPublicH1";

import { ServiceBreadcrumb } from "@/components/PublicServiceComponents";
import { BRAND_NAME } from "@/lib/brand-identity";
import { PUBLIC_SITE_URL } from "@/lib/public-route-config";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";
import { ManagedMarkdown } from "@/components/ManagedMarkdown";
import {
  getEditorialRedirect,
  getPublicSeoPage,
} from "@/lib/internal-api";
import { buildPublicMetadata } from "@/lib/public-metadata";

type EditorialSeoPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: EditorialSeoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const path = `/${slug}`;
  const redirectResult = await getEditorialRedirect(path);
  if (redirectResult.data?.newPath && redirectResult.data.newPath !== path) {
    return {
      title: "Redirection",
      robots: { index: false, follow: true },
    };
  }

  const result = await getPublicSeoPage(slug);
  if (!result.data) {
    notFound();
  }

  const page = result.data;
  return {
    ...buildPublicMetadata({
      title: page.seoTitle ?? page.title,
      description: page.seoDescription ?? page.summary ?? undefined,
      path: page.canonicalUrl ?? `/${page.slug}`,
      type: "article",
    }),
    robots: { index: !page.noIndex, follow: true },
  };
}

export default async function EditorialSeoPage({
  params,
}: EditorialSeoPageProps) {
  const { slug } = await params;
  const path = `/${slug}`;
  const redirectResult = await getEditorialRedirect(path);
  if (redirectResult.data?.newPath && redirectResult.data.newPath !== path) {
    permanentRedirect(redirectResult.data.newPath);
  }

  const result = await getPublicSeoPage(slug);
  if (!result.data) {
    notFound();
  }

  await connection();

  const page = result.data;
  // Les guides classés et publics figurent dans la bibliothèque de ressources.
  const guide = Boolean(page.categoryId && !page.noIndex);
  const crumbs = [
    { name: "Ressources", path: "/ressources" },
    { name: page.title, path },
  ];
  return (
    <article className="seo-editorial-page">
      {guide ? (
        <>
          <JsonLd data={breadcrumbJsonLd(PUBLIC_SITE_URL, crumbs)} />
          <JsonLd data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: page.title,
            description: page.seoDescription ?? page.summary ?? undefined,
            inLanguage: "fr-FR",
            mainEntityOfPage: new URL(page.canonicalUrl ?? path, PUBLIC_SITE_URL).href,
            author: { "@type": "Organization", name: BRAND_NAME, url: PUBLIC_SITE_URL },
            ...(page.publishedAt ? { datePublished: page.publishedAt } : {}),
            dateModified: page.updatedAt,
          }} />
          <ServiceBreadcrumb items={crumbs} />
        </>
      ) : null}
      <header className="seo-editorial-header">
        {page.categoryName ? <p className="eyebrow">{page.categoryName}</p> : null}
        <AnimatedPublicH1 text={page.title} />
        {guide ? (
          <p className="managed-content-updated">
            Par {BRAND_NAME} · Mis à jour le{" "}
            <time dateTime={page.updatedAt}>
              {new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(new Date(page.updatedAt))}
            </time>
          </p>
        ) : null}
        {page.summary ? (
          <p className="seo-editorial-summary">{page.summary}</p>
        ) : null}
      </header>
      <ManagedMarkdown markdown={page.bodyMarkdown} withAnchors />
    </article>
  );
}
