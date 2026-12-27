import "server-only";

import type {
  AdminAdStatus,
  AdminCommercialDocumentDetail,
  AdminCommercialDocumentSummary,
  AdminActivityOverview,
  ApplicationSettingsSnapshot,
  ConfigurationStatusSnapshot,
  PortalBillingConfiguration,
  AdminAuditLogEntry,
  AdminCustomerDetail,
  AdminCustomerAdWorkspace,
  AdminCustomerSummary,
  AdminOverview,
  AdminServiceRequestDetail,
  AdminServiceRequestSummary,
  AdminSessionSummary,
  AdminSupportRequestDetail,
  AdminSupportRequestSummary,
  BackupIntegrationPayload,
  BackupIntegrationSummary,
  BackupJobDetail,
  BackupJobSummary,
  BackupRestoreRequestPayload,
  BillingV2AdditionalUserSlotSummary,
  AdminClientSolutionPortal,
  ApiError,
  ClientProfile,
  ClientVpsDetail,
  ClientVpsSummary,
  ClientSolution,
  CommercialDocumentDetail,
  CommercialDocumentSummary,
  CommunicationTemplateCollection,
  CorrelationId,
  CustomerAdLinkSummary,
  CustomerAdProvisioningMutationPayload,
  CustomerAdProvisioningMutationResponse,
  DiagnosticConfigurationAdminView,
  BillingV2ConfigurationOverview,
  BillingV2PrivateVatTestEligibility,
  DemoContentTemplateAdminView,
  IntegrationsOverview,
  RuntimeOverview,
  DirectoryOverview,
  SettingsAuditView,
  SettingsPermissionOverview,
  FiscalPolicyAdminView,
  DiagnosticConfigurationSnapshot,
  DownloadCategory,
  DataSource,
  DataSubjectRequestDetail,
  DataSubjectRequestSummary,
  SignupPublicMode,
  SitePageLayout,
  DownloadResource,
  EditorialContentDetail,
  EditorialContentSummary,
  EditorialListResponse,
  EditorialRedirect,
  EditorialRevisionDetail,
  EditorialRevisionSummary,
  InvoiceSummary,
  InternalSession,
  InternalSessionCreated,
  LoginPayload,
  ManagedContentDetail,
  ManagedContentKey,
  ManagedContentSummary,
  MockSubmissionResponse,
  NotificationReadResponse,
  PendingBillingV2SelectionSummary,
  PortalDownloadCategory,
  PortalSummary,
  PortalNotificationSummary,
  PortalServiceRequestDetail,
  PortalSupportRequestDetail,
  PublicDiagnosticConfigurationResponse,
  PublicSystemSnippets,
  PublicClientSolutionPortal,
  PublicPackCatalogContent,
  RequestMutationResponse,
  ServiceCatalogItem,
  ServiceRequestPayload,
  ServiceRequestSummary,
  ServiceSummary,
  SubscriptionSummary,
  AdminSubscriptionDetail,
  SupportRequestPayload,
  SupportRequestSummary,
  DemoAccountSummary,
  DemoContentTemplateSummary,
  DemoProfileSummary,
  BillingV2PublicCatalog,
  PublicCommercialOrderingMode,
  BillingV2PublicQuote,
  BillingV2PublicSelection,
  BillingV2CartCommandRequest,
  BillingV2CartCommandResponse,
  BillingV2CartCheckoutRequest,
  BillingV2CartCheckoutResponse,
  BillingV2CartCheckoutStatusResponse,
  BillingV2VpsTechnicalRequestStatus,
  AdminBillingV2VpsTechnicalReview,
} from "@kermaria/shared";
import {
  createDefaultAdminClientSolutionPortal,
  createDefaultClientSolutionPortal,
  createDefaultPublicPackCatalogContent,
} from "@kermaria/shared";

import { CORRELATION_HEADER, resolveCorrelationId } from "@/lib/correlation";
import {
  getInternalApiUrl,
  getInternalServiceHeaders,
} from "@/lib/runtime-config";
import { logBffFailure } from "@/lib/bff-observability";
import { readPortalSessionToken } from "@/lib/session-cookie";
import {
  mockCommercialDocumentDetails,
  mockCommercialDocuments,
  mockCustomer,
  getMockManagedContent,
  mockInvoices,
  mockManagedContentSummaries,
  mockPortalSummary,
  mockServiceCatalog,
  mockServices,
  mockSupportRequests,
} from "@/lib/mock-data";

export type PortalDataResult<T> = {
  data: T;
  source: DataSource;
  correlationId: CorrelationId;
  error?: ApiError;
};

/**
 * Catalogue vide volontaire : le webportal ne connait aucun prix Billing V2.
 * Toute valeur tarifaire vient d'API-INTERNAL.
 */
const EMPTY_BILLING_V2_CATALOG: BillingV2PublicCatalog = {
  source: "unavailable",
  currency: "EUR",
  presets: [],
  services: [],
  commitments: [],
};

export type BillingV2AdminRuntimeFlags = {
  newSubscriptionsEnabled: boolean;
  authoritativeCheckoutEnabled: boolean;
  firstRealSubscriptionApproved: boolean;
  providerOutboxEnabled: boolean;
  providerExecutorEnabled: boolean;
  provisioningEnabled: boolean;
};

/**
 * Precondition de lancement : le modele commercial legacy a disparu du schema.
 * Tant qu'une table subsiste, Billing V2 n'est pas la seule autorite et la
 * porte reste fermee.
 */
export type BillingV2AdminLaunchReadiness = {
  legacyBillingSchemaRemoved: boolean;
  verifiedAgainstPersistentSql: boolean;
  remainingLegacyTables: string[];
};

export type BillingV2AdminProviderReadiness = {
  provider: string;
  environment: string;
  providerConfigured: boolean;
  priceMappingsReady: boolean;
  requiredServicePriceCount: number;
  resolvedMappingCount: number;
  missingServicePriceIds: string[];
  ambiguousServicePriceIds: string[];
  readyForCheckout: boolean;
};

export type BillingV2AdminOperationalLimitation = {
  code: string;
  severity: string;
  message: string;
};

export type BillingV2AdminReadinessSnapshot = {
  persistentSqlAvailable: boolean;
  schemaReady: boolean;
  missingSchemaTables: string[];
  runtimeFlags: BillingV2AdminRuntimeFlags;
  launchReadiness: BillingV2AdminLaunchReadiness;
  providers: BillingV2AdminProviderReadiness[];
  operationalLimitations: BillingV2AdminOperationalLimitation[];
  canRequestFirstRealSubscription: boolean;
  reasonCode: string;
  correlationId: string;
};

class InternalApiError extends Error {
  constructor(
    public readonly apiError: ApiError,
    public readonly status: number,
  ) {
    super(apiError.message);
  }
}

const PORTAL_SESSION_HEADER = "X-Portal-Session";
const INTERNAL_API_TIMEOUT_MS = 10000;

function isDevelopmentFallbackAllowed() {
  return process.env.NODE_ENV !== "production";
}

function unavailableError(correlationId: CorrelationId): ApiError {
  return {
    code: "INTERNAL_API_UNAVAILABLE",
    message: "Les données de démonstration sont temporairement indisponibles.",
    correlation_id: correlationId,
  };
}

