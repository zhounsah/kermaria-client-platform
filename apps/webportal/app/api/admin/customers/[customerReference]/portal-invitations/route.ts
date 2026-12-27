import type {
  AdminCustomerPortalInvitationPayload,
  AdminCustomerPortalInvitationResponse,
} from "@kermaria/shared";
import type { NextRequest } from "next/server";

import { controlledAdminError, handleAdminMutation } from "@/lib/admin-bff";
import { CORRELATION_HEADER, resolveCorrelationId } from "@/lib/correlation";

type RouteContext = { params: Promise<{ customerReference: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  const { customerReference } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const payload = parseInvitation(body);

  if (!payload) {
    return controlledAdminError(
      400,
      "INVALID_REQUEST",
      "Les informations de l’invitation sont incomplètes.",
      resolveCorrelationId(request.headers.get(CORRELATION_HEADER)),
    );
  }

  return handleAdminMutation<AdminCustomerPortalInvitationPayload, AdminCustomerPortalInvitationResponse>(
    request,
    `/internal/admin/customers/${encodeURIComponent(customerReference)}/portal-invitations`,
    "POST",
    payload,
  );
}

function parseInvitation(body: unknown): AdminCustomerPortalInvitationPayload | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;

  const { email, personalTitle, givenName, surname, birthDate } = body as Record<string, unknown>;
  if (
    typeof email !== "string" || typeof personalTitle !== "string"
    || typeof givenName !== "string" || typeof surname !== "string" || typeof birthDate !== "string"
  ) return null;

  return { email, personalTitle, givenName, surname, birthDate };
}
