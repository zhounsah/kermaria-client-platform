"use client";

import { useState } from "react";
import Link from "next/link";
import type {
  PublicCommercialCatalog,
  PublicCommercialMoney,
  PublicCommercialService,
} from "@kermaria/shared";

import { BillingV2DirectCartAdd } from "@/components/BillingV2DirectCartAdd";
import { serviceEnquiryHref } from "@/lib/service-enquiry";
import { ASSISTANCE_SERVICE_CODE, assistanceContactHref, findAssistanceOffer, orderAssistanceTiers } from "@/lib/assistance-offers";

type PublicCommercialTariffCatalogProps = {
  assistanceTierCode?: string;
  catalog: PublicCommercialCatalog;
  currency: string;
};

export function PublicCommercialTariffCatalog({
  assistanceTierCode,
  catalog,
  currency,
}: PublicCommercialTariffCatalogProps) {
  const categories = [...new Set(catalog.services.map((service) => service.category))];
  const [selectedCategory, setSelectedCategory] = useState("all");
  const visibleServices = selectedCategory === "all"
    ? catalog.services
    : catalog.services.filter((service) => service.category === selectedCategory);

  if (catalog.services.length === 0) {
    return (
      <section className="service-section commercial-tariffs-empty" aria-labelledby="commercial-tariffs-title">
        <header className="service-section-heading">
          <h2 id="commercial-tariffs-title">Tarifs temporairement indisponibles</h2>
          <p>Nous ne pouvons pas afficher le catalogue actuel sans une source tarifaire fiable.</p>
        </header>
        <Link className="button button-secondary" href="/contact">Nous contacter</Link>
      </section>
    );
  }

  return (
    <section className="service-section commercial-tariffs" aria-labelledby="commercial-tariffs-title">
      <header className="service-section-heading commercial-tariffs-heading">
        <h2 id="commercial-tariffs-title">Services et tarifs publiés</h2>
      </header>

      {categories.length > 1 ? (
        <>
          <label className="tariff-mobile-category">
            Filtrer les services par besoin
            <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)}>
              <option value="all">Tous les services</option>
              {categories.map((category) => <option value={category} key={category}>{category}</option>)}
            </select>
          </label>
          <div className="commercial-tariffs-filters" role="group" aria-label="Filtrer les services par besoin">
            <button
              aria-pressed={selectedCategory === "all"}
              className={selectedCategory === "all" ? "is-selected" : undefined}
              onClick={() => setSelectedCategory("all")}
              type="button"
            >
              Tous les services
            </button>
            {categories.map((category) => (
              <button
                aria-pressed={selectedCategory === category}
                className={selectedCategory === category ? "is-selected" : undefined}
                key={category}
                onClick={() => setSelectedCategory(category)}
                type="button"
              >
                {category}
              </button>
            ))}
          </div>
        </>
      ) : null}

      <div className="commercial-tariffs-groups">
        {groupServicesByCategory(visibleServices).map(([category, services]) => (
          <section className="commercial-tariffs-group" key={category} aria-labelledby={`commercial-category-${slug(category)}`}>
            <h3 id={`commercial-category-${slug(category)}`}>{category}</h3>
            <div className="commercial-tariffs-grid">
              {services.map((service) => (
                <CommercialTariffCard
                  assistanceTierCode={assistanceTierCode}
                  currency={currency}
                  key={service.id}
                  service={service}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

function CommercialTariffCard({
  assistanceTierCode,
  currency,
  service,
}: {
  assistanceTierCode?: string;
  currency: string;
  service: PublicCommercialService;
}) {
  const assistance = service.id === ASSISTANCE_SERVICE_CODE;
  const assistanceQuote = assistance && service.requiresQuote;
  const quoteHref = assistance ? null : serviceEnquiryHref(service);
  const tiers = assistance ? orderAssistanceTiers(service.tiers.filter((tier) => tier.selectable)) : service.tiers;
  return (
    <article className="commercial-tariff-card">
      <div className="commercial-tariff-card-heading">
        <h4>{service.name}</h4>
        {service.description ? <p>{service.description}</p> : null}
      </div>

      <PriceSummary assistanceTierCode={assistanceTierCode} service={service} />

      {tiers.length > 0 ? (
        <details className="commercial-tariff-tiers">
          <summary>Voir les options disponibles</summary>
          <ul>
            {tiers.map((tier) => (
              <li key={tier.id}>
                <span>
                  <strong>{tier.label}</strong>
                  {tier.description ? ` — ${tier.description}` : ""}
                  {tier.details.length > 0 ? ` (${tier.details.join(", ")})` : ""}
                </span>
                <span>{tier.recurringPrice ? <>{formatMoney(tier.recurringPrice)} TTC {assistance && findAssistanceOffer(tier.id)?.audience === "professionnels" ? "/ poste / mois" : "/ mois"}{frenchNetHint(tier.recurringPrice)}</> : "Sur devis"}</span>
                {tier.initialFees.map((fee, index) => (
                  <span className="commercial-tariff-tier-fee" key={`${tier.id}-fee-${index}`}>
                    + {formatMoney(fee)} TTC de mise en service{frenchNetHint(fee)}
                  </span>
                ))}
                {assistanceQuote && findAssistanceOffer(tier.id) ? (
                  <Link href={assistanceContactHref(findAssistanceOffer(tier.id)!)}>Demander un devis pour {tier.label}</Link>
                ) : null}
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {service.initialFees.length === 0
        && tiers.some((tier) => tier.initialFees.length > 0) ? (
          <p className="commercial-tariff-tier-fee-notice">
            Des frais de mise en service s’appliquent selon le palier choisi.
          </p>
        ) : null}

      <div className="commercial-tariff-status">
        {orderingStatusLabel(service)}
      </div>

      <div className="commercial-tariff-actions">
        {service.directlyOrderable && !service.requiresQuote ? (
          <div id={`ajouter-${slug(service.id)}`}>
            <BillingV2DirectCartAdd
              currency={currency}
              initialTierCode={assistance ? assistanceTierCode : undefined}
              key={`${service.id}:${assistanceTierCode ?? ""}`}
              service={service}
            />
          </div>
        ) : quoteHref ? (
          <Link
            className="button"
            href={quoteHref}
            prefetch={false}
            aria-label={`${service.primaryCta.label} pour ${service.name}`}
          >
            {service.primaryCta.label}
          </Link>
        ) : (
          <Link
            className="button"
            href={assistanceQuote ? "/assistance-maintenance" : service.primaryCta.href}
          >{assistanceQuote ? "Comparer les formules" : service.primaryCta.label}</Link>
        )}
        {service.secondaryCta ? (
          <Link className="service-inline-link" href={service.secondaryCta.href}>
            {service.secondaryCta.label}
          </Link>
        ) : null}
      </div>
    </article>
  );
}

function PriceSummary({
  assistanceTierCode,
  service,
}: {
  assistanceTierCode?: string;
  service: PublicCommercialService;
}) {
  const selectedTier = service.id === ASSISTANCE_SERVICE_CODE
    ? service.tiers.find((tier) => tier.id === assistanceTierCode && tier.selectable) : null;
  const price = selectedTier?.recurringPrice ?? service.startingPrice;
  if (service.priceType === "quote" || !price) {
    return <p className="commercial-tariff-price commercial-tariff-price-quote">Sur devis</p>;
  }

  const prefix = selectedTier ? `${selectedTier.label} · ` : service.priceType === "from" ? "À partir de " : "";
  const unit = selectedTier && findAssistanceOffer(selectedTier.id)?.audience === "professionnels"
    ? "/ poste / mois" : priceUnit(service);
  const initialFees = [...service.initialFees, ...(selectedTier?.initialFees ?? [])];
  return (
    <div className="commercial-tariff-price-block">
      <p className="commercial-tariff-price">
        {prefix}{formatMoney(price)} TTC <span>{unit}</span>
      </p>
      {frenchNetHint(price)}
      {initialFees.map((fee, index) => (
        <p className="commercial-tariff-fee" key={`fee-${index}`}>
          + {formatMoney(fee)} TTC de frais de mise en service{frenchNetHint(fee)}
        </p>
      ))}
    </div>
  );
}

function orderingStatusLabel(service: PublicCommercialService) {
  if (service.orderingMode === "direct") return "Ajout au panier disponible";
  if (service.orderingMode === "offer_component") {
    return service.offerCount > 1
      ? "Disponible dans plusieurs offres"
      : "Disponible dans une offre";
  }
  return "Périmètre confirmé avant mise en service";
}

function groupServicesByCategory(
  services: readonly PublicCommercialService[],
): Array<[string, PublicCommercialService[]]> {
  const grouped = new Map<string, PublicCommercialService[]>();
  for (const service of services) {
    const entries = grouped.get(service.category) ?? [];
    entries.push(service);
    grouped.set(service.category, entries);
  }

  return [...grouped.entries()].map(([category, entries]) => [
    category,
    [...entries].sort((left, right) => left.displayOrder - right.displayOrder),
  ]);
}

function formatMoney(money: PublicCommercialMoney) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: money.currency,
  }).format(money.amountCents / 100);
}

function frenchNetHint(money: PublicCommercialMoney) {
  return money.frenchNetAmountCents === undefined
    ? null
    : <small> ({formatMoney({ amountCents: money.frenchNetAmountCents, currency: money.currency })} HT)</small>;
}

function priceUnit(service: PublicCommercialService) {
  return service.billingUnitLabel === "par utilisateur et par mois"
    ? "/ personne / mois"
    : "/ mois";
}

function slug(value: string) {
  return value.toLocaleLowerCase("fr-FR").replaceAll(/[^a-z0-9]+/gi, "-").replaceAll(/^-|-$/g, "");
}