async function getPortalData<T>(
  path: string,
  localFallback: T,
  unavailableValue: T,
): Promise<PortalDataResult<T>> {
  const correlationId = resolveCorrelationId(null);
  const sessionToken = await readPortalSessionToken();

  if (!sessionToken) {
    return {
      data: unavailableValue,
      source: "unavailable",
      correlationId,
      error: {
        code: "SESSION_REQUIRED",
        message: "Une session valide est requise.",
        correlation_id: correlationId,
      },
    };
  }

  let internalApiUrl: string | undefined;
  try {
    internalApiUrl = getInternalApiUrl();
  } catch {
    return {
      data: unavailableValue,
      source: "unavailable",
      correlationId,
      error: unavailableError(correlationId),
    };
  }

  // Le fallback local est réservé au développement lorsque l'URL interne
  // n'est pas configurée. Il ne doit pas masquer une panne d'API configurée.
  if (!internalApiUrl) {
    if (isDevelopmentFallbackAllowed()) {
      return {
        data: localFallback,
        source: "local-fallback",
        correlationId,
      };
    }

    return {
      data: unavailableValue,
      source: "unavailable",
      correlationId,
      error: unavailableError(correlationId),
    };
  }

  try {
    const response = await fetch(`${internalApiUrl}${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(INTERNAL_API_TIMEOUT_MS),
      headers: {
        Accept: "application/json",
        ...getInternalServiceHeaders(),
        [CORRELATION_HEADER]: correlationId,
        [PORTAL_SESSION_HEADER]: sessionToken,
      },
    });

    if (!response.ok) {
      throw await toInternalApiError(response, correlationId);
    }

    return {
      data: await readInternalJson<T>(response, correlationId),
      source:
        response.headers.get("X-Data-Source") === "mariadb"
          ? "api-internal-persistent"
          : "api-internal-mock",
      correlationId: resolveCorrelationId(
        response.headers.get(CORRELATION_HEADER),
      ),
    };
  } catch (error) {
    const apiError =
      error instanceof InternalApiError
        ? error.apiError
        : unavailableError(correlationId);

    return {
      data: unavailableValue,
      source: "unavailable",
      correlationId,
      error: apiError,
    };
  }
}

async function getPublicData<T>(
  path: string,
  localFallback: T,
  unavailableValue: T,
): Promise<PortalDataResult<T>> {
  const correlationId = resolveCorrelationId(null);

  let internalApiUrl: string | undefined;
  try {
    internalApiUrl = getInternalApiUrl();
  } catch {
    return {
      data: unavailableValue,
      source: "unavailable",
      correlationId,
      error: unavailableError(correlationId),
    };
  }

  if (!internalApiUrl) {
    if (isDevelopmentFallbackAllowed()) {
      return {
        data: localFallback,
        source: "local-fallback",
        correlationId,
      };
    }

    return {
      data: unavailableValue,
      source: "unavailable",
      correlationId,
      error: unavailableError(correlationId),
    };
  }

  try {
    const response = await fetch(`${internalApiUrl}${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(INTERNAL_API_TIMEOUT_MS),
      headers: {
        Accept: "application/json",
        ...getInternalServiceHeaders(),
        [CORRELATION_HEADER]: correlationId,
      },
    });

    if (!response.ok) {
      throw await toInternalApiError(response, correlationId);
    }

    return {
      data: await readInternalJson<T>(response, correlationId),
      source:
        response.headers.get("X-Data-Source") === "mariadb"
          ? "api-internal-persistent"
          : "api-internal-mock",
      correlationId: resolveCorrelationId(
        response.headers.get(CORRELATION_HEADER),
      ),
    };
  } catch (error) {
    const apiError =
      error instanceof InternalApiError
        ? error.apiError
        : unavailableError(correlationId);

    return {
      data: unavailableValue,
      source: "unavailable",
      correlationId,
      error: apiError,
    };
  }
}

