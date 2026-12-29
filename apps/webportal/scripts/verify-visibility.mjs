import assert from "node:assert/strict";
import { resolveServiceEnquiry, serviceEnquiryHref } from "../lib/service-enquiry.ts";

const quote = { id: "SERVICE-1", requiresQuote: true, name: "Suivi de serveur", primaryCta: { href: "/contact" } };
const direct = { ...quote, id: "DIRECT", requiresQuote: false };
const services = [quote, direct];
assert.equal(serviceEnquiryHref(quote), "/contact?service=SERVICE-1");
assert.equal(serviceEnquiryHref(direct), null);
assert.equal(serviceEnquiryHref({ ...quote, primaryCta: { href: "/offres" } }), null);
assert.equal(resolveServiceEnquiry(quote.id, services)?.subject, "Demande de devis — Suivi de serveur");
assert.equal(resolveServiceEnquiry(quote.id, services)?.back.href, "/tarifs");
assert.equal(resolveServiceEnquiry(quote.id, []), null);
for (const value of [direct.id, [quote.id], "other", "", undefined, null]) {
  assert.equal(resolveServiceEnquiry(value, services), null);
}
console.log("Demandes limitées au catalogue public sur devis.");