async function postPortalData<TPayload>(
  path: string,
  payload: TPayload,
  correlationId: CorrelationId,
  sessionToken: string,
): Promise<MockSubmissionResponse> {
  const internalApiUrl = getInternalApiUrl();

  if (!internalApiUrl) {
    if (!isDevelopmentFallbackAllowed()) {
      throw new InternalApiError(
        unavailableError(correlationId),
        503,
      );
    }

    return {
      reference: `LOCAL-MOCK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      status: "mock_received",
      persisted: false,
      message:
        "Demande reçue par le fallback local. Aucune donnée n'a été persistée.",
      correlation_id: correlationId,
    };
  }

  let response: Response;

  try {
    response = await fetch(`${internalApiUrl}${path}`, {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(INTERNAL_API_TIMEOUT_MS),
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...getInternalServiceHeaders(),
        [CORRELATION_HEADER]: correlationId,
        [PORTAL_SESSION_HEADER]: sessionToken,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new InternalApiError(unavailableError(correlationId), 503);
  }

  if (!response.ok) {
    throw await toInternalApiError(response, correlationId);
  }

  return readInternalJson<MockSubmissionResponse>(
    response,
    correlationId,
  );
}

async function toInternalApiError(
  response: Response,
  fallbackCorrelationId: CorrelationId,
) {
  try {
    const payload = (await response.json()) as Partial<ApiError>;
    const correlationId = resolveCorrelationId(
      payload.correlation_id
        ?? response.headers.get(CORRELATION_HEADER)
        ?? fallbackCorrelationId,
    );

    return new InternalApiError(
      {
        code: payload.code ?? "INTERNAL_API_ERROR",
        message:
          payload.message
          ?? "La demande n'a pas pu être traitée.",
        correlation_id: correlationId,
      },
      response.status,
    );
  } catch {
    return new InternalApiError(
      {
        code: "INTERNAL_API_ERROR",
        message: "La demande n'a pas pu être traitée.",
        correlation_id: fallbackCorrelationId,
      },
      response.status,
    );
  }
}

export function getPortalSummary() {
  return getPortalData<PortalSummary | null>(
    "/internal/portal/summary",
    mockPortalSummary,
    null,
  );
}

export function getClientProfile() {
  return getPortalData<ClientProfile | null>(
    "/internal/portal/profile",
    mockCustomer,
    null,
  );
}

export function getClientDataRequests() {
  return getPortalData<DataSubjectRequestSummary[]>(
    "/internal/portal/data-requests", [], []);
}

function widgetPageFallback(
  area: SitePageLayout["area"], pageKey: string, keys: string[],
): SitePageLayout {
  const widgetBlock = (id: string, widgetKey: string): SitePageLayout["blocks"][number] => ({
    id, type: "widget", widgetKey, title: null, body: null, href: null,
    label: null, mediaId: null, action: null, items: null, fields: null,
  });
  return {
    pageKey, area, version: 0,
    blocks: keys.map((key) => widgetBlock(key, key)),
    updatedAt: null,
  };
}

export function getClientDataRequestPageLayout() {
  const fallback = widgetPageFallback("client", "/profile/donnees",
    ["data_request_intro", "data_request_form", "data_request_history"]);
  return getPortalData<SitePageLayout>(
    "/internal/page-layout?area=client&pageKey=%2Fprofile%2Fdonnees",
    fallback, fallback);
}

export function getClientHomePageLayout() {
  const pageKey = "/dashboard";
  const fallback = widgetPageFallback("client", pageKey,
    ["client_home_intro", "client_home_status", "client_home_metrics",
      "client_home_services", "client_home_recent", "client_home_activity",
      "client_home_source"]);
  return getPortalData<SitePageLayout>(
    `/internal/page-layout?area=client&pageKey=${encodeURIComponent(pageKey)}`,
    fallback, fallback);
}

export function getClientProfilePageLayout() {
  const pageKey = "/profile";
  const fallback = widgetPageFallback("client", pageKey,
    ["profile_intro", "profile_contact", "profile_security", "profile_source"]);
  return getPortalData<SitePageLayout>(
    `/internal/page-layout?area=client&pageKey=${encodeURIComponent(pageKey)}`,
    fallback, fallback);
}

export function getClientSubscribePageLayout() {
  const pageKey = "/souscrire";
  const fallback = widgetPageFallback("client", pageKey,
    ["subscribe_intro", "subscribe_offers", "subscribe_direct"]);
  return getPortalData<SitePageLayout>(
    `/internal/page-layout?area=client&pageKey=${encodeURIComponent(pageKey)}`,
    fallback, fallback);
}

export function getClientDataRequestDetailPageLayout() {
  const pageKey = "/profile/donnees/[id]";
  const fallback = widgetPageFallback("client", pageKey,
    ["client_data_detail_intro", "client_data_detail_summary",
      "client_data_detail_messages", "client_data_detail_file",
      "client_data_detail_reply"]);
  return getPortalData<SitePageLayout>(
    `/internal/page-layout?area=client&pageKey=${encodeURIComponent(pageKey)}`,
    fallback, fallback);
}

export function getClientDataRequest(id: string) {
  return getPortalData<DataSubjectRequestDetail | null>(
    `/internal/portal/data-requests/${encodeURIComponent(id)}`, null, null);
}

export function getServices() {
  return getPortalData<ServiceSummary[]>(
    "/internal/portal/services",
    mockServices,
    [],
  );
}

export function getClientVps() {
  return getPortalData<ClientVpsSummary[]>(
    "/internal/portal/vps",
    [],
    [],
  );
}

export function getClientVpsDetail(id: string) {
  return getPortalData<ClientVpsDetail | null>(
    `/internal/portal/vps/${encodeURIComponent(id)}`,
    null,
    null,
  );
}

export function getBackups() {
  return getPortalData<BackupJobSummary[]>(
    "/internal/portal/backups",
    [],
    [],
  );
}

export function getBackup(id: string) {
  return getPortalData<BackupJobDetail | null>(
    `/internal/portal/backups/${encodeURIComponent(id)}`,
    null,
    null,
  );
}

export function getInvoices() {
  return getPortalData<InvoiceSummary[]>(
    "/internal/portal/invoices",
    mockInvoices,
    [],
  );
}

export function getServiceCatalog() {
  return getPortalData<ServiceCatalogItem[]>(
    "/internal/portal/service-catalog",
    mockServiceCatalog,
    [],
  );
}

/**
 * Catalogue des formules Billing V2.
 *
 * Aucun prix n'est recopie cote webportal : si API-INTERNAL n'est pas
 * joignable, on renvoie un catalogue VIDE et la page le dit. Un repli local
 * tarifaire ferait du navigateur une seconde autorite financiere, ce que le
 * contrat interdit.
 */
export function getBillingV2FormulesCatalog() {
  return getPublicData<BillingV2PublicCatalog>(
    "/internal/portal/billing-v2/formules",
    EMPTY_BILLING_V2_CATALOG,
    EMPTY_BILLING_V2_CATALOG,
  );
}

export function getPublicSignupMode() {
  const unavailable: SignupPublicMode = { enabled: false, autoApprove: false };
  return getPublicData<SignupPublicMode>(
    "/internal/signup/mode", unavailable, unavailable);
}

/**
 * Devis serveur. La selection ne porte que des codes catalogue ; le montant
 * renvoye est celui calcule par BillingV2PricingEngine.
 */
export async function quoteBillingV2Formule(
  selection: BillingV2PublicSelection,
  correlationId: CorrelationId,
): Promise<BillingV2PublicQuote> {
  const internalApiUrl = getInternalApiUrl();

  if (!internalApiUrl) {
    throw new InternalApiError(unavailableError(correlationId), 503);
  }

  let response: Response;

  try {
    response = await fetch(
      `${internalApiUrl}/internal/portal/billing-v2/formules/devis`,
      {
        method: "POST",
        cache: "no-store",
        signal: AbortSignal.timeout(INTERNAL_API_TIMEOUT_MS),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...getInternalServiceHeaders(),
          [CORRELATION_HEADER]: correlationId,
        },
        body: JSON.stringify(selection),
      },
    );
  } catch {
    throw new InternalApiError(unavailableError(correlationId), 503);
  }

  if (!response.ok) {
    throw await toInternalApiError(response, correlationId);
  }

  return readInternalJson<BillingV2PublicQuote>(response, correlationId);
}

/**
 * Transport BFF du panier Phase 1. Le BFF ajoute le token anonyme HttpOnly ;
 * le navigateur ne transmet jamais un prix ni le condensat de ce token.
 */
export async function commandBillingV2Cart(
  command: BillingV2CartCommandRequest & { anonymousToken?: string },
  correlationId: CorrelationId,
  portalSessionToken?: string | null,
): Promise<BillingV2CartCommandResponse> {
  const internalApiUrl = getInternalApiUrl();
  if (!internalApiUrl) {
    throw new InternalApiError(unavailableError(correlationId), 503);
  }

  let response: Response;
  try {
    response = await fetch(
      `${internalApiUrl}/internal/portal/billing-v2/carts/commands`,
      {
        method: "POST",
        cache: "no-store",
        signal: AbortSignal.timeout(INTERNAL_API_TIMEOUT_MS),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...getInternalServiceHeaders(),
          [CORRELATION_HEADER]: correlationId,
          ...(portalSessionToken
            ? { [PORTAL_SESSION_HEADER]: portalSessionToken }
            : {}),
        },
        body: JSON.stringify(command),
      },
    );
  } catch {
    throw new InternalApiError(unavailableError(correlationId), 503);
  }

  if (!response.ok) {
    throw await toInternalApiError(response, correlationId);
  }
  return readInternalJson<BillingV2CartCommandResponse>(response, correlationId);
}

/**
 * Démarre le checkout d'un Cart déjà relu par le BFF. La requête navigateur ne
 * contient qu'une référence de quote; les URL de retour sont construites ici,
 * et ne constituent pas un choix de provider ou de prix du client.
 */
export async function checkoutBillingV2Cart(
  request: BillingV2CartCheckoutRequest & { successUrl: string; cancelUrl: string },
  correlationId: CorrelationId,
  portalSessionToken: string,
): Promise<BillingV2CartCheckoutResponse> {
  const internalApiUrl = getInternalApiUrl();
  if (!internalApiUrl) throw new InternalApiError(unavailableError(correlationId), 503);
  let response: Response;
  try {
    response = await fetch(`${internalApiUrl}/internal/portal/billing-v2/carts/checkout`, {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(INTERNAL_API_TIMEOUT_MS),
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...getInternalServiceHeaders(),
        [CORRELATION_HEADER]: correlationId,
        [PORTAL_SESSION_HEADER]: portalSessionToken,
      },
      body: JSON.stringify(request),
    });
  } catch {
    throw new InternalApiError(unavailableError(correlationId), 503);
  }
  if (!response.ok) throw await toInternalApiError(response, correlationId);
  return readInternalJson<BillingV2CartCheckoutResponse>(response, correlationId);
}

/**
 * Lecture de reprise d'un checkout deja ecrit. Elle reste volontairement une
 * requete GET BFF→API-INTERNAL : aucun worker/provider n'est relance par un
 * rechargement de la page de souscription.
 */
export async function getBillingV2CartCheckoutStatus(
  cartId: string | null,
  correlationId: CorrelationId,
  portalSessionToken: string,
): Promise<BillingV2CartCheckoutStatusResponse> {
  const internalApiUrl = getInternalApiUrl();
  if (!internalApiUrl) throw new InternalApiError(unavailableError(correlationId), 503);
  const query = cartId ? `?cartId=${encodeURIComponent(cartId)}` : "";
  let response: Response;
  try {
    response = await fetch(
      `${internalApiUrl}/internal/portal/billing-v2/carts/checkout-status${query}`,
      {
        method: "GET",
        cache: "no-store",
        signal: AbortSignal.timeout(INTERNAL_API_TIMEOUT_MS),
        headers: {
          Accept: "application/json",
          ...getInternalServiceHeaders(),
          [CORRELATION_HEADER]: correlationId,
          [PORTAL_SESSION_HEADER]: portalSessionToken,
        },
      },
    );
  } catch {
    throw new InternalApiError(unavailableError(correlationId), 503);
  }
  if (!response.ok) throw await toInternalApiError(response, correlationId);
  return readInternalJson<BillingV2CartCheckoutStatusResponse>(response, correlationId);
}

export function getPrivateVatTestEligibility(
  sessionToken: string,
  correlationId: CorrelationId,
): Promise<BillingV2PrivateVatTestEligibility> {
  return getInternalPortalData<BillingV2PrivateVatTestEligibility>(
    "/internal/portal/billing-v2/private-vat-test/eligibility",
    sessionToken,
    correlationId,
  );
}

export function getPublicPackCatalogContent() {
  return getPublicData<PublicPackCatalogContent>(
    "/internal/portal/public-pack-catalog",
    createDefaultPublicPackCatalogContent(),
    createDefaultPublicPackCatalogContent(),
  );
}

export function getPublicClientSolutionPortal() {
  return getPublicData<PublicClientSolutionPortal>(
    "/internal/portal/client-solutions",
    createDefaultClientSolutionPortal(),
    createDefaultClientSolutionPortal(),
  );
}

export function getPublicManagedContent(key: ManagedContentKey) {
  const localFallback = getMockManagedContent(key);

  return getPublicData<ManagedContentDetail | null>(
    `/internal/portal/content/${encodeURIComponent(key)}`,
    localFallback,
    null,
  );
}

export function getPublicSitePageLayout(pageKey: string) {
  const fallback: SitePageLayout = pageKey === "/offres"
    ? (() => {
      const widgets = widgetPageFallback("public", pageKey,
        ["offers_intro", "offers_configure", "offers_demo",
          "offers_overview", "offers_comparison"]);
      widgets.blocks.splice(1, 0, {
        id: "story", type: "offers_story",
        title: "Un incident matériel ne devrait pas devenir une perte définitive.",
        body: "Conservez une copie de vos documents importants dans un lieu séparé. Une copie conservée au même endroit que votre matériel ne couvre pas tous les sinistres ; nous vous aidons à préparer leur récupération.",
        href: "/contact", label: "Demander un accompagnement",
        mediaId: null, action: null, fields: null, widgetKey: null,
        items: [
          { title: "Dossier de secours numérique", body: "Conservez factures, contrats, garanties et photos utiles difficiles à reconstituer après un sinistre.", href: null, label: null },
          { title: "Continuer à travailler", body: "Protégez les documents et fichiers nécessaires pour reprendre plus vite après un problème.", href: null, label: null },
          { title: "Un accompagnement local", body: "À Guichen, Zachary IT explique ce qui est protégé et ce qui reste à prévoir.", href: null, label: null },
        ],
      });
      return widgets;
    })()
    : pageKey === "/formules"
    ? widgetPageFallback("public", pageKey,
      ["formules_intro", "formules_catalog", "formules_note"])
    : pageKey === "/tarifs"
    ? widgetPageFallback("public", pageKey,
      ["tariffs_intro", "tariffs_catalog", "tariffs_explanations",
        "tariffs_faq", "tariffs_related", "tariffs_contact"])
    : pageKey === "/services"
    ? widgetPageFallback("public", pageKey,
      ["services_intro", "services_needs", "services_categories",
        "services_explanations", "services_faq", "services_contact"])
    : pageKey === "/diagnostic"
    ? (() => {
      const widgets = widgetPageFallback("public", pageKey,
        ["diagnostic_questionnaire", "diagnostic_result"]);
      widgets.blocks.unshift({
        id: "intro", type: "diagnostic_intro",
        title: "Faites le point, simplement.",
        body: "Quelques questions concrètes pour identifier vos points solides et les priorités à examiner.",
        href: null, label: null, mediaId: null, action: null, fields: null,
        widgetKey: null,
        items: [
          { title: "Adapté à votre situation", body: "Particulier, activité professionnelle ou association.", href: null, label: null },
          { title: "Résultat immédiat", body: "Des priorités lisibles, sans jargon inutile.", href: null, label: null },
        ],
      });
      return widgets;
    })()
    : pageKey === "/contact"
    ? (() => {
      const widgets = widgetPageFallback("public", pageKey,
        ["contact_back", "contact_offer", "contact_form"]);
      widgets.blocks.splice(1, 0, {
        id: "intro", type: "contact_intro", title: "Parlons de votre besoin",
        body: "Décrivez la panne, le projet ou la question qui vous amène. Nous vous répondrons pour préciser le périmètre et la suite à donner.",
        href: null, label: null, mediaId: null, action: null, items: null,
        fields: null, widgetKey: null,
      });
      widgets.blocks.push({
        id: "steps", type: "contact_steps", title: "Après votre message",
        body: null, href: null, label: null, mediaId: null, action: null,
        fields: null, widgetKey: null,
        items: [
          { title: "Nous lisons votre demande", body: "Votre message nous donne le contexte et les coordonnées pour vous répondre.", href: null, label: null },
          { title: "Nous précisons le besoin", body: "Nous revenons vers vous si des informations manquent pour comprendre la situation.", href: null, label: null },
          { title: "Nous définissons la suite", body: "Si une étude est nécessaire, nous précisons ce qu'il faut vérifier avant de proposer un devis.", href: null, label: null },
        ],
      }, {
        id: "related", type: "cards", title: "Vous préférez commencer autrement ?",
        body: null, href: null, label: null, mediaId: null, action: null,
        fields: null, widgetKey: null,
        items: [
          { title: "Trouver une première orientation", body: "Quelques questions peuvent vous aider à situer votre besoin.", href: "/diagnostic", label: "Faire le questionnaire" },
          { title: "Découvrir les services", body: "Parcourez les solutions proposées à la maison ou au travail.", href: "/services", label: "Voir les services" },
        ],
      });
      return widgets;
    })()
    : pageKey === "/signup"
      ? widgetPageFallback("public", pageKey,
        ["signup_intro", "signup_continuation", "signup_selection",
          "signup_form", "signup_steps", "signup_login"])
    : {
    pageKey, area: "public", version: 0,
    blocks: [{ id: "main", type: "route_content", title: null, body: null,
      href: null, label: null, mediaId: null, action: null, items: null, fields: null,
      widgetKey: null }],
    updatedAt: null,
  };
  return getPublicData<SitePageLayout>(
    `/internal/page-layout?area=public&pageKey=${encodeURIComponent(pageKey)}`,
    fallback, fallback);
}

export function getPublicSystemSnippets() {
  return getPublicData<PublicSystemSnippets | null>(
    "/internal/public/system-snippets",
    null,
    null,
  );
}

export function getPublicDiagnosticConfiguration() {
  return getPublicData<PublicDiagnosticConfigurationResponse | null>(
    "/internal/public/diagnostic/configuration",
    null,
    null,
  );
}

export function getPublicWikiHome() {
  return getPublicData<EditorialListResponse>(
    "/internal/public/editorial/wiki/home",
    { items: [], categories: [] },
    { items: [], categories: [] },
  );
}

export function searchPublicWiki(query: string) {
  return getPublicData<EditorialContentDetail[]>(
    `/internal/public/editorial/wiki/search?query=${encodeURIComponent(query)}`,
    [],
    [],
  );
}

export function getPublicWikiArticle(slug: string) {
  return getPublicData<EditorialContentDetail | null>(
    `/internal/public/editorial/wiki/articles/${encodeURIComponent(slug)}`,
    null,
    null,
  );
}

export function getPublicSeoPage(slug: string) {
  return getPublicData<EditorialContentDetail | null>(
    `/internal/public/editorial/seo-pages/${encodeURIComponent(slug)}`,
    null,
    null,
  );
}

export function getPublicFaq(scope: string) {
  return getPublicData<EditorialContentDetail[]>(
    `/internal/public/editorial/faq/${encodeURIComponent(scope)}`,
    [],
    [],
  );
}

export function getPublicEditorialSitemap() {
  return getPublicData<EditorialContentSummary[]>(
    "/internal/public/editorial/sitemap",
    [],
    [],
  );
}

export function getEditorialRedirect(oldPath: string) {
  return getPublicData<EditorialRedirect | null>(
    `/internal/public/editorial/redirects?oldPath=${encodeURIComponent(oldPath)}`,
    null,
    null,
  );
}

export function getClientSubscriptions() {
  return getPortalData<SubscriptionSummary[]>(
    "/internal/portal/subscriptions",
    [],
    [],
  );
}

/**
 * Places utilisateur supplementaires d'une souscription Billing V2.
 *
 * Le client n'est pas transmis : l'API le lit dans la session. Une
 * souscription d'une autre organisation renvoie une liste vide, exactement
 * comme une souscription inexistante.
 */
export function getBillingV2AdditionalUsers(subscriptionId: string) {
  return getPortalData<BillingV2AdditionalUserSlotSummary[]>(
    `/internal/portal/billing-v2/subscriptions/${encodeURIComponent(subscriptionId)}/users`,
    [],
    [],
  );
}

export function getClientDownloads() {
  return getPortalData<PortalDownloadCategory[]>(
    "/internal/portal/downloads",
    [],
    [],
  );
}

export function getPendingBillingV2Selection() {
  return getPortalData<PendingBillingV2SelectionSummary | null>(
    "/internal/portal/pending-billing-v2-selection",
    null,
    null,
  );
}


export function getCommercialDocuments() {
  return getPortalData<CommercialDocumentSummary[]>(
    "/internal/portal/commercial-documents",
    mockCommercialDocuments,
    [],
  );
}

export function getCommercialDocument(id: string) {
  return getPortalData<CommercialDocumentDetail | null>(
    `/internal/portal/commercial-documents/${encodeURIComponent(id)}`,
    mockCommercialDocumentDetails[id] ?? null,
    null,
  );
}

export function getCommercialDocumentInvoice(id: string) {
  return getPortalData<BpceIssuedInvoiceInfo | null>(
    `/internal/portal/commercial-documents/${encodeURIComponent(id)}/invoice`,
    null,
    null,
  );
}

export function getSupportRequests() {
  return getPortalData<SupportRequestSummary[]>(
    "/internal/portal/support-requests",
    mockSupportRequests,
    [],
  );
}

export function getServiceRequests() {
  return getPortalData<ServiceRequestSummary[]>(
    "/internal/portal/service-requests",
    [],
    [],
  );
}

export function getNotifications() {
  return getPortalData<PortalNotificationSummary[]>(
    "/internal/portal/notifications",
    [],
    [],
  );
}

export function getSupportRequest(id: string) {
  return getPortalData<PortalSupportRequestDetail | null>(
    `/internal/portal/support-requests/${encodeURIComponent(id)}`,
    null,
    null,
  );
}

export function getServiceRequest(id: string) {
  return getPortalData<PortalServiceRequestDetail | null>(
    `/internal/portal/service-requests/${encodeURIComponent(id)}`,
    null,
    null,
  );
}

export function createSupportRequest(
  payload: SupportRequestPayload,
  correlationId: CorrelationId,
  sessionToken: string,
) {
  return postPortalData(
    "/internal/portal/support-requests",
    payload,
    correlationId,
    sessionToken,
  );
}

export function createServiceRequest(
  payload: ServiceRequestPayload,
  correlationId: CorrelationId,
  sessionToken: string,
) {
  return postPortalData(
    "/internal/portal/service-requests",
    payload,
    correlationId,
    sessionToken,
  );
}

export function createBackupRestoreRequest(
  backupJobId: string,
  payload: BackupRestoreRequestPayload,
  correlationId: CorrelationId,
  sessionToken: string,
) {
  return postPortalData(
    `/internal/portal/backups/${encodeURIComponent(backupJobId)}/restore-requests`,
    payload,
    correlationId,
    sessionToken,
  );
}

export async function createInternalSession(
  payload: LoginPayload,
  correlationId: CorrelationId,
  userAgent: string | null,
) {
  return requestInternalAuth<InternalSessionCreated>(
    "/internal/auth/sessions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(userAgent ? { "User-Agent": userAgent.slice(0, 500) } : {}),
      },
      body: JSON.stringify(payload),
    },
    correlationId,
  );
}

export async function getInternalSession(
  sessionToken: string,
  correlationId = resolveCorrelationId(null),
) {
  return requestInternalAuth<InternalSession>(
    "/internal/auth/session",
    {
      method: "GET",
      headers: {
        [PORTAL_SESSION_HEADER]: sessionToken,
      },
    },
    correlationId,
  );
}

export type InternalEmailVerificationState = {
  emailVerified: boolean;
  emailVerificationRequired: boolean;
};

export function getInternalEmailVerificationState(
  sessionToken: string,
  correlationId = resolveCorrelationId(null),
) {
  return getInternalPortalData<InternalEmailVerificationState>(
    "/internal/portal/auth/email-verification",
    sessionToken,
    correlationId,
  );
}

export function resendInternalEmailVerification(
  sessionToken: string,
  correlationId = resolveCorrelationId(null),
) {
  return mutateInternalPortalPayloadTyped<{ code: string; message: string }, undefined>(
    "/internal/portal/auth/email-verification/resend",
    undefined,
    sessionToken,
    correlationId,
  );
}

export async function revokeInternalSession(
  sessionToken: string,
  correlationId: CorrelationId,
) {
  await requestInternalAuth<void>(
    "/internal/auth/sessions/current",
    {
      method: "DELETE",
      headers: {
        [PORTAL_SESSION_HEADER]: sessionToken,
      },
    },
    correlationId,
  );
}

export async function revokeOtherInternalSessions(
  sessionToken: string,
  correlationId: CorrelationId,
) {
  return requestInternalAuth<{ revokedCount: number }>(
    "/internal/auth/sessions/revoke-others",
    {
      method: "POST",
      headers: {
        [PORTAL_SESSION_HEADER]: sessionToken,
      },
    },
    correlationId,
  );
}

export async function getInternalAdminData<T>(
  path: string,
  sessionToken: string,
  correlationId = resolveCorrelationId(null),
) {
  return requestInternalAuth<T>(
    path,
    {
      method: "GET",
      headers: {
        [PORTAL_SESSION_HEADER]: sessionToken,
      },
    },
    correlationId,
  );
}

export async function getInternalPortalData<T>(
  path: string,
  sessionToken: string,
  correlationId = resolveCorrelationId(null),
) {
  return requestInternalAuth<T>(
    path,
    {
      method: "GET",
      headers: {
        [PORTAL_SESSION_HEADER]: sessionToken,
      },
    },
    correlationId,
  );
}

export async function mutateInternalPortalData(
  path: string,
  sessionToken: string,
  correlationId = resolveCorrelationId(null),
) {
  return requestInternalAuth<NotificationReadResponse>(
    path,
    {
      method: "POST",
      headers: {
        [PORTAL_SESSION_HEADER]: sessionToken,
      },
    },
    correlationId,
  );
}

export async function mutateInternalPortalPayload<TPayload>(
  path: string,
  payload: TPayload,
  sessionToken: string,
  correlationId = resolveCorrelationId(null),
) {
  return requestInternalAuth<RequestMutationResponse>(
    path,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        [PORTAL_SESSION_HEADER]: sessionToken,
      },
      body: JSON.stringify(payload),
    },
    correlationId,
  );
}

export async function mutateInternalPortalPayloadTyped<TResponse, TPayload>(
  path: string,
  payload: TPayload | undefined,
  sessionToken: string,
  correlationId = resolveCorrelationId(null),
) {
  return requestInternalAuth<TResponse>(
    path,
    {
      method: "POST",
      headers: {
        [PORTAL_SESSION_HEADER]: sessionToken,
        ...(payload === undefined
          ? {}
          : { "Content-Type": "application/json" }),
      },
      ...(payload === undefined
        ? {}
        : { body: JSON.stringify(payload) }),
    },
    correlationId,
  );
}

export async function mutateInternalAdminData<
  TResponse = RequestMutationResponse,
  TPayload = unknown,
>(
  path: string,
  method: "PATCH" | "POST" | "PUT" | "DELETE",
  payload: TPayload | undefined,
  sessionToken: string,
  correlationId = resolveCorrelationId(null),
) {
  return requestInternalAuth<TResponse>(
    path,
    {
      method,
      headers: {
        [PORTAL_SESSION_HEADER]: sessionToken,
        ...(payload === undefined
          ? {}
          : { "Content-Type": "application/json" }),
      },
      ...(payload === undefined
        ? {}
        : { body: JSON.stringify(payload) }),
    },
    correlationId,
  );
}

export function getAdminBackupIntegrations() {
  return getAdminData<BackupIntegrationSummary[]>(
    "/internal/admin/backups/integrations",
    [],
  );
}

export function upsertInternalBackupIntegration(
  payload: BackupIntegrationPayload,
  sessionToken: string,
  correlationId = resolveCorrelationId(null),
) {
  return mutateInternalAdminData<
    BackupIntegrationSummary,
    BackupIntegrationPayload
  >(
    "/internal/admin/backups/integrations",
    "POST",
    payload,
    sessionToken,
    correlationId,
  );
}

async function getAdminData<T>(
  path: string,
  unavailableValue: T,
): Promise<PortalDataResult<T>> {
  const correlationId = resolveCorrelationId(null);
  const sessionToken = await readPortalSessionToken();

  if (!sessionToken) {
    return {
      data: unavailableValue,
      source: "unavailable",
      correlationId,
      error: {
        code: "SESSION_REQUIRED",
        message: "Une session administrateur valide est requise.",
        correlation_id: correlationId,
      },
    };
  }

  let internalApiUrl: string | undefined;
  try {
    internalApiUrl = getInternalApiUrl();
  } catch {
    return {
      data: unavailableValue,
      source: "unavailable",
      correlationId,
      error: unavailableError(correlationId),
    };
  }

  try {
    if (!internalApiUrl) {
      throw new InternalApiError(unavailableError(correlationId), 503);
    }

    const response = await fetch(`${internalApiUrl}${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(INTERNAL_API_TIMEOUT_MS),
      headers: {
        Accept: "application/json",
        ...getInternalServiceHeaders(),
        [CORRELATION_HEADER]: correlationId,
        [PORTAL_SESSION_HEADER]: sessionToken,
      },
    });

    if (!response.ok) {
      throw await toInternalApiError(response, correlationId);
    }

    return {
      data: await readInternalJson<T>(response, correlationId),
      source:
        response.headers.get("X-Data-Source") === "mariadb"
          ? "api-internal-persistent"
          : "api-internal-mock",
      correlationId: resolveCorrelationId(
        response.headers.get(CORRELATION_HEADER),
      ),
    };
  } catch (error) {
    return {
      data: unavailableValue,
      source: "unavailable",
      correlationId,
      error:
        error instanceof InternalApiError
          ? error.apiError
          : unavailableError(correlationId),
    };
  }
}

export function getAdminOverview() {
  return getAdminData<AdminOverview | null>(
    "/internal/admin/overview",
    null,
  );
}

export function getAdminApplicationSettings() {
  return getAdminData<ApplicationSettingsSnapshot>(
    "/internal/admin/settings",
    { settings: [], persistent: false },
  );
}

/**
 * Repli d'indisponibilite : aucune version connue, donc `source: "code"`. La
 * page d'administration affiche l'erreur plutot qu'un faux etat vide.
 */
const EMPTY_DIAGNOSTIC_SNAPSHOT: DiagnosticConfigurationSnapshot = {
  state: "draft",
  version: 0,
  source: "code",
  updatedAt: null,
  configuration: null,
};

export function getAdminCommunicationTemplates() {
  return getAdminData<CommunicationTemplateCollection>(
    "/internal/admin/communications",
    {
      emailTemplates: [],
      notificationTemplates: [],
      snippets: [],
      persistent: false,
    },
  );
}

export function getAdminDiagnosticConfiguration() {
  return getAdminData<DiagnosticConfigurationAdminView>(
    "/internal/admin/diagnostic/configuration",
    {
      draft: EMPTY_DIAGNOSTIC_SNAPSHOT,
      published: { ...EMPTY_DIAGNOSTIC_SNAPSHOT, state: "published" },
      draftDiffers: false,
      persistent: false,
    },
  );
}

export function getAdminRuntimeOverview() {
  return getAdminData<RuntimeOverview>(
    "/internal/admin/settings/runtime",
    {
      environment: "",
      version: "",
      configurationPath: null,
      configurationFilePresent: false,
      startedAt: "",
      uptimeSeconds: 0,
      sections: [],
    },
  );
}

/**
 * Filtres d'audit tels qu'ils arrivent de la page. Ils sont recopies tels quels
 * vers API-INTERNAL, qui reste seule a decider ce qu'un filtre inconnu
 * selectionne : un filtre normalise ici pourrait diverger de la regle serveur et
 * laisser croire a une recherche exhaustive.
 */
export interface AdminSettingsAuditFilters {
  from?: string;
  to?: string;
  actor?: string;
  category?: string;
  risk?: string;
  outcome?: string;
  correlationId?: string;
  target?: string;
  limit?: string;
}

const EMPTY_SETTINGS_AUDIT: SettingsAuditView = {
  entries: [],
  actions: [],
  categories: [],
  risks: [],
  outcomes: [],
  filters: {
    from: null,
    to: null,
    actor: null,
    category: null,
    risk: null,
    outcome: null,
    correlationId: null,
    target: null,
    limit: 100,
  },
  persistent: false,
  truncated: false,
  warning: null,
};

export function getAdminSettingsAudit(filters: AdminSettingsAuditFilters = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (typeof value === "string" && value.trim().length > 0) {
      query.set(key, value.trim());
    }
  }

  const suffix = query.size > 0 ? `?${query.toString()}` : "";
  return getAdminData<SettingsAuditView>(
    `/internal/admin/settings/audit${suffix}`,
    EMPTY_SETTINGS_AUDIT,
  );
}

export function getAdminDirectoryOverview() {
  return getAdminData<DirectoryOverview>(
    "/internal/admin/settings/directory",
    {
      mode: "disabled",
      configurationValid: false,
      state: "info",
      warning: null,
      authorities: [],
      policies: [],
      allowedRoots: [],
      writes: [],
      writesPersistent: false,
      writesNotice: "",
    },
  );
}

export function getAdminSettingsPermissions() {
  return getAdminData<SettingsPermissionOverview>(
    "/internal/admin/settings/permissions",
    {
      permissions: [],
      bootstrapOpen: false,
      notice: "",
    },
  );
}

export function getAdminIntegrations() {
  return getAdminData<IntegrationsOverview>(
    "/internal/admin/settings/integrations",
    { integrations: [], checkedAt: "" },
  );
}

export function getAdminDemoTemplateConfiguration() {
  return getAdminData<DemoContentTemplateAdminView>(
    "/internal/admin/settings/demo-templates",
    {
      templates: [],
      knownServiceTypes: [],
      revisions: [],
      authority: "code",
      persistent: false,
      commercialTermsLabel: "",
      conversion: {
        environmentVariable: "DEMO_CONVERSION_TARGET_OU_DN",
        targetOrganizationalUnitDn: null,
        configured: false,
        withinAllowedRoots: false,
        allowedRoots: [],
        adIntegrationMode: "disabled",
        classification: "restart_required",
        restartRequired: true,
      },
    },
  );
}

export function getAdminFiscalPolicy() {
  return getAdminData<FiscalPolicyAdminView>(
    "/internal/admin/settings/fiscal-policy",
    { regimes: [], persistent: false },
  );
}

export function getAdminBillingV2Configuration() {
  return getAdminData<BillingV2ConfigurationOverview>(
    "/internal/admin/settings/billing-v2",
    {
      catalog: null,
      readiness: null,
      flags: [],
      reconciliationIntervalSeconds: 0,
      correlationId: "",
    },
  );
}

export function getAdminConfigurationStatus() {
  return getAdminData<ConfigurationStatusSnapshot>("/internal/admin/settings/status", { domains: [] });
}

export function getPortalBillingConfiguration(localFallback: PortalBillingConfiguration) {
  return getPortalData<PortalBillingConfiguration>("/internal/portal/billing-configuration", localFallback, localFallback);
}

export function getAdminActivity() {
  return getAdminData<AdminActivityOverview | null>(
    "/internal/admin/activity",
    null,
  );
}

export function getAdminCustomers() {
  return getAdminData<AdminCustomerSummary[]>(
    "/internal/admin/customers",
    [],
  );
}

export function getAdminCustomer(customerReference: string) {
  return getAdminData<AdminCustomerDetail | null>(
    `/internal/admin/customers/${encodeURIComponent(customerReference)}`,
    null,
  );
}

export type SignupAdminSummary = {
  id: string;
  status: string;
  companyName: string;
  contactName: string;
  email: string;
  emailVerified: boolean;
  createdAt: string;
  approvedAt: string | null;
  rejectedAt: string | null;
};

export type SignupCustomerData = {
  customerType: string | null;
  displayName: string | null;
  billingEmail: string | null;
  phone: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  postalCode: string | null;
  city: string | null;
  country: string | null;
};

export type SignupUserData = {
  personalTitle: string | null;
  birthDate: string | null;
  givenName: string | null;
  surname: string | null;
  initials: string | null;
  displayName: string | null;
  email: string | null;
  phone: string | null;
  isPrimaryContact: boolean | null;
};

export type SignupAdminDetail = {
  id: string;
  status: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string | null;
  message: string | null;
  billingV2Selection: BillingV2PublicSelection | null;
  sourceAddress: string | null;
  rejectedReason: string | null;
  createdAt: string;
  updatedAt: string;
  approvedAt: string | null;
  rejectedAt: string | null;
  customer: SignupCustomerData | null;
  primaryUser: SignupUserData | null;
  accountAccess: SignupAdminAccountAccess | null;
};

export type SignupAdminAccountAccess = {
  customerReference: string | null;
  invitedFromCustomer?: boolean;
  passwordDefined: boolean;
  passwordSetupExpiresAt: string | null;
  adProvisioningStatus: string | null;
  lastPasswordSyncStatus: string | null;
  koxoExportStatus: string | null;
  samAccountName: string | null;
  userPrincipalName: string | null;
};

export type KoxoExportUser = import("@kermaria/shared").KoxoExportUser;

export type KoxoInvalidUser = {
  identifiantUnique: string | null;
  portalUserId: string;
  fields: string[];
};

export type KoxoExportPayload = {
  schemaVersion: number;
  generatedAt: string;
  userCount: number;
  users: KoxoExportUser[];
};

export type KoxoRunSummary = {
  createdAt: string;
  source: string;
  status: string;
  schemaVersion: number | null;
  userCount: number;
  invalidUserCount: number;
  correlationId: string;
  sourceAddress: string | null;
  summaryMessage: string;
  generatedAt: string | null;
};

export type KoxoAdminDashboard = {
  exportableUserCount: number;
  invalidUserCount: number;
  lastApiCallAt: string | null;
  lastRequestedStatus: string | null;
  schemaVersion: number;
  preview: KoxoExportPayload | null;
  validationErrors: KoxoInvalidUser[];
  lastRun: KoxoRunSummary | null;
};

export function getAdminSignups(status?: string) {
  const suffix = status ? `?status=${encodeURIComponent(status)}` : "";
  return getAdminData<SignupAdminSummary[]>(
    `/internal/admin/signups${suffix}`,
    [],
  );
}

export function getAdminSignup(id: string) {
  return getAdminData<SignupAdminDetail | null>(
    `/internal/admin/signups/${encodeURIComponent(id)}`,
    null,
  );
}

export function getAdminKoxoDashboard() {
  return getAdminData<KoxoAdminDashboard | null>(
    "/internal/admin/koxo",
    null,
  );
}

export function getAdminAdStatus() {
  return getAdminData<AdminAdStatus | null>(
    "/internal/admin/ad/status",
    null,
  );
}

export function getAdminCustomerAdLinks(customerReference: string) {
  return getAdminData<CustomerAdLinkSummary[]>(
    `/internal/admin/customers/${encodeURIComponent(customerReference)}/ad-links`,
    [],
  );
}

export function getAdminCustomerAdWorkspace(
  customerReference: string,
  subscriptionId?: string | null,
) {
  const query = subscriptionId
    ? `?subscriptionId=${encodeURIComponent(subscriptionId)}`
    : "";

  return getAdminData<AdminCustomerAdWorkspace>(
    `/internal/admin/customers/${encodeURIComponent(customerReference)}/active-directory${query}`,
    {
      customerReference,
      customerName: customerReference,
      adStatus: null,
      links: [],
      linkedUsers: [],
      subscriptionContext: null,
      subscriptions: [],
      managedGroups: [],
      provisioningStatus: "not_required",
      lastResultCode: null,
      services: [],
      groups: [],
      diagnostics: [],
    },
  );
}


// ---------------------------------------------------------------------------
// Administration du catalogue Billing V2/V2.1
//
// Seule autorite commerciale : services, paliers, versions de prix, formules,
// engagements et rattachements provider. Aucun montant n'est calcule ici — le
// webportal affiche ce que la base porte et renvoie une intention de revision,
// jamais un prix resolu.
// ---------------------------------------------------------------------------

export type BillingV2CatalogStatusValue = "active" | "inactive";

export type BillingV2AdminProviderMapping = {
  id: string;
  servicePriceId: string;
  provider: string;
  environment: string;
  externalProductId: string | null;
  externalPriceId: string | null;
  externalPlanId: string | null;
  status: string;
};

export type BillingV2AdminPrice = {
  id: string;
  serviceId: string;
  tierId: string | null;
  priceCode: string;
  priceVersion: number;
  amountCents: number;
  currency: string;
  billingCadence: string;
  chargeTrigger: string;
  taxRateBasisPoints: number | null;
  validFrom: string;
  validUntil: string | null;
  status: string;
  createdByReference: string | null;
  supersedesPriceId: string | null;
  createdAt: string;
  providerMappings: BillingV2AdminProviderMapping[];
};

export type BillingV2AdminTierAttribute = {
  attributeCode: string;
  valueNumeric: number | null;
  valueText: string | null;
  unit: string | null;
};

export type BillingV2AdminTier = {
  id: string;
  serviceId: string;
  code: string;
  name: string;
  publicLabel: string | null;
  description: string | null;
  numericValue: number | null;
  unit: string | null;
  publicSelectable: boolean;
  status: string;
  displayOrder: number;
  attributes: BillingV2AdminTierAttribute[];
  prices: BillingV2AdminPrice[];
};

export type BillingV2AdminProvisioningRule = {
  id: string;
  serviceId: string;
  tierId: string | null;
  ruleType: string;
  targetType: string;
  targetReference: string;
  scope: string;
  status: string;
  displayOrder: number;
};

export type BillingV2AdminService = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  tierSelectorLabel: string | null;
  category: string | null;
  billingType: string;
  defaultScopeType: string;
  pricingModel: string;
  mandatoryForSubscription: boolean;
  discountEligible: boolean;
  publicVisible: boolean;
  selfServiceOrderable: boolean;
  publicOrderingMode: PublicCommercialOrderingMode;
  configurationPolicy: string;
  directOrderingAvailable: boolean;
  directOrderingDiagnostic: BillingV2AdminDirectOrderingDiagnostic;
  status: string;
  displayOrder: number;
  updatedByReference: string | null;
  tiers: BillingV2AdminTier[];
  flatPrices: BillingV2AdminPrice[];
  provisioningRules: BillingV2AdminProvisioningRule[];
};

export type BillingV2AdminDirectOrderingDiagnostic = {
  eligible: boolean;
  checks: Array<{ code: string; label: string; satisfied: boolean }>;
  tiers: Array<{
    id: string;
    code: string;
    name: string;
    unit: string | null;
    active: boolean;
    publicSelectable: boolean;
    currentInitialPrices: Array<{
      amountCents: number;
      currency: string;
      billingCadence: string;
      chargeTrigger: string;
    }>;
  }>;
  flatInitialPrices: Array<{
    amountCents: number;
    currency: string;
    billingCadence: string;
    chargeTrigger: string;
  }>;
};

export type BillingV2AdminPresetItem = {
  id: string;
  serviceId: string;
  serviceCode: string;
  tierId: string | null;
  tierCode: string | null;
  scopeTemplate: string;
  quantity: number;
  requiredItem: boolean;
  customerEditable: boolean;
  selectedByDefault: boolean;
  minimumQuantity: number;
  maximumQuantity: number;
  displayOrder: number;
};

export type BillingV2AdminPreset = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  status: string;
  isPublic: boolean;
  displayOrder: number;
  items: BillingV2AdminPresetItem[];
};

export type BillingV2AdminCommitmentPaymentOption = {
  id: string;
  paymentMode: string;
  discountBasisPoints: number;
  status: string;
  displayOrder: number;
};

export type BillingV2AdminCommitment = {
  id: string;
  code: string;
  name: string;
  commitmentMonths: number;
  discountBasisPoints: number | null;
  allowMonthlyPayment: boolean;
  allowUpfrontPayment: boolean;
  status: string;
  displayOrder: number;
  paymentOptions: BillingV2AdminCommitmentPaymentOption[];
};

export type BillingV2AdminCatalogSnapshot = {
  source: string;
  editable: boolean;
  currency: string;
  services: BillingV2AdminService[];
  presets: BillingV2AdminPreset[];
  commitments: BillingV2AdminCommitment[];
};

export type BillingV2AdminCatalogProviderCoverage = {
  provider: string;
  environment: string;
  requiresExternalMapping: boolean;
  currentPriceCount: number;
  mappedPriceCount: number;
  unmappedPriceCodes: string[];
};

export type BillingV2AdminCatalogMutationResponse = {
  code: string;
  message: string;
  id: string | null;
  correlation_id: string;
};

const EMPTY_BILLING_V2_ADMIN_CATALOG: BillingV2AdminCatalogSnapshot = {
  source: "unavailable",
  editable: false,
  currency: "EUR",
  services: [],
  presets: [],
  commitments: [],
};

export function getAdminBillingV2Catalog() {
  return getAdminData<BillingV2AdminCatalogSnapshot>(
    "/internal/admin/billing-v2/catalog",
    EMPTY_BILLING_V2_ADMIN_CATALOG,
  );
}

export function getAdminBillingV2CatalogProviders() {
  return getAdminData<BillingV2AdminCatalogProviderCoverage[]>(
    "/internal/admin/billing-v2/catalog/providers",
    [],
  );
}

export function mutateAdminBillingV2Catalog<TPayload>(
  path: string,
  method: "PATCH" | "POST" | "DELETE",
  payload: TPayload | undefined,
  sessionToken: string,
  correlationId?: CorrelationId,
) {
  return mutateInternalAdminData<
    BillingV2AdminCatalogMutationResponse,
    TPayload
  >(
    `/internal/admin/billing-v2/catalog${path}`,
    method,
    payload,
    sessionToken,
    correlationId,
  );
}

export function getAdminPublicPackCatalogContent() {
  return getAdminData<PublicPackCatalogContent>(
    "/internal/admin/public-pack-catalog",
    createDefaultPublicPackCatalogContent(),
  );
}

export function getAdminManagedContentList() {
  return getAdminData<ManagedContentSummary[]>(
    "/internal/admin/content",
    mockManagedContentSummaries,
  );
}

export function getAdminDataRequests() {
  return getAdminData<DataSubjectRequestSummary[]>(
    "/internal/admin/data-requests", []);
}

export function getAdminDataRequestPageLayout() {
  const fallback = widgetPageFallback("admin", "/admin/data-requests",
    ["admin_data_request_intro", "admin_data_request_list"]);
  return getAdminData<SitePageLayout>(
    "/internal/admin/page-layout?area=admin&pageKey=%2Fadmin%2Fdata-requests",
    fallback);
}

export function getAdminHomePageLayout() {
  const pageKey = "/admin";
  const fallback = widgetPageFallback("admin", pageKey,
    ["admin_home_intro", "admin_home_activity", "admin_home_overview",
      "admin_home_integrations", "admin_home_shortcuts", "admin_home_source"]);
  return getAdminData<SitePageLayout>(
    `/internal/admin/page-layout?area=admin&pageKey=${encodeURIComponent(pageKey)}`,
    fallback);
}

export function getAdminCatalogPageLayout() {
  const pageKey = "/admin/catalog";
  const fallback = widgetPageFallback("admin", pageKey,
    ["admin_catalog_intro", "admin_catalog_vitrine", "admin_catalog_editor"]);
  return getAdminData<SitePageLayout>(
    `/internal/admin/page-layout?area=admin&pageKey=${encodeURIComponent(pageKey)}`,
    fallback);
}

export function getAdminDataRequestDetailPageLayout() {
  const pageKey = "/admin/data-requests/[id]";
  const fallback = widgetPageFallback("admin", pageKey,
    ["admin_data_detail_intro", "admin_data_detail_summary",
      "admin_data_detail_messages", "admin_data_detail_reply",
      "admin_data_detail_file"]);
  return getAdminData<SitePageLayout>(
    `/internal/admin/page-layout?area=admin&pageKey=${encodeURIComponent(pageKey)}`,
    fallback);
}

export function getAdminDataRequest(id: string) {
  return getAdminData<DataSubjectRequestDetail | null>(
    `/internal/admin/data-requests/${encodeURIComponent(id)}`, null);
}

export function getAdminEditorialList(query = "") {
  const suffix = query ? `?${query}` : "";
  return getAdminData<EditorialListResponse>(
    `/internal/admin/editorial${suffix}`,
    { items: [], categories: [] },
  );
}

export function getAdminDemoProfiles() {
  return getAdminData<DemoProfileSummary[]>(
    "/internal/admin/demo/profiles",
    [],
  );
}

export function getAdminDemoContentTemplates() {
  return getAdminData<DemoContentTemplateSummary[]>(
    "/internal/admin/demo/content-templates",
    [],
  );
}

export function getAdminDemoAccounts() {
  return getAdminData<DemoAccountSummary[]>(
    "/internal/admin/demo/accounts",
    [],
  );
}

export function getAdminManagedContent(key: ManagedContentKey) {
  return getAdminData<ManagedContentDetail | null>(
    `/internal/admin/content/${encodeURIComponent(key)}`,
    getMockManagedContent(key),
  );
}

export function getAdminEditorialContent(id: string) {
  return getAdminData<EditorialContentDetail | null>(
    `/internal/admin/editorial/${encodeURIComponent(id)}`,
    null,
  );
}

export function getAdminEditorialRevisions(id: string) {
  return getAdminData<EditorialRevisionSummary[]>(
    `/internal/admin/editorial/${encodeURIComponent(id)}/revisions`,
    [],
  );
}

export function getAdminEditorialRevision(revisionId: string) {
  return getAdminData<EditorialRevisionDetail | null>(
    `/internal/admin/editorial/revisions/${encodeURIComponent(revisionId)}`,
    null,
  );
}

export function getAdminClientSolutionPortal() {
  return getAdminData<AdminClientSolutionPortal>(
    "/internal/admin/client-solutions",
    createDefaultAdminClientSolutionPortal(),
  );
}

export function getAdminClientSolution(id: string) {
  return getAdminData<ClientSolution | null>(
    `/internal/admin/client-solutions/${encodeURIComponent(id)}`,
    null,
  );
}

export function getAdminDownloadCategories() {
  return getAdminData<DownloadCategory[]>(
    "/internal/admin/download-categories",
    [],
  );
}

export function getAdminDownloads() {
  return getAdminData<DownloadResource[]>(
    "/internal/admin/downloads",
    [],
  );
}

export function getAdminDownload(id: string) {
  return getAdminData<DownloadResource | null>(
    `/internal/admin/downloads/${encodeURIComponent(id)}`,
    null,
  );
}

export function getAdminSubscriptions() {
  return getAdminData<SubscriptionSummary[]>(
    "/internal/admin/subscriptions",
    [],
  );
}

export function getAdminBillingV2Readiness() {
  return getAdminData<BillingV2AdminReadinessSnapshot | null>(
    "/internal/admin/billing-v2/readiness",
    null,
  );
}

export function getAdminBillingV2Subscriptions() {
  return getAdminData<SubscriptionSummary[]>(
    "/internal/admin/billing-v2/subscriptions",
    [],
  );
}

export function getAdminBillingV2VpsTechnicalReviews() {
  return getAdminData<AdminBillingV2VpsTechnicalReview[]>(
    "/internal/admin/billing-v2/vps/technical-reviews",
    [],
  );
}

export function getBillingV2VpsTechnicalRequestStatus(technicalRequestId: string) {
  return getPortalData<BillingV2VpsTechnicalRequestStatus | null>(
    `/internal/portal/billing-v2/vps/configurations/${encodeURIComponent(technicalRequestId)}`,
    null,
    null,
  );
}

export function getAdminSubscription(id: string) {
  return getAdminData<AdminSubscriptionDetail | null>(
    `/internal/admin/subscriptions/${encodeURIComponent(id)}`,
    null,
  );
}

export function activateAdminCustomerAdService(
  customerReference: string,
  technicalServiceReference: string,
  payload: CustomerAdProvisioningMutationPayload,
  sessionToken: string,
  correlationId = resolveCorrelationId(null),
) {
  return mutateInternalAdminData<
    CustomerAdProvisioningMutationResponse,
    CustomerAdProvisioningMutationPayload
  >(
    `/internal/admin/customers/${encodeURIComponent(customerReference)}/active-directory/services/${encodeURIComponent(technicalServiceReference)}`,
    "POST",
    payload,
    sessionToken,
    correlationId,
  );
}

export function activateAdminCustomerAdGroup(
  customerReference: string,
  groupSamAccountName: string,
  payload: CustomerAdProvisioningMutationPayload,
  sessionToken: string,
  correlationId = resolveCorrelationId(null),
) {
  return mutateInternalAdminData<
    CustomerAdProvisioningMutationResponse,
    CustomerAdProvisioningMutationPayload
  >(
    `/internal/admin/customers/${encodeURIComponent(customerReference)}/active-directory/groups/${encodeURIComponent(groupSamAccountName)}`,
    "POST",
    payload,
    sessionToken,
    correlationId,
  );
}

export function getAdminCommercialDocuments() {
  return getAdminData<AdminCommercialDocumentSummary[]>(
    "/internal/admin/commercial-documents",
    [],
  );
}

export function getAdminCommercialDocument(id: string) {
  return getAdminData<AdminCommercialDocumentDetail | null>(
    `/internal/admin/commercial-documents/${encodeURIComponent(id)}`,
    null,
  );
}

export type BpceIssuedInvoiceInfo = {
  bpceInvoiceId: string;
  fiscalNumber: string | null;
  status: string;
  issueDate: string;
  totalAmountCents: number;
  currency: string;
  pdfAvailable: boolean;
};

export function getAdminCommercialDocumentInvoice(id: string) {
  return getAdminData<BpceIssuedInvoiceInfo | null>(
    `/internal/admin/commercial-documents/${encodeURIComponent(id)}/invoice`,
    null,
  );
}

export type AdminEmailLogEntry = {
  id: string;
  template: string;
  recipient: string;
  subject: string;
  status: string;
  errorMessage: string | null;
  relatedDocumentId: string | null;
  correlationId: string;
  createdAt: string;
  sentAt: string | null;
};

export function getAdminEmailLog(limit = 100) {
  return getAdminData<AdminEmailLogEntry[]>(
    `/internal/admin/email-log?limit=${encodeURIComponent(String(limit))}`,
    [],
  );
}

export function getAdminSupportRequests() {
  return getAdminData<AdminSupportRequestSummary[]>(
    "/internal/admin/support-requests",
    [],
  );
}

export function getAdminSupportRequestsFiltered(query: string) {
  return getAdminData<AdminSupportRequestSummary[]>(
    `/internal/admin/support-requests${query}`,
    [],
  );
}

export function getAdminServiceRequests() {
  return getAdminData<AdminServiceRequestSummary[]>(
    "/internal/admin/service-requests",
    [],
  );
}

export function getAdminServiceRequestsFiltered(query: string) {
  return getAdminData<AdminServiceRequestSummary[]>(
    `/internal/admin/service-requests${query}`,
    [],
  );
}

export function getAdminSupportRequest(id: string) {
  return getAdminData<AdminSupportRequestDetail | null>(
    `/internal/admin/support-requests/${encodeURIComponent(id)}`,
    null,
  );
}

export function getAdminServiceRequest(id: string) {
  return getAdminData<AdminServiceRequestDetail | null>(
    `/internal/admin/service-requests/${encodeURIComponent(id)}`,
    null,
  );
}

export function getAdminSessions() {
  return getAdminData<AdminSessionSummary[]>(
    "/internal/admin/sessions",
    [],
  );
}

export function getAdminAuditLogs() {
  return getAdminData<AdminAuditLogEntry[]>(
    "/internal/admin/audit-logs",
    [],
  );
}

async function requestInternalAuth<T>(
  path: string,
  init: RequestInit,
  correlationId: CorrelationId,
): Promise<T> {
  const internalApiUrl = getInternalApiUrl();

  if (!internalApiUrl) {
    throw new InternalApiError(unavailableError(correlationId), 503);
  }

  let response: Response;

  try {
    response = await fetch(`${internalApiUrl}${path}`, {
      ...init,
      cache: "no-store",
      signal: init.signal ?? AbortSignal.timeout(INTERNAL_API_TIMEOUT_MS),
      headers: {
        Accept: "application/json",
        ...getInternalServiceHeaders(),
        [CORRELATION_HEADER]: correlationId,
        ...init.headers,
      },
    });
  } catch {
    throw new InternalApiError(unavailableError(correlationId), 503);
  }

  if (!response.ok) {
    throw await toInternalApiError(response, correlationId);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return readInternalJson<T>(response, correlationId);
}

async function readInternalJson<T>(
  response: Response,
  correlationId: CorrelationId,
): Promise<T> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw invalidInternalResponse(correlationId);
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw invalidInternalResponse(correlationId);
  }
}

function invalidInternalResponse(correlationId: CorrelationId) {
  return new InternalApiError(
    {
      code: "INVALID_INTERNAL_RESPONSE",
      message: "Le service interne a retourné une réponse inutilisable.",
      correlation_id: correlationId,
    },
    502,
  );
}

export async function checkInternalApiReadiness(
  correlationId: CorrelationId,
) {
  const internalApiUrl = getInternalApiUrl();

  if (!internalApiUrl) {
    return false;
  }

  try {
    const response = await fetch(`${internalApiUrl}/health/ready`, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...getInternalServiceHeaders(),
        [CORRELATION_HEADER]: correlationId,
      },
      signal: AbortSignal.timeout(5000),
    });

    return response.ok;
  } catch {
    return false;
  }
}

export function getInternalApiError(error: unknown) {
  if (error instanceof InternalApiError) {
    const failure = {
      error: error.apiError,
      status: error.status,
    };
    logInternalApiFailure(
      error,
      failure.status,
      failure.error.code,
      failure.error.correlation_id,
    );
    return failure;
  }

  const correlationId = resolveCorrelationId(null);
  const failure = {
    error: unavailableError(correlationId),
    status: 503,
  };
  logInternalApiFailure(
    error,
    failure.status,
    failure.error.code,
    failure.error.correlation_id,
  );

  return failure;
}

export function resolveDataSource(sources: DataSource[]): DataSource {
  if (sources.includes("unavailable")) {
    return "unavailable";
  }

  if (sources.every((source) => source === "api-internal-persistent")) {
    return "api-internal-persistent";
  }

  if (sources.every((source) => source === "api-internal-mock")) {
    return "api-internal-mock";
  }

  return "local-fallback";
}

function logInternalApiFailure(
  error: unknown,
  status: number,
  code: string,
  correlationId: CorrelationId,
) {
  if (
    status < 500
    && code !== "INTERNAL_API_UNAVAILABLE"
    && code !== "INVALID_INTERNAL_RESPONSE"
  ) {
    return;
  }

  logBffFailure({
    category:
      error instanceof InternalApiError
        ? "internal_api_response"
        : "internal_api_transport",
    code,
    correlation_id: correlationId,
    operation: "internal-api.request",
    status,
    surface: "webportal-bff",
  });
}
