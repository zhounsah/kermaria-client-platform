using System.Diagnostics;
using System.Data.Common;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Kermaria.ApiInternal;
using Kermaria.ApiInternal.Contracts;
using Kermaria.ApiInternal.Data.Configuration;
using Kermaria.ApiInternal.Data.Repositories;
using Kermaria.ApiInternal.Services;
using Kermaria.ApiInternal.Services.ActiveDirectory;
using Kermaria.ApiInternal.Services.Email;
using Kermaria.ApiInternal.Services.Provisioning;
using Kermaria.ApiInternal.SmokeTests;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

const string correlationHeader = "X-Correlation-Id";
const string dataSourceHeader = "X-Data-Source";
const string sessionHeader = "X-Portal-Session";
const string serviceAuthHeader = "X-Service-Auth";
const string testCorrelationId = "v0.8-smoke-test";
const string mockEmail = "portal.test@example.invalid";
const string mockPassword = "NOT_A_REAL_PASSWORD_V07";
const string mockAdminEmail = "admin.test@example.invalid";
const string mockAdminPassword = "NOT_A_REAL_ADMIN_PASSWORD_V08";

var dotnetExecutable = "dotnet";
var apiAssembly = string.Empty;
RuntimeConfigurationContracts? runtimeConfiguration = null;

return await RunAsync(args);

async Task<int> RunAsync(string[] arguments)
{
    if (arguments.SequenceEqual(new[] { "--koxo-quality-mariadb" }))
        return await KoxoQualityMariaDbTests.RunAsync();
    if (arguments.SequenceEqual(new[] { "--koxo-export" }))
    {
        await RunKoxoExportServiceTestsAsync();
        Console.WriteLine("KoXo export tests PASS");
        return 0;
    }
    if (arguments.SequenceEqual(new[] { "--verified-settlement-provisioning" }))
    {
        await BillingV2VerifiedSettlementProvisioningTests.RunAsync();
        return 0;
    }
    if (arguments.SequenceEqual(new[] { "--signup-verification-resend" }))
    {
        await VerifySignupVerificationResendAsync();
        return 0;
    }

    if (arguments.Length == 1
        && string.Equals(arguments[0], "--billing-v2-change-integration", StringComparison.Ordinal))
    {
        try { await BillingV2SubscriptionChangeIntegrationTests.RunAsync(); Console.WriteLine("Integration M vers L Billing V2 reussie."); return 0; }
        catch (Exception exception) { Console.Error.WriteLine("Integration M vers L Billing V2 en echec."); Console.Error.WriteLine(exception); return 1; }
    }

    if (arguments.Length == 1
        && string.Equals(arguments[0], "--billing-v2-change-one-time-refusal", StringComparison.Ordinal))
    {
        try { await BillingV2SubscriptionChangeIntegrationTests.RunSubscriptionChangeOneTimeRefusalAsync(); Console.WriteLine("Refus des frais one-time de changement Billing V2 reussi."); return 0; }
        catch (Exception exception) { Console.Error.WriteLine("Refus des frais one-time de changement Billing V2 en echec."); Console.Error.WriteLine(exception); return 1; }
    }

    if (arguments.Length == 1
        && string.Equals(arguments[0], "--billing-v2-downgrade-integration", StringComparison.Ordinal))
    {
        try { await BillingV2SubscriptionChangeIntegrationTests.RunDeferredDowngradeAsync(); Console.WriteLine("Integration L vers S differee Billing V2 reussie."); return 0; }
        catch (Exception exception) { Console.Error.WriteLine("Integration L vers S differee Billing V2 en echec."); Console.Error.WriteLine(exception); return 1; }
    }

    if (arguments.Length == 1
        && string.Equals(arguments[0], "--billing-v2-change-crash-concurrency", StringComparison.Ordinal))
    {
        try { await BillingV2SubscriptionChangeIntegrationTests.RunCrashConcurrencyAsync(); Console.WriteLine("Tests crash et concurrence Billing V2 reussis."); return 0; }
        catch (Exception exception) { Console.Error.WriteLine("Tests crash et concurrence Billing V2 en echec."); Console.Error.WriteLine(exception); return 1; }
    }

    if (arguments.Length == 1
        && string.Equals(arguments[0], "--billing-v2-stripe-indeterminate", StringComparison.Ordinal))
    {
        try { await BillingV2SubscriptionChangeIntegrationTests.RunStripeIndeterminateAsync(); Console.WriteLine("Tests Stripe indetermine Billing V2 reussis."); return 0; }
        catch (Exception exception) { Console.Error.WriteLine("Tests Stripe indetermine Billing V2 en echec."); Console.Error.WriteLine(exception); return 1; }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-pricing",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2PricingTests.RunAsync();
            Console.WriteLine("Tests pricing Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine("Tests pricing Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-public-catalog",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2PublicCatalogTests.RunAsync();
            Console.WriteLine("Tests catalogue public Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests catalogue public Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(arguments[0], "--koxo-namespace", StringComparison.Ordinal))
    {
        try
        {
            KoxoNamespaceTests.Run();
            await RunKoxoNamespaceExportTestsAsync();
            Console.WriteLine("Tests namespace KoXo reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine("Tests namespace KoXo en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(arguments[0], "--billing-v2-cart", StringComparison.Ordinal))
    {
        try
        {
            await BillingV2CartPolicyTests.RunAsync();
            Console.WriteLine("Tests noyau panier Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine("Tests noyau panier Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1 && arguments[0] is "--admin-customer-invitation" or "--admin-customer-invitation-schema")
    {
        await RunAdminCustomerInvitationTestsAsync(arguments[0].EndsWith("-schema", StringComparison.Ordinal));
        Console.WriteLine("Invitation portail : refus, rattachement, mot de passe et accès à la facture vérifiés.");
        return 0;
    }

    if (arguments.Length == 1
        && string.Equals(arguments[0], "--admin-customer-creation", StringComparison.Ordinal))
    {
        try
        {
            await RunAdminCustomerCreationTestsAsync();
            Console.WriteLine("Tests creation manuelle de client admin reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine("Tests creation manuelle de client admin en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(arguments[0], "--billing-v2-cart-schema", StringComparison.Ordinal))
    {
        try
        {
            await BillingV2CartSchemaTests.RunAsync();
            Console.WriteLine("Tests schema Cart Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine("Tests schema Cart Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-provisioning-scope",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2ProvisioningScopeTests.RunAsync();
            Console.WriteLine(
                "Tests isolation par utilisateur du provisioning Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests isolation par utilisateur du provisioning Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-provisioning-semantics",
            StringComparison.Ordinal))
    {
        try
        {
            BillingV2ProvisioningSemanticsTests.Run();
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests semantique des regles de provisioning Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-provisioning-rule-administration",
            StringComparison.Ordinal))
    {
        try
        {
            BillingV2ProvisioningRuleAdministrationTests.Run();
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests administration des regles de provisioning Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(arguments[0], "--billing-v2-managed-memberships", StringComparison.Ordinal))
    {
        try { await BillingV2ManagedMembershipReconciliationTests.RunAsync(); return 0; }
        catch (Exception exception) { Console.Error.WriteLine(exception); return 1; }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-provisioning-readiness-review",
            StringComparison.Ordinal))
    {
        try
        {
            BillingV2ProvisioningReadinessReviewTests.Run();
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests preview/review de readiness Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-koxo-storage-target",
            StringComparison.Ordinal))
    {
        try
        {
            BillingV2KoxoStorageTargetTests.Run();
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests cibles de stockage KoXo Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-koxo-storage-resolution",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2KoxoStorageResolutionServiceTests.RunAsync();
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests alimentation des cibles de stockage KoXo Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-koxo-storage-provider",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2KoxoStorageProviderTests.RunAsync();
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests provider de stockage KoXo Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-additional-user-identity",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2AdditionalUserIdentityTests.RunAsync();
            Console.WriteLine(
                "Tests cycle de vie des utilisateurs additionnels Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests cycle de vie des utilisateurs additionnels Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    // Volontairement hors de la suite par defaut : elle exige une MariaDB
    // JETABLE portant les migrations 001 a 065. Sans base, elle echoue en le
    // disant plutot que de simuler un succes.
    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-additional-user-identity-schema",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2AdditionalUserIdentitySchemaTests.RunAsync();
            Console.WriteLine(
                "Tests schema du cycle de vie des utilisateurs additionnels "
                + "Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests schema du cycle de vie des utilisateurs additionnels "
                + "Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    // Amorcage de l'identite AD du compte principal (signup standard, Cart,
    // VPS), en persistance mock.
    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--primary-identity-bootstrap",
            StringComparison.Ordinal))
    {
        try
        {
            await PrimaryIdentityBootstrapTests.RunAsync();
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests amorcage identite AD du compte principal en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    // Exige une MariaDB JETABLE portant les migrations 001 a 096 : la regle
    // d'export reelle et les contraintes de la migration 096.
    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--primary-identity-bootstrap-schema",
            StringComparison.Ordinal))
    {
        try
        {
            await PrimaryIdentityBootstrapSchemaTests.RunAsync();
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests schema amorcage identite AD du compte principal en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-new-subscription",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2NewSubscriptionTests.RunAsync();
            Console.WriteLine("Tests nouveaux abonnements Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests nouveaux abonnements Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-hardening",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2HardeningTests.RunAsync();
            Console.WriteLine("Tests hardening Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine("Tests hardening Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--commercial-document-stripe-payment",
            StringComparison.Ordinal))
    {
        try
        {
            await CommercialDocumentStripePaymentTests.RunAsync();
            Console.WriteLine(
                "Tests reglement Stripe des documents commerciaux reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests reglement Stripe des documents commerciaux en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-renewal",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2RenewalTests.RunAsync();
            Console.WriteLine("Tests renouvellement Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests renouvellement Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-cancellation",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2CancellationTests.RunAsync();
            Console.WriteLine("Tests resiliation Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine("Tests resiliation Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-stripe-rail",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2StripeRailTests.RunAsync();
            Console.WriteLine("Tests rail Stripe Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine("Tests rail Stripe Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-financial-core",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2FinancialCoreTests.RunAsync();
            Console.WriteLine("Tests coeur financier Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests coeur financier Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-refund",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2RefundTests.RunAsync();
            Console.WriteLine("Tests remboursement Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine("Tests remboursement Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    // Exige une MariaDB JETABLE via BILLING_V2_TEST_MARIADB_CONNECTION.
    // Volontairement hors de la suite par defaut : sans base, la suite echoue
    // explicitement au lieu de passer en silence.
    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-financial-core-schema",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2FinancialCoreSchemaTests.RunAsync();
            Console.WriteLine(
                "Tests schema coeur financier Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests schema coeur financier Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    // Exige elle aussi une MariaDB JETABLE portant les migrations 001 a 063.
    // Couvre les quatre correctifs issus de la validation reelle : catalogue
    // sans palier, ancre d'idempotence, bornes du contrat comptant et fin de
    // terme.
    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--billing-v2-native-checkout-schema",
            StringComparison.Ordinal))
    {
        try
        {
            await BillingV2NativeCheckoutSchemaTests.RunAsync();
            Console.WriteLine(
                "Tests schema checkout natif Billing V2 reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests schema checkout natif Billing V2 en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    // Regles d'adoption d'une identite AD, sur persistance mock : qui a le
    // droit de reprendre un objet annuaire deja connu.
    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--ad-link-adoption",
            StringComparison.Ordinal))
    {
        try
        {
            await ActiveDirectoryLinkAdoptionTests.RunAsync();
            Console.WriteLine(
                "Tests regles d'adoption des liens Active Directory reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests regles d'adoption des liens Active Directory en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    // Exige elle aussi une MariaDB JETABLE. Le defaut couvert est l'omission
    // d'une colonne dans un UPDATE : la persistance mock reecrit
    // l'enregistrement entier, donc cette classe de bug lui est invisible.
    if (arguments.Length == 1
        && string.Equals(
            arguments[0],
            "--ad-link-repository-schema",
            StringComparison.Ordinal))
    {
        try
        {
            await ActiveDirectoryLinkRepositorySchemaTests.RunAsync();
            Console.WriteLine(
                "Tests adoption des liens Active Directory reussis.");
            return 0;
        }
        catch (Exception exception)
        {
            Console.Error.WriteLine(
                "Tests adoption des liens Active Directory en echec.");
            Console.Error.WriteLine(exception.ToString());
            return 1;
        }
    }

    if (arguments.Length is < 1 or > 2)
    {
        Console.Error.WriteLine(
            "Usage: smoke-tests [dotnet-executable] <api-internal-dll>");
        return 2;
    }

    dotnetExecutable = arguments.Length == 2
        ? Path.GetFullPath(arguments[0])
        : "dotnet";
    var sourceApiAssembly = Path.GetFullPath(arguments[^1]);

    if ((arguments.Length == 2 && !File.Exists(dotnetExecutable))
        || !File.Exists(sourceApiAssembly))
    {
        Console.Error.WriteLine(
            "Le runtime .NET ou l'assembly API est introuvable.");
        return 2;
    }

    using var apiRuntime = SmokeTestRuntimeHelpers.CreateIsolatedApiRuntime(
        sourceApiAssembly);
    apiAssembly = apiRuntime.AssemblyPath;
    runtimeConfiguration =
        SmokeTestRuntimeHelpers.LoadRuntimeConfigurationContracts(apiAssembly);

    try
    {
        VerifyIdentifierMapping();
        VerifyBackupProtectionService();
        VerifyActiveDirectoryPathScope();
        VerifyChildProcessEnvironmentGuardrails();
        await VerifySignupStoresPriceFreeBillingV2SelectionAsync();
        await VerifySignupGuardrailsAsync();
        await VerifyDataSubjectRequestsAsync();
        await VerifySitePageBuilderAsync();
        await VerifySignupVerificationResendAsync();
        await VerifyFiscalPolicyAsync();
        await BillingV2VerifiedSettlementProvisioningTests.RunAsync();
        await VerifyDemoContentTemplatesAsync();
        await VerifyIntegrationsOverviewAsync();
        await VerifyRuntimeOverviewAsync();
        await VerifySettingsAuditAsync();
        await VerifyDirectoryOverviewAsync();
        await VerifyConfigurationAtomicityAsync();
        await VerifyDirectoryAuthorityEnforcementAsync();
        await VerifyPasswordHandoffAtomicityAsync();
        await VerifySignupPasswordHandoffAsync();
        await VerifyFiscalVersionMonotonicityAsync();
        VerifyBillingV2FeatureFlagRegistry();
        await VerifyCommunicationTemplatesAsync();
        await VerifyDiagnosticConfigurationAsync();
        await VerifyPublicPreDiagnosticAsync();
        await RunMockTestsAsync();
        await RunMockActiveDirectoryModeTestsAsync();
        await RunMockBpceIssuingTestsAsync();
        await RunReadOnlyActiveDirectoryModeTestsAsync();
        await RunUnavailableReadinessTestAsync();
        await RunProductionConfigurationValidationTestsAsync();
        await RunServiceAuthenticationGuardTestsAsync();
        await RunDeploymentEnvironmentGuardTestsAsync();
        await RunKoxoExportHttpTestsAsync();
        await RunKoxoExportServiceTestsAsync();
        KoxoNamespaceTests.Run();
        await RunKoxoNamespaceExportTestsAsync();
        await RunKoxoPendingPasswordTestsAsync();
        await RunKoxoSyncWebhookTriggerServiceTestsAsync();
        await RunSignupKoxoWebhookTriggerTestsAsync();
        await RunDisabledAccountTestAsync();
        await RunExpiredSessionTestAsync();
        await RunLockoutResetTestAsync();

        if (IsMariaDbTestRequested())
        {
            await RunMariaDbReadTestsAsync();
        }

        Console.WriteLine("Smoke tests API-INTERNAL V0.20 reussis.");
        return 0;
    }
    catch (Exception exception)
    {
        Console.Error.WriteLine("Smoke tests API-INTERNAL V0.20 en echec.");
        Console.Error.WriteLine(exception.ToString());
        return 1;
    }
}

void VerifyActiveDirectoryPathScope()
{
    var scopeType = Assembly.LoadFrom(apiAssembly).GetType(
        "Kermaria.ApiInternal.Services.ActiveDirectory.ActiveDirectoryPathScope")
        ?? throw new InvalidOperationException(
            "Le type ActiveDirectoryPathScope est introuvable.");
    var scope = Activator.CreateInstance(
            scopeType,
            "OU=Clients,DC=clients,DC=home,DC=bzh")
        ?? throw new InvalidOperationException(
            "Le scope Active Directory ne peut pas etre instancie.");
    var extractCustomerReference = scopeType.GetMethod(
            "ExtractCustomerReference")
        ?? throw new InvalidOperationException(
            "La methode ExtractCustomerReference est introuvable.");

    var userCustomerReference = extractCustomerReference.Invoke(
        scope,
        ["CN=test2,OU=Users,OU=CLI-DEMO-0060,OU=Clients,DC=clients,DC=home,DC=bzh"]) as string;
    var groupCustomerReference = extractCustomerReference.Invoke(
        scope,
        ["CN=testgroupe1,OU=Groups,OU=CLI-DEMO-0060,OU=Clients,DC=clients,DC=home,DC=bzh"]) as string;
    var disabledCustomerReference = extractCustomerReference.Invoke(
        scope,
        ["CN=test3,OU=Disabled,OU=CLI-DEMO-0060,OU=Clients,DC=clients,DC=home,DC=bzh"]) as string;

    Ensure(
        string.Equals(
            userCustomerReference,
            "CLI-DEMO-0060",
            StringComparison.Ordinal)
        && string.Equals(
            groupCustomerReference,
            "CLI-DEMO-0060",
            StringComparison.Ordinal)
        && string.Equals(
            disabledCustomerReference,
            "CLI-DEMO-0060",
            StringComparison.Ordinal),
        "Le scope AD doit extraire la reference client reelle directement sous OU=Clients.");
}

void VerifyBackupProtectionService()
{
    var service = new BackupProtectionService();
    var now = new DateTime(2026, 8, 8, 10, 0, 0, DateTimeKind.Utc);

    Ensure(
        service.ComputeProtectionStatus(
            now,
            now.AddHours(-2),
            "success",
            now.AddMinutes(-10),
            1440,
            2160,
            180) == BackupProtectionStatuses.Protected,
        "Une sauvegarde reussie recente doit etre protegee.");
    Ensure(
        service.ComputeProtectionStatus(
            now,
            now.AddHours(-2),
            "warning",
            now.AddMinutes(-10),
            1440,
            2160,
            180) == BackupProtectionStatuses.Warning,
        "Un dernier job en Warning doit afficher Attention.");
    Ensure(
        service.ComputeProtectionStatus(
            now,
            now.AddHours(-40),
            "success",
            now.AddMinutes(-10),
            1440,
            2160,
            180) == BackupProtectionStatuses.Critical,
        "Une derniere reussite trop ancienne doit etre critique.");
    Ensure(
        service.ComputeProtectionStatus(
            now,
            null,
            "unknown",
            now.AddMinutes(-10),
            1440,
            2160,
            180) == BackupProtectionStatuses.Unknown,
        "Des donnees Veeam manquantes doivent rester inconnues.");
    Ensure(
        service.ComputeProtectionStatus(
            now,
            now.AddHours(-2),
            "success",
            now.AddHours(-4),
            1440,
            2160,
            180) == BackupProtectionStatuses.Unknown,
        "Un collecteur silencieux ne doit pas laisser un etat protege.");
    Ensure(
        BackupProtectionService.SanitizePublicMessage(
            @"\\192.168.100.201\KoXoDATA$ repository01")
        .Contains("avertissement technique", StringComparison.Ordinal),
        "Les messages publics doivent masquer les details techniques Veeam.");
}

async Task VerifySignupVerificationResendAsync()
{
    var authStore = CreateMockAuthenticationStore();
    var signupStore = new MockSignupStore();
    var disabledAdConfiguration = CreateDisabledAdConfiguration();
    var adMembershipStore = new MockAdGroupMembershipStore();
    var emails = new TestEmailDispatchService();
    var repository = new MockSignupRepository(signupStore, authStore);
    var signupService = new SignupService(
        repository,
        emails,
        new PortalPasswordService(),
        NewAuthenticationService(authStore, NewApplicationSettingsService()),
        new MockActiveDirectoryService(disabledAdConfiguration, adMembershipStore),
        new MockActiveDirectoryLinkRepository(),
        new MockAdGroupProvisioner(adMembershipStore),
        NewPendingPasswordStore(),
        new RecordingKoxoSyncWebhookTriggerService(),
        new SignupRuntimeConfiguration(true, 3, 10, 24, 24, false),
        NewApplicationSettingsService(),
        CreateMockEmailConfiguration(),
        disabledAdConfiguration,
        LoggerFactory.Create(_ => { }).CreateLogger<SignupService>());


    const string id = "verification-resend-test";
    const string oldToken = "fictional-old-verification-token";
    string Hash(string value) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(value))).ToLowerInvariant();
    var row = new MockSignupRow
    {
        Id = id, Status = "email_pending", CompanyName = "Test", ContactName = "Test User",
        Email = "resend@example.invalid",
        Customer = new SignupCustomerData("individual", "Test", "resend@example.invalid", null, "1 rue Test", null, "35580", "Guichen", "FR"),
        PrimaryUser = new SignupUserData("monsieur", "Test", "User", "1990-01-15", null, "Test User", "resend@example.invalid", null, true),
        VerificationTokenHash = Hash(oldToken), VerificationTokenExpiresAtUtc = DateTime.UtcNow.AddHours(1),
        CreatedAtUtc = DateTime.UtcNow.AddMinutes(-5), UpdatedAtUtc = DateTime.UtcNow.AddMinutes(-5)
    };
    signupStore.Rows[id] = row;
    Ensure(!(await signupService.ResendVerificationEmailAsync("missing", "test", CancellationToken.None)).Succeeded, "Missing signup must refuse resend.");
    var result = await signupService.ResendVerificationEmailAsync(id, "test", CancellationToken.None);
    Ensure(result.Succeeded && emails.VerificationUrls.Count == 1, "Pending signup must send one replacement link.");
    Ensure(row.Status == "email_pending" && row.ApprovedUserId is null, "Resend must not approve or create an identity.");
    Ensure(!(await signupService.ResendVerificationEmailAsync(id, "test", CancellationToken.None)).Succeeded && emails.VerificationUrls.Count == 1, "Immediate retry must not rotate or send.");
    Ensure(!(await signupService.VerifyEmailAsync(oldToken, CancellationToken.None)).Succeeded, "Previous link must be invalid.");
    Ensure(!await repository.MarkEmailVerifiedAsync(id, CancellationToken.None, Hash(oldToken)), "A stale pre-rotation verification read must not confirm the signup.");
    var newToken = Uri.UnescapeDataString(new Uri(emails.VerificationUrls[0]).Query.Split("token=", 2)[1].Split('&')[0]);
    Ensure((await signupService.VerifyEmailAsync(newToken, CancellationToken.None)).Succeeded, "Replacement link must confirm the pending signup.");
    Ensure(!(await signupService.ResendVerificationEmailAsync(id, "test", CancellationToken.None)).Succeeded, "Verified signup must refuse resend.");
    row.Status = "email_pending"; row.EmailVerifiedAtUtc = null; row.UpdatedAtUtc = DateTime.UtcNow.AddMinutes(-5);
    emails.VerificationDeliverySucceeds = false;
    Ensure(!(await signupService.ResendVerificationEmailAsync(id, "test", CancellationToken.None)).Succeeded && row.Status == "email_pending", "Delivery failure must not report success or verify the signup.");
    row.UpdatedAtUtc = DateTime.UtcNow.AddMinutes(-5); emails.VerificationDeliverySucceeds = true;
    var concurrent = await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => Task.Run(() => signupService.ResendVerificationEmailAsync(id, "test", CancellationToken.None))));
    Ensure(concurrent.Count(r => r.Succeeded) == 1, "Concurrent resends must elect one sender.");
    Console.WriteLine("Signup verification resend tests passed.");
}

async Task VerifySignupStoresPriceFreeBillingV2SelectionAsync()
{
    // Le configurateur legacy calculait un prix au signup, ce qui obligeait a
    // verifier que le montant venu du navigateur etait bien ignore. Billing V2
    // rend l'invariant structurel : la selection ne transporte que des codes
    // catalogue, et le montant est etabli plus tard par le pricing engine.
    // Ce test garde les deux moities de cet invariant.
    var amountLikeProperty = typeof(BillingV2PublicSelection)
        .GetProperties()
        .FirstOrDefault(property =>
            property.Name.Contains("Cents", StringComparison.OrdinalIgnoreCase)
            || property.Name.Contains("Price", StringComparison.OrdinalIgnoreCase)
            || property.Name.Contains("Amount", StringComparison.OrdinalIgnoreCase));
    Ensure(
        amountLikeProperty is null,
        "La selection publique Billing V2 ne doit porter aucun montant : "
        + "le navigateur ne peut pas devenir une autorite tarifaire "
        + $"(propriete fautive : {amountLikeProperty?.Name}).");

    var authStore = CreateMockAuthenticationStore();
    var signupStore = new MockSignupStore();
    var disabledAdConfiguration = CreateDisabledAdConfiguration();
    var adMembershipStore = new MockAdGroupMembershipStore();
    var signupService = new SignupService(
        new MockSignupRepository(signupStore, authStore),
        new TestEmailDispatchService(),
        new PortalPasswordService(),
        NewAuthenticationService(authStore, NewApplicationSettingsService()),
        new MockActiveDirectoryService(disabledAdConfiguration, adMembershipStore),
        new MockActiveDirectoryLinkRepository(),
        new MockAdGroupProvisioner(adMembershipStore),
        NewPendingPasswordStore(),
        new RecordingKoxoSyncWebhookTriggerService(),
        new SignupRuntimeConfiguration(true, 3, 10, 24, 24, false),
        NewApplicationSettingsService(),
        CreateMockEmailConfiguration(),
        disabledAdConfiguration,
        LoggerFactory.Create(_ => { }).CreateLogger<SignupService>());

    var selectionInput = new BillingV2PublicSelectionInput
    {
        PresetCode = "pack-dossier-securise",
        PaymentMode = BillingV2PaymentModes.Monthly,
        StoragePersonalTierCode = "STORAGE-PERSONAL-8",
        BackupPersonal = true,
        AdditionalUsers = 0
    };

    var result = await signupService.SubmitAsync(
        new SignupSubmitPayload(
            "Societe Selection",
            "Alice Martin",
            "billing-v2-selection@example.invalid",
            "0102030405",
            "Test de selection Billing V2.",
            new SignupCustomerData(
                "professional",
                "Societe Selection",
                "billing-selection@example.invalid",
                "0102030405",
                "1 rue du Test",
                null,
                "75001",
                "Paris",
                "FR"),
            new SignupUserData(
                "madame",
                "Alice",
                "Martin",
                "1990-01-02",
                null,
                "Alice Martin",
                "billing-v2-selection@example.invalid",
                "0102030405",
                true),
            "127.0.0.1",
            "api-smoke-test",
            selectionInput),
        "billing-v2-selection-test",
        CancellationToken.None);

    Ensure(
        result.Succeeded,
        "Le signup portant une selection Billing V2 valide doit etre accepte.");

    var storedSignup = signupStore.Rows.Values.Single();
    var storedSelection = storedSignup.BillingV2Selection;
    Ensure(
        storedSelection is not null
        && storedSelection.PresetCode == "pack-dossier-securise"
        && storedSelection.StoragePersonalTierCode == "STORAGE-PERSONAL-8"
        && storedSelection.BackupPersonal
        && storedSelection.PaymentMode == BillingV2PaymentModes.Monthly,
        "Le signup doit conserver la selection Billing V2 telle qu'elle a ete faite.");

    // Une formule sans engagement explicite retombe sur FLEX cote serveur :
    // le navigateur ne choisit pas non plus la remise d'engagement.
    Ensure(
        storedSelection?.CommitmentCode == "FLEX",
        "Une formule sans engagement explicite doit etre normalisee en FLEX par le serveur.");
}

async Task RunMockTestsAsync()
{
    var mockBaseUrl = SmokeTestRuntimeHelpers.CreateLoopbackBaseUrl();
    using var api = StartApi(
        mockBaseUrl,
        startInfo =>
        {
            startInfo.Environment["ASPNETCORE_ENVIRONMENT"] = "Development";
            startInfo.Environment["DOTNET_ENVIRONMENT"] = "Development";
            startInfo.Environment["AD_INTEGRATION_MODE"] = "disabled";
            startInfo.Environment["DEMO_PORTAL_EMAIL"] = mockEmail;
            startInfo.Environment["DEMO_PORTAL_PASSWORD"] = mockPassword;
            startInfo.Environment["DEMO_PORTAL_STATUS"] = "active";
            startInfo.Environment["DEMO_INTERNAL_ADMIN_EMAIL"] =
                mockAdminEmail;
            startInfo.Environment["DEMO_INTERNAL_ADMIN_PASSWORD"] =
                mockAdminPassword;
            startInfo.Environment["SESSION_DURATION_MINUTES"] = "60";
            startInfo.Environment["LOGIN_MAX_FAILURES"] = "5";
            startInfo.Environment["LOGIN_LOCKOUT_MINUTES"] = "10";
            foreach (var variable in new[]
            {
                "SQL_PROVIDER",
                "SQL_HOST",
                "SQL_PORT",
                "SQL_DATABASE",
                "SQL_USERNAME",
                "SQL_PASSWORD"
            })
            {
                startInfo.Environment.Remove(variable);
            }
        });
    using var handler = new HttpClientHandler { UseProxy = false };
    using var client = new HttpClient(handler);

    try
    {
        using var healthResponse = await WaitForHealthAsync(
            client,
            api.Process,
            mockBaseUrl,
            api.Logs);

        Ensure(
            healthResponse.IsSuccessStatusCode,
            "Le health check de l'API n'a pas répondu avec succès.");
        Ensure(
            healthResponse.Headers.Contains(correlationHeader),
            "Le health check ne génère pas de X-Correlation-Id.");

        using var liveResponse = await client.GetAsync(
            $"{mockBaseUrl}/health/live");
        using var livePayload = JsonDocument.Parse(
            await liveResponse.Content.ReadAsStringAsync());
        Ensure(
            liveResponse.StatusCode == HttpStatusCode.OK
            && livePayload.RootElement.GetProperty("status").GetString()
                == "healthy"
            && livePayload.RootElement.GetProperty("check").GetString()
                == "live",
            "Le health check live mock est invalide.");

        using var readyResponse = await client.GetAsync(
            $"{mockBaseUrl}/health/ready");
        var readyBody = await readyResponse.Content.ReadAsStringAsync();
        using var readyPayload = JsonDocument.Parse(readyBody);
        Ensure(
            readyResponse.StatusCode == HttpStatusCode.OK
            && readyPayload.RootElement.GetProperty("checks")
                .GetProperty("mariadb").GetString() == "not_configured"
            && readyPayload.RootElement.GetProperty("checks")
                .GetProperty("ad").GetString() == "disabled",
            "Le health check ready mock est invalide.");
        Ensure(
            !readyBody.Contains(mockPassword, StringComparison.Ordinal)
            && !readyBody.Contains(
                mockAdminPassword,
                StringComparison.Ordinal),
            "Le health check ready ne doit contenir aucun secret.");

        using var readyAliasResponse = await client.GetAsync(
            $"{mockBaseUrl}/ready");
        using var readyAliasPayload = JsonDocument.Parse(
            await readyAliasResponse.Content.ReadAsStringAsync());
        Ensure(
            readyAliasResponse.StatusCode == HttpStatusCode.OK
            && readyAliasPayload.RootElement.GetProperty("check").GetString()
                == "ready",
            "L'alias /ready mock est invalide.");

        using var unauthenticatedResponse = await client.GetAsync(
            $"{mockBaseUrl}/internal/portal/services");
        Ensure(
            unauthenticatedResponse.StatusCode == HttpStatusCode.Unauthorized,
            "Une lecture portail sans session devait être refusée.");

        using var unauthenticatedAdminResponse = await client.GetAsync(
            $"{mockBaseUrl}/internal/admin/overview");
        Ensure(
            unauthenticatedAdminResponse.StatusCode
                == HttpStatusCode.Unauthorized,
            "Une lecture admin sans session devait être refusée.");

        using var invalidSessionRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/auth/session",
            "invalid-session-token");
        using var invalidSessionResponse = await client.SendAsync(
            invalidSessionRequest);
        Ensure(
            invalidSessionResponse.StatusCode == HttpStatusCode.Unauthorized,
            "Une session inconnue devait être refusée.");

        const string invalidLoginPassword =
            "NOT_A_REAL_INVALID_PASSWORD_SENTINEL";
        using var invalidLoginRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/auth/sessions")
        {
            Content = JsonContent.Create(new
            {
                email = mockEmail,
                password = invalidLoginPassword
            })
        };
        using var invalidLoginResponse = await client.SendAsync(
            invalidLoginRequest);
        using var invalidLoginPayload = JsonDocument.Parse(
            await invalidLoginResponse.Content.ReadAsStringAsync());
        Ensure(
            invalidLoginResponse.StatusCode == HttpStatusCode.Unauthorized,
            "Un login invalide devait retourner HTTP 401.");
        Ensure(
            invalidLoginPayload.RootElement.GetProperty("code").GetString()
                == "INVALID_CREDENTIALS",
            "Le login invalide ne retourne pas un message générique.");

        using var loginRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/auth/sessions")
        {
            Content = JsonContent.Create(new
            {
                email = mockEmail,
                password = mockPassword
            })
        };
        loginRequest.Headers.Add(correlationHeader, testCorrelationId);
        using var loginResponse = await client.SendAsync(loginRequest);
        using var loginPayload = JsonDocument.Parse(
            await loginResponse.Content.ReadAsStringAsync());
        Ensure(
            loginResponse.StatusCode == HttpStatusCode.OK,
            "Le login mock valide devait retourner HTTP 200.");
        var sessionToken = loginPayload.RootElement
            .GetProperty("sessionToken")
            .GetString();
        Ensure(
            !string.IsNullOrWhiteSpace(sessionToken),
            "Le login mock ne retourne pas de token interne.");

        using var sessionRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/auth/session",
            sessionToken!);
        using var sessionResponse = await client.SendAsync(sessionRequest);
        using var sessionPayload = JsonDocument.Parse(
            await sessionResponse.Content.ReadAsStringAsync());
        Ensure(
            sessionResponse.StatusCode == HttpStatusCode.OK,
            "La session créée ne peut pas être relue.");
        Ensure(
            sessionPayload.RootElement
                .GetProperty("user")
                .GetProperty("customerReference")
                .GetString() == MockCustomerReference(),
            "La session ne contient pas la référence client attendue.");
        Ensure(
            sessionPayload.RootElement
                .GetProperty("user")
                .GetProperty("role")
                .GetString() == "client_user",
            "La session client ne contient pas le rôle attendu.");

        using var clientAdminRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/overview",
            sessionToken!);
        using var clientAdminResponse = await client.SendAsync(
            clientAdminRequest);
        Ensure(
            clientAdminResponse.StatusCode == HttpStatusCode.Forbidden,
            "Un client_user ne doit pas accéder aux routes admin.");

        using var adminLoginResponse = await client.PostAsJsonAsync(
            $"{mockBaseUrl}/internal/auth/sessions",
            new
            {
                email = mockAdminEmail,
                password = mockAdminPassword
            });
        using var adminLoginPayload = JsonDocument.Parse(
            await adminLoginResponse.Content.ReadAsStringAsync());
        Ensure(
            adminLoginResponse.StatusCode == HttpStatusCode.OK,
            "Le login internal_admin mock devait réussir.");
        Ensure(
            adminLoginPayload.RootElement
                .GetProperty("user")
                .GetProperty("role")
                .GetString() == "internal_admin",
            "Le compte admin ne retourne pas le rôle attendu.");
        Ensure(
            adminLoginPayload.RootElement
                .GetProperty("user")
                .GetProperty("customerReference")
                .ValueKind == JsonValueKind.Null,
            "Une session admin ne doit pas exposer de référence client.");
        var adminSessionToken = adminLoginPayload.RootElement
            .GetProperty("sessionToken")
            .GetString()
            ?? throw new InvalidOperationException(
                "Le login admin ne retourne aucun token interne.");

        await VerifyDownloadsAsync(
            client,
            mockBaseUrl,
            sessionToken!,
            adminSessionToken);

        foreach (var endpoint in new[]
        {
            "/internal/admin/overview",
            "/internal/admin/activity",
            "/internal/admin/customers",
            $"/internal/admin/customers/{MockCustomerReference()}",
            "/internal/admin/support-requests",
            "/internal/admin/service-requests",
            "/internal/admin/sessions",
            "/internal/admin/audit-logs"
        })
        {
            using var adminRequest = CreateSessionRequest(
                HttpMethod.Get,
                $"{mockBaseUrl}{endpoint}",
                adminSessionToken);
            using var adminResponse = await client.SendAsync(adminRequest);
            var adminResponseText =
                await adminResponse.Content.ReadAsStringAsync();
            Ensure(
                adminResponse.StatusCode == HttpStatusCode.OK,
                $"La route admin {endpoint} devait répondre HTTP 200.");
            Ensure(
                !adminResponseText.Contains(
                    "sessionToken",
                    StringComparison.OrdinalIgnoreCase)
                && !adminResponseText.Contains(
                    "passwordHash",
                    StringComparison.OrdinalIgnoreCase),
                $"La route admin {endpoint} expose une donnée d'authentification.");
        }

        using var adminCustomerDetailRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/customers/{MockCustomerReference()}",
            adminSessionToken);
        using var adminCustomerDetailResponse = await client.SendAsync(
            adminCustomerDetailRequest);
        var adminCustomerDetailText =
            await adminCustomerDetailResponse.Content.ReadAsStringAsync();
        Ensure(
            adminCustomerDetailResponse.StatusCode == HttpStatusCode.OK,
            "La fiche client admin mock devait répondre HTTP 200.");
        Ensure(
            adminCustomerDetailText.Contains(
                "commercialDocuments",
                StringComparison.Ordinal)
            && adminCustomerDetailText.Contains(
                "recentAuditLogs",
                StringComparison.Ordinal),
            "La fiche client admin mock ne contient pas les sections attendues.");

        using var adminSupportListRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/support-requests",
            adminSessionToken);
        using var adminSupportListResponse = await client.SendAsync(
            adminSupportListRequest);
        using var adminSupportListPayload = JsonDocument.Parse(
            await adminSupportListResponse.Content.ReadAsStringAsync());
        var workflowSupportId = adminSupportListPayload.RootElement[0]
            .GetProperty("id")
            .GetString()
            ?? throw new InvalidOperationException(
                "Le workflow support mock ne retourne aucun identifiant.");

        using var supportStatusRequest = CreateSessionRequest(
            HttpMethod.Patch,
            $"{mockBaseUrl}/internal/admin/support-requests/{workflowSupportId}/status",
            adminSessionToken);
        supportStatusRequest.Content = JsonContent.Create(
            new { status = "waiting_for_customer" });
        using var supportStatusResponse = await client.SendAsync(
            supportStatusRequest);
        using var supportStatusPayload = JsonDocument.Parse(
            await supportStatusResponse.Content.ReadAsStringAsync());
        Ensure(
            supportStatusResponse.StatusCode == HttpStatusCode.OK
            && supportStatusPayload.RootElement
                .GetProperty("changed")
                .GetBoolean(),
            "Un admin doit pouvoir changer le statut support.");

        using var supportNoOpRequest = CreateSessionRequest(
            HttpMethod.Patch,
            $"{mockBaseUrl}/internal/admin/support-requests/{workflowSupportId}/status",
            adminSessionToken);
        supportNoOpRequest.Content = JsonContent.Create(
            new { status = "waiting_for_customer" });
        using var supportNoOpResponse = await client.SendAsync(
            supportNoOpRequest);
        using var supportNoOpPayload = JsonDocument.Parse(
            await supportNoOpResponse.Content.ReadAsStringAsync());
        Ensure(
            !supportNoOpPayload.RootElement.GetProperty("changed").GetBoolean(),
            "Un statut identique doit être traité comme un no-op.");

        using var invalidStatusRequest = CreateSessionRequest(
            HttpMethod.Patch,
            $"{mockBaseUrl}/internal/admin/support-requests/{workflowSupportId}/status",
            adminSessionToken);
        invalidStatusRequest.Content = JsonContent.Create(
            new { status = "provisioned" });
        using var invalidStatusResponse = await client.SendAsync(
            invalidStatusRequest);
        Ensure(
            invalidStatusResponse.StatusCode == HttpStatusCode.BadRequest,
            "Un statut support invalide devait être refusé.");

        using var clientStatusRequest = CreateSessionRequest(
            HttpMethod.Patch,
            $"{mockBaseUrl}/internal/admin/support-requests/{workflowSupportId}/status",
            sessionToken!);
        clientStatusRequest.Content = JsonContent.Create(
            new { status = "resolved" });
        using var clientStatusResponse = await client.SendAsync(
            clientStatusRequest);
        Ensure(
            clientStatusResponse.StatusCode == HttpStatusCode.Forbidden,
            "Un client ne doit pas modifier le statut d'une demande.");

        foreach (var invalidText in new[] { "", new string('x', 2001) })
        {
            using var invalidNoteRequest = CreateSessionRequest(
                HttpMethod.Post,
                $"{mockBaseUrl}/internal/admin/support-requests/{workflowSupportId}/notes",
                adminSessionToken);
            invalidNoteRequest.Content = JsonContent.Create(
                new { text = invalidText });
            using var invalidNoteResponse = await client.SendAsync(
                invalidNoteRequest);
            Ensure(
                invalidNoteResponse.StatusCode == HttpStatusCode.BadRequest,
                "Une note interne vide ou trop longue devait être refusée.");
        }

        const string privateNote = "Note opérationnelle interne V0.11.";
        using var noteRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/admin/support-requests/{workflowSupportId}/notes",
            adminSessionToken);
        noteRequest.Content = JsonContent.Create(new { text = privateNote });
        using var noteResponse = await client.SendAsync(noteRequest);
        Ensure(
            noteResponse.StatusCode == HttpStatusCode.OK,
            "L'ajout d'une note interne mock devait réussir.");

        const string publicMessage =
            "Un retour complémentaire est attendu pour poursuivre.";
        using var messageRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/admin/support-requests/{workflowSupportId}/messages",
            adminSessionToken);
        messageRequest.Content = JsonContent.Create(
            new { text = publicMessage });
        using var messageResponse = await client.SendAsync(messageRequest);
        Ensure(
            messageResponse.StatusCode == HttpStatusCode.OK,
            "L'ajout d'un message public mock devait réussir.");

        foreach (var invalidReply in new[]
        {
            "",
            "ab",
            new string('x', 2001)
        })
        {
            using var invalidReplyRequest = CreateSessionRequest(
                HttpMethod.Post,
                $"{mockBaseUrl}/internal/portal/support-requests/{workflowSupportId}/messages",
                sessionToken!);
            invalidReplyRequest.Content = JsonContent.Create(
                new { text = invalidReply });
            using var invalidReplyResponse = await client.SendAsync(
                invalidReplyRequest);
            Ensure(
                invalidReplyResponse.StatusCode == HttpStatusCode.BadRequest,
                "Une réponse client invalide devait être refusée.");
        }

        const string clientSupportReply =
            "Voici le complément demandé pour cette intervention.";
        using var clientSupportReplyRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/support-requests/{workflowSupportId}/messages",
            sessionToken!);
        clientSupportReplyRequest.Content = JsonContent.Create(
            new { text = clientSupportReply });
        using var clientSupportReplyResponse = await client.SendAsync(
            clientSupportReplyRequest);
        Ensure(
            clientSupportReplyResponse.StatusCode == HttpStatusCode.OK,
            "Le client devait pouvoir répondre à sa demande support.");

        using var foreignSupportReplyRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/support-requests/support-other-customer/messages",
            sessionToken!);
        foreignSupportReplyRequest.Content = JsonContent.Create(
            new { text = "Réponse interdite sur une autre demande." });
        using var foreignSupportReplyResponse = await client.SendAsync(
            foreignSupportReplyRequest);
        Ensure(
            foreignSupportReplyResponse.StatusCode == HttpStatusCode.NotFound,
            "Une demande support étrangère devait rester inaccessible.");

        using var adminPortalReplyRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/support-requests/{workflowSupportId}/messages",
            adminSessionToken);
        adminPortalReplyRequest.Content = JsonContent.Create(
            new { text = "Un admin ne doit pas utiliser la route client." });
        using var adminPortalReplyResponse = await client.SendAsync(
            adminPortalReplyRequest);
        Ensure(
            adminPortalReplyResponse.StatusCode == HttpStatusCode.Forbidden,
            "Un admin ne doit pas utiliser une route de réponse client.");

        using var adminSupportDetailRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/support-requests/{workflowSupportId}",
            adminSessionToken);
        using var adminSupportDetailResponse = await client.SendAsync(
            adminSupportDetailRequest);
        var adminSupportDetailText =
            await adminSupportDetailResponse.Content.ReadAsStringAsync();
        Ensure(
            adminSupportDetailText.Contains(privateNote, StringComparison.Ordinal)
            && adminSupportDetailText.Contains(
                publicMessage,
                StringComparison.Ordinal)
            && adminSupportDetailText.Contains(
                clientSupportReply,
                StringComparison.Ordinal)
            && adminSupportDetailText.Contains(
                "\"authorType\":\"client\"",
                StringComparison.Ordinal),
            "Le détail admin doit distinguer notes internes et messages publics.");

        using var clientSupportDetailRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/portal/support-requests/{workflowSupportId}",
            sessionToken!);
        using var clientSupportDetailResponse = await client.SendAsync(
            clientSupportDetailRequest);
        var clientSupportDetailText =
            await clientSupportDetailResponse.Content.ReadAsStringAsync();
        Ensure(
            clientSupportDetailResponse.StatusCode == HttpStatusCode.OK
            && clientSupportDetailText.Contains(
                publicMessage,
                StringComparison.Ordinal)
            && clientSupportDetailText.Contains(
                clientSupportReply,
                StringComparison.Ordinal)
            && clientSupportDetailText.Contains(
                "\"authorLabel\":\"Vous\"",
                StringComparison.Ordinal)
            && !clientSupportDetailText.Contains(
                privateNote,
                StringComparison.Ordinal)
            && !clientSupportDetailText.Contains(
                "internalNotes",
                StringComparison.OrdinalIgnoreCase),
            "Une note interne ne doit jamais être exposée au client.");

        using var adminServiceListRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/service-requests",
            adminSessionToken);
        using var adminServiceListResponse = await client.SendAsync(
            adminServiceListRequest);
        using var adminServiceListPayload = JsonDocument.Parse(
            await adminServiceListResponse.Content.ReadAsStringAsync());
        var workflowServiceId = adminServiceListPayload.RootElement[0]
            .GetProperty("id")
            .GetString()
            ?? throw new InvalidOperationException(
                "Le workflow service mock ne retourne aucun identifiant.");
        using var serviceStatusRequest = CreateSessionRequest(
            HttpMethod.Patch,
            $"{mockBaseUrl}/internal/admin/service-requests/{workflowServiceId}/status",
            adminSessionToken);
        serviceStatusRequest.Content = JsonContent.Create(
            new { status = "under_review" });
        using var serviceStatusResponse = await client.SendAsync(
            serviceStatusRequest);
        Ensure(
            serviceStatusResponse.StatusCode == HttpStatusCode.OK,
            "Un admin doit pouvoir changer le statut d'une demande de service.");

        using var serviceMessageRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/admin/service-requests/{workflowServiceId}/messages",
            adminSessionToken);
        serviceMessageRequest.Content = JsonContent.Create(
            new { text = "Message public de suivi de service." });
        using var serviceMessageResponse = await client.SendAsync(
            serviceMessageRequest);
        Ensure(
            serviceMessageResponse.StatusCode == HttpStatusCode.OK,
            "L'ajout d'un message public de service mock devait réussir.");

        const string clientServiceReply =
            "Je confirme le périmètre de la demande de service.";
        using var clientServiceReplyRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/service-requests/{workflowServiceId}/messages",
            sessionToken!);
        clientServiceReplyRequest.Content = JsonContent.Create(
            new { text = clientServiceReply });
        using var clientServiceReplyResponse = await client.SendAsync(
            clientServiceReplyRequest);
        Ensure(
            clientServiceReplyResponse.StatusCode == HttpStatusCode.OK,
            "Le client devait pouvoir répondre à sa demande de service.");

        await VerifyCommercialFoundationAsync(
            client,
            mockBaseUrl,
            sessionToken!,
            adminSessionToken,
            MockCustomerReference(),
            workflowServiceId,
            persistent: false);
        await VerifyManagedContentAsync(
            client,
            mockBaseUrl,
            sessionToken!,
            adminSessionToken,
            persistent: false);

        using var adminActivityRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/activity",
            adminSessionToken);
        using var adminActivityResponse = await client.SendAsync(
            adminActivityRequest);
        var adminActivityText =
            await adminActivityResponse.Content.ReadAsStringAsync();
        using var adminActivityPayload = JsonDocument.Parse(adminActivityText);
        var recentActivities = adminActivityPayload.RootElement
            .GetProperty("recentActivities")
            .EnumerateArray()
            .ToArray();
        Ensure(
            adminActivityResponse.StatusCode == HttpStatusCode.OK
            && adminActivityPayload.RootElement
                .GetProperty("recentClientReplyCount")
                .GetInt32() >= 2
            && recentActivities.Any(item =>
                item.GetProperty("requestId").GetString() == workflowSupportId
                && item.GetProperty("authorType").GetString() == "client")
            && recentActivities.Any(item =>
                item.GetProperty("requestId").GetString() == workflowServiceId
                && item.GetProperty("authorType").GetString() == "client"),
            "Le centre d'activité mock doit identifier les réponses client.");
        Ensure(
            !adminActivityText.Contains(privateNote, StringComparison.Ordinal)
            && !adminActivityText.Contains(
                clientSupportReply,
                StringComparison.Ordinal)
            && !adminActivityText.Contains(
                clientServiceReply,
                StringComparison.Ordinal),
            "Le centre d'activité ne doit exposer aucun contenu de message.");

        using var clientActivityRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/activity",
            sessionToken!);
        using var clientActivityResponse = await client.SendAsync(
            clientActivityRequest);
        Ensure(
            clientActivityResponse.StatusCode == HttpStatusCode.Forbidden,
            "Un client ne doit pas accéder au centre d'activité admin.");

        foreach (var (resource, expectedId) in new[]
        {
            ("support-requests", workflowSupportId),
            ("service-requests", workflowServiceId)
        })
        {
            using var filteredRequest = CreateSessionRequest(
                HttpMethod.Get,
                $"{mockBaseUrl}/internal/admin/{resource}?attention=client_reply",
                adminSessionToken);
            using var filteredResponse = await client.SendAsync(
                filteredRequest);
            var filteredText =
                await filteredResponse.Content.ReadAsStringAsync();
            Ensure(
                filteredResponse.StatusCode == HttpStatusCode.OK
                && filteredText.Contains(expectedId, StringComparison.Ordinal)
                && filteredText.Contains(
                    "\"hasRecentClientReply\":true",
                    StringComparison.Ordinal)
                && filteredText.Contains(
                    "\"requiresAttention\":true",
                    StringComparison.Ordinal),
                $"Le filtre réponse client {resource} est invalide.");
        }

        using var invalidAttentionRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/support-requests?attention=automatic",
            adminSessionToken);
        using var invalidAttentionResponse = await client.SendAsync(
            invalidAttentionRequest);
        Ensure(
            invalidAttentionResponse.StatusCode == HttpStatusCode.BadRequest,
            "Un filtre d'attention inconnu devait être refusé.");

        using var adminServiceDetailRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/service-requests/{workflowServiceId}",
            adminSessionToken);
        using var adminServiceDetailResponse = await client.SendAsync(
            adminServiceDetailRequest);
        var adminServiceDetailText =
            await adminServiceDetailResponse.Content.ReadAsStringAsync();
        Ensure(
            adminServiceDetailResponse.StatusCode == HttpStatusCode.OK
            && adminServiceDetailText.Contains(
                clientServiceReply,
                StringComparison.Ordinal)
            && adminServiceDetailText.Contains(
                "\"authorType\":\"client\"",
                StringComparison.Ordinal),
            "La réponse client service devait être visible par l'admin.");

        using var clientServiceDetailRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/portal/service-requests/{workflowServiceId}",
            sessionToken!);
        using var clientServiceDetailResponse = await client.SendAsync(
            clientServiceDetailRequest);
        var clientServiceDetailText =
            await clientServiceDetailResponse.Content.ReadAsStringAsync();
        Ensure(
            clientServiceDetailResponse.StatusCode == HttpStatusCode.OK
            && clientServiceDetailText.Contains(
                clientServiceReply,
                StringComparison.Ordinal)
            && clientServiceDetailText.Contains(
                "\"authorLabel\":\"Vous\"",
                StringComparison.Ordinal)
            && !clientServiceDetailText.Contains(
                "internalNotes",
                StringComparison.OrdinalIgnoreCase),
            "La conversation service client devait rester publique uniquement.");

        using var notificationsRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/portal/notifications",
            sessionToken!);
        using var notificationsResponse = await client.SendAsync(
            notificationsRequest);
        using var notificationsPayload = JsonDocument.Parse(
            await notificationsResponse.Content.ReadAsStringAsync());
        Ensure(
            notificationsResponse.StatusCode == HttpStatusCode.OK
            && notificationsPayload.RootElement.GetArrayLength() == 4,
            "Les quatre événements visibles devaient créer quatre notifications.");
        var notificationsText = notificationsPayload.RootElement.GetRawText();
        Ensure(
            !notificationsText.Contains(
                privateNote,
                StringComparison.Ordinal)
            && !notificationsText.Contains(
                publicMessage,
                StringComparison.Ordinal),
            "Une notification ne doit contenir ni note interne ni message complet.");

        var notificationId = notificationsPayload.RootElement[0]
            .GetProperty("id")
            .GetString()
            ?? throw new InvalidOperationException(
                "La notification mock ne retourne aucun identifiant.");
        using var readNotificationRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/notifications/{notificationId}/read",
            sessionToken!);
        using var readNotificationResponse = await client.SendAsync(
            readNotificationRequest);
        using var readNotificationPayload = JsonDocument.Parse(
            await readNotificationResponse.Content.ReadAsStringAsync());
        Ensure(
            readNotificationResponse.StatusCode == HttpStatusCode.OK
            && readNotificationPayload.RootElement
                .GetProperty("updatedCount")
                .GetInt32() == 1,
            "Le marquage individuel d'une notification devait réussir.");

        using var foreignNotificationRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/notifications/notification-other-customer/read",
            sessionToken!);
        using var foreignNotificationResponse = await client.SendAsync(
            foreignNotificationRequest);
        Ensure(
            foreignNotificationResponse.StatusCode == HttpStatusCode.NotFound,
            "Une notification absente du client devait rester inaccessible.");

        using var readAllNotificationsRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/notifications/read-all",
            sessionToken!);
        using var readAllNotificationsResponse = await client.SendAsync(
            readAllNotificationsRequest);
        Ensure(
            readAllNotificationsResponse.StatusCode == HttpStatusCode.OK,
            "Le marquage global des notifications devait réussir.");

        using var notificationsAfterReadRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/portal/notifications",
            sessionToken!);
        using var notificationsAfterReadResponse = await client.SendAsync(
            notificationsAfterReadRequest);
        using var notificationsAfterReadPayload = JsonDocument.Parse(
            await notificationsAfterReadResponse.Content.ReadAsStringAsync());
        Ensure(
            notificationsAfterReadPayload.RootElement
                .EnumerateArray()
                .All(item => item.GetProperty("isRead").GetBoolean()),
            "Toutes les notifications mock devaient être marquées comme lues.");

        using var adminPortalRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/portal/services",
            adminSessionToken);
        using var adminPortalResponse = await client.SendAsync(
            adminPortalRequest);
        Ensure(
            adminPortalResponse.StatusCode == HttpStatusCode.Forbidden,
            "Un internal_admin ne doit pas utiliser les vues client.");

        using var servicesRequest = new HttpRequestMessage(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/portal/services");
        servicesRequest.Headers.Add(correlationHeader, testCorrelationId);
        servicesRequest.Headers.Add(sessionHeader, sessionToken);
        using var servicesResponse = await client.SendAsync(servicesRequest);
        using var servicesPayload = JsonDocument.Parse(
            await servicesResponse.Content.ReadAsStringAsync());

        Ensure(
            servicesResponse.StatusCode == HttpStatusCode.OK,
            "La liste mock des services ne répond pas avec HTTP 200.");
        Ensure(
            servicesResponse.Headers.GetValues(correlationHeader).Single()
                == testCorrelationId,
            "La liste mock des services ne propage pas X-Correlation-Id.");
        Ensure(
            servicesResponse.Headers.GetValues(dataSourceHeader).Single()
                == "mock",
            "Le fallback de développement n'est pas signalé comme mock.");
        Ensure(
            servicesPayload.RootElement.GetArrayLength() == 5,
            "La liste mock des services ne contient pas les cinq services attendus.");
        Ensure(
            servicesPayload.RootElement[0].GetProperty("name").GetString()
                == "Hébergement dossier personnel",
            "Le catalogue client mock n'est pas aligné avec l'activité attendue.");
        Ensure(
            servicesPayload.RootElement
                .EnumerateArray()
                .Select(service =>
                    $"{service.GetProperty("id").GetString()}|{service.GetProperty("status").GetString()}")
                .ToHashSet(StringComparer.Ordinal)
                .SetEquals(new[]
                {
                    "svc-personal-hosting-001|active",
                    "svc-backup-001|active",
                    "svc-vpn-001|pending",
                    "svc-rds-001|suspended",
                    "svc-support-001|active"
                }),
            "Le catalogue client mock ne contient pas les couples id/statut attendus.");

        using var summaryRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/portal/summary",
            sessionToken!);
        using var summaryResponse = await client.SendAsync(summaryRequest);
        using var summaryPayload = JsonDocument.Parse(
            await summaryResponse.Content.ReadAsStringAsync());
        Ensure(
            summaryResponse.StatusCode == HttpStatusCode.OK,
            "Le résumé portail mock ne répond pas avec HTTP 200.");
        Ensure(
            summaryPayload.RootElement
                .GetProperty("activeServiceCount")
                .GetInt32() == 3,
            "Le résumé portail mock ne contient pas le bon nombre de services actifs.");

        using var catalogRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/portal/service-catalog",
            sessionToken!);
        using var catalogResponse = await client.SendAsync(catalogRequest);
        using var catalogPayload = JsonDocument.Parse(
            await catalogResponse.Content.ReadAsStringAsync());
        Ensure(
            catalogResponse.StatusCode == HttpStatusCode.OK,
            "Le catalogue mock ne répond pas avec HTTP 200.");
        Ensure(
            catalogResponse.Headers.GetValues(dataSourceHeader).Single()
                == "mock",
            "Le catalogue mock n'indique pas sa source.");
        Ensure(
            catalogPayload.RootElement.GetArrayLength() == 8,
            "Le catalogue mock ne contient pas les huit services attendus.");

        using var supportRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/support-requests")
        {
            Content = JsonContent.Create(new
            {
                serviceId = "svc-backup-001",
                priority = "normal",
                subject = "Vérification mock",
                description = "Demande de test sans donnée sensible."
            })
        };
        supportRequest.Headers.Add(correlationHeader, testCorrelationId);
        supportRequest.Headers.Add(sessionHeader, sessionToken);
        using var supportResponse = await client.SendAsync(supportRequest);
        using var supportPayload = JsonDocument.Parse(
            await supportResponse.Content.ReadAsStringAsync());

        Ensure(
            supportResponse.StatusCode == HttpStatusCode.Accepted,
            "La création mock d'une demande support devait retourner HTTP 202.");
        Ensure(
            supportPayload.RootElement.GetProperty("status").GetString()
                == "mock_received",
            "La demande support mock ne renvoie pas le statut attendu.");
        Ensure(
            !supportPayload.RootElement.GetProperty("persisted").GetBoolean(),
            "La demande support mock ne doit pas être persistée.");
        Ensure(
            supportPayload.RootElement.GetProperty("correlation_id").GetString()
                == testCorrelationId,
            "La demande support mock ne propage pas le correlation_id.");

        using var serviceRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/service-requests")
        {
            Content = JsonContent.Create(new
            {
                catalogItemId = "catalog-vpn",
                subject = "Demande de service",
                description = "Qualification mock sans donnée sensible."
            })
        };
        serviceRequest.Headers.Add(correlationHeader, testCorrelationId);
        serviceRequest.Headers.Add(sessionHeader, sessionToken);
        using var serviceResponse = await client.SendAsync(serviceRequest);
        using var servicePayload = JsonDocument.Parse(
            await serviceResponse.Content.ReadAsStringAsync());

        Ensure(
            serviceResponse.StatusCode == HttpStatusCode.Accepted,
            "La création mock d'une demande de service devait retourner HTTP 202.");
        Ensure(
            !servicePayload.RootElement.GetProperty("persisted").GetBoolean(),
            "La demande de service mock ne doit pas être persistée.");
        Ensure(
            servicePayload.RootElement.GetProperty("correlation_id").GetString()
                == testCorrelationId,
            "La demande de service mock ne propage pas le correlation_id.");

        using var invalidServiceRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/service-requests")
        {
            Content = JsonContent.Create(new
            {
                catalogItemId = "catalog-vpn",
                subject = "Description absente"
            })
        };
        invalidServiceRequest.Headers.Add(sessionHeader, sessionToken);
        using var invalidServiceResponse = await client.SendAsync(
            invalidServiceRequest);
        using var invalidServicePayload = JsonDocument.Parse(
            await invalidServiceResponse.Content.ReadAsStringAsync());
        Ensure(
            invalidServiceResponse.StatusCode == HttpStatusCode.BadRequest,
            "Une demande de service incomplète devait retourner HTTP 400.");
        Ensure(
            invalidServicePayload.RootElement.GetProperty("code").GetString()
                == "INVALID_REQUEST",
            "La demande de service incomplète ne retourne pas INVALID_REQUEST.");

        using var inaccessibleServiceRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/support-requests")
        {
            Content = JsonContent.Create(new
            {
                serviceId = "service-owned-by-another-customer",
                priority = "normal",
                subject = "Tentative inter-client",
                description = "Cette demande doit être refusée."
            })
        };
        inaccessibleServiceRequest.Headers.Add(
            sessionHeader,
            sessionToken);
        using var inaccessibleServiceResponse = await client.SendAsync(
            inaccessibleServiceRequest);
        Ensure(
            inaccessibleServiceResponse.StatusCode == HttpStatusCode.Forbidden,
            "Un service hors client devait être refusé avec HTTP 403.");

        using var invalidCatalogRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/service-requests")
        {
            Content = JsonContent.Create(new
            {
                catalogItemId = "catalog-inconnu",
                subject = "Catalogue invalide",
                description = "Cette demande doit être refusée."
            })
        };
        invalidCatalogRequest.Headers.Add(sessionHeader, sessionToken);
        using var invalidCatalogResponse = await client.SendAsync(
            invalidCatalogRequest);
        Ensure(
            invalidCatalogResponse.StatusCode == HttpStatusCode.BadRequest,
            "Un élément de catalogue invalide devait retourner HTTP 400.");

        using var invalidRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/portal/support-requests")
        {
            Content = JsonContent.Create(new { })
        };
        invalidRequest.Headers.Add(correlationHeader, testCorrelationId);
        invalidRequest.Headers.Add(sessionHeader, sessionToken);
        using var invalidResponse = await client.SendAsync(invalidRequest);
        using var invalidPayload = JsonDocument.Parse(
            await invalidResponse.Content.ReadAsStringAsync());

        Ensure(
            invalidResponse.StatusCode == HttpStatusCode.BadRequest,
            "Une demande mock invalide devait retourner HTTP 400.");
        Ensure(
            invalidPayload.RootElement.GetProperty("code").GetString()
                == "INVALID_REQUEST",
            "L'erreur invalide n'est pas structurée avec le code attendu.");
        Ensure(
            invalidPayload.RootElement
                .GetProperty("correlation_id")
                .GetString() == testCorrelationId,
            "L'erreur structurée ne propage pas le correlation_id.");

        await VerifyDisabledActiveDirectoryAdminRoutesAsync(
            client,
            mockBaseUrl,
            adminSessionToken);
        await VerifyDisabledBpceAdminRoutesAsync(
            client,
            mockBaseUrl,
            adminSessionToken);
        /*
        using var adHealthResponse = await client.GetAsync(
            $"{mockBaseUrl}/internal/ad/health");
        var adHealthText = await adHealthResponse.Content.ReadAsStringAsync();
        using var adHealthPayload = JsonDocument.Parse(adHealthText);

        Ensure(
            adStatusResponse.StatusCode == HttpStatusCode.OK,
            "Le diagnostic AD interne ne répond pas avec HTTP 200.");
        Ensure(
            adStatusPayload.RootElement.GetProperty("mode").GetString()
                == "disabled",
            "Le mode AD doit être disabled par défaut dans les tests.");
        Ensure(
            !adHealthText.Contains("password", StringComparison.OrdinalIgnoreCase)
            && !adHealthText.Contains("username", StringComparison.OrdinalIgnoreCase)
            && !adHealthText.Contains("distinguished", StringComparison.OrdinalIgnoreCase),
            "Le diagnostic AD expose une information de configuration interdite.");

        const string passwordLogSentinel =
            "NOT_A_REAL_PASSWORD_LOG_SENTINEL";
        using var adRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/ad/change-password")
        {
            Content = JsonContent.Create(new
            {
                targetDistinguishedName =
                    "CN=demo,OU=TEST_SITE_WEB,DC=home,DC=bzh",
                currentPassword = passwordLogSentinel,
                newPassword = $"{passwordLogSentinel}_NEW"
            })
        };
        adRequest.Headers.Add(correlationHeader, testCorrelationId);
        using var adResponse = await client.SendAsync(adRequest);
        using var adPayload = JsonDocument.Parse(
            await adResponse.Content.ReadAsStringAsync());

        Ensure(
            adResponse.StatusCode == HttpStatusCode.NotImplemented,
            "La route AD disabled devait retourner HTTP 501.");
        Ensure(
            adPayload.RootElement.GetProperty("code").GetString()
                == "AD_INTEGRATION_DISABLED",
            "La route AD disabled ne renvoie pas le code attendu.");
        Ensure(
            adPayload.RootElement.GetProperty("correlation_id").GetString()
                == testCorrelationId,
            "La route AD disabled ne propage pas le correlation_id.");
        */

        using var secondLoginResponse = await client.PostAsJsonAsync(
            $"{mockBaseUrl}/internal/auth/sessions",
            new { email = mockEmail, password = mockPassword });
        using var secondLoginPayload = JsonDocument.Parse(
            await secondLoginResponse.Content.ReadAsStringAsync());
        var secondSessionToken = secondLoginPayload.RootElement
            .GetProperty("sessionToken")
            .GetString()
            ?? throw new InvalidOperationException(
                "La seconde session client est absente.");
        using var revokeOthersRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/auth/sessions/revoke-others",
            sessionToken!);
        using var revokeOthersResponse = await client.SendAsync(
            revokeOthersRequest);
        using var revokeOthersPayload = JsonDocument.Parse(
            await revokeOthersResponse.Content.ReadAsStringAsync());
        Ensure(
            revokeOthersResponse.StatusCode == HttpStatusCode.OK,
            "La révocation des autres sessions devait réussir.");
        Ensure(
            revokeOthersPayload.RootElement
                .GetProperty("revokedCount")
                .GetInt32() >= 1,
            "La seconde session client n'a pas été révoquée.");

        using var revokedOtherRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/auth/session",
            secondSessionToken);
        using var revokedOtherResponse = await client.SendAsync(
            revokedOtherRequest);
        Ensure(
            revokedOtherResponse.StatusCode == HttpStatusCode.Unauthorized,
            "Une autre session révoquée devait être refusée.");

        using var currentSessionRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/auth/session",
            sessionToken!);
        using var currentSessionResponse = await client.SendAsync(
            currentSessionRequest);
        Ensure(
            currentSessionResponse.StatusCode == HttpStatusCode.OK,
            "La session courante ne doit pas être révoquée avec les autres.");

        using var logoutRequest = CreateSessionRequest(
            HttpMethod.Delete,
            $"{mockBaseUrl}/internal/auth/sessions/current",
            sessionToken!);
        using var logoutResponse = await client.SendAsync(logoutRequest);
        Ensure(
            logoutResponse.StatusCode == HttpStatusCode.NoContent,
            "Le logout devait retourner HTTP 204.");

        using var revokedSessionRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/auth/session",
            sessionToken!);
        using var revokedSessionResponse = await client.SendAsync(
            revokedSessionRequest);
        Ensure(
            revokedSessionResponse.StatusCode == HttpStatusCode.Unauthorized,
            "Une session révoquée devait être refusée.");

        await Task.Delay(100);
        Ensure(
            !SnapshotLogs(api.Logs).Contains(
                "NOT_A_REAL_PASSWORD_LOG_SENTINEL",
                StringComparison.Ordinal),
            "Un mot de passe de test a été écrit dans les logs.");
        Ensure(
            !SnapshotLogs(api.Logs).Contains(
                invalidLoginPassword,
                StringComparison.Ordinal)
            && !SnapshotLogs(api.Logs).Contains(
                mockPassword,
                StringComparison.Ordinal)
            && !SnapshotLogs(api.Logs).Contains(
                sessionToken!,
                StringComparison.Ordinal),
            "Un mot de passe ou token de session a été écrit dans les logs.");
        Ensure(
            !SnapshotLogs(api.Logs).Contains(
                mockAdminPassword,
                StringComparison.Ordinal)
            && !SnapshotLogs(api.Logs).Contains(
                adminSessionToken,
                StringComparison.Ordinal),
            "Un mot de passe ou token admin a été écrit dans les logs.");
        Ensure(
            !SnapshotLogs(api.Logs).Contains(privateNote, StringComparison.Ordinal)
            && !SnapshotLogs(api.Logs).Contains(
                publicMessage,
                StringComparison.Ordinal),
            "Le contenu d'une note ou d'un message a été écrit dans les logs.");
    }
    finally
    {
        await api.StopAsync();
    }
}

async Task RunDisabledAccountTestAsync()
{
    var baseUrl = SmokeTestRuntimeHelpers.CreateLoopbackBaseUrl();
    using var api = StartApi(
        baseUrl,
        startInfo =>
        {
            ConfigureMockAuthentication(startInfo, "disabled", "60");
        });
    using var handler = new HttpClientHandler { UseProxy = false };
    using var client = new HttpClient(handler);

    try
    {
        using var healthResponse = await WaitForHealthAsync(
            client,
            api.Process,
            baseUrl,
            api.Logs);
        Ensure(healthResponse.IsSuccessStatusCode, "Health disabled invalide.");

        using var loginResponse = await client.PostAsJsonAsync(
            $"{baseUrl}/internal/auth/sessions",
            new { email = mockEmail, password = mockPassword });
        using var payload = JsonDocument.Parse(
            await loginResponse.Content.ReadAsStringAsync());
        Ensure(
            loginResponse.StatusCode == HttpStatusCode.Unauthorized,
            "Un compte désactivé ne doit pas pouvoir se connecter.");
        Ensure(
            payload.RootElement.GetProperty("code").GetString()
                == "INVALID_CREDENTIALS",
            "Un compte désactivé doit recevoir le message générique.");
    }
    finally
    {
        await api.StopAsync();
    }
}

async Task RunExpiredSessionTestAsync()
{
    var baseUrl = SmokeTestRuntimeHelpers.CreateLoopbackBaseUrl();
    using var api = StartApi(
        baseUrl,
        startInfo =>
        {
            ConfigureMockAuthentication(startInfo, "active", "0");
        });
    using var handler = new HttpClientHandler { UseProxy = false };
    using var client = new HttpClient(handler);

    try
    {
        using var healthResponse = await WaitForHealthAsync(
            client,
            api.Process,
            baseUrl,
            api.Logs);
        Ensure(healthResponse.IsSuccessStatusCode, "Health expiration invalide.");

        using var loginResponse = await client.PostAsJsonAsync(
            $"{baseUrl}/internal/auth/sessions",
            new { email = mockEmail, password = mockPassword });
        using var loginPayload = JsonDocument.Parse(
            await loginResponse.Content.ReadAsStringAsync());
        Ensure(
            loginResponse.StatusCode == HttpStatusCode.OK,
            "La session d'expiration n'a pas pu être créée.");
        var token = loginPayload.RootElement
            .GetProperty("sessionToken")
            .GetString()
            ?? throw new InvalidOperationException(
                "Token de session d'expiration absent.");

        using var sessionRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{baseUrl}/internal/auth/session",
            token);
        using var sessionResponse = await client.SendAsync(sessionRequest);
        using var sessionPayload = JsonDocument.Parse(
            await sessionResponse.Content.ReadAsStringAsync());
        Ensure(
            sessionResponse.StatusCode == HttpStatusCode.Unauthorized,
            "Une session expirée devait être refusée.");
        Ensure(
            sessionPayload.RootElement.GetProperty("code").GetString()
                == "SESSION_EXPIRED",
            "Une session expirée ne retourne pas SESSION_EXPIRED.");
    }
    finally
    {
        await api.StopAsync();
    }
}

async Task RunLockoutResetTestAsync()
{
    var baseUrl = SmokeTestRuntimeHelpers.CreateLoopbackBaseUrl();
    using var api = StartApi(
        baseUrl,
        startInfo =>
        {
            ConfigureMockAuthentication(startInfo, "active", "60");
            startInfo.Environment["LOGIN_MAX_FAILURES"] = "3";
            startInfo.Environment["LOGIN_LOCKOUT_MINUTES"] = "10";
        });
    using var handler = new HttpClientHandler { UseProxy = false };
    using var client = new HttpClient(handler);

    try
    {
        using var healthResponse = await WaitForHealthAsync(
            client,
            api.Process,
            baseUrl,
            api.Logs);
        Ensure(healthResponse.IsSuccessStatusCode, "Health lockout invalide.");

        for (var attempt = 0; attempt < 2; attempt++)
        {
            using var failure = await client.PostAsJsonAsync(
                $"{baseUrl}/internal/auth/sessions",
                new { email = mockEmail, password = "INVALID_BEFORE_SUCCESS" });
            Ensure(
                failure.StatusCode == HttpStatusCode.Unauthorized,
                "Les premiers échecs doivent rester génériques.");
        }

        using var success = await client.PostAsJsonAsync(
            $"{baseUrl}/internal/auth/sessions",
            new { email = mockEmail, password = mockPassword });
        Ensure(
            success.StatusCode == HttpStatusCode.OK,
            "Un login réussi doit remettre le compteur à zéro.");

        for (var attempt = 0; attempt < 2; attempt++)
        {
            using var failure = await client.PostAsJsonAsync(
                $"{baseUrl}/internal/auth/sessions",
                new { email = mockEmail, password = "INVALID_AFTER_SUCCESS" });
            Ensure(
                failure.StatusCode == HttpStatusCode.Unauthorized,
                "Le compteur n'a pas été remis à zéro après succès.");
        }

        using var lockedResponse = await client.PostAsJsonAsync(
            $"{baseUrl}/internal/auth/sessions",
            new { email = mockEmail, password = "INVALID_LOCKING_ATTEMPT" });
        using var lockedPayload = JsonDocument.Parse(
            await lockedResponse.Content.ReadAsStringAsync());
        Ensure(
            lockedResponse.StatusCode == HttpStatusCode.TooManyRequests,
            "Le compte devait être temporairement verrouillé.");
        Ensure(
            lockedPayload.RootElement.GetProperty("code").GetString()
                == "ACCOUNT_LOCKED",
            "Le verrouillage ne retourne pas ACCOUNT_LOCKED.");

        using var validWhileLockedResponse = await client.PostAsJsonAsync(
            $"{baseUrl}/internal/auth/sessions",
            new { email = mockEmail, password = mockPassword });
        Ensure(
            validWhileLockedResponse.StatusCode
                == HttpStatusCode.TooManyRequests,
            "Un compte verrouillé ne doit pas accepter le bon mot de passe.");
    }
    finally
    {
        await api.StopAsync();
    }
}

async Task RunUnavailableReadinessTestAsync()
{
    var baseUrl = SmokeTestRuntimeHelpers.CreateLoopbackBaseUrl();
    const string sqlPasswordSentinel =
        "NOT_A_REAL_SQL_PASSWORD_V09";
    using var api = StartApi(
        baseUrl,
        startInfo =>
        {
            startInfo.Environment["ASPNETCORE_ENVIRONMENT"] = "Development";
            startInfo.Environment["DOTNET_ENVIRONMENT"] = "Development";
            startInfo.Environment["SQL_PROVIDER"] = "mariadb";
            startInfo.Environment["SQL_HOST"] = "127.0.0.1";
            startInfo.Environment["SQL_PORT"] = "1";
            startInfo.Environment["SQL_DATABASE"] = "unavailable";
            startInfo.Environment["SQL_USERNAME"] = "unavailable";
            startInfo.Environment["SQL_PASSWORD"] = sqlPasswordSentinel;
            startInfo.Environment["AD_INTEGRATION_MODE"] = "disabled";
        });
    using var handler = new HttpClientHandler { UseProxy = false };
    using var client = new HttpClient(handler);

    try
    {
        using var liveResponse = await WaitForEndpointAsync(
            client,
            api.Process,
            $"{baseUrl}/health/live",
            api.Logs);
        Ensure(
            liveResponse.StatusCode == HttpStatusCode.OK,
            "Le health live doit répondre sans MariaDB.");

        using var readyResponse = await client.GetAsync(
            $"{baseUrl}/health/ready");
        var readyBody = await readyResponse.Content.ReadAsStringAsync();
        Ensure(
            readyResponse.StatusCode
                == HttpStatusCode.ServiceUnavailable,
            "Le health ready doit refuser une MariaDB indisponible.");
        Ensure(
            !readyBody.Contains(
                sqlPasswordSentinel,
                StringComparison.Ordinal)
            && !SnapshotLogs(api.Logs).Contains(
                sqlPasswordSentinel,
                StringComparison.Ordinal),
            "La readiness ne doit divulguer aucun mot de passe SQL.");

        using var readyAliasResponse = await client.GetAsync(
            $"{baseUrl}/ready");
        Ensure(
            readyAliasResponse.StatusCode
                == HttpStatusCode.ServiceUnavailable,
            "L'alias /ready doit refuser une MariaDB indisponible.");
    }
    finally
    {
        await api.StopAsync();
    }
}

async Task RunProductionConfigurationValidationTestsAsync()
{
    VerifyRejectedProductionConfiguration(
        "SQL_PASSWORD",
        configuration =>
        {
            configuration.Remove("SQL_PASSWORD");
            configuration["SERVICE_AUTH_TOKEN"] =
                "NOT_A_REAL_SERVICE_AUTH_VALUE_V09";
        });

    VerifyRejectedProductionConfiguration(
        "SERVICE_AUTH_TOKEN",
        configuration =>
        {
            configuration["SQL_PASSWORD"] =
                "NOT_A_REAL_PRODUCTION_SQL_VALUE_V09";
            configuration["SERVICE_AUTH_TOKEN"] =
                "**REPLACE_WITH_SECURE_VALUE**";
        });

    VerifyRejectedProductionConfiguration(
        "RUN_MARIADB_TESTS",
        configuration =>
        {
            configuration["RUN_MARIADB_TESTS"] = "true";
        });

    VerifyRejectedProductionConfiguration(
        "STRIPE_SECRET_KEY",
        configuration =>
        {
            configuration["STRIPE_MODE"] = "live";
            configuration["STRIPE_SECRET_KEY"] = "sk_test_never_use";
            configuration["STRIPE_PUBLISHABLE_KEY"] = "pk_live_fake";
            configuration["STRIPE_WEBHOOK_SECRET"] = "whsec_not_a_real_secret";
        });

    VerifyRejectedProductionConfiguration(
        "STRIPE_PUBLISHABLE_KEY",
        configuration =>
        {
            configuration["STRIPE_MODE"] = "test";
            configuration["STRIPE_SECRET_KEY"] = "sk_test_fake";
            configuration["STRIPE_PUBLISHABLE_KEY"] = "pk_live_never_use";
        });

    ValidateRuntimeConfiguration(
        new ConfigurationBuilder().Build(),
        "Development");

    await Task.CompletedTask;
}

async Task RunDeploymentEnvironmentGuardTestsAsync()
{
    DeploymentEnvironmentReport Evaluate(
        string hostEnvironment,
        Dictionary<string, string?> values)
        => DeploymentEnvironmentGuard.Evaluate(
            new ConfigurationBuilder().AddInMemoryCollection(values).Build(),
            new TestHostEnvironment(hostEnvironment));

    Dictionary<string, string?> DevConfiguration() => new()
    {
        ["APP_ENV"] = "Development",
        ["SQL_DATABASE"] = "kermaria_dev",
        ["SQL_USERNAME"] = "kermaria_dev",
        ["STRIPE_MODE"] = "test",
        ["STRIPE_SECRET_KEY"] = "sk_test_NOT_A_REAL_DEV_GUARD_VALUE",
        ["STRIPE_PUBLISHABLE_KEY"] = "pk_test_NOT_A_REAL_DEV_GUARD_VALUE",
        ["BILLING_V2_PROVIDER_OUTBOX_ENABLED"] = "true",
        ["BILLING_V2_PROVIDER_EXECUTOR_ENABLED"] = "true",
        ["EMAIL_INTEGRATION_MODE"] = "mock"
    };

    var validDev = Evaluate("Staging", DevConfiguration());
    Ensure(
        validDev.Violations.Count == 0
        && validDev.Environment == DeploymentEnvironment.Development
        && validDev.StripeKeyFamily == "sk_test"
        && validDev.OutboxExecutor == "enabled"
        && !validDev.ProvisioningEnabled,
        "Une configuration DEV saine doit etre acceptee : "
        + string.Join(" | ", validDev.Violations));

    void EnsureDevRefused(
        string expectedFragment,
        Action<Dictionary<string, string?>> configure,
        string hostEnvironment = "Staging")
    {
        var values = DevConfiguration();
        configure(values);
        var report = Evaluate(hostEnvironment, values);
        Ensure(
            report.Violations.Any(violation =>
                violation.Contains(expectedFragment, StringComparison.Ordinal)),
            $"La DEV doit refuser : {expectedFragment}.");
        Ensure(
            report.Violations.All(violation =>
                !violation.Contains("NOT_A_REAL", StringComparison.Ordinal)),
            "Un refus ne doit jamais afficher une cle.");
    }

    EnsureDevRefused("sk_live", values =>
    {
        values["STRIPE_SECRET_KEY"] = "sk_live_NOT_A_REAL_DEV_GUARD_VALUE";
    });
    EnsureDevRefused("rk_live", values =>
    {
        values["STRIPE_SECRET_KEY"] = "rk_live_NOT_A_REAL_DEV_GUARD_VALUE";
    });
    EnsureDevRefused("STRIPE_MODE=live", values => values["STRIPE_MODE"] = "live");
    EnsureDevRefused("STRIPE_PUBLISHABLE_KEY", values =>
    {
        values["STRIPE_PUBLISHABLE_KEY"] = "pk_live_NOT_A_REAL_DEV_GUARD_VALUE";
    });
    EnsureDevRefused("SQL_DATABASE=kermaria", values => values["SQL_DATABASE"] = "kermaria");
    EnsureDevRefused("compte SQL DEV", values => values["SQL_USERNAME"] = "kermaria_api");
    EnsureDevRefused("PAYPAL_MODE=live", values => values["PAYPAL_MODE"] = "live");
    EnsureDevRefused("BPCE_INTEGRATION_MODE=live", values => values["BPCE_INTEGRATION_MODE"] = "live");
    EnsureDevRefused("allowlist explicite", values =>
    {
        values["EMAIL_INTEGRATION_MODE"] = "live";
        values["EMAIL_LIVE_ALLOWLIST_ONLY"] = "false";
    });
    EnsureDevRefused("allowlist explicite", values =>
    {
        values["EMAIL_INTEGRATION_MODE"] = "live";
        values["EMAIL_LIVE_ALLOWLIST"] = "*";
    });
    EnsureDevRefused("ASPNETCORE_ENVIRONMENT=Production", _ => { }, "Production");

    // Provisioning : double verrou PROVISIONING_ENABLED + ALLOW_DEV_PROVISIONING.
    EnsureDevRefused("BILLING_V2_PROVISIONING_ENABLED", values =>
    {
        values["BILLING_V2_PROVISIONING_ENABLED"] = "true";
    });
    EnsureDevRefused("AD_INTEGRATION_MODE=controlled_write", values =>
    {
        values["AD_INTEGRATION_MODE"] = "controlled_write";
        values["PROVISIONING_ENABLED"] = "true";
    });
    EnsureDevRefused("KOXO_SYNC_WEBHOOK_URL", values =>
    {
        values["KOXO_SYNC_WEBHOOK_URL"] = "http://192.0.2.1/";
        values["ALLOW_DEV_PROVISIONING"] = "true";
    });
    var devWithProvisioning = DevConfiguration();
    devWithProvisioning["BILLING_V2_PROVISIONING_ENABLED"] = "true";
    devWithProvisioning["PROVISIONING_ENABLED"] = "true";
    devWithProvisioning["ALLOW_DEV_PROVISIONING"] = "true";
    var allowedProvisioning = Evaluate("Staging", devWithProvisioning);
    Ensure(
        allowedProvisioning.Violations.Count == 0
        && allowedProvisioning.ProvisioningEnabled,
        "Les deux verrous poses explicitement doivent autoriser le provisioning DEV.");

    // Production : explicite ou deduite de ASPNETCORE_ENVIRONMENT=Production.
    Dictionary<string, string?> ProdConfiguration() => new()
    {
        ["SQL_DATABASE"] = "kermaria",
        ["SQL_USERNAME"] = "kermaria_api",
        ["STRIPE_MODE"] = "live",
        ["STRIPE_SECRET_KEY"] = "sk_live_NOT_A_REAL_PROD_GUARD_VALUE",
        ["STRIPE_PUBLISHABLE_KEY"] = "pk_live_NOT_A_REAL_PROD_GUARD_VALUE",
        ["BILLING_V2_PROVISIONING_ENABLED"] = "true",
        ["AD_INTEGRATION_MODE"] = "controlled_write"
    };
    var inferredProd = Evaluate("Production", ProdConfiguration());
    Ensure(
        inferredProd.Violations.Count == 0
        && inferredProd.Environment == DeploymentEnvironment.Production
        && inferredProd.ProvisioningEnabled,
        "La configuration PROD actuelle (sans APP_ENV) doit rester acceptee : "
        + string.Join(" | ", inferredProd.Violations));

    void EnsureProdRefused(string expectedFragment, Action<Dictionary<string, string?>> configure)
    {
        var values = ProdConfiguration();
        configure(values);
        var report = Evaluate("Production", values);
        Ensure(
            report.Violations.Any(violation =>
                violation.Contains(expectedFragment, StringComparison.Ordinal)),
            $"La PROD doit refuser : {expectedFragment}.");
    }

    EnsureProdRefused("sk_test", values =>
    {
        values["STRIPE_SECRET_KEY"] = "sk_test_NOT_A_REAL_PROD_GUARD_VALUE";
    });
    EnsureProdRefused("STRIPE_MODE=test", values => values["STRIPE_MODE"] = "test");
    EnsureProdRefused("SQL_DATABASE=kermaria_dev", values => values["SQL_DATABASE"] = "kermaria_dev");
    EnsureProdRefused("APP_ENV=Production", values =>
    {
        values["APP_ENV"] = "Production";
        values["SQL_DATABASE"] = "kermaria_dev";
    });
    Ensure(
        Evaluate("Staging", new() { ["APP_ENV"] = "qa" }).Violations.Count == 1,
        "Une valeur APP_ENV inconnue doit etre refusee.");
    Ensure(
        Evaluate("Development", new() { ["SQL_DATABASE"] = "kermaria" })
            .Violations.Count == 0,
        "Sans APP_ENV, le poste de developpement historique reste inchange.");

    // Namespace KoXo : DEV et PROD partagent l'annuaire et KoXoAdm.
    void UseDevKoxoNamespace(Dictionary<string, string?> values)
    {
        values[KoxoNamespace.IdentifierPrefixVariable] = "CLI-D";
        values[KoxoNamespace.CustomerReferencePrefixVariable] = "DEV-CLI-";
        values[KoxoNamespace.PrimaryGroupClientsVariable] = "CLIENTS DEV";
        values[KoxoNamespace.PrimaryGroupDemoVariable] = "CLIENTS DEV DEMO";
    }

    EnsureDevRefused("namespace KoXo de production", values =>
    {
        values["AD_INTEGRATION_MODE"] = "controlled_write";
        values["PROVISIONING_ENABLED"] = "true";
        values["ALLOW_DEV_PROVISIONING"] = "true";
    });
    EnsureDevRefused("namespace KoXo de production", values =>
    {
        values["KOXO_SYNC_WEBHOOK_URL"] = "http://192.0.2.1/";
        values["PROVISIONING_ENABLED"] = "true";
        values["ALLOW_DEV_PROVISIONING"] = "true";
    });
    EnsureDevRefused("Namespace KoXo invalide", values =>
    {
        values[KoxoNamespace.IdentifierPrefixVariable] = "CLI-D";
    });
    var devWithDirectory = DevConfiguration();
    devWithDirectory["AD_INTEGRATION_MODE"] = "controlled_write";
    devWithDirectory["AD_CLIENTS_OU_DN"] =
        "OU=CLIENTS DEV,DC=clients,DC=home,DC=bzh";
    devWithDirectory["KOXO_SYNC_WEBHOOK_URL"] = "http://192.0.2.1:8043/";
    devWithDirectory["PROVISIONING_ENABLED"] = "true";
    devWithDirectory["ALLOW_DEV_PROVISIONING"] = "true";
    UseDevKoxoNamespace(devWithDirectory);
    var allowedDirectory = Evaluate("Staging", devWithDirectory);
    Ensure(
        allowedDirectory.Violations.Count == 0,
        "Une DEV annuaire + KoXo avec son propre namespace doit etre acceptee : "
        + string.Join(" | ", allowedDirectory.Violations));
    EnsureDevRefused("AD_CLIENTS_OU_DN", values =>
    {
        values["AD_INTEGRATION_MODE"] = "controlled_write";
        values["AD_CLIENTS_OU_DN"] = "OU=CLIENTS,DC=clients,DC=home,DC=bzh";
        values["KOXO_SYNC_WEBHOOK_URL"] = "http://192.0.2.1:8043/";
        values["PROVISIONING_ENABLED"] = "true";
        values["ALLOW_DEV_PROVISIONING"] = "true";
        UseDevKoxoNamespace(values);
    });
    EnsureDevRefused("recepteur DEV :8043", values =>
    {
        values["AD_INTEGRATION_MODE"] = "controlled_write";
        values["AD_CLIENTS_OU_DN"] = "OU=CLIENTS DEV,DC=clients,DC=home,DC=bzh";
        values["KOXO_SYNC_WEBHOOK_URL"] = "http://192.0.2.1:8042/";
        values["PROVISIONING_ENABLED"] = "true";
        values["ALLOW_DEV_PROVISIONING"] = "true";
        UseDevKoxoNamespace(values);
    });
    Ensure(
        validDev.Violations.Count == 0,
        "Une DEV sans effet annuaire garde le namespace par defaut.");
    EnsureProdRefused("namespace KoXo hors production", UseDevKoxoNamespace);
    EnsureProdRefused("Namespace KoXo invalide", values =>
    {
        values[KoxoNamespace.PrimaryGroupClientsVariable] = "CLIENTS DEV";
    });
    EnsureProdRefused("OU=CLIENTS DEV", values =>
    {
        values["AD_CLIENTS_OU_DN"] =
            "OU=CLIENTS DEV,DC=clients,DC=home,DC=bzh";
    });
    EnsureProdRefused("recepteur DEV :8043", values =>
    {
        values["KOXO_SYNC_WEBHOOK_URL"] = "http://192.0.2.1:8043/";
    });

    // Droits SQL reels : seul USAGE sur *.* et la base DEV sont admis.
    Ensure(
        DeploymentEnvironmentGuard.FindGrantViolations(
            "kermaria_dev",
            [
                "GRANT USAGE ON *.* TO `kermaria_dev`@`192.168.100.213` IDENTIFIED BY PASSWORD '*00'",
                "GRANT SELECT, INSERT, UPDATE, DELETE ON `kermaria\\_dev`.* TO `kermaria_dev`@`192.168.100.213`"
            ]).Count == 0,
        "Les droits DEV attendus doivent etre acceptes.");
    Ensure(
        DeploymentEnvironmentGuard.FindGrantViolations(
            "kermaria_dev",
            ["GRANT ALL PRIVILEGES ON *.* TO `kermaria_dev`@`%` WITH GRANT OPTION"]).Count == 1,
        "Des privileges globaux doivent etre refuses.");
    Ensure(
        DeploymentEnvironmentGuard.FindGrantViolations(
            "kermaria_dev",
            ["GRANT SELECT ON `kermaria`.* TO `kermaria_dev`@`%`"]).Count == 1,
        "Un droit sur la base PROD doit etre refuse.");
    Ensure(
        DeploymentEnvironmentGuard.FindGrantViolations(
            "kermaria_dev",
            ["GRANT `app_role` TO `kermaria_dev`@`%`"]).Count == 1,
        "Un role SQL doit etre refuse.");

    // Webhook Stripe : un environnement ne traite pas l'evenement de l'autre.
    var liveStripe = new StripeRuntimeConfiguration(StripeMode.Live);
    var testStripe = new StripeRuntimeConfiguration(StripeMode.Test);
    Ensure(
        DeploymentEnvironmentGuard.TryValidateStripeLivemode(
            "{\"id\":\"evt_1\",\"livemode\":true}", liveStripe, out _)
        && DeploymentEnvironmentGuard.TryValidateStripeLivemode(
            "{\"id\":\"evt_1\",\"livemode\":false}", testStripe, out _),
        "Un evenement du bon mode doit etre accepte.");
    Ensure(
        !DeploymentEnvironmentGuard.TryValidateStripeLivemode(
            "{\"id\":\"evt_1\",\"livemode\":true}", testStripe, out var devRefusal)
        && devRefusal == "STRIPE_LIVEMODE_MISMATCH",
        "La DEV doit refuser un evenement livemode=true.");
    Ensure(
        !DeploymentEnvironmentGuard.TryValidateStripeLivemode(
            "{\"id\":\"evt_1\",\"livemode\":false}", liveStripe, out var prodRefusal)
        && prodRefusal == "STRIPE_LIVEMODE_MISMATCH",
        "La PROD doit refuser un evenement livemode=false.");
    Ensure(
        !DeploymentEnvironmentGuard.TryValidateStripeLivemode(
            "{\"id\":\"evt_1\"}", liveStripe, out var missingRefusal)
        && missingRefusal == "STRIPE_LIVEMODE_MISSING",
        "Un evenement sans livemode doit etre refuse.");

    // Processus reel : l'API DEV refuse de demarrer, code de sortie 78.
    async Task<string> EnsureApiRefusesToStart(
        string expectedFragment,
        Action<ProcessStartInfo> configure)
    {
        using var api = StartApi(
            SmokeTestRuntimeHelpers.CreateLoopbackBaseUrl(),
            startInfo =>
            {
                startInfo.Environment["ASPNETCORE_ENVIRONMENT"] = "Staging";
                startInfo.Environment["DOTNET_ENVIRONMENT"] = "Staging";
                startInfo.Environment["APP_ENV"] = "Development";
                startInfo.Environment["SQL_PROVIDER"] = "mariadb";
                startInfo.Environment["SQL_HOST"] = "127.0.0.1";
                startInfo.Environment["SQL_PORT"] = "3306";
                startInfo.Environment["SQL_DATABASE"] = "kermaria_dev";
                startInfo.Environment["SQL_USERNAME"] = "kermaria_dev";
                startInfo.Environment["SQL_PASSWORD"] =
                    "NOT_A_REAL_DEV_GUARD_SQL_VALUE";
                startInfo.Environment["SERVICE_AUTH_TOKEN"] =
                    "NOT_A_REAL_DEV_GUARD_SERVICE_VALUE";
                startInfo.Environment["STRIPE_MODE"] = "test";
                startInfo.Environment["STRIPE_SECRET_KEY"] =
                    "sk_test_NOT_A_REAL_DEV_GUARD_VALUE";
                startInfo.Environment["STRIPE_PUBLISHABLE_KEY"] =
                    "pk_test_NOT_A_REAL_DEV_GUARD_VALUE";
                startInfo.Environment["AD_INTEGRATION_MODE"] = "disabled";
                foreach (var variable in new[]
                {
                    "DEMO_PORTAL_EMAIL",
                    "DEMO_PORTAL_PASSWORD",
                    "DEMO_PORTAL_STATUS",
                    "DEMO_INTERNAL_ADMIN_EMAIL",
                    "DEMO_INTERNAL_ADMIN_PASSWORD",
                    "KERMARIA_CONFIG_AUTHORITATIVE"
                })
                {
                    startInfo.Environment.Remove(variable);
                }

                startInfo.Environment["KERMARIA_CONFIG_PATH"] = Path.Combine(
                    Path.GetTempPath(),
                    "kermaria-deployment-guard-absent.json");
                configure(startInfo);
            });

        var exited = api.Process.WaitForExit(TimeSpan.FromSeconds(60));
        if (!exited)
        {
            await api.StopAsync();
        }

        api.Process.WaitForExit();
        var logs = api.Logs.ToString();
        Ensure(
            exited && api.Process.ExitCode == DeploymentEnvironmentGuard.ConfigurationExitCode,
            $"L'API DEV devait refuser de demarrer (code 78) : {expectedFragment}. Journal : {logs}");
        Ensure(
            logs.Contains("FATAL", StringComparison.Ordinal)
            && logs.Contains(expectedFragment, StringComparison.Ordinal),
            $"Le refus doit etre journalise en FATAL : {expectedFragment}.");
        Ensure(
            !logs.Contains("NOT_A_REAL_DEV_GUARD", StringComparison.Ordinal),
            "Le journal de refus ne doit contenir aucune valeur secrete.");
        return logs;
    }

    await EnsureApiRefusesToStart(
        "sk_live",
        startInfo => startInfo.Environment["STRIPE_SECRET_KEY"] =
            "sk_live_NOT_A_REAL_DEV_GUARD_VALUE");
    await EnsureApiRefusesToStart(
        "SQL_DATABASE=kermaria",
        startInfo => startInfo.Environment["SQL_DATABASE"] = "kermaria");

    // Mode autoritaire : les variables d'environnement heritees (ici des
    // reglages de production) sont ignorees, seul le fichier DEV compte.
    var authoritativeConfigPath = Path.Combine(
        Path.GetTempPath(),
        $"kermaria-deployment-guard-{Guid.NewGuid():N}.json");
    var downloadRoot = Path.Combine(
        Path.GetTempPath(),
        $"kermaria-deployment-guard-downloads-{Guid.NewGuid():N}");
    Directory.CreateDirectory(downloadRoot);
    File.WriteAllText(
        authoritativeConfigPath,
        JsonSerializer.Serialize(new Dictionary<string, string>
        {
            ["APP_ENV"] = "Development",
            ["SQL_PROVIDER"] = "mariadb",
            ["SQL_HOST"] = "127.0.0.1",
            ["SQL_PORT"] = "9",
            ["SQL_DATABASE"] = "kermaria_dev",
            ["SQL_USERNAME"] = "kermaria_dev",
            ["SQL_PASSWORD"] = "NOT_A_REAL_DEV_GUARD_SQL_VALUE",
            ["SERVICE_AUTH_TOKEN"] = "NOT_A_REAL_DEV_GUARD_SERVICE_VALUE",
            ["DOWNLOAD_STORAGE_ROOT"] = downloadRoot,
            ["AD_INTEGRATION_MODE"] = "disabled",
            ["STRIPE_MODE"] = "disabled"
        }));
    try
    {
        var authoritativeLogs = await EnsureApiRefusesToStart(
            "non verifiable",
            startInfo =>
            {
                startInfo.Environment["KERMARIA_CONFIG_AUTHORITATIVE"] = "true";
                startInfo.Environment["KERMARIA_CONFIG_PATH"] =
                    authoritativeConfigPath;
                startInfo.Environment["APP_ENV"] = "Production";
                startInfo.Environment["SQL_DATABASE"] = "kermaria";
                startInfo.Environment["SQL_USERNAME"] = "kermaria_api";
                startInfo.Environment["STRIPE_MODE"] = "live";
                startInfo.Environment["STRIPE_SECRET_KEY"] =
                    "sk_live_NOT_A_REAL_DEV_GUARD_VALUE";
                startInfo.Environment["KOXO_SYNC_WEBHOOK_URL"] =
                    "http://192.0.2.1/internal/koxo/sync/";
                startInfo.Environment["AD_INTEGRATION_MODE"] =
                    "controlled_write";
            });
        Ensure(
            authoritativeLogs.Contains("Database: kermaria_dev", StringComparison.Ordinal)
            && authoritativeLogs.Contains("Environment: Development", StringComparison.Ordinal)
            && !authoritativeLogs.Contains("KOXO_SYNC_WEBHOOK_URL", StringComparison.Ordinal)
            && !authoritativeLogs.Contains("sk_live", StringComparison.Ordinal),
            "En mode autoritaire, aucune variable d'environnement heritee ne doit etre lue.");
    }
    finally
    {
        File.Delete(authoritativeConfigPath);
    }
}

async Task RunServiceAuthenticationGuardTestsAsync()
{
    var baseUrl = SmokeTestRuntimeHelpers.CreateLoopbackBaseUrl();
    const string serviceAuthToken = "NOT_A_REAL_SERVICE_AUTH_GUARD_VALUE_V019";
    using var api = StartApi(
        baseUrl,
        startInfo =>
        {
            startInfo.Environment["ASPNETCORE_ENVIRONMENT"] = "Staging";
            startInfo.Environment["DOTNET_ENVIRONMENT"] = "Staging";
            startInfo.Environment["SQL_PROVIDER"] = "mariadb";
            startInfo.Environment["SQL_HOST"] = "127.0.0.1";
            startInfo.Environment["SQL_PORT"] = "3306";
            startInfo.Environment["SQL_DATABASE"] = "service-auth-guard";
            startInfo.Environment["SQL_USERNAME"] = "service-auth-guard";
            startInfo.Environment["SQL_PASSWORD"] =
                "NOT_A_REAL_SQL_GUARD_VALUE_V019";
            startInfo.Environment["SERVICE_AUTH_TOKEN"] = serviceAuthToken;
            startInfo.Environment["SESSION_COOKIE_SECURE"] = "true";
            startInfo.Environment["AD_INTEGRATION_MODE"] = "disabled";
            foreach (var variable in new[]
            {
                "DEMO_PORTAL_EMAIL",
                "DEMO_PORTAL_PASSWORD",
                "DEMO_PORTAL_STATUS",
                "DEMO_INTERNAL_ADMIN_EMAIL",
                "DEMO_INTERNAL_ADMIN_PASSWORD"
            })
            {
                startInfo.Environment.Remove(variable);
            }
        });
    using var handler = new HttpClientHandler { UseProxy = false };
    using var client = new HttpClient(handler);

    try
    {
        using var healthResponse = await WaitForHealthAsync(
            client,
            api.Process,
            baseUrl,
            api.Logs);
        Ensure(
            healthResponse.IsSuccessStatusCode,
            "Le health check staging doit repondre pour tester X-Service-Auth.");

        using var missingHeaderResponse = await client.GetAsync(
            $"{baseUrl}/internal/admin/ad/status");
        using var missingHeaderPayload = JsonDocument.Parse(
            await missingHeaderResponse.Content.ReadAsStringAsync());
        Ensure(
            missingHeaderResponse.StatusCode == HttpStatusCode.Unauthorized
            && missingHeaderPayload.RootElement.GetProperty("code").GetString()
                == "SERVICE_AUTH_REQUIRED",
            "Les routes /internal/* doivent exiger X-Service-Auth hors Development.");

        using var invalidHeaderRequest = new HttpRequestMessage(
            HttpMethod.Get,
            $"{baseUrl}/internal/admin/ad/status");
        invalidHeaderRequest.Headers.Add(
            serviceAuthHeader,
            "NOT_A_REAL_INVALID_SERVICE_AUTH_V019");
        using var invalidHeaderResponse = await client.SendAsync(
            invalidHeaderRequest);
        using var invalidHeaderPayload = JsonDocument.Parse(
            await invalidHeaderResponse.Content.ReadAsStringAsync());
        Ensure(
            invalidHeaderResponse.StatusCode == HttpStatusCode.Unauthorized
            && invalidHeaderPayload.RootElement.GetProperty("code").GetString()
                == "SERVICE_AUTH_REQUIRED",
            "Un X-Service-Auth invalide doit etre refuse hors Development.");

        using var validHeaderRequest = new HttpRequestMessage(
            HttpMethod.Get,
            $"{baseUrl}/internal/admin/ad/status");
        validHeaderRequest.Headers.Add(serviceAuthHeader, serviceAuthToken);
        using var validHeaderResponse = await client.SendAsync(
            validHeaderRequest);
        var validHeaderText =
            await validHeaderResponse.Content.ReadAsStringAsync();
        Ensure(
            !validHeaderText.Contains(
                "SERVICE_AUTH_REQUIRED",
                StringComparison.Ordinal),
            "Un X-Service-Auth valide ne doit pas etre rejete par le middleware.");

        // V0.19 : le statut BPCE est egalement protege par X-Service-Auth
        using var bpceMissingAuthResponse = await client.GetAsync(
            $"{baseUrl}/internal/admin/bpce/status");
        using var bpceMissingAuthPayload = JsonDocument.Parse(
            await bpceMissingAuthResponse.Content.ReadAsStringAsync());
        Ensure(
            bpceMissingAuthResponse.StatusCode == HttpStatusCode.Unauthorized
            && bpceMissingAuthPayload.RootElement.GetProperty("code").GetString()
                == "SERVICE_AUTH_REQUIRED",
            "L'endpoint BPCE/status doit exiger X-Service-Auth hors Development.");

        using var bpceValidAuthRequest = new HttpRequestMessage(
            HttpMethod.Get,
            $"{baseUrl}/internal/admin/bpce/status");
        bpceValidAuthRequest.Headers.Add(serviceAuthHeader, serviceAuthToken);
        using var bpceValidAuthResponse = await client.SendAsync(bpceValidAuthRequest);
        var bpceValidAuthText =
            await bpceValidAuthResponse.Content.ReadAsStringAsync();
        Ensure(
            !bpceValidAuthText.Contains(
                "SERVICE_AUTH_REQUIRED",
                StringComparison.Ordinal),
            "Un X-Service-Auth valide ne doit pas etre rejete sur l'endpoint BPCE.");
    }
    finally
    {
        await api.StopAsync();
    }
}

void VerifyRejectedProductionConfiguration(
    string expectedVariable,
    Action<Dictionary<string, string?>> configure)
{
    var configuration = CreateProductionConfiguration();
    configure(configuration);

    try
    {
        ValidateRuntimeConfiguration(
            new ConfigurationBuilder()
                .AddInMemoryCollection(configuration)
                .Build(),
            "Production");
        throw new InvalidOperationException(
            "Une configuration Production invalide a été acceptée.");
    }
    catch (TargetInvocationException exception)
        when (TryGetRuntimeConfigurationException(
            exception,
            out var runtimeException))
    {
        var configurationContracts = GetRuntimeConfigurationContracts();
        var variables = configurationContracts.GetVariables(runtimeException);

        Ensure(
            variables.Contains(expectedVariable),
            $"Le refus doit nommer {expectedVariable} sans afficher sa valeur.");
        Ensure(
            !runtimeException.Message.Contains(
                "NOT_A_REAL_PRODUCTION_SQL_VALUE_V09",
                StringComparison.Ordinal)
            && !runtimeException.Message.Contains(
                "NOT_A_REAL_SERVICE_AUTH_VALUE_V09",
                StringComparison.Ordinal)
            && !runtimeException.Message.Contains(
                "**REPLACE_WITH_SECURE_VALUE**",
                StringComparison.Ordinal),
            "Le message de configuration ne doit contenir aucune valeur secrète.");
    }
}

Dictionary<string, string?> CreateProductionConfiguration()
{
    return new Dictionary<string, string?>
    {
        ["SQL_PROVIDER"] = "mariadb",
        ["SQL_HOST"] = "127.0.0.1",
        ["SQL_PORT"] = "3306",
        ["SQL_DATABASE"] = "production-validation",
        ["SQL_USERNAME"] = "production-validation",
        ["SQL_PASSWORD"] = "NOT_A_REAL_PRODUCTION_SQL_VALUE_V09",
        ["SERVICE_AUTH_TOKEN"] = "NOT_A_REAL_SERVICE_AUTH_VALUE_V09",
        ["SESSION_COOKIE_SECURE"] = "true",
        ["AD_INTEGRATION_MODE"] = "disabled"
    };
}

async Task RunMariaDbReadTestsAsync()
{
    var requiredVariables = new[]
    {
        "SQL_PROVIDER",
        "SQL_HOST",
        "SQL_PORT",
        "SQL_DATABASE",
        "SQL_USERNAME",
        "SQL_PASSWORD",
        "DEMO_PORTAL_EMAIL",
        "DEMO_PORTAL_PASSWORD",
        "DEMO_INTERNAL_ADMIN_EMAIL",
        "DEMO_INTERNAL_ADMIN_PASSWORD"
    };
    var missing = requiredVariables
        .Where(name => string.IsNullOrWhiteSpace(
            Environment.GetEnvironmentVariable(name)))
        .ToArray();

    Ensure(
        missing.Length == 0,
        "RUN_MARIADB_TESTS=true exige toutes les variables SQL.");

    var mariaDbBaseUrl = SmokeTestRuntimeHelpers.CreateLoopbackBaseUrl();
    using var api = StartApi(
        mariaDbBaseUrl,
        startInfo =>
        {
            startInfo.Environment["ASPNETCORE_ENVIRONMENT"] = "Development";
            startInfo.Environment["DOTNET_ENVIRONMENT"] = "Development";
            startInfo.Environment["AD_INTEGRATION_MODE"] = "disabled";
            startInfo.Environment["LOGIN_MAX_FAILURES"] = "3";
            startInfo.Environment["LOGIN_LOCKOUT_MINUTES"] = "10";
        });
    using var handler = new HttpClientHandler { UseProxy = false };
    using var client = new HttpClient(handler);
    const string isolationCustomerId =
        "90000000-0000-0000-0000-000000000071";
    const string isolationServiceId =
        "90000000-0000-0000-0000-000000000072";
    const string isolationNotificationId =
        "90000000-0000-0000-0000-000000000073";
    const string isolationSupportRequestId =
        "90000000-0000-0000-0000-000000000074";
    string? workflowSupportRequestId = null;
    string? workflowServiceRequestId = null;
    string? adLinkFixtureId = null;

    try
    {
        using var healthResponse = await WaitForHealthAsync(
            client,
            api.Process,
            mariaDbBaseUrl,
            api.Logs);
        Ensure(healthResponse.IsSuccessStatusCode, "Health MariaDB invalide.");

        using var readyResponse = await client.GetAsync(
            $"{mariaDbBaseUrl}/health/ready");
        using var readyPayload = JsonDocument.Parse(
            await readyResponse.Content.ReadAsStringAsync());
        Ensure(
            readyResponse.StatusCode == HttpStatusCode.OK
            && readyPayload.RootElement.GetProperty("checks")
                .GetProperty("mariadb").GetString() == "healthy",
            "La readiness MariaDB conditionnelle est invalide.");

        using var readyAliasResponse = await client.GetAsync(
            $"{mariaDbBaseUrl}/ready");
        using var readyAliasPayload = JsonDocument.Parse(
            await readyAliasResponse.Content.ReadAsStringAsync());
        Ensure(
            readyAliasResponse.StatusCode == HttpStatusCode.OK
            && readyAliasPayload.RootElement.GetProperty("checks")
                .GetProperty("mariadb").GetString() == "healthy",
            "L'alias /ready MariaDB conditionnelle est invalide.");
        await VerifyNotificationMigrationAsync();
        await VerifyCommercialMigrationAsync();

        using var loginResponse = await client.PostAsJsonAsync(
            $"{mariaDbBaseUrl}/internal/auth/sessions",
            new
            {
                email = Environment.GetEnvironmentVariable(
                    "DEMO_PORTAL_EMAIL"),
                password = Environment.GetEnvironmentVariable(
                    "DEMO_PORTAL_PASSWORD")
            });
        using var loginPayload = JsonDocument.Parse(
            await loginResponse.Content.ReadAsStringAsync());
        Ensure(
            loginResponse.StatusCode == HttpStatusCode.OK,
            "Le login MariaDB conditionnel a échoué.");
        var sessionToken = loginPayload.RootElement
            .GetProperty("sessionToken")
            .GetString()
            ?? throw new InvalidOperationException(
                "Le login MariaDB ne retourne aucun token.");
        var mariaDbClientCustomerReference = loginPayload.RootElement
            .GetProperty("user")
            .GetProperty("customerReference")
            .GetString()
            ?? throw new InvalidOperationException(
                "Le login MariaDB ne retourne aucune reference client.");
        await VerifyPersistedSessionHashAsync(sessionToken);
        await PrepareIsolationFixtureAsync(
            isolationCustomerId,
            isolationServiceId,
            isolationSupportRequestId);

        using var clientAdminRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/admin/overview",
            sessionToken);
        using var clientAdminResponse = await client.SendAsync(
            clientAdminRequest);
        Ensure(
            clientAdminResponse.StatusCode == HttpStatusCode.Forbidden,
            "Le client MariaDB ne doit pas accéder à l'administration.");

        using var adminLoginResponse = await client.PostAsJsonAsync(
            $"{mariaDbBaseUrl}/internal/auth/sessions",
            new
            {
                email = Environment.GetEnvironmentVariable(
                    "DEMO_INTERNAL_ADMIN_EMAIL"),
                password = Environment.GetEnvironmentVariable(
                    "DEMO_INTERNAL_ADMIN_PASSWORD")
            });
        using var adminLoginPayload = JsonDocument.Parse(
            await adminLoginResponse.Content.ReadAsStringAsync());
        Ensure(
            adminLoginResponse.StatusCode == HttpStatusCode.OK,
            "Le login admin MariaDB conditionnel a échoué.");
        Ensure(
            adminLoginPayload.RootElement
                .GetProperty("user")
                .GetProperty("role")
                .GetString() == "internal_admin",
            "Le seed admin MariaDB n'a pas le rôle attendu.");
        var adminSessionToken = adminLoginPayload.RootElement
            .GetProperty("sessionToken")
            .GetString()
            ?? throw new InvalidOperationException(
                "Le login admin MariaDB ne retourne aucun token.");
        await VerifyPersistedSessionHashAsync(adminSessionToken);

        using var adminCustomerListRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/admin/customers",
            adminSessionToken);
        using var adminCustomerListResponse = await client.SendAsync(
            adminCustomerListRequest);
        var adminCustomerListText = await adminCustomerListResponse.Content
            .ReadAsStringAsync();
        using var adminCustomerListPayload = JsonDocument.Parse(
            adminCustomerListText);
        Ensure(
            adminCustomerListResponse.StatusCode == HttpStatusCode.OK,
            "La liste clients admin MariaDB devait répondre HTTP 200.");
        Ensure(
            adminCustomerListResponse.Headers.GetValues(dataSourceHeader).Single()
                == "mariadb",
            "La liste clients admin n'utilise pas MariaDB.");
        Ensure(
            adminCustomerListPayload.RootElement.ValueKind == JsonValueKind.Array
            && adminCustomerListPayload.RootElement.GetArrayLength() > 0,
            "Aucun client MariaDB disponible pour tester la fiche admin");
        var mariaDbCustomerReference = adminCustomerListPayload.RootElement
            .EnumerateArray()
            .Select(element => element.TryGetProperty(
                    "customerReference",
                    out var customerReferenceProperty)
                ? customerReferenceProperty.GetString()
                : null)
            .FirstOrDefault(customerReference =>
                !string.IsNullOrWhiteSpace(customerReference))
            ?? throw new InvalidOperationException(
                "Aucun client MariaDB disponible pour tester la fiche admin");

        foreach (var endpoint in new[]
        {
            "/internal/admin/overview",
            "/internal/admin/customers",
            "/internal/admin/support-requests",
            "/internal/admin/service-requests",
            "/internal/admin/sessions",
            "/internal/admin/audit-logs"
        })
        {
            using var request = CreateSessionRequest(
                HttpMethod.Get,
                $"{mariaDbBaseUrl}{endpoint}",
                adminSessionToken);
            using var response = await client.SendAsync(request);
            Ensure(
                response.StatusCode == HttpStatusCode.OK,
                $"La route admin MariaDB {endpoint} devait répondre HTTP 200.");
            Ensure(
                response.Headers.GetValues(dataSourceHeader).Single()
                    == "mariadb",
                $"La route admin {endpoint} n'utilise pas MariaDB.");
        }

        using var adminCustomerDetailRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/admin/customers/{mariaDbCustomerReference}",
            adminSessionToken);
        using var adminCustomerDetailResponse = await client.SendAsync(
            adminCustomerDetailRequest);
        var adminCustomerDetailText =
            await adminCustomerDetailResponse.Content.ReadAsStringAsync();
        Ensure(
            adminCustomerDetailResponse.StatusCode == HttpStatusCode.OK,
            "La fiche client admin MariaDB devait répondre HTTP 200.");
        Ensure(
            adminCustomerDetailResponse.Headers.GetValues(dataSourceHeader).Single()
                == "mariadb",
            "La fiche client admin n'utilise pas MariaDB.");
        Ensure(
            adminCustomerDetailText.Contains(
                "supportRequests",
                StringComparison.Ordinal)
            && adminCustomerDetailText.Contains(
                "commercialDocuments",
                StringComparison.Ordinal),
            "La fiche client admin MariaDB ne contient pas les sections attendues.");

        for (var attempt = 0; attempt < 3; attempt++)
        {
            using var failure = await client.PostAsJsonAsync(
                $"{mariaDbBaseUrl}/internal/auth/sessions",
                new
                {
                    email = Environment.GetEnvironmentVariable(
                        "DEMO_INTERNAL_ADMIN_EMAIL"),
                    password = "INVALID_MARIADB_ADMIN_PASSWORD"
                });
            Ensure(
                attempt < 2
                    ? failure.StatusCode == HttpStatusCode.Unauthorized
                    : failure.StatusCode == HttpStatusCode.TooManyRequests,
                "Le verrouillage MariaDB admin ne suit pas le seuil configuré.");
        }

        await ResetLoginFailureFixtureAsync(
            Environment.GetEnvironmentVariable(
                "DEMO_INTERNAL_ADMIN_EMAIL")!);
        using var adminLoginAfterReset = await client.PostAsJsonAsync(
            $"{mariaDbBaseUrl}/internal/auth/sessions",
            new
            {
                email = Environment.GetEnvironmentVariable(
                    "DEMO_INTERNAL_ADMIN_EMAIL"),
                password = Environment.GetEnvironmentVariable(
                    "DEMO_INTERNAL_ADMIN_PASSWORD")
            });
        Ensure(
            adminLoginAfterReset.StatusCode == HttpStatusCode.OK,
            "Le reset du verrouillage MariaDB devait restaurer le login.");

        using var summaryRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/portal/summary",
            sessionToken);
        using var summaryResponse = await client.SendAsync(summaryRequest);
        Ensure(
            summaryResponse.StatusCode == HttpStatusCode.OK,
            "Le test MariaDB conditionnel n'a pas pu lire le résumé.");
        Ensure(
            summaryResponse.Headers.GetValues(dataSourceHeader).Single()
                == "mariadb",
            "Le test conditionnel n'utilise pas MariaDB.");

        foreach (var endpoint in new[]
        {
            "/internal/portal/services",
            "/internal/portal/invoices",
            "/internal/portal/service-catalog",
            "/internal/portal/service-requests"
        })
        {
            using var request = CreateSessionRequest(
                HttpMethod.Get,
                $"{mariaDbBaseUrl}{endpoint}",
                sessionToken);
            using var response = await client.SendAsync(request);
            var responseText = await response.Content.ReadAsStringAsync();

            Ensure(
                response.StatusCode == HttpStatusCode.OK,
                $"Le test MariaDB conditionnel a échoué pour {endpoint}. Réponse publique : {responseText}");
            Ensure(
                response.Headers.GetValues(dataSourceHeader).Single()
                    == "mariadb",
                $"Le endpoint {endpoint} n'utilise pas MariaDB.");

            using var payload = JsonDocument.Parse(responseText);
            Ensure(
                payload.RootElement.ValueKind == JsonValueKind.Array,
                $"Le endpoint {endpoint} ne retourne pas une liste JSON.");
        }

        using var catalogForWriteRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/portal/service-catalog",
            sessionToken);
        using var catalogForWriteResponse = await client.SendAsync(
            catalogForWriteRequest);
        using var catalogForWritePayload = JsonDocument.Parse(
            await catalogForWriteResponse.Content.ReadAsStringAsync());
        var catalogItemId = catalogForWritePayload.RootElement[0]
            .GetProperty("id")
            .GetString()
            ?? throw new InvalidOperationException(
                "Le catalogue MariaDB ne contient aucun identifiant.");

        using var serviceWriteRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/portal/service-requests")
        {
            Content = JsonContent.Create(new
            {
                catalogItemId,
                subject = "Demande de service conditionnelle",
                description =
                    "Écriture MariaDB opt-in sans donnée sensible."
            })
        };
        serviceWriteRequest.Headers.Add(
            correlationHeader,
            "v0.7-mariadb-service-write");
        serviceWriteRequest.Headers.Add(sessionHeader, sessionToken);
        using var serviceWriteResponse = await client.SendAsync(
            serviceWriteRequest);
        using var serviceWritePayload = JsonDocument.Parse(
            await serviceWriteResponse.Content.ReadAsStringAsync());
        Ensure(
            serviceWriteResponse.StatusCode == HttpStatusCode.Accepted,
            "L'écriture MariaDB d'une demande de service devait retourner HTTP 202.");
        Ensure(
            serviceWritePayload.RootElement.GetProperty("persisted").GetBoolean(),
            "La demande de service MariaDB doit retourner persisted:true.");
        Ensure(
            !string.IsNullOrWhiteSpace(
                serviceWritePayload.RootElement
                    .GetProperty("reference")
                    .GetString()),
            "La demande de service MariaDB ne retourne pas de référence.");
        Ensure(
            serviceWritePayload.RootElement
                .GetProperty("correlation_id")
                .GetString() == "v0.7-mariadb-service-write",
            "La demande de service MariaDB ne propage pas le correlation_id.");
        var workflowServiceReference = serviceWritePayload.RootElement
            .GetProperty("reference")
            .GetString()!;

        using var invalidCatalogRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/portal/service-requests")
        {
            Content = JsonContent.Create(new
            {
                catalogItemId = "catalog-inexistant-v07",
                subject = "Catalogue invalide",
                description = "Cette demande opt-in doit être refusée."
            })
        };
        invalidCatalogRequest.Headers.Add(sessionHeader, sessionToken);
        using var invalidCatalogResponse = await client.SendAsync(
            invalidCatalogRequest);
        Ensure(
            invalidCatalogResponse.StatusCode == HttpStatusCode.BadRequest,
            "Un catalogue MariaDB invalide devait retourner HTTP 400.");

        using var servicesForWriteRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/portal/services",
            sessionToken);
        using var servicesForWriteResponse = await client.SendAsync(
            servicesForWriteRequest);
        using var servicesForWritePayload = JsonDocument.Parse(
            await servicesForWriteResponse.Content.ReadAsStringAsync());
        Ensure(
            servicesForWritePayload.RootElement
                .EnumerateArray()
                .All(service => service.GetProperty("id").GetString()
                    != "svc-personal-hosting-001"),
            "Le catalogue MariaDB ne doit pas contenir le service mock d'hébergement personnel.");
        var serviceId = servicesForWritePayload.RootElement[0]
            .GetProperty("id")
            .GetString()
            ?? throw new InvalidOperationException(
                "Les services MariaDB ne contiennent aucun identifiant.");

        using var supportWriteRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/portal/support-requests")
        {
            Content = JsonContent.Create(new
            {
                serviceId,
                priority = "normal",
                subject = "Demande support conditionnelle",
                description =
                    "Écriture MariaDB opt-in sans donnée sensible."
            })
        };
        supportWriteRequest.Headers.Add(
            correlationHeader,
            "v0.7-mariadb-support-write");
        supportWriteRequest.Headers.Add(sessionHeader, sessionToken);
        using var supportWriteResponse = await client.SendAsync(
            supportWriteRequest);
        using var supportWritePayload = JsonDocument.Parse(
            await supportWriteResponse.Content.ReadAsStringAsync());
        Ensure(
            supportWriteResponse.StatusCode == HttpStatusCode.Accepted,
            "L'écriture MariaDB d'une demande support devait retourner HTTP 202.");
        Ensure(
            supportWritePayload.RootElement.GetProperty("persisted").GetBoolean(),
            "La demande support MariaDB doit retourner persisted:true.");
        var workflowSupportReference = supportWritePayload.RootElement
            .GetProperty("reference")
            .GetString()!;

        workflowSupportRequestId = await FindRequestIdAsync(
            client,
            mariaDbBaseUrl,
            "/internal/portal/support-requests",
            sessionToken,
            workflowSupportReference);
        workflowServiceRequestId = await FindRequestIdAsync(
            client,
            mariaDbBaseUrl,
            "/internal/portal/service-requests",
            sessionToken,
            workflowServiceReference);

        await VerifyCommercialFoundationAsync(
            client,
            mariaDbBaseUrl,
            sessionToken,
            adminSessionToken,
            mariaDbClientCustomerReference,
            workflowServiceRequestId,
            persistent: true,
            foreignCustomerId: isolationCustomerId);
        await VerifyManagedContentAsync(
            client,
            mariaDbBaseUrl,
            sessionToken,
            adminSessionToken,
            persistent: true);

        adLinkFixtureId = await InsertCustomerAdLinkAsync(mariaDbClientCustomerReference);
        using var adLinksRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/admin/customers/{mariaDbClientCustomerReference}/ad-links",
            adminSessionToken);
        using var adLinksResponse = await client.SendAsync(adLinksRequest);
        using var adLinksPayload = JsonDocument.Parse(
            await adLinksResponse.Content.ReadAsStringAsync());
        Ensure(
            adLinksResponse.StatusCode == HttpStatusCode.OK
            && adLinksPayload.RootElement.EnumerateArray().Any(item =>
                item.GetProperty("id").GetString() == adLinkFixtureId
                && item.GetProperty("customerReference").GetString()
                    == mariaDbClientCustomerReference
                && !string.IsNullOrWhiteSpace(
                    item.GetProperty("objectGuid").GetString())),
            "La lecture MariaDB des liens AD doit rester lisible aprÃ¨s insertion d'un lien.");

        using var refreshedAdminCustomerDetailRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/admin/customers/{mariaDbClientCustomerReference}",
            adminSessionToken);
        using var refreshedAdminCustomerDetailResponse = await client.SendAsync(
            refreshedAdminCustomerDetailRequest);
        var refreshedAdminCustomerDetailText =
            await refreshedAdminCustomerDetailResponse.Content.ReadAsStringAsync();
        using var refreshedAdminCustomerDetailPayload = JsonDocument.Parse(
            refreshedAdminCustomerDetailText);
        Ensure(
            refreshedAdminCustomerDetailResponse.StatusCode
                == HttpStatusCode.OK,
            "La fiche client admin MariaDB doit rester lisible aprÃ¨s ajout d'un document commercial liÃ©.");
        Ensure(
            refreshedAdminCustomerDetailPayload.RootElement
                .GetProperty("commercialDocuments")
                .EnumerateArray()
                .Any(item =>
                    item.GetProperty("serviceRequestId").GetString()
                        == workflowServiceRequestId),
            "La fiche client admin MariaDB doit exposer le serviceRequestId du document commercial liÃ©.");

        using var mariaSupportStatusRequest = CreateSessionRequest(
            HttpMethod.Patch,
            $"{mariaDbBaseUrl}/internal/admin/support-requests/{workflowSupportRequestId}/status",
            adminSessionToken);
        mariaSupportStatusRequest.Content = JsonContent.Create(
            new { status = "in_progress" });
        using var mariaSupportStatusResponse = await client.SendAsync(
            mariaSupportStatusRequest);
        Ensure(
            mariaSupportStatusResponse.StatusCode == HttpStatusCode.OK,
            "Le changement de statut support MariaDB devait réussir.");

        using var mariaServiceStatusRequest = CreateSessionRequest(
            HttpMethod.Patch,
            $"{mariaDbBaseUrl}/internal/admin/service-requests/{workflowServiceRequestId}/status",
            adminSessionToken);
        mariaServiceStatusRequest.Content = JsonContent.Create(
            new { status = "under_review" });
        using var mariaServiceStatusResponse = await client.SendAsync(
            mariaServiceStatusRequest);
        Ensure(
            mariaServiceStatusResponse.StatusCode == HttpStatusCode.OK,
            "Le changement de statut service MariaDB devait réussir.");

        const string mariaPrivateNote = "Note interne MariaDB V0.11.";
        using var mariaNoteRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/admin/support-requests/{workflowSupportRequestId}/notes",
            adminSessionToken);
        mariaNoteRequest.Content = JsonContent.Create(
            new { text = mariaPrivateNote });
        using var mariaNoteResponse = await client.SendAsync(mariaNoteRequest);
        Ensure(
            mariaNoteResponse.StatusCode == HttpStatusCode.OK,
            "L'ajout de note interne MariaDB devait réussir.");

        const string mariaPublicMessage =
            "Message public MariaDB de suivi V0.11.";
        using var mariaMessageRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/admin/support-requests/{workflowSupportRequestId}/messages",
            adminSessionToken);
        mariaMessageRequest.Content = JsonContent.Create(
            new { text = mariaPublicMessage });
        using var mariaMessageResponse = await client.SendAsync(
            mariaMessageRequest);
        Ensure(
            mariaMessageResponse.StatusCode == HttpStatusCode.OK,
            "L'ajout de message public MariaDB devait réussir.");

        using var mariaServiceMessageRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/admin/service-requests/{workflowServiceRequestId}/messages",
            adminSessionToken);
        mariaServiceMessageRequest.Content = JsonContent.Create(
            new { text = "Message public MariaDB de service V0.12." });
        using var mariaServiceMessageResponse = await client.SendAsync(
            mariaServiceMessageRequest);
        Ensure(
            mariaServiceMessageResponse.StatusCode == HttpStatusCode.OK,
            "L'ajout de message public service MariaDB devait réussir.");

        const string mariaClientSupportReply =
            "Réponse client MariaDB support V0.13.";
        using var mariaClientSupportReplyRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/portal/support-requests/{workflowSupportRequestId}/messages",
            sessionToken);
        mariaClientSupportReplyRequest.Content = JsonContent.Create(
            new { text = mariaClientSupportReply });
        using var mariaClientSupportReplyResponse = await client.SendAsync(
            mariaClientSupportReplyRequest);
        Ensure(
            mariaClientSupportReplyResponse.StatusCode == HttpStatusCode.OK,
            "La réponse client support MariaDB devait réussir.");

        const string mariaClientServiceReply =
            "Réponse client MariaDB service V0.13.";
        using var mariaClientServiceReplyRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/portal/service-requests/{workflowServiceRequestId}/messages",
            sessionToken);
        mariaClientServiceReplyRequest.Content = JsonContent.Create(
            new { text = mariaClientServiceReply });
        using var mariaClientServiceReplyResponse = await client.SendAsync(
            mariaClientServiceReplyRequest);
        Ensure(
            mariaClientServiceReplyResponse.StatusCode == HttpStatusCode.OK,
            "La réponse client service MariaDB devait réussir.");

        using var mariaAdminActivityRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/admin/activity",
            adminSessionToken);
        using var mariaAdminActivityResponse = await client.SendAsync(
            mariaAdminActivityRequest);
        var mariaAdminActivityText =
            await mariaAdminActivityResponse.Content.ReadAsStringAsync();
        using var mariaAdminActivityPayload = JsonDocument.Parse(
            mariaAdminActivityText);
        var mariaRecentActivities = mariaAdminActivityPayload.RootElement
            .GetProperty("recentActivities")
            .EnumerateArray()
            .ToArray();
        Ensure(
            mariaAdminActivityResponse.StatusCode == HttpStatusCode.OK
            && mariaAdminActivityPayload.RootElement
                .GetProperty("recentClientReplyCount")
                .GetInt32() >= 2
            && mariaRecentActivities.Any(item =>
                item.GetProperty("requestId").GetString()
                    == workflowSupportRequestId
                && item.GetProperty("authorType").GetString() == "client")
            && mariaRecentActivities.Any(item =>
                item.GetProperty("requestId").GetString()
                    == workflowServiceRequestId
                && item.GetProperty("authorType").GetString() == "client"),
            "Le centre d'activité MariaDB doit identifier les réponses client.");
        Ensure(
            !mariaAdminActivityText.Contains(
                mariaPrivateNote,
                StringComparison.Ordinal)
            && !mariaAdminActivityText.Contains(
                mariaClientSupportReply,
                StringComparison.Ordinal)
            && !mariaAdminActivityText.Contains(
                mariaClientServiceReply,
                StringComparison.Ordinal),
            "L'activité MariaDB ne doit exposer aucun contenu sensible.");

        foreach (var (resource, expectedId) in new[]
        {
            ("support-requests", workflowSupportRequestId),
            ("service-requests", workflowServiceRequestId)
        })
        {
            using var mariaFilteredRequest = CreateSessionRequest(
                HttpMethod.Get,
                $"{mariaDbBaseUrl}/internal/admin/{resource}?attention=client_reply",
                adminSessionToken);
            using var mariaFilteredResponse = await client.SendAsync(
                mariaFilteredRequest);
            var mariaFilteredText =
                await mariaFilteredResponse.Content.ReadAsStringAsync();
            Ensure(
                mariaFilteredResponse.StatusCode == HttpStatusCode.OK
                && mariaFilteredText.Contains(
                    expectedId,
                    StringComparison.Ordinal)
                && mariaFilteredText.Contains(
                    "\"hasRecentClientReply\":true",
                    StringComparison.Ordinal),
                $"Le filtre MariaDB réponse client {resource} est invalide.");
        }

        using var mariaForeignReplyRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/portal/support-requests/{isolationSupportRequestId}/messages",
            sessionToken);
        mariaForeignReplyRequest.Content = JsonContent.Create(
            new { text = "Cette réponse doit être refusée." });
        using var mariaForeignReplyResponse = await client.SendAsync(
            mariaForeignReplyRequest);
        Ensure(
            mariaForeignReplyResponse.StatusCode == HttpStatusCode.NotFound,
            "Un client ne doit pas répondre à la demande d'un autre client.");

        using var mariaNotificationsRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/portal/notifications",
            sessionToken);
        using var mariaNotificationsResponse = await client.SendAsync(
            mariaNotificationsRequest);
        using var mariaNotificationsPayload = JsonDocument.Parse(
            await mariaNotificationsResponse.Content.ReadAsStringAsync());
        Ensure(
            mariaNotificationsResponse.StatusCode == HttpStatusCode.OK,
            "La lecture des notifications MariaDB devait réussir.");
        var workflowNotifications = mariaNotificationsPayload.RootElement
            .EnumerateArray()
            .Where(item =>
                item.GetProperty("linkUrl").GetString()?.Contains(
                    workflowSupportRequestId,
                    StringComparison.Ordinal) == true
                || item.GetProperty("linkUrl").GetString()?.Contains(
                    workflowServiceRequestId,
                    StringComparison.Ordinal) == true)
            .ToArray();
        Ensure(
            workflowNotifications.Length == 4,
            "Les événements visibles MariaDB devaient créer quatre notifications.");
        Ensure(
            workflowNotifications.All(item =>
                !item.GetRawText().Contains(
                    mariaPrivateNote,
                    StringComparison.Ordinal)
                && !item.GetRawText().Contains(
                    mariaPublicMessage,
                    StringComparison.Ordinal)),
            "Les notifications ne doivent contenir ni note interne ni message complet.");

        var mariaNotificationId = workflowNotifications[0]
            .GetProperty("id")
            .GetString()
            ?? throw new InvalidOperationException(
                "La notification MariaDB ne retourne aucun identifiant.");
        using var mariaReadNotificationRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/portal/notifications/{mariaNotificationId}/read",
            sessionToken);
        using var mariaReadNotificationResponse = await client.SendAsync(
            mariaReadNotificationRequest);
        Ensure(
            mariaReadNotificationResponse.StatusCode == HttpStatusCode.OK,
            "Le marquage individuel MariaDB devait réussir.");

        using var mariaForeignNotificationRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/portal/notifications/{isolationNotificationId}/read",
            sessionToken);
        using var mariaForeignNotificationResponse = await client.SendAsync(
            mariaForeignNotificationRequest);
        Ensure(
            mariaForeignNotificationResponse.StatusCode
                == HttpStatusCode.NotFound,
            "Un client ne doit pas marquer la notification d'un autre client.");

        using var mariaReadAllRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/portal/notifications/read-all",
            sessionToken);
        using var mariaReadAllResponse = await client.SendAsync(
            mariaReadAllRequest);
        Ensure(
            mariaReadAllResponse.StatusCode == HttpStatusCode.OK,
            "Le marquage global MariaDB devait réussir.");

        using var mariaClientDetailRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/portal/support-requests/{workflowSupportRequestId}",
            sessionToken);
        using var mariaClientDetailResponse = await client.SendAsync(
            mariaClientDetailRequest);
        var mariaClientDetailText =
            await mariaClientDetailResponse.Content.ReadAsStringAsync();
        Ensure(
            mariaClientDetailResponse.StatusCode == HttpStatusCode.OK
            && mariaClientDetailText.Contains(
                mariaPublicMessage,
                StringComparison.Ordinal)
            && mariaClientDetailText.Contains(
                mariaClientSupportReply,
                StringComparison.Ordinal)
            && mariaClientDetailText.Contains(
                "\"authorLabel\":\"Vous\"",
                StringComparison.Ordinal)
            && !mariaClientDetailText.Contains(
                mariaPrivateNote,
                StringComparison.Ordinal)
            && !mariaClientDetailText.Contains(
                "internalNotes",
                StringComparison.OrdinalIgnoreCase),
            "La séparation note interne/message public MariaDB est invalide.");

        using var mariaAdminSupportDetailRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/admin/support-requests/{workflowSupportRequestId}",
            adminSessionToken);
        using var mariaAdminSupportDetailResponse = await client.SendAsync(
            mariaAdminSupportDetailRequest);
        var mariaAdminSupportDetailText =
            await mariaAdminSupportDetailResponse.Content.ReadAsStringAsync();
        Ensure(
            mariaAdminSupportDetailResponse.StatusCode == HttpStatusCode.OK
            && mariaAdminSupportDetailText.Contains(
                mariaClientSupportReply,
                StringComparison.Ordinal)
            && mariaAdminSupportDetailText.Contains(
                "\"authorType\":\"client\"",
                StringComparison.Ordinal),
            "La réponse client support MariaDB devait être visible par l'admin.");

        using var mariaClientServiceDetailRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/portal/service-requests/{workflowServiceRequestId}",
            sessionToken);
        using var mariaClientServiceDetailResponse = await client.SendAsync(
            mariaClientServiceDetailRequest);
        var mariaClientServiceDetailText =
            await mariaClientServiceDetailResponse.Content.ReadAsStringAsync();
        Ensure(
            mariaClientServiceDetailResponse.StatusCode == HttpStatusCode.OK
            && mariaClientServiceDetailText.Contains(
                mariaClientServiceReply,
                StringComparison.Ordinal)
            && !mariaClientServiceDetailText.Contains(
                "internalNotes",
                StringComparison.OrdinalIgnoreCase),
            "La conversation service MariaDB devait rester publique.");

        await VerifyWorkflowPersistenceAsync(
            workflowSupportRequestId,
            workflowServiceRequestId);

        using var isolationRequest = new HttpRequestMessage(
            HttpMethod.Post,
            $"{mariaDbBaseUrl}/internal/portal/support-requests")
        {
            Content = JsonContent.Create(new
            {
                serviceId = isolationServiceId,
                priority = "normal",
                subject = "Test isolation client",
                description = "Cette demande opt-in doit être refusée."
            })
        };
        isolationRequest.Headers.Add(sessionHeader, sessionToken);
        using var isolationResponse = await client.SendAsync(isolationRequest);
        Ensure(
            isolationResponse.StatusCode == HttpStatusCode.Forbidden,
            "Un service MariaDB d'un autre client devait être refusé.");

        using var adStatusRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mariaDbBaseUrl}/internal/admin/ad/status",
            adminSessionToken);
        using var adStatusResponse = await client.SendAsync(adStatusRequest);
        using var adStatusPayload = JsonDocument.Parse(
            await adStatusResponse.Content.ReadAsStringAsync());
        Ensure(
            adStatusResponse.StatusCode == HttpStatusCode.OK,
            "Le diagnostic AD conditionnel ne répond pas avec HTTP 200.");
        Ensure(
            adStatusPayload.RootElement.GetProperty("mode").GetString()
                == "disabled",
            "Le test MariaDB ne doit pas activer Active Directory.");
    }
    finally
    {
        var adminEmail = Environment.GetEnvironmentVariable(
            "DEMO_INTERNAL_ADMIN_EMAIL");
        if (!string.IsNullOrWhiteSpace(adminEmail))
        {
            await ResetLoginFailureFixtureAsync(adminEmail);
        }
        if (adLinkFixtureId is not null)
        {
            await DeleteCustomerAdLinkAsync(adLinkFixtureId);
        }
        await CleanupIsolationFixtureAsync(
            isolationCustomerId,
            isolationServiceId,
            isolationSupportRequestId);
        await CleanupWorkflowFixtureAsync(
            workflowSupportRequestId,
            workflowServiceRequestId);
        await api.StopAsync();
    }
}

async Task VerifyDownloadsAsync(
    HttpClient client,
    string baseUrl,
    string clientSessionToken,
    string adminSessionToken)
{
    using var unauthenticatedResponse = await client.GetAsync(
        $"{baseUrl}/internal/portal/downloads");
    Ensure(
        unauthenticatedResponse.StatusCode == HttpStatusCode.Unauthorized,
        "Les téléchargements portail doivent refuser l'absence de session.");

    var categories = await GetJsonArrayAsync(
        CreateSessionRequest(
            HttpMethod.Get,
            $"{baseUrl}/internal/admin/download-categories",
            adminSessionToken),
        HttpStatusCode.OK,
        "La liste admin des catégories de téléchargement doit répondre HTTP 200.");
    Ensure(
        categories.GetArrayLength() >= 5,
        "Les catégories de téléchargement par défaut doivent être semées.");

    var defaultCategoryId = categories.EnumerateArray()
            .FirstOrDefault(category =>
                category.GetProperty("slug").GetString() == "logiciels")
            .GetProperty("id")
            .GetString()
        ?? throw new InvalidOperationException(
            "La catégorie par défaut 'logiciels' est introuvable.");

    var hiddenDownloadId = await CreateDownloadAsync(new
    {
        categoryId = defaultCategoryId,
        title = "RDP suspendu",
        shortDescription =
            "Fichier réservé à un service suspendu pour le test d'autorisation.",
        resourceType = "rdp",
        sourceKind = "external_url",
        visibilityMode = "targeted",
        status = "active",
        externalUrl = "https://downloads.example.invalid/rdp-hidden.rdp",
        versionLabel = "v1",
        installationInstructions = "À utiliser uniquement après réactivation.",
        displayOrder = 10,
        visibilityRules = new[]
        {
            new
            {
                targetType = "service_type",
                targetValue = "rds"
            }
        }
    });
    var unauthorizedServiceDownloadId = await CreateDownloadAsync(new
    {
        categoryId = defaultCategoryId,
        title = "Outil de supervision",
        shortDescription =
            "Outil réservé à un service de supervision absent des droits du client.",
        resourceType = "software",
        sourceKind = "external_url",
        visibilityMode = "targeted",
        status = "active",
        externalUrl = "https://downloads.example.invalid/monitoring-tool.exe",
        versionLabel = "v1",
        installationInstructions = "Installer uniquement pour un service supervisé.",
        displayOrder = 15,
        visibilityRules = new[]
        {
            new
            {
                targetType = "service_type",
                targetValue = "monitoring"
            }
        }
    });
    var externalDownloadId = await CreateDownloadAsync(new
    {
        categoryId = defaultCategoryId,
        title = "Guide support distant",
        shortDescription =
            "Documentation visible pour les services support actifs.",
        resourceType = "document",
        sourceKind = "external_url",
        visibilityMode = "targeted",
        status = "active",
        externalUrl = "https://downloads.example.invalid/guide-support.pdf",
        versionLabel = "2026.07",
        installationInstructions = "Ouvrir le guide avant la première connexion.",
        displayOrder = 20,
        visibilityRules = new[]
        {
            new
            {
                targetType = "service_type",
                targetValue = "support"
            }
        }
    });
    var internalDownloadPayload = new
    {
        categoryId = defaultCategoryId,
        title = "Script support sécurisé",
        shortDescription =
            "Script interne visible pour les services support actifs.",
        resourceType = "script",
        sourceKind = "internal_file",
        visibilityMode = "targeted",
        status = "inactive",
        externalUrl = (string?)null,
        versionLabel = "2.0.0",
        installationInstructions = "Exécuter le script avec les droits habituels.",
        displayOrder = 30,
        visibilityRules = new[]
        {
            new
            {
                targetType = "service_type",
                targetValue = "support"
            }
        }
    };
    var internalDownloadId = await CreateDownloadAsync(internalDownloadPayload);

    var internalDetailBeforeUpload = await GetJsonObjectAsync(
        CreateSessionRequest(
            HttpMethod.Get,
            $"{baseUrl}/internal/admin/downloads/{internalDownloadId}",
            adminSessionToken),
        HttpStatusCode.OK,
        "La fiche admin du téléchargement interne doit être lisible.");
    Ensure(
        internalDetailBeforeUpload.GetProperty("sourceKind").GetString()
            == "internal_file"
        && internalDetailBeforeUpload.GetProperty("status").GetString()
            == "inactive",
        "Le téléchargement interne doit démarrer inactif avant upload.");

    await UploadDownloadFileAsync(
        client,
        baseUrl,
        adminSessionToken,
        internalDownloadId,
        "support-script-v1.ps1",
        "Write-Output 'v1'");
    await UploadDownloadFileAsync(
        client,
        baseUrl,
        adminSessionToken,
        internalDownloadId,
        "support-script-v2.ps1",
        "Write-Output 'v2'");

    using (var activateRequest = CreateSessionRequest(
               HttpMethod.Patch,
               $"{baseUrl}/internal/admin/downloads/{internalDownloadId}",
               adminSessionToken))
    {
        activateRequest.Content = JsonContent.Create(new
        {
            categoryId = defaultCategoryId,
            title = "Script support sécurisé",
            shortDescription =
                "Script interne visible pour les services support actifs.",
            resourceType = "script",
            sourceKind = "internal_file",
            visibilityMode = "targeted",
            status = "active",
            externalUrl = (string?)null,
            versionLabel = "2.0.1",
            installationInstructions =
                "Exécuter le script avec les droits habituels.",
            displayOrder = 30,
            visibilityRules = new[]
            {
                new
                {
                    targetType = "service_type",
                    targetValue = "support"
                }
            }
        });
        using var activateResponse = await client.SendAsync(activateRequest);
        using var activatePayload = JsonDocument.Parse(
            await activateResponse.Content.ReadAsStringAsync());
            Ensure(
            activateResponse.StatusCode == HttpStatusCode.OK,
            "L'activation du téléchargement interne après upload doit réussir.");
            Ensure(
            activatePayload.RootElement.GetProperty("changed").GetBoolean(),
            "L'activation du téléchargement interne doit être marquée changed.");
    }

    var adminDownloads = await GetJsonArrayAsync(
        CreateSessionRequest(
            HttpMethod.Get,
            $"{baseUrl}/internal/admin/downloads",
            adminSessionToken),
        HttpStatusCode.OK,
        "La liste admin des téléchargements doit répondre HTTP 200.");
    Ensure(
        adminDownloads.EnumerateArray().Any(item =>
            item.GetProperty("id").GetString() == hiddenDownloadId)
        && adminDownloads.EnumerateArray().Any(item =>
            item.GetProperty("id").GetString() == unauthorizedServiceDownloadId)
        && adminDownloads.EnumerateArray().Any(item =>
            item.GetProperty("id").GetString() == externalDownloadId)
        && adminDownloads.EnumerateArray().Any(item =>
            item.GetProperty("id").GetString() == internalDownloadId),
        "La liste admin doit exposer les téléchargements créés.");

    using (var categoryDeleteRequest = CreateSessionRequest(
               HttpMethod.Delete,
               $"{baseUrl}/internal/admin/download-categories/{defaultCategoryId}",
               adminSessionToken))
    {
        using var categoryDeleteResponse = await client.SendAsync(
            categoryDeleteRequest);
        var categoryDeleteText = await categoryDeleteResponse.Content
            .ReadAsStringAsync();
            Ensure(
            categoryDeleteResponse.StatusCode == HttpStatusCode.Conflict,
            "Une catégorie utilisée doit refuser la suppression.");
            Ensure(
            categoryDeleteText.TrimStart().StartsWith("{", StringComparison.Ordinal),
            $"Le refus de suppression de catÃ©gorie doit retourner du JSON. ReÃ§u: {categoryDeleteText}");
        using var categoryDeletePayload = JsonDocument.Parse(categoryDeleteText);
        Ensure(
            categoryDeletePayload.RootElement.GetProperty("code").GetString()
                == "DOWNLOAD_CATEGORY_NOT_EMPTY",
            "Le refus de suppression de catégorie doit exposer le code attendu.");
    }

    var portalDownloads = await GetJsonArrayAsync(
        CreateSessionRequest(
            HttpMethod.Get,
            $"{baseUrl}/internal/portal/downloads",
            clientSessionToken),
        HttpStatusCode.OK,
        "La liste portail des téléchargements doit répondre HTTP 200.");
    var visibleDownloadIds = portalDownloads.EnumerateArray()
        .SelectMany(category => category.GetProperty("items").EnumerateArray())
        .Select(item => item.GetProperty("id").GetString())
        .Where(id => !string.IsNullOrWhiteSpace(id))
        .ToHashSet(StringComparer.Ordinal);
    Ensure(
        visibleDownloadIds.Contains(externalDownloadId)
        && visibleDownloadIds.Contains(internalDownloadId)
        && !visibleDownloadIds.Contains(hiddenDownloadId)
        && !visibleDownloadIds.Contains(unauthorizedServiceDownloadId),
        "Le portail doit filtrer les téléchargements selon les droits actifs.");

    using (var hiddenFileRequest = CreateSessionRequest(
               HttpMethod.Get,
               $"{baseUrl}/internal/portal/downloads/{hiddenDownloadId}/file",
               clientSessionToken))
    {
        using var hiddenFileResponse = await client.SendAsync(hiddenFileRequest);
        Ensure(
            hiddenFileResponse.StatusCode == HttpStatusCode.NotFound,
            "Un téléchargement non autorisé doit répondre HTTP 404.");
    }

    using (var unauthorizedServiceFileRequest = CreateSessionRequest(
               HttpMethod.Get,
               $"{baseUrl}/internal/portal/downloads/{unauthorizedServiceDownloadId}/file",
               clientSessionToken))
    {
        using var unauthorizedServiceFileResponse = await client.SendAsync(
            unauthorizedServiceFileRequest);
        Ensure(
            unauthorizedServiceFileResponse.StatusCode == HttpStatusCode.NotFound,
            "Un téléchargement ciblé sur un service absent des droits du client doit répondre HTTP 404.");
    }

    using (var redirectHandler = new HttpClientHandler
           {
               UseProxy = false,
               AllowAutoRedirect = false
           })
    using (var redirectClient = new HttpClient(redirectHandler))
    using (var externalFileRequest = CreateSessionRequest(
               HttpMethod.Get,
               $"{baseUrl}/internal/portal/downloads/{externalDownloadId}/file",
               clientSessionToken))
    {
        using var externalFileResponse = await redirectClient.SendAsync(
            externalFileRequest);
        Ensure(
            externalFileResponse.StatusCode == HttpStatusCode.Redirect,
            "Un téléchargement externe visible doit répondre par redirection.");
        Ensure(
            string.Equals(
                externalFileResponse.Headers.Location?.ToString(),
                "https://downloads.example.invalid/guide-support.pdf",
                StringComparison.Ordinal),
            "La redirection externe doit conserver l'URL configurée.");
    }

    using (var internalFileRequest = CreateSessionRequest(
               HttpMethod.Get,
               $"{baseUrl}/internal/portal/downloads/{internalDownloadId}/file",
               clientSessionToken))
    {
        using var internalFileResponse = await client.SendAsync(internalFileRequest);
        Ensure(
            internalFileResponse.StatusCode == HttpStatusCode.OK,
            "Le téléchargement interne visible doit répondre HTTP 200.");
        var internalFileBody = await internalFileResponse.Content.ReadAsStringAsync();
        Ensure(
            internalFileBody.Contains("v2", StringComparison.Ordinal),
            "Le binaire servi doit être le dernier fichier uploadé.");
    }

    using (var deleteFileRequest = CreateSessionRequest(
               HttpMethod.Delete,
               $"{baseUrl}/internal/admin/downloads/{internalDownloadId}/file",
               adminSessionToken))
    {
        using var deleteFileResponse = await client.SendAsync(deleteFileRequest);
        Ensure(
            deleteFileResponse.StatusCode == HttpStatusCode.OK,
            "La suppression du fichier interne doit répondre HTTP 200.");
    }

    var internalDetailAfterDelete = await GetJsonObjectAsync(
        CreateSessionRequest(
            HttpMethod.Get,
            $"{baseUrl}/internal/admin/downloads/{internalDownloadId}",
            adminSessionToken),
        HttpStatusCode.OK,
        "La fiche admin du téléchargement interne doit rester lisible après suppression du fichier.");
    Ensure(
        internalDetailAfterDelete.GetProperty("status").GetString()
            == "inactive"
        && internalDetailAfterDelete.GetProperty("fileOriginalName").ValueKind
            == JsonValueKind.Null,
        "La suppression du fichier doit désactiver la ressource interne.");

    foreach (var resourceId in new[]
    {
        hiddenDownloadId,
        unauthorizedServiceDownloadId,
        externalDownloadId,
        internalDownloadId
    })
    {
        using var deleteRequest = CreateSessionRequest(
            HttpMethod.Delete,
            $"{baseUrl}/internal/admin/downloads/{resourceId}",
            adminSessionToken);
        using var deleteResponse = await client.SendAsync(deleteRequest);
        Ensure(
            deleteResponse.StatusCode == HttpStatusCode.OK,
            $"La suppression admin du téléchargement {resourceId} doit réussir.");
    }

    async Task<string> CreateDownloadAsync(object payload)
    {
        using var request = CreateSessionRequest(
            HttpMethod.Post,
            $"{baseUrl}/internal/admin/downloads",
            adminSessionToken);
        request.Content = JsonContent.Create(payload);
        using var response = await client.SendAsync(request);
        using var document = JsonDocument.Parse(
            await response.Content.ReadAsStringAsync());
        Ensure(
            response.StatusCode == HttpStatusCode.OK,
            "La création admin d'un téléchargement doit répondre HTTP 200.");
        return document.RootElement.GetProperty("id").GetString()
            ?? throw new InvalidOperationException(
                "La création admin d'un téléchargement ne retourne aucun identifiant.");
    }

    async Task UploadDownloadFileAsync(
        HttpClient httpClient,
        string currentBaseUrl,
        string currentAdminSessionToken,
        string resourceId,
        string fileName,
        string fileContent)
    {
        using var request = CreateSessionRequest(
            HttpMethod.Post,
            $"{currentBaseUrl}/internal/admin/downloads/{resourceId}/file",
            currentAdminSessionToken);
        using var multipart = new MultipartFormDataContent();
        using var fileBytes = new ByteArrayContent(
            Encoding.UTF8.GetBytes(fileContent));
        fileBytes.Headers.ContentType =
            new MediaTypeHeaderValue("application/octet-stream");
        multipart.Add(fileBytes, "file", fileName);
        request.Content = multipart;
        using var response = await httpClient.SendAsync(request);
        using var payload = JsonDocument.Parse(
            await response.Content.ReadAsStringAsync());
        Ensure(
            response.StatusCode == HttpStatusCode.OK,
            "L'upload du fichier de téléchargement doit répondre HTTP 200.");
        Ensure(
            payload.RootElement.GetProperty("changed").GetBoolean(),
            "L'upload du fichier de téléchargement doit être marqué changed.");
    }

    async Task<JsonElement> GetJsonArrayAsync(
        HttpRequestMessage request,
        HttpStatusCode expectedStatusCode,
        string failureMessage)
    {
        using (request)
        {
            using var response = await client.SendAsync(request);
            using var document = JsonDocument.Parse(
                await response.Content.ReadAsStringAsync());
            Ensure(response.StatusCode == expectedStatusCode, failureMessage);
        Ensure(
            document.RootElement.ValueKind == JsonValueKind.Array,
            "Le payload JSON attendu doit être un tableau.");
            return document.RootElement.Clone();
        }
    }

    async Task<JsonElement> GetJsonObjectAsync(
        HttpRequestMessage request,
        HttpStatusCode expectedStatusCode,
        string failureMessage)
    {
        using (request)
        {
            using var response = await client.SendAsync(request);
            using var document = JsonDocument.Parse(
                await response.Content.ReadAsStringAsync());
            Ensure(response.StatusCode == expectedStatusCode, failureMessage);
        Ensure(
            document.RootElement.ValueKind == JsonValueKind.Object,
            "Le payload JSON attendu doit être un objet.");
            return document.RootElement.Clone();
        }
    }
}

async Task RunKoxoExportHttpTestsAsync()
{
    var baseUrl = SmokeTestRuntimeHelpers.CreateLoopbackBaseUrl();
    const string serviceAuthToken = "NOT_A_REAL_KOXO_SERVICE_AUTH_VALUE_V040";
    using var api = StartApi(
        baseUrl,
        startInfo =>
        {
            startInfo.Environment["ASPNETCORE_ENVIRONMENT"] = "Staging";
            startInfo.Environment["DOTNET_ENVIRONMENT"] = "Staging";
            startInfo.Environment["SQL_PROVIDER"] = "mariadb";
            startInfo.Environment["SQL_HOST"] = "127.0.0.1";
            startInfo.Environment["SQL_PORT"] = "3306";
            startInfo.Environment["SQL_DATABASE"] = "koxo-auth-guard";
            startInfo.Environment["SQL_USERNAME"] = "koxo-auth-guard";
            startInfo.Environment["SQL_PASSWORD"] =
                "NOT_A_REAL_SQL_KOXO_AUTH_VALUE_V040";
            startInfo.Environment["SERVICE_AUTH_TOKEN"] = serviceAuthToken;
            startInfo.Environment["SESSION_COOKIE_SECURE"] = "true";
            startInfo.Environment["AD_INTEGRATION_MODE"] = "disabled";
            foreach (var variable in new[]
            {
                "DEMO_PORTAL_EMAIL",
                "DEMO_PORTAL_PASSWORD",
                "DEMO_PORTAL_STATUS",
                "DEMO_INTERNAL_ADMIN_EMAIL",
                "DEMO_INTERNAL_ADMIN_PASSWORD"
            })
            {
                startInfo.Environment.Remove(variable);
            }
        });
    using var handler = new HttpClientHandler { UseProxy = false };
    using var client = new HttpClient(handler);

    try
    {
        using var healthResponse = await WaitForHealthAsync(
            client,
            api.Process,
            baseUrl,
            api.Logs);
        Ensure(
            healthResponse.IsSuccessStatusCode,
            "Le health check staging doit repondre pour tester l'export KoXo.");

        using var missingHeaderResponse = await client.GetAsync(
            $"{baseUrl}/internal/koxo/users");
        using var missingHeaderPayload = JsonDocument.Parse(
            await missingHeaderResponse.Content.ReadAsStringAsync());
        Ensure(
            missingHeaderResponse.StatusCode == HttpStatusCode.Unauthorized
            && missingHeaderPayload.RootElement.GetProperty("code").GetString()
                == "SERVICE_AUTH_REQUIRED",
            "L'export KoXo prive doit exiger X-Service-Auth hors Development.");

        using var invalidHeaderRequest = new HttpRequestMessage(
            HttpMethod.Get,
            $"{baseUrl}/internal/koxo/users");
        invalidHeaderRequest.Headers.Add(
            serviceAuthHeader,
            "NOT_A_REAL_INVALID_KOXO_SERVICE_AUTH_V040");
        using var invalidHeaderResponse = await client.SendAsync(
            invalidHeaderRequest);
        using var invalidHeaderPayload = JsonDocument.Parse(
            await invalidHeaderResponse.Content.ReadAsStringAsync());
        Ensure(
            invalidHeaderResponse.StatusCode == HttpStatusCode.Unauthorized
            && invalidHeaderPayload.RootElement.GetProperty("code").GetString()
                == "SERVICE_AUTH_REQUIRED",
            "Un X-Service-Auth invalide doit etre refuse sur /internal/koxo/users.");

        using var validHeaderRequest = new HttpRequestMessage(
            HttpMethod.Get,
            $"{baseUrl}/internal/koxo/users");
        validHeaderRequest.Headers.Add(serviceAuthHeader, serviceAuthToken);
        validHeaderRequest.Headers.Add(correlationHeader, "v0.40-koxo-http");
        using var validHeaderResponse = await client.SendAsync(validHeaderRequest);
        var validHeaderText = await validHeaderResponse.Content.ReadAsStringAsync();
        Ensure(
            !validHeaderText.Contains(
                "SERVICE_AUTH_REQUIRED",
                StringComparison.Ordinal)
            && !validHeaderText.Contains(
                "password",
                StringComparison.OrdinalIgnoreCase),
            "Un X-Service-Auth valide ne doit pas etre rejete par le garde KoXo ni exposer de mot de passe.");
    }
    finally
    {
        await api.StopAsync();
    }
}

// Export GET /internal/koxo/users d'une instance DEV, sur fixtures : aucune
// base ni aucun mot de passe en attente reels (un export reel les consomme).
async Task RunKoxoNamespaceExportTestsAsync()
{
    var dev = KoxoNamespaceTests.DevNamespace();
    using var scope = KoxoNamespace.BeginTestScope(dev);

    var devRepository = new InMemoryKoxoRepository(
    [
        new KoxoExportCandidate(
            "portal-user-dev-1",
            "DEV-CLI-ABCDEF",
            "CLI-D000001",
            "madame",
            "Zoe",
            "Hounsa",
            "1994-03-22",
            "zoe.hounsa@example.invalid"),
        new KoxoExportCandidate(
            "portal-user-dev-2",
            "DEV-CLI-GHJKMN",
            "CLI-D000002",
            "monsieur",
            "Yann",
            "Kervella",
            "1980-06-01",
            "yann.kervella@example.invalid",
            IsDemo: true,
            KoxoGroupReference: "DEV-CLI-PQRSTU")
    ]);
    var devPayload = await new KoxoExportService(devRepository, NewPendingPasswordStore())
        .ExportAsync("api", "koxo-namespace-dev", "192.168.100.221", CancellationToken.None);
    var devClient = devPayload.Users.Single(user => user.IdentifiantUnique == "CLI-D000001");
    var devTrial = devPayload.Users.Single(user => user.IdentifiantUnique == "CLI-D000002");
    Ensure(
        devPayload.UserCount == 2
        && devClient.GroupePrimaire == "CLIENTS DEV"
        && devClient.GroupeSecondaire == "DEV-CLI-ABCDEF"
        && devTrial.GroupePrimaire == "CLIENTS DEV DEMO"
        && devTrial.GroupeSecondaire == "DEMO-DEV-CLI-PQRSTU",
        "L'export DEV doit publier ses identifiants, ses OU et ses profils, jamais ceux de la production.");
    Ensure(
        devPayload.Users.All(user =>
            user.IdentifiantUnique.StartsWith("CLI-D", StringComparison.Ordinal)
            && user.GroupePrimaire is not "CLIENTS" and not "CLIENTS DÉMO"),
        "Aucune ligne de l'export DEV ne doit viser un profil KoXo de production.");

    // Un identifiant de production dans une instance DEV est refuse, et tout
    // l'export avec lui : fail-closed, comme toute ligne invalide.
    var mixedRepository = new InMemoryKoxoRepository(
    [
        new KoxoExportCandidate(
            "portal-user-dev-1",
            "DEV-CLI-ABCDEF",
            "CLI-D000001",
            "madame",
            "Zoe",
            "Hounsa",
            "1994-03-22",
            "zoe.hounsa@example.invalid"),
        new KoxoExportCandidate(
            "portal-user-prod-shaped",
            "DEV-CLI-VWXYZ2",
            "CLI-000001",
            "monsieur",
            "Alain",
            "Prod",
            "1970-01-01",
            "alain.prod@example.invalid")
    ]);
    try
    {
        await new KoxoExportService(mixedRepository, NewPendingPasswordStore())
            .ExportAsync("api", "koxo-namespace-mixed", "192.168.100.221", CancellationToken.None);
        throw new InvalidOperationException(
            "Un identifiant de production ne doit jamais sortir d'un export DEV.");
    }
    catch (KoxoValidationException exception)
    {
        Ensure(
            exception.InvalidUsers.Any(user =>
                user.PortalUserId == "portal-user-prod-shaped"
                && user.Fields.Contains("identifiantUnique")),
            "Le refus doit designer l'identifiant hors namespace.");
    }
}

async Task RunKoxoExportServiceTestsAsync()
{
    KoxoAdditionalQualitiesTests.Run();
    KoxoQualityMariaDbTests.VerifyTargetGuard();
    KoxoQualityConfigurationTests.Run();
    await KoxoQualityDispatcherTests.RunAsync();
    await HttpKoxoQualityExecutorTests.RunAsync();
    using (KoxoNamespace.BeginTestScope(KoxoNamespaceTests.DevNamespace()))
    {
    var qualityProvider = new TestKoxoQualitiesProvider();
    var qualityRepository = new InMemoryKoxoRepository([
        new KoxoExportCandidate("portal-quality", "DEV-CLI-QUALITY", "CLI-D000051", "monsieur",
            "Noe", "Test", "1990-01-01", "noe@example.invalid", CustomerId: "customer-quality"),
        new KoxoExportCandidate("portal-other", "DEV-CLI-QUALITY", "CLI-D000052", "monsieur",
            "Autre", "Test", "1990-01-01", "autre@example.invalid", CustomerId: "customer-quality")]);
    var qualityService = new KoxoExportService(qualityRepository, NewPendingPasswordStore(), qualityProvider);
    var qualityPayload = await qualityService.ExportAsync("test", "qualities", null, CancellationToken.None);
    Ensure(qualityPayload.SchemaVersion == 3 && qualityProvider.Calls == 1
        && qualityPayload.Users.Single(user => user.IdentifiantUnique == "CLI-D000051").QualitesSupplementaires == "GG_RDS,GG_VPN"
        && qualityPayload.Users.Single(user => user.IdentifiantUnique == "CLI-D000052").QualitesSupplementaires == "",
        "Les qualites sont triees, dedupliquees et bornees a leur identite.");
    qualityProvider.Groups = [];
    qualityPayload = await qualityService.ExportAsync("test", "qualities-revoked", null, CancellationToken.None);
    Ensure(qualityPayload.Users.All(user => user.QualitesSupplementaires == ""), "Un retrait produit une cellule vide explicite.");
    Ensure(JsonSerializer.Serialize(qualityPayload, new JsonSerializerOptions(JsonSerializerDefaults.Web)).Contains("\"qualitesSupplementaires\":\"\"", StringComparison.Ordinal),
        "La v3 doit serialiser explicitement la cellule vide de retrait.");
    qualityProvider.Groups = ["GG_VPN,GG_ADMIN"];
    try {
        await qualityService.ExportAsync("test", "qualities-injection", null, CancellationToken.None);
        throw new InvalidOperationException("Un nom ne doit pas injecter une seconde qualite.");
    } catch (KoxoValidationException ex) {
        Ensure(ex.InvalidUsers.Any(user => user.Fields.Contains("qualitesSupplementaires")), "Nom de qualite invalide refuse.");
    }
    }
    var sortableRepository = new InMemoryKoxoRepository(
    [
        new KoxoExportCandidate(
            "portal-user-2",
            "CLI-Z",
            "CLI-000002",
            "madame",
            "Beta",
            "Anne",
            "1988-03-12",
            "anne.beta@example.invalid"),
        new KoxoExportCandidate(
            "portal-user-1",
            "CLI-A",
            "CLI-000010",
            "monsieur",
            "Alpha",
            "Zed",
            "1981-01-07",
            "zed.alpha@example.invalid"),
        new KoxoExportCandidate(
            "portal-user-3",
            "CLI-A",
            "CLI-000001",
            "madame",
            "Aardvark",
            "Zoe",
            "1992-10-02",
            "zoe.aardvark@example.invalid")
    ]);
    var prodQualityProvider = new TestKoxoQualitiesProvider { ThrowOnCall = true };
    var sortableService = new KoxoExportService(sortableRepository, NewPendingPasswordStore(), prodQualityProvider);
    var sortablePayload = await sortableService.ExportAsync(
        "api",
        "v0.40-koxo-sort",
        "127.0.0.1",
        CancellationToken.None);
    Ensure(prodQualityProvider.Calls == 0
        && !JsonSerializer.Serialize(sortablePayload).Contains("qualitesSupplementaires", StringComparison.OrdinalIgnoreCase),
        "La production doit conserver exactement le contrat v2 sans appeler le provider de qualites.");

    Ensure(
        sortablePayload.SchemaVersion == 2
        && sortablePayload.UserCount == 3
        && sortablePayload.Users.Count == 3
        && DateTimeOffset.TryParse(sortablePayload.GeneratedAt, out _),
        "Le payload KoXo valide doit exposer schemaVersion=2, un generatedAt ISO et un userCount exact.");
    EnsureSequenceEqual(
        sortablePayload.Users.Select(user => user.IdentifiantUnique).ToArray(),
        ["CLI-000001", "CLI-000010", "CLI-000002"],
        "Le tri KoXo doit etre deterministe par groupe secondaire puis identifiant unique.");
    Ensure(
        !JsonSerializer.Serialize(sortablePayload)
            .Contains("password", StringComparison.OrdinalIgnoreCase),
        "Le payload KoXo ne doit jamais exposer de mot de passe.");

    var secondPayload = await sortableService.ExportAsync(
        "api",
        "v0.40-koxo-sort-repeat",
        "127.0.0.1",
        CancellationToken.None);
    EnsureSequenceEqual(
        secondPayload.Users.Select(user => user.IdentifiantUnique).ToArray(),
        sortablePayload.Users.Select(user => user.IdentifiantUnique).ToArray(),
        "Un export KoXo repete ne doit pas recalculer les identifiants uniques.");

    var splitRepository = new InMemoryKoxoRepository(
    [
        new KoxoExportCandidate(
            "portal-user-paying",
            "CLI-000001",
            "CLI-000001",
            "monsieur",
            "Payant",
            "Paul",
            "1980-01-02",
            "paul.payant@example.invalid"),
        new KoxoExportCandidate(
            "portal-user-trial",
            "DEMO-abcdef0123456789abcdef",
            "CLI-000002",
            "madame",
            "Essai",
            "Emma",
            "1990-05-06",
            "emma.essai@example.invalid",
            IsDemo: true,
            KoxoGroupReference: "CLI-000042"),
        new KoxoExportCandidate(
            "portal-user-legacy-trial",
            "DEMO-fedcba9876543210fedcba",
            "CLI-000003",
            "madame",
            "Ancienne",
            "Alice",
            "1975-11-30",
            "alice.ancienne@example.invalid",
            IsDemo: true)
    ]);
    var splitService = new KoxoExportService(splitRepository, NewPendingPasswordStore());
    var splitPayload = await splitService.ExportAsync(
        "api",
        "v1.1-koxo-split",
        "127.0.0.1",
        CancellationToken.None);

    var payingUser = splitPayload.Users.Single(user =>
        user.IdentifiantUnique == "CLI-000001");
    var trialUser = splitPayload.Users.Single(user =>
        user.IdentifiantUnique == "CLI-000002");
    var legacyTrialUser = splitPayload.Users.Single(user =>
        user.IdentifiantUnique == "CLI-000003");

    Ensure(
        payingUser.GroupePrimaire == "CLIENTS"
        && trialUser.GroupePrimaire == "CLIENTS DÉMO"
        && legacyTrialUser.GroupePrimaire == "CLIENTS DÉMO",
        "L'export KoXo doit aiguiller chaque identite vers le groupe primaire de son profil.");

    Ensure(
        splitPayload.Users.All(user =>
            user.GroupePrimaire is "CLIENTS" or "CLIENTS DÉMO"),
        "Aucune identite ne doit porter un groupe primaire inconnu : elle n'atteindrait aucun CSV, donc passerait pour orpheline et serait desactivee.");

    // Le prefixe n'est pas decoratif : KoXo ne cree un groupe secondaire que
    // s'il est nouveau pour sa propre base. Avec le meme nom des deux cotes de
    // la separation, l'identite migree perd son groupe DEFINITIVEMENT.
    Ensure(
        trialUser.GroupeSecondaire == "DEMO-CLI-000042"
        && payingUser.GroupeSecondaire == "CLI-000001"
        && trialUser.GroupeSecondaire != payingUser.GroupeSecondaire,
        "Le groupe secondaire d'un essai doit deriver du code reserve avec un prefixe qui le distingue de l'OU definitive.");

    Ensure(
        legacyTrialUser.GroupeSecondaire == "DEMO-CLI-DEMO",
        "Un essai cree avant la reservation systematique d'un code doit retomber sur l'OU commune, prefixee — l'exclure le ferait passer pour orphelin.");

    var invalidRepository = new InMemoryKoxoRepository(
    [
        new KoxoExportCandidate(
            "portal-user-4",
            "CLI-B",
            "CLI-000111",
            "madame",
            "Valide",
            "Alice",
            "1990-04-15",
            "alice.valide@example.invalid"),
        new KoxoExportCandidate(
            "portal-user-5",
            "CLI-B",
            "CLI-000111",
            "monsieur",
            "Doublon",
            "Bob",
            "1989-06-20",
            "bob.doublon@example.invalid"),
        new KoxoExportCandidate(
            "portal-user-6",
            "CLI-C",
            "CLI-000222",
            "autre",
            "SansDate",
            "Charlie",
            null,
            "charlie.sansdate@example.invalid")
    ]);
    var invalidService = new KoxoExportService(invalidRepository, NewPendingPasswordStore());
    KoxoValidationException? validationException = null;
    try
    {
        await invalidService.ExportAsync(
            "api",
            "v0.40-koxo-invalid",
            "127.0.0.1",
            CancellationToken.None);
    }
    catch (KoxoValidationException exception)
    {
        validationException = exception;
    }

    Ensure(
        validationException is not null
        && validationException.InvalidUsers.Count == 3
        && validationException.InvalidUsers.Count(user =>
            user.Fields.Contains("identifiantUnique", StringComparer.Ordinal)) == 2
        && validationException.InvalidUsers.Any(user =>
            user.Fields.Contains("civilite", StringComparer.Ordinal)
            && user.Fields.Contains("dateNaissance", StringComparer.Ordinal)),
        "Les doublons et invalidites KoXo doivent bloquer globalement l'export avec une erreur structuree.");

    var invalidDashboard = await invalidService.ValidateAndRecordAsync(
        "v0.40-koxo-dashboard",
        "127.0.0.1",
        CancellationToken.None);
    Ensure(
        invalidDashboard.InvalidUserCount == 3
        && invalidDashboard.ExportableUserCount == 0
        && invalidDashboard.LastRun is not null
        && string.Equals(
            invalidDashboard.LastRun.Status,
            "validation_failed",
            StringComparison.Ordinal)
        && invalidDashboard.Preview is null,
        "La validation KoXo admin doit enregistrer un audit persistant et refuser toute reponse partielle.");

    var configuration = new ConfigurationBuilder()
        .AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["DEMO_PORTAL_EMAIL"] = mockEmail,
            ["DEMO_PORTAL_PASSWORD"] = mockPassword,
            ["DEMO_PORTAL_STATUS"] = "active",
            ["DEMO_INTERNAL_ADMIN_EMAIL"] = mockAdminEmail,
            ["DEMO_INTERNAL_ADMIN_PASSWORD"] = mockAdminPassword
        })
        .Build();
    var authStore = new MockAuthenticationStore(
        configuration,
        new PortalPasswordService());
    var signupStore = new MockSignupStore();
    var signupRepository = new MockSignupRepository(signupStore, authStore);
    const string signupId = "signup-v040-koxo";
    await signupRepository.InsertPendingAsync(
        new SignupInsert(
            signupId,
            "Client test KoXo",
            "Alice Stable",
            "alice.stable@example.invalid",
            "0102030405",
            "Validation KoXo",
            new SignupCustomerData(
                "professionnel",
                "Client test KoXo",
                "alice.stable@example.invalid",
                "0102030405",
                "1 rue de la Stabilite",
                null,
                "29000",
                "Quimper",
                "France"),
            new SignupUserData(
                "madame",
                "Alice",
                "Stable",
                "1991-09-14",
                "AS",
                "Alice Stable",
                "alice.stable@example.invalid",
                "0102030405",
                true),
            "verification-hash",
            DateTime.UtcNow.AddHours(4),
            "127.0.0.1",
            "SmokeTests"),
        CancellationToken.None);
    await signupRepository.MarkEmailVerifiedAsync(signupId, CancellationToken.None);
    var approval = await signupRepository.ApproveAsync(
        new SignupApprovalRequest(
            signupId,
            "customer-v040-koxo",
            "CLI-DEMO-0042",
            new SignupCustomerData(
                "professionnel",
                "Client test KoXo",
                "alice.stable@example.invalid",
                "0102030405",
                "1 rue de la Stabilite",
                null,
                "29000",
                "Quimper",
                "France"),
            new SignupUserData(
                "madame",
                "Alice",
                "Stable",
                "1991-09-14",
                "AS",
                "Alice Stable",
                "alice.stable@example.invalid",
                "0102030405",
                true),
            "portal-user-v040-koxo",
            "password-hash",
            DateTime.UtcNow.AddHours(24)),
        CancellationToken.None);
    Ensure(
        approval is not null
        && string.Equals(
            approval.KoxoUniqueIdentifier,
            signupStore.Rows[signupId].ApprovedUserKoxoUniqueIdentifier,
            StringComparison.Ordinal)
        && approval.KoxoUniqueIdentifier.StartsWith(
            "CLI-",
            StringComparison.Ordinal),
        "L'identifiant unique KoXo doit etre attribue une fois a l'approbation et conserve en persistance.");
}

async Task RunKoxoSyncWebhookTriggerServiceTestsAsync()
{
    var captured = new CapturedRequestHandler((request, body) =>
    {
        var payload = JsonDocument.Parse(body);
        Ensure(
            request.Method == HttpMethod.Post,
            "Le webhook KoXo doit utiliser POST.");
        Ensure(
            request.RequestUri?.AbsoluteUri
                == "https://srv-21.example.invalid/internal/koxo/sync",
            "Le webhook KoXo doit viser l'URL configuree.");
        Ensure(
            request.Headers.Authorization?.Scheme == "Bearer"
            && request.Headers.Authorization.Parameter
                == "NOT_A_REAL_KOXO_SYNC_WEBHOOK_TOKEN_V041",
            "Le webhook KoXo doit porter un bearer token dedie.");
        Ensure(
            payload.RootElement.GetProperty("trigger").GetString()
                == "password_set"
            && payload.RootElement.GetProperty("portalUserId").GetString()
                == "portal-user-v041-koxo",
            "Le payload du webhook KoXo doit contenir le contexte du compte.");
        Ensure(
            !body.Contains("NOT_A_REAL_PASSWORD", StringComparison.Ordinal),
            "Le webhook KoXo ne doit jamais exposer le mot de passe.");
    });
    using var client = new HttpClient(captured);
    var loggerFactory = LoggerFactory.Create(_ => { });
    var service = new KoxoSyncWebhookTriggerService(
        new KoxoSyncWebhookRuntimeConfiguration(
            new Uri("https://srv-21.example.invalid/internal/koxo/sync"),
            "NOT_A_REAL_KOXO_SYNC_WEBHOOK_TOKEN_V041",
            TimeSpan.FromSeconds(5),
            false),
        new SingleHttpClientFactory(client),
        loggerFactory.CreateLogger<KoxoSyncWebhookTriggerService>());

    await service.TriggerAsync(
        new KoxoSyncWebhookTriggerRequest(
            "signup-v041-koxo",
            "portal-user-v041-koxo",
            "CLI-DEMO-0041",
            "password_set",
            "corr-v041-koxo",
            DateTime.UtcNow.ToString("O")),
        CancellationToken.None);

    Ensure(
        captured.RequestCount == 1,
        "Le service webhook KoXo doit emettre exactement une requete.");
}

async Task RunSignupKoxoWebhookTriggerTestsAsync()
{
    var configuration = new ConfigurationBuilder()
        .AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["DEMO_PORTAL_EMAIL"] = mockEmail,
            ["DEMO_PORTAL_PASSWORD"] = mockPassword,
            ["DEMO_PORTAL_STATUS"] = "active",
            ["DEMO_INTERNAL_ADMIN_EMAIL"] = mockAdminEmail,
            ["DEMO_INTERNAL_ADMIN_PASSWORD"] = mockAdminPassword
        })
        .Build();
    var authStore = new MockAuthenticationStore(
        configuration,
        new PortalPasswordService());
    var signupStore = new MockSignupStore();
    // Meme cablage que l'injection de dependances en mock : l'amorcage de
    // l'identite depose son secret par le magasin en memoire, et ses gardes
    // consultent les liens AD.
    var pendingPasswords = NewPendingPasswordStore();
    var linkRepository = new MockActiveDirectoryLinkRepository();
    var signupRepository = new MockSignupRepository(signupStore, authStore)
    {
        SealSink = pendingPasswords,
        LinkRepository = linkRepository
    };
    var trigger = new RecordingKoxoSyncWebhookTriggerService();
    const string signupId = "signup-v041-koxo-trigger";
    const string userId = "portal-user-v041-koxo-trigger";
    const string customerId = "customer-v041-koxo-trigger";
    const string customerReference = "CLI-DEMO-0042";
    const string passwordToken = "token-v041-koxo-trigger";

    await signupRepository.InsertPendingAsync(
        new SignupInsert(
            signupId,
            "Client trigger KoXo",
            "Alice Trigger",
            "alice.trigger@example.invalid",
            "0102030405",
            "Trigger KoXo",
            new SignupCustomerData(
                "professionnel",
                "Client trigger KoXo",
                "alice.trigger@example.invalid",
                "0102030405",
                "1 rue du Trigger",
                null,
                "29000",
                "Quimper",
                "France"),
            new SignupUserData(
                "madame",
                "Alice",
                "Trigger",
                "1990-01-02",
                "AT",
                "Alice Trigger",
                "alice.trigger@example.invalid",
                "0102030405",
                true),
            "verification-hash-trigger",
            DateTime.UtcNow.AddHours(4),
            "127.0.0.1",
            "SmokeTests"),
        CancellationToken.None);
    await signupRepository.MarkEmailVerifiedAsync(signupId, CancellationToken.None);
    await signupRepository.ApproveAsync(
        new SignupApprovalRequest(
            signupId,
            customerId,
            customerReference,
            new SignupCustomerData(
                "professionnel",
                "Client trigger KoXo",
                "alice.trigger@example.invalid",
                "0102030405",
                "1 rue du Trigger",
                null,
                "29000",
                "Quimper",
                "France"),
            new SignupUserData(
                "madame",
                "Alice",
                "Trigger",
                "1990-01-02",
                "AT",
                "Alice Trigger",
                "alice.trigger@example.invalid",
                "0102030405",
                true),
            userId,
            HashTokenForTests(passwordToken),
            DateTime.UtcNow.AddHours(24)),
        CancellationToken.None);

    var adConfiguration = new AdRuntimeConfiguration(
        AdIntegrationMode.Mock,
        "clients.home.bzh",
        "OU=Clients,DC=clients,DC=home,DC=bzh",
        "OU=Clients,DC=clients,DC=home,DC=bzh",
        ["OU=Clients,DC=clients,DC=home,DC=bzh"],
        false,
        null,
        null,
        3000,
        5000,
        25,
        true);
    var adMembershipStore = new MockAdGroupMembershipStore();
    var service = new SignupService(
        signupRepository,
        new TestEmailDispatchService(),
        new PortalPasswordService(),
        NewAuthenticationService(
            CreateMockAuthenticationStore(),
            NewApplicationSettingsService()),
        new MockActiveDirectoryService(
            adConfiguration,
            adMembershipStore),
        linkRepository,
        new MockAdGroupProvisioner(adMembershipStore),
        pendingPasswords,
        trigger,
        new SignupRuntimeConfiguration(true, 3, 1, 24, 24, false),
        NewApplicationSettingsService(),
        new EmailRuntimeConfiguration(
            EmailIntegrationMode.Mock,
            "smtp.example.invalid",
            25,
            false,
            null,
            null,
            "noreply@example.invalid",
            "Kermaria",
            "https://portal.example.invalid",
            "contact@example.invalid",
            10000,
            false,
            Array.Empty<string>(),
            true),
        adConfiguration,
        LoggerFactory.Create(_ => { }).CreateLogger<SignupService>());

    var result = await service.SetPasswordAsync(
        passwordToken,
        "NOT_A_REAL_PASSWORD_V041",
        CancellationToken.None);

    Ensure(
        result.Succeeded
        && result.Code == "PASSWORD_SET",
        "Le mot de passe doit rester defini meme si le webhook KoXo est un effet de bord.");
    Ensure(
        trigger.Requests.Count == 1
        && trigger.Requests[0].SignupId == signupId
        && trigger.Requests[0].PortalUserId == userId
        && trigger.Requests[0].CustomerReference == customerReference,
        "Le set-password doit declencher exactement une notification KoXo pour SRV-21.");
}

// Communications administrables (specification, section 8). Les smoke tests
// tournent en persistance mock : ils valident les regles de service (whitelist
// fermee, bornes, concurrence, repli code) et non le SQL, qui reste couvert par
// `validate:mariadb`.
static async Task VerifyCommunicationTemplatesAsync()
{
    var repository = new MockCommunicationTemplateRepository();
    var service = new CommunicationTemplateService(
        repository,
        LoggerFactory.Create(_ => { }).CreateLogger<CommunicationTemplateService>());
    CommunicationTemplateService.Invalidate();
    const string actor = "00000000-0000-0000-0000-0000000000aa";
    const string correlation = "smoke-communications";
    var token = CancellationToken.None;

    var collection = await service.GetAdminCollectionAsync(token);
    Ensure(
        collection.EmailTemplates.Count == 7,
        "Les sept modeles e-mail du cadrage doivent etre exposes.");
    Ensure(
        collection.EmailTemplates.All(item => !item.Customized && item.Source == "code"),
        "Sans ligne enregistree, chaque modele doit se declarer par defaut.");
    var customerFacingDefaults = EmailTemplates.Defaults
        .Where(entry => entry.Key != EmailTemplates.ContactForm)
        .Select(entry => entry.Value.Body)
        .ToArray();
    Ensure(
        customerFacingDefaults.All(body =>
            body.Contains("Zachary IT", StringComparison.Ordinal)
            && !body.Contains("Kermaria", StringComparison.Ordinal)),
        "Les e-mails envoyes aux clients doivent signer Zachary IT, jamais Kermaria.");
    Ensure(
        EmailTemplates.DocumentVariables("Client", "REF", null, 12000,
            "EUR", null)["amount"] == "120,00 EUR TTC",
        "Les e-mails de facturation doivent annoncer le total TTC.");
    var defaultEmailRuntime = EmailConfigurationResolver.Resolve(
        new ConfigurationBuilder().Build());
    Ensure(
        defaultEmailRuntime.FromDisplayName == "Zachary IT",
        "Le nom expediteur SMTP par defaut doit etre la marque publique Zachary IT.");
    Ensure(
        collection.Snippets.Count > 0 && collection.NotificationTemplates.Count > 0,
        "Notifications et textes systeme doivent aussi etre exposes.");

    var unknownKey = await service.UpdateEmailTemplateAsync(
        "modele_inexistant",
        new EmailTemplateUpdateRequest("Objet", "Corps", true, 0),
        actor,
        correlation,
        token);
    Ensure(
        unknownKey.Code == "TEMPLATE_UNKNOWN_KEY",
        "Une cle hors registre doit etre refusee, jamais creee.");

    var unknownVariable = await service.UpdateEmailTemplateAsync(
        "signup_verification",
        new EmailTemplateUpdateRequest(
            "Objet",
            "Bonjour {{contactName}}, jeton {{secretToken}}.",
            true,
            0),
        actor,
        correlation,
        token);
    Ensure(
        unknownVariable.Code == "TEMPLATE_UNKNOWN_VARIABLE",
        "Une variable hors whitelist doit faire echouer la sauvegarde.");

    var tooLong = await service.UpdateSnippetAsync(
        "contact_form_confirmation",
        new SystemSnippetUpdateRequest(new string('x', 5000), 0),
        actor,
        correlation,
        token);
    Ensure(
        tooLong.Code == "TEMPLATE_TOO_LONG",
        "Un texte systeme au-dela de sa borne doit etre refuse.");

    var saved = await service.UpdateEmailTemplateAsync(
        "signup_verification",
        new EmailTemplateUpdateRequest(
            "Objet administre",
            "Bonjour {{contactName}}, lien : {{verificationUrl}}",
            true,
            0),
        actor,
        correlation,
        token);
    Ensure(
        saved.Code == "TEMPLATE_UPDATED"
        && saved.Template is { Version: 1, Customized: true, Source: "database" },
        "Un enregistrement valide doit produire la version 1 en base.");

    var stale = await service.UpdateEmailTemplateAsync(
        "signup_verification",
        new EmailTemplateUpdateRequest("Autre objet", "Bonjour {{contactName}}", true, 0),
        actor,
        correlation,
        token);
    Ensure(
        stale.Code == "TEMPLATE_VERSION_CONFLICT",
        "Une version attendue perimee doit etre refusee, pas ecrasee.");

    var rendered = await service.RenderEmailAsync(
        "signup_verification",
        EmailTemplates.SignupVerificationVariables("Alice", "https://portail.invalid/v/1"),
        token);
    Ensure(
        rendered.Subject == "Objet administre"
        && rendered.Body.Contains("Alice", StringComparison.Ordinal)
        && rendered.Body.Contains("https://portail.invalid/v/1", StringComparison.Ordinal),
        "Le runtime doit utiliser le modele administre et substituer ses variables.");

    var disabled = await service.UpdateEmailTemplateAsync(
        "signup_verification",
        new EmailTemplateUpdateRequest(
            "Objet administre",
            "Bonjour {{contactName}}, lien : {{verificationUrl}}",
            false,
            1),
        actor,
        correlation,
        token);
    Ensure(disabled.Code == "TEMPLATE_UPDATED", "La desactivation doit etre acceptee.");
    var fallback = await service.RenderEmailAsync(
        "signup_verification",
        EmailTemplates.SignupVerificationVariables("Alice", "https://portail.invalid/v/1"),
        token);
    var (defaultSubject, _) = EmailTemplates.Default("signup_verification");
    Ensure(
        fallback.Subject == defaultSubject,
        "Un modele desactive doit retomber sur le gabarit integre au code.");

    var restored = await service.RestoreEmailTemplateAsync(
        "signup_verification",
        expectedVersion: 2,
        actor,
        correlation,
        token);
    Ensure(
        restored.Code == "TEMPLATE_UPDATED"
        && restored.Template is { Customized: false },
        "La restauration doit reecrire le gabarit de code sans casser l'historique.");

    var revisions = await service.GetRevisionsAsync("email", "signup_verification", token);
    Ensure(
        revisions.Count == 3 && revisions[0].Outcome == "restored",
        "Chaque mutation acceptee doit laisser une revision horodatee.");

    var preview = service.PreviewEmailTemplate(
        "signup_verification",
        new EmailTemplatePreviewRequest("Objet {{contactName}}", "Corps {{verificationUrl}}"),
        correlation);
    Ensure(
        preview.Code == "TEMPLATE_PREVIEW"
        && preview.Subject == "Objet [contactName]"
        && preview.Body == "Corps [verificationUrl]",
        "L'apercu doit substituer des valeurs d'exemple sans envoyer d'e-mail.");

    var snippets = await service.GetPublicSnippetsAsync(token);
    Ensure(
        snippets.ContainsKey("contact_form_confirmation"),
        "Les textes systeme publics doivent rester exposes meme sans personnalisation.");

    CommunicationTemplateService.Invalidate();
}

async Task VerifyPublicPreDiagnosticAsync()
{
    var healthy = new Dictionary<string, string>
    {
        ["profile"] = "individual", ["equipmentCount"] = "1-2",
        ["equipmentAge"] = "under3", ["performance"] = "none",
        ["updates"] = "automatic", ["backup"] = "automatic_external_tested",
        ["network"] = "stable", ["wifiCoverage"] = "good", ["mfa"] = "all",
        ["sharedAccounts"] = "no", ["phishing"] = "aware"
    };
    Ensure(
        PublicPreDiagnosticService.TryEvaluate(healthy, out var healthyResult)
        && healthyResult!.Score == 100 && healthyResult.Level == "Bon",
        "Le pré-diagnostic sain doit rester à 100/100.");

    var risky = new Dictionary<string, string>(healthy)
    {
        ["profile"] = "professional", ["equipmentAge"] = "over5",
        ["performance"] = "frequent", ["updates"] = "unknown", ["backup"] = "none",
        ["network"] = "frequent", ["wifiCoverage"] = "poor", ["guestWifi"] = "same",
        ["mfa"] = "none", ["sharedAccounts"] = "yes", ["phishing"] = "no",
        ["continuity"] = "none", ["businessDependence"] = "high"
    };
    Ensure(
        PublicPreDiagnosticService.TryEvaluate(risky, out var riskyResult)
        && riskyResult!.Score < 45 && riskyResult.Categories.Count == 5
        && riskyResult.Priorities.Count <= 3,
        "Le pré-diagnostic professionnel risqué doit faire ressortir ses priorités.");
    Ensure(
        !PublicPreDiagnosticService.TryEvaluate(new Dictionary<string, string> { ["profile"] = "individual" }, out _),
        "Une charge diagnostic incomplète doit être refusée.");
    Ensure(
        !PublicPreDiagnosticService.TryEvaluate(
            new Dictionary<string, string>(healthy) { ["guestWifi"] = "same" }, out _),
        "Une clé réservée aux organisations doit être refusée pour un particulier.");
    Ensure(
        !PublicPreDiagnosticService.TryEvaluate(
            new Dictionary<string, string>(healthy) { ["unexpected"] = "value" }, out _),
        "Une clé inconnue ne doit jamais parvenir au récapitulatif e-mail.");
    Ensure(
        !PublicPreDiagnosticService.TryEvaluate(
            new Dictionary<string, string>(healthy) { ["backup"] = "invented" }, out _),
        "Une valeur de réponse inconnue doit être refusée.");

    // La recommandation publique ne reçoit jamais une selection ou un prix du
    // navigateur. Le serveur reconstruit le besoin et choisit le premier
    // palier catalogue suffisant : un besoin de 128 Go ne peut donc jamais
    // etre ramené au palier 64 Go.
    var commerceConfiguration = BuildSmokePreDiagnosticConfigurationV2();
    var commerceHealth = new Dictionary<string, string>
    {
        ["profile"] = "individual", ["equipmentAge"] = "under3",
    };
    var commerceCatalog = BuildSmokeDiagnosticCommerceCatalog();
    var commercial128 = new Dictionary<string, string>
    {
        ["commercialIntent"] = "backup_simple", ["commercialScope"] = "files", ["commercialStorage"] = "128",
    };
    Ensure(
        PublicPreDiagnosticCommerceService.TryRecommend(
            commerceConfiguration, "general", commerceHealth, commercial128, commerceCatalog, out var recommended128)
        && recommended128.Kind == "standard"
        && recommended128.SelectedCapacityGb == 128
        && recommended128.Selection?.StoragePersonalTierCode == "128"
        && recommended128.Selection.StoragePersonalTierCode != "64",
        "Un besoin serveur de 128 Go doit retenir le palier catalogue 128 Go, jamais 64 Go.");
    var commercial200 = new Dictionary<string, string>(commercial128) { ["commercialStorage"] = "200" };
    Ensure(
        PublicPreDiagnosticCommerceService.TryRecommend(
            commerceConfiguration, "general", commerceHealth, commercial200, commerceCatalog, out var recommended200)
        && recommended200.Kind == "standard"
        && recommended200.SelectedCapacityGb == 256
        && recommended200.Selection?.StoragePersonalTierCode == "256",
        "Un besoin serveur de 200 Go doit retenir le plus petit palier catalogue suffisant, 256 Go.");
    var commercialTooLarge = new Dictionary<string, string>(commercial128) { ["commercialStorage"] = "257" };
    Ensure(
        PublicPreDiagnosticCommerceService.TryRecommend(
            commerceConfiguration, "general", commerceHealth, commercialTooLarge, commerceCatalog, out var tooLarge)
        && tooLarge.Kind == "human_review",
        "Un besoin superieur au plus grand palier catalogue doit etre oriente vers le cadrage humain.");
    Ensure(
        !PublicPreDiagnosticService.IsPublishedRevisionUsable(999_999, null),
        "Une configurationVersion positive inconnue doit etre rejetee sans fallback v0.");
    Ensure(
        PublicPreDiagnosticCommerceService.TryRecommend(
            null, "general", healthy, commercial128, commerceCatalog, out var legacyRecommendation)
        && legacyRecommendation.Kind == "standard"
        && legacyRecommendation.SelectedCapacityGb == 128,
        "configurationVersion=0 doit conserver un chemin serveur historique qui reconstruit le palier catalogue.");
    Ensure(
        typeof(DiagnosticRecommendationPayload).GetProperties().All(property =>
            !string.Equals(property.Name, "Selection", StringComparison.Ordinal)
            && !string.Equals(property.Name, "BillingV2PublicSelection", StringComparison.Ordinal)),
        "Le payload de recommandation ne doit jamais accepter de selection Billing V2 autoritaire depuis le navigateur.");
    var association = new Dictionary<string, string>(risky)
    {
        ["profile"] = "association",
        ["equipmentAge"] = "under3",
        ["performance"] = "none",
        ["updates"] = "automatic",
        ["backup"] = "automatic_external_tested",
        ["network"] = "stable",
        ["wifiCoverage"] = "good",
        ["guestWifi"] = "separate",
        ["mfa"] = "all",
        ["sharedAccounts"] = "no",
        ["phishing"] = "aware",
        ["continuity"] = "tested",
        ["businessDependence"] = "low",
    };
    Ensure(
        PublicPreDiagnosticService.TryEvaluate(association, out var associationResult)
        && associationResult!.Score == 100,
        "Le schéma association valide doit être accepté et borné.");
    using var configurableDiagnostic = JsonDocument.Parse(
        """
        {"schemaVersion":2,"profiles":[{"id":"individual","label":"Particulier","description":"Personnel","active":true,"order":1}],"categories":[{"id":"equipment","label":"Équipements","active":true,"order":1,"weights":{"individual":100,"professional":0,"association":0}}],"questions":[{"id":"profile","categoryId":null,"label":"Profil concerné","hint":null,"profiles":["individual"],"required":true,"active":true,"order":1,"when":[],"options":[{"value":"individual","label":"Particulier","active":true,"order":1,"effects":[]},{"value":"other","label":"Autre","active":true,"order":2,"effects":[]}]},{"id":"equipmentAge","categoryId":"equipment","label":"Âge du matériel","hint":null,"profiles":["individual"],"required":true,"active":true,"order":2,"when":[],"options":[{"value":"under3","label":"Moins de trois ans","active":true,"order":1,"effects":[]},{"value":"over5","label":"Plus de cinq ans","active":true,"order":2,"effects":[{"mode":"deduction","value":25,"when":[]}]}]}],"levels":[{"id":"good","label":"Bon","minimumScore":85,"order":1,"description":null},{"id":"risk","label":"Risque important","minimumScore":0,"order":2,"description":null}],"maximumPriorities":3,"priorities":[{"categoryId":"equipment","threshold":70,"title":"Matériel à prévoir","body":"Prévoir une amélioration.","order":1}],"positives":[],"contexts":[{"id":"general","label":"Général","text":"Général","active":true,"order":1,"allowsSelfService":true}],"commerce":{"minimumStorageGb":1,"maximumStorageGb":256,"minimumUsers":1,"maximumUsers":11,"maximumSites":1,"compatibleScopes":["files"],"humanReviewIntents":[],"profiles":[],"mappings":{"schemaVersion":1,"rules":[]}}}
        """);
    var configurableAnswers = new Dictionary<string, string>
    {
        ["profile"] = "individual", ["equipmentAge"] = "over5",
    };
    Ensure(
        PublicPreDiagnosticService.TryEvaluate(
            configurableAnswers,
            configurableDiagnostic.RootElement,
            out var configurableResult)
        && configurableResult!.Score == 75,
        "Le recalcul API doit appliquer la déduction de la configuration v2 publiée.");
    using var changedDiagnostic = JsonDocument.Parse(
        configurableDiagnostic.RootElement.GetRawText().Replace("\"value\":25", "\"value\":10", StringComparison.Ordinal));
    Ensure(
        PublicPreDiagnosticService.TryEvaluate(
            configurableAnswers,
            changedDiagnostic.RootElement,
            out var changedResult)
        && changedResult!.Score == 90 && changedResult.Level == "Bon",
        "Changer une valeur v2 doit modifier score et niveau sans changement de code.");
    using var optionalConditionalDiagnostic = JsonDocument.Parse(
        configurableDiagnostic.RootElement.GetRawText().Replace(
            "\"required\":true,\"active\":true,\"order\":2,\"when\":[]",
            "\"required\":false,\"active\":true,\"order\":2,\"when\":[{\"questionId\":\"profile\",\"operator\":\"equals\",\"values\":[\"other\"]}]",
            StringComparison.Ordinal));
    Ensure(
        PublicPreDiagnosticService.TryEvaluate(
            new Dictionary<string, string> { ["profile"] = "individual" },
            optionalConditionalDiagnostic.RootElement,
            out var optionalConditionalResult)
        && optionalConditionalResult!.Score == 100,
        "Une question v2 facultative ou masquée ne doit ni être exigée ni modifier le recalcul serveur.");
    Ensure(
        PublicPreDiagnosticService.NormalizeSingleLine("  Jean\r\n Dupont  ") == "Jean Dupont"
        && PublicPreDiagnosticService.NormalizeMultiline("  Ligne 1\r\nLigne 2  ") == "Ligne 1\nLigne 2",
        "Les champs texte du pré-diagnostic doivent être normalisés sans écraser les retours utiles du commentaire.");
    var callback = new PublicPreDiagnosticCallback(
        "Jean Dupont", "06 12 34 56 78", "jean@example.test", "Dupont SARL",
        "Le matin", null, risky);
    var body = PublicPreDiagnosticService.BuildEmailBody(callback, riskyResult!, "test-correlation");
    var normalizedBody = body.Replace("\r\n", "\n", StringComparison.Ordinal);
    Ensure(
        normalizedBody.StartsWith("NOUVELLE DEMANDE DE RAPPEL — DIAGNOSTIC ZACHARY IT\n\nCONTACT\n", StringComparison.Ordinal)
        && normalizedBody.Contains("\n\nDIAGNOSTIC\n", StringComparison.Ordinal)
        && normalizedBody.Contains("Score :", StringComparison.Ordinal)
        && normalizedBody.Contains("\n\nPRIORITÉS\n", StringComparison.Ordinal)
        && normalizedBody.Contains("\n\nRÉSULTATS\n", StringComparison.Ordinal)
        && normalizedBody.Contains("\n\nRÉPONSES UTILES\n", StringComparison.Ordinal)
        && normalizedBody.Contains("test-correlation", StringComparison.Ordinal),
        "Le récapitulatif e-mail texte doit être structuré par sections et corrélé.");

    var sent = new CapturingEmailService();
    var emailLog = new CapturingEmailLogRepository();
    CommunicationTemplateService.Invalidate();
    var dispatch = new EmailDispatchService(
        null!,
        null!,
        sent,
        emailLog,
        CreateMockEmailConfiguration(),
        new CommunicationTemplateService(
            new MockCommunicationTemplateRepository(),
            LoggerFactory.Create(_ => { }).CreateLogger<CommunicationTemplateService>()),
        LoggerFactory.Create(_ => { }).CreateLogger<EmailDispatchService>());
    var contactSubmission = new ContactFormSubmission(
        "Contact", "contact@example.test", "Contact", "CONTACT_BODY_SENTINEL", null);
    var diagnosticSubmission = new ContactFormSubmission(
        "Diagnostic", "diagnostic@example.test", "Diagnostic", "DIAGNOSTIC_BODY_SENTINEL", null);
    Ensure(
        (await dispatch.SendContactFormAsync(contactSubmission, "contact-route", CancellationToken.None)).Succeeded
        && (await dispatch.SendDiagnosticCallbackAsync(diagnosticSubmission, "diagnostic-route", CancellationToken.None)).Succeeded,
        "Les deux dispatchs publics doivent accepter l'envoi mock.");
    Ensure(
        emailLog.Bodies.Count == 2
        && emailLog.Bodies[0].Contains("CONTACT_BODY_SENTINEL", StringComparison.Ordinal)
        && !emailLog.Bodies[1].Contains("DIAGNOSTIC_BODY_SENTINEL", StringComparison.Ordinal)
        && emailLog.Bodies[1].Contains("non conservé", StringComparison.Ordinal)
        && sent.Messages.Count == 2
        && sent.Messages[1].Body.Contains("DIAGNOSTIC_BODY_SENTINEL", StringComparison.Ordinal),
        "Le contact conserve son corps historique ; le pré-diagnostic est envoyé mais son corps détaillé n'est pas persisté.");
}

static BillingV2PublicCatalogSnapshot BuildSmokeDiagnosticCommerceCatalog()
{
    var tiers = new[]
    {
        new BillingV2PublicTier("32", "32 Go", null, 32, 0, true),
        new BillingV2PublicTier("64", "64 Go", null, 64, 0, true),
        new BillingV2PublicTier("128", "128 Go", null, 128, 0, true),
        new BillingV2PublicTier("256", "256 Go", null, 256, 0, true),
    };
    var services = new[]
    {
        new BillingV2PublicService("STORAGE-PERSONAL", "Stockage personnel", "storage", "personal", null, tiers),
        new BillingV2PublicService("BASE-SERVICE", "Socle", "base", "personal", 0, []),
        new BillingV2PublicService("BACKUP-PERSONAL", "Sauvegarde", "backup", "personal", 0, []),
    };
    var preset = new BillingV2PublicPreset("SMOKE-STORAGE", "Dossier sécurisé", "Test", 1,
    [
        new BillingV2PublicPresetItem("BASE-SERVICE", null, "personal", 1, 0, false),
        new BillingV2PublicPresetItem("STORAGE-PERSONAL", null, "personal", 1, 0, true),
        new BillingV2PublicPresetItem("BACKUP-PERSONAL", null, "personal", 1, 0, false),
    ]);
    return new BillingV2PublicCatalogSnapshot("smoke", "EUR", [preset], services,
    [new BillingV2PublicCommitment("FLEX", "Mensuel", 1, [new BillingV2PublicPaymentOption(BillingV2PaymentModes.Monthly, 0)])]);
}

static async Task VerifyDiagnosticConfigurationAsync()
{
    var repository = new MockDiagnosticConfigurationRepository();
    var service = new DiagnosticConfigurationService(
        repository,
        LoggerFactory.Create(_ => { }).CreateLogger<DiagnosticConfigurationService>());
    DiagnosticConfigurationService.Invalidate();
    const string actor = "00000000-0000-0000-0000-0000000000bb";
    const string correlation = "smoke-diagnostic";
    var token = CancellationToken.None;

    var initial = await service.GetAdminViewAsync(token);
    Ensure(
        initial.Draft.Source == "code" && initial.Published.Source == "code",
        "Sans ligne enregistree, le diagnostic doit se declarer integre au code.");
    Ensure(
        initial.Draft.Configuration is null && initial.Published.Configuration is null,
        "L'API ne duplique pas la configuration par defaut du WebPortal.");

    // Une configuration incomplete est refusee : le registre ferme exige les
    // huit contextes du parcours public.
    var incomplete = service.Validate(
        new DiagnosticConfigurationValidateRequest(
            ParseJson("""{"schemaVersion":1,"contexts":[]}""")),
        correlation);
    Ensure(
        incomplete.Code == "DIAGNOSTIC_INVALID" && incomplete.Errors.Count > 0,
        "Une configuration sans contexte doit etre refusee avec des erreurs explicites.");

    var valid = BuildSmokeDiagnosticConfiguration();
    Ensure(
        service.Validate(new DiagnosticConfigurationValidateRequest(valid), correlation)
            .Code == "DIAGNOSTIC_VALID",
        "La configuration de reference doit passer le registre ferme.");

    // Un operateur hors DSL doit etre refuse : aucune expression arbitraire ne
    // peut atteindre la base.
    var forged = ParseJson(
        JsonSerializer.Serialize(valid).Replace("\"answered\"", "\"eval\""));
    Ensure(
        service.Validate(new DiagnosticConfigurationValidateRequest(forged), correlation)
            .Code == "DIAGNOSTIC_INVALID",
        "Un operateur inconnu doit etre refuse.");

    var saved = await service.SaveDraftAsync(
        new DiagnosticConfigurationUpdateRequest(valid, 0),
        actor,
        correlation,
        token);
    Ensure(
        saved.Code == "DIAGNOSTIC_DRAFT_SAVED" && saved.View!.Draft.Version == 1,
        "Le premier enregistrement doit produire la version 1 du brouillon.");
    Ensure(
        saved.View!.Published.Source == "code",
        "Enregistrer un brouillon ne doit jamais modifier la version publiee.");
    Ensure(
        saved.View!.DraftDiffers,
        "Un brouillon non publie doit etre signale comme different.");

    var stale = await service.SaveDraftAsync(
        new DiagnosticConfigurationUpdateRequest(valid, 0),
        actor,
        correlation,
        token);
    Ensure(
        stale.Code == "DIAGNOSTIC_VERSION_CONFLICT",
        "Une version attendue perimee doit etre refusee, jamais ecrasee.");

    var wrongDraft = await service.PublishAsync(
        new DiagnosticConfigurationPublishRequest(99, 0),
        actor,
        correlation,
        token);
    Ensure(
        wrongDraft.Code == "DIAGNOSTIC_VERSION_CONFLICT",
        "Publier un brouillon deplace doit etre refuse.");

    var published = await service.PublishAsync(
        new DiagnosticConfigurationPublishRequest(1, 0),
        actor,
        correlation,
        token);
    Ensure(
        published.Code == "DIAGNOSTIC_PUBLISHED"
        && published.View!.Published.Version == 1
        && published.View!.Published.Source == "database",
        "La publication doit produire la version 1 publiee.");
    Ensure(
        !published.View!.DraftDiffers,
        "Apres publication, brouillon et version publiee doivent coincider.");

    var publicView = await service.GetPublishedAsync(token);
    Ensure(
        publicView.Source == "database" && publicView.Configuration is not null,
        "Le parcours public doit voir la version publiee.");

    var revisions = await service.GetRevisionsAsync(token);
    Ensure(
        revisions.Count == 2
        && revisions[0].Outcome == "published"
        && revisions[1].Outcome == "draft_saved",
        "L'historique doit tracer l'enregistrement puis la publication.");

    // La v2 suit exactement le meme workflow : le brouillon ne modifie pas la
    // reponse publique, puis la publication atomique bascule la version lue.
    var v2 = BuildSmokePreDiagnosticConfigurationV2();
    var v2Validation = service.Validate(new DiagnosticConfigurationValidateRequest(v2), correlation);
    Ensure(
        v2Validation.Code == "DIAGNOSTIC_VALID",
        $"La configuration v2 complete doit passer le registre ferme : {string.Join(" | ", v2Validation.Errors)}");
    var v2Json = JsonSerializer.Serialize(v2);
    var malformedV2 = new Dictionary<string, string>
    {
        ["cle inconnue"] = v2Json.Replace("\"schemaVersion\":2", "\"schemaVersion\":2,\"unexpected\":true", StringComparison.Ordinal),
        ["profil duplique"] = v2Json.Replace("\"id\":\"professional\"", "\"id\":\"individual\"", StringComparison.Ordinal),
        ["categorie inconnue"] = v2Json.Replace("\"categoryId\":\"equipment\"", "\"categoryId\":\"unknown_category\"", StringComparison.Ordinal),
        ["profil inconnu"] = v2Json.Replace("\"profiles\":[\"individual\",\"professional\",\"association\"]", "\"profiles\":[\"individual\",\"unknown_profile\"]", StringComparison.Ordinal),
        ["option de condition inconnue"] = v2Json.Replace("\"value\":25,\"when\":[]", "\"value\":25,\"when\":[{\"questionId\":\"equipmentAge\",\"operator\":\"equals\",\"values\":[\"unknown_option\"]}]", StringComparison.Ordinal),
        ["visibilite de question invalide"] = v2Json.Replace("\"order\":2,\"when\":[],\"options\"", "\"order\":2,\"when\":[{\"questionId\":\"missing\",\"operator\":\"equals\",\"values\":[\"x\"]}],\"options\"", StringComparison.Ordinal),
        ["somme de poids incorrecte"] = v2Json.Replace("\"individual\":100", "\"individual\":99", StringComparison.Ordinal),
        ["seuils de niveaux dupliques"] = v2Json.Replace("\"minimumScore\":85", "\"minimumScore\":0", StringComparison.Ordinal),
        ["score absolu hors borne"] = v2Json.Replace("\"value\":25,\"when\":[]", "\"mode\":\"absolute\",\"value\":101,\"when\":[]", StringComparison.Ordinal),
        ["deduction invalide"] = v2Json.Replace("\"mode\":\"deduction\",\"value\":25", "\"mode\":\"deduction\",\"value\":-1", StringComparison.Ordinal),
        ["contexte actif inconnu"] = v2Json.Replace("\"id\":\"general\",\"label\":\"Contexte general\"", "\"id\":\"not_a_context\",\"label\":\"Contexte general\"", StringComparison.Ordinal),
        ["contexte duplique"] = v2Json.Replace("\"id\":\"backup\",\"label\":\"Contexte backup\"", "\"id\":\"general\",\"label\":\"Contexte backup\"", StringComparison.Ordinal),
        ["contexte actif sans question"] = v2Json.Replace("\"contexts\":[\"general\"]", "\"contexts\":[\"backup\"]", StringComparison.Ordinal),
        ["limites commerce inversees"] = v2Json.Replace("\"minimumStorageGb\":1,\"maximumStorageGb\":256", "\"minimumStorageGb\":257,\"maximumStorageGb\":256", StringComparison.Ordinal),
        ["limite utilisateurs systeme"] = v2Json.Replace("\"maximumUsers\":11", "\"maximumUsers\":10001", StringComparison.Ordinal),
        ["scope commercial invalide"] = v2Json.Replace("\"compatibleScopes\":[\"files\",\"windows\"]", "\"compatibleScopes\":[\"shell\"]", StringComparison.Ordinal),
        ["dsl commercial invalide"] = v2Json.Replace("\"dynamicOptions\":\"none\"", "\"dynamicOptions\":\"eval\"", StringComparison.Ordinal),
        ["mapping vers profil inconnu"] = v2Json.Replace("\"profileId\":\"simple_backup\"", "\"profileId\":\"unknown_profile\"", StringComparison.Ordinal),
    };
    foreach (var (name, malformed) in malformedV2)
    {
        Ensure(
            service.Validate(new DiagnosticConfigurationValidateRequest(ParseJson(malformed)), correlation).Code == "DIAGNOSTIC_INVALID",
            $"La validation v2 doit refuser : {name}.");
    }
    var v2Draft = await service.SaveDraftAsync(
        new DiagnosticConfigurationUpdateRequest(v2, 1), actor, correlation, token);
    Ensure(
        v2Draft.Code == "DIAGNOSTIC_DRAFT_SAVED"
        && (await service.GetPublishedAsync(token)).Configuration!.Value
            .GetProperty("schemaVersion").GetInt32() == 1,
        "Un brouillon v2 ne doit jamais atteindre le parcours public.");
    var v2Published = await service.PublishAsync(
        new DiagnosticConfigurationPublishRequest(2, 1), actor, correlation, token);
    var v2Public = await service.GetPublishedAsync(token);
    Ensure(
        v2Published.Code == "DIAGNOSTIC_PUBLISHED"
        && v2Public.Configuration!.Value.GetProperty("schemaVersion").GetInt32() == 2,
        "Apres publication, la meme v2 doit devenir la source publique.");
    var sessionA = await service.GetPublishedRevisionAsync(1, token);
    var sessionB = await service.GetPublishedRevisionAsync(2, token);
    Ensure(
        sessionA is not null && sessionA.Value.GetProperty("schemaVersion").GetInt32() == 1
        && sessionB is not null && sessionB.Value.GetProperty("schemaVersion").GetInt32() == 2
        && await service.GetPublishedRevisionAsync(999_999, token) is null
        && PublicPreDiagnosticService.IsPublishedRevisionUsable(1, sessionA)
        && PublicPreDiagnosticService.IsPublishedRevisionUsable(2, sessionB)
        && !PublicPreDiagnosticService.IsPublishedRevisionUsable(999_999, null),
        "Une session commencée sur A doit pouvoir recharger A après la publication de B ; une version forgée est refusée.");
    Ensure(
        PublicPreDiagnosticService.TryEvaluate(
            new Dictionary<string, string>
            {
                ["profile"] = "individual", ["equipmentCount"] = "1-2",
                ["equipmentAge"] = "over5", ["performance"] = "none",
                ["updates"] = "automatic", ["backup"] = "automatic_external_tested",
                ["network"] = "stable", ["wifiCoverage"] = "good", ["mfa"] = "all",
                ["sharedAccounts"] = "no", ["phishing"] = "aware",
            },
            sessionA,
            out var evaluatedA)
        && PublicPreDiagnosticService.TryEvaluate(
            new Dictionary<string, string>
            {
                ["profile"] = "individual", ["equipmentAge"] = "over5",
            },
            sessionB,
            out var evaluatedB)
        && evaluatedA is not null && evaluatedB is not null && evaluatedA.Score != evaluatedB.Score,
        "Le recalcul serveur doit utiliser le snapshot demandé par la session, jamais simplement la publication courante.");

    var unknownCatalogServiceConfiguration = ParseJson(v2Json.Replace("\"STORAGE-PERSONAL\"", "\"SERVICE-INEXISTANT\"", StringComparison.Ordinal));
    var unknownCatalogServiceDraft = await service.SaveDraftAsync(
        new DiagnosticConfigurationUpdateRequest(unknownCatalogServiceConfiguration, 2), actor, correlation, token);
    Ensure(
        unknownCatalogServiceDraft.Code == "DIAGNOSTIC_DRAFT_SAVED"
        && (await service.PublishAsync(new DiagnosticConfigurationPublishRequest(3, 2), actor, correlation, token)).Code == "DIAGNOSTIC_INVALID",
        "Un service Billing V2 absent peut etre conserve en brouillon mais ne peut jamais etre publie.");

    DiagnosticConfigurationService.Invalidate();
}

/// <summary>
/// Configuration minimale mais complete : les huit contextes fermes, chacun
/// avec une question, une regle inconditionnelle finale et, pour `backup`, une
/// correspondance Billing V2 reelle.
/// </summary>
static JsonElement BuildSmokeDiagnosticConfiguration()
{
    var contexts = DiagnosticConfigurationRegistry.ContextIds
        .Select(id => new
        {
            id,
            label = $"Contexte {id}",
            eyebrow = "Diagnostic IT",
            title = $"Titre du contexte {id}",
            intro = "Introduction suffisamment longue pour la validation.",
            contactSubject = $"Sujet {id}",
            formulaEligible = id == "backup",
            questions = new object[]
            {
                new
                {
                    id = "structure",
                    legend = "Quelle est votre structure ?",
                    summaryLabel = "Structure",
                    mode = "single",
                    hint = (string?)null,
                    when = (object?)null,
                    options = new object[]
                    {
                        new { value = "individual", label = "Particulier", exclusive = false },
                        new { value = "business", label = "Entreprise", exclusive = false },
                    },
                },
            },
            guidance = new object[]
            {
                new
                {
                    id = "DIA-SMOKE-000",
                    when = Array.Empty<object>(),
                    title = "Orientation par defaut",
                    body = "Texte de repli affiche lorsque aucune autre regle ne tient.",
                    points = Array.Empty<string>(),
                },
            },
            billingMapping = id == "backup"
                ? new
                {
                    requireAll = new object[]
                    {
                        new
                        {
                            questionId = "structure",
                            @operator = "answered",
                            values = Array.Empty<string>(),
                        },
                    },
                    usersQuestionId = (string?)null,
                    structureQuestionId = "structure",
                    storageQuestionId = (string?)null,
                    restoreTestQuestionId = (string?)null,
                    needsRemoteFilesWhen = (object?)null,
                    needsVpnWhen = (object?)null,
                    needsWindowsDesktopWhen = (object?)null,
                    individualDataKind = "personal_documents",
                    organisationDataKind = "business_documents",
                }
                : null,
        })
        .ToArray();

    return ParseJson(JsonSerializer.Serialize(new { schemaVersion = 1, contexts }));
}

static JsonElement BuildSmokePreDiagnosticConfigurationV2()
{
    // Le corpus minimal ne definit qu'une qualification exploitable pour
    // general; les autres contextes restent presents mais inactifs.
    var contexts = DiagnosticConfigurationRegistry.ContextIds.Select((id, order) => new { id, label = $"Contexte {id}", text = "Texte de contexte", active = id == "general", order, allowsSelfService = id == "general" });
    var profiles = new[] { new { id = "individual", label = "Particulier", description = "Personnel", active = true, order = 1 }, new { id = "professional", label = "Professionnel", description = "Activité", active = true, order = 2 }, new { id = "association", label = "Association", description = "Structure", active = true, order = 3 } };
    var allProfiles = new[] { "individual", "professional", "association" };
    var profileOptions = new[] { new { value = "individual", label = "Particulier", active = true, order = 1, effects = Array.Empty<object>() }, new { value = "professional", label = "Professionnel", active = true, order = 2, effects = Array.Empty<object>() }, new { value = "association", label = "Association", active = true, order = 3, effects = Array.Empty<object>() } };
    var ageOptions = new[] { new { value = "under3", label = "Moins de trois ans", active = true, order = 1, effects = Array.Empty<object>() }, new { value = "over5", label = "Plus de cinq ans", active = true, order = 2, effects = new object[] { new { mode = "deduction", value = 25, when = Array.Empty<object>() } } } };
    var commercialOptions = new[] { new { value = "backup_simple", label = "Sauvegarde de fichiers", active = true, order = 1, effects = Array.Empty<object>(), profiles = allProfiles, contexts = new[] { "general" } }, new { value = "unknown", label = "Besoin à préciser", active = true, order = 2, effects = Array.Empty<object>(), profiles = allProfiles, contexts = new[] { "general" } } };
    var commercialQuestions = new[] { new { id = "commercialIntent", label = "Quel besoin principal souhaitez-vous couvrir ?", hint = (string?)null, profiles = allProfiles, contexts = new[] { "general" }, active = true, order = 1, dynamicOptions = "none", options = commercialOptions } };
    var profilesCommerce = new[] { new { id = "simple_backup", label = "Sauvegarde", active = true, intents = new[] { "backup_simple" }, scopes = new[] { "files" } }, new { id = "vpn_access", label = "Accès", active = true, intents = new[] { "remote_files" }, scopes = new[] { "files" } }, new { id = "windows_desktop", label = "Windows", active = true, intents = new[] { "windows_desktop" }, scopes = new[] { "windows" } }, new { id = "team_or_structure", label = "Equipe", active = true, intents = new[] { "team_files" }, scopes = new[] { "files" } }, new { id = "team_windows_desktop", label = "Equipe Windows", active = true, intents = new[] { "team_windows" }, scopes = new[] { "windows" } } };
    var catalogBindings = new[] { new { profileId = "simple_backup", storageServiceCode = "STORAGE-PERSONAL", requiredServiceCodes = new[] { "BASE-SERVICE", "STORAGE-PERSONAL", "BACKUP-PERSONAL" } }, new { profileId = "vpn_access", storageServiceCode = "STORAGE-PERSONAL", requiredServiceCodes = new[] { "BASE-SERVICE", "STORAGE-PERSONAL", "BACKUP-PERSONAL", "VPN-ACCESS" } }, new { profileId = "windows_desktop", storageServiceCode = "STORAGE-PERSONAL", requiredServiceCodes = new[] { "BASE-SERVICE", "STORAGE-PERSONAL", "BACKUP-PERSONAL", "VPN-ACCESS", "RDS-ACCESS" } }, new { profileId = "team_or_structure", storageServiceCode = "STORAGE-SHARED", requiredServiceCodes = new[] { "BASE-SERVICE", "STORAGE-SHARED", "BACKUP-SHARED", "VPN-ACCESS", "USER-ADDITIONAL", "SUPPORT-PLUS" } }, new { profileId = "team_windows_desktop", storageServiceCode = "STORAGE-SHARED", requiredServiceCodes = new[] { "BASE-SERVICE", "STORAGE-SHARED", "BACKUP-SHARED", "VPN-ACCESS", "RDS-ACCESS", "USER-ADDITIONAL", "SUPPORT-PLUS" } } };
    return ParseJson(JsonSerializer.Serialize(new { schemaVersion = 2, profiles, categories = new[] { new { id = "equipment", label = "Équipements", active = true, order = 1, weights = new { individual = 100, professional = 100, association = 100 } } }, questions = new object[] { new { id = "profile", categoryId = (string?)null, label = "Profil concerné", hint = (string?)null, profiles = allProfiles, required = true, active = true, order = 1, when = Array.Empty<object>(), options = profileOptions }, new { id = "equipmentAge", categoryId = "equipment", label = "Âge du matériel", hint = (string?)null, profiles = allProfiles, required = true, active = true, order = 2, when = Array.Empty<object>(), options = ageOptions } }, levels = new[] { new { id = "good", label = "Bon", minimumScore = 85, order = 1, description = (string?)null }, new { id = "risk", label = "Risque important", minimumScore = 0, order = 2, description = (string?)null } }, maximumPriorities = 3, priorities = new[] { new { categoryId = "equipment", threshold = 70, title = "Matériel à prévoir", body = "Prévoir une amélioration du matériel.", order = 1 } }, positives = new[] { new { categoryId = "equipment", threshold = 85, text = "Matériel adapté à l'usage déclaré.", order = 1 } }, contexts, commerce = new { minimumStorageGb = 1, maximumStorageGb = 256, minimumUsers = 1, maximumUsers = 11, maximumSites = 1, compatibleScopes = new[] { "files", "windows" }, humanReviewIntents = new[] { "unknown" }, questions = commercialQuestions, profiles = profilesCommerce, catalogBindings } }));
}

static JsonElement ParseJson(string payload)
{
    using var document = JsonDocument.Parse(payload);
    return document.RootElement.Clone();
}

/// <summary>
/// Garde-fous d'inscription : le kill switch et les limites de debit doivent
/// etre appliques par API-INTERNAL, pas seulement par le portail, et une valeur
/// venue de MariaDB ne doit jamais assouplir le registre.
/// </summary>
static async Task VerifyDataSubjectRequestsAsync()
{
    var notificationStore = new MockPortalNotificationStore();
    var service = new DataSubjectRequestService(
        new SqlRuntimeConfiguration(PortalPersistenceMode.Mock, "mock", null, "test", true),
        new MockDataSubjectRequestStore(), notificationStore);
    var now = DateTime.UtcNow;
    var owner = new PortalSessionContext("session-a", "00000000-0000-0000-0000-000000000001",
        "00000000-0000-0000-0000-0000000000aa", "CLI-TEST", "a@example.invalid",
        "A", "active", "client_user", now, now.AddHours(1));
    var other = owner with { SessionId = "session-b", UserId = "00000000-0000-0000-0000-000000000002" };
    var request = await service.CreateAsync(owner,
        new DataSubjectRequestCreatePayload("access", "Je souhaite connaître les données conservées."),
        CancellationToken.None);
    Ensure((await service.ListClientAsync(owner, CancellationToken.None)).Count == 1,
        "Le titulaire retrouve sa demande.");
    Ensure((await service.ListClientAsync(other, CancellationToken.None)).Count == 0
        && await service.GetClientAsync(other, request.Id, CancellationToken.None) is null,
        "Un autre utilisateur du même client ne voit pas les données personnelles du demandeur.");
    var extended = await service.ReplyAsync(request.Id, null,
        new DataSubjectRequestMessagePayload(
            "La demande couvre plusieurs archives et nécessite un délai supplémentaire.",
            "in_progress", ExtendDeadline: true), CancellationToken.None);
    Ensure(extended?.DeadlineExtendedAt is not null
        && DateTime.Parse(extended.DueAt) > DateTime.Parse(request.DueAt),
        "Une demande complexe peut être prolongée avec motif visible.");
    try
    {
        await service.ReplyAsync(request.Id, null,
            new DataSubjectRequestMessagePayload(
                "Nouvelle prolongation non autorisée.", "in_progress", ExtendDeadline: true),
            CancellationToken.None);
        throw new InvalidOperationException("Une seconde prolongation aurait dû être refusée.");
    }
    catch (PortalValidationException) { }
    var answered = await service.ReplyAsync(request.Id, null,
        new DataSubjectRequestMessagePayload("Voici notre réponse à votre demande.", "response_ready"),
        CancellationToken.None);
    Ensure(answered?.Status == "response_ready" && answered.Messages.Count == 2,
        "La réponse de l'équipe est suivie dans la demande.");
    Ensure(await service.ReplyAsync(request.Id, other,
        new DataSubjectRequestMessagePayload("Je tente de répondre.", null),
        CancellationToken.None) is null,
        "Un utilisateur tiers ne peut pas écrire sur la demande.");
    var file = await service.UploadResponseFileAsync(request.Id, "donnees.pdf",
        "application/pdf", "%PDF-1.4 contenu de test"u8.ToArray(), CancellationToken.None);
    Ensure(file?.ResponseFileName == "donnees.pdf" && file.Status == "response_ready",
        "Un document privé peut être remis dans l'espace client.");
    Ensure(await service.GetResponseFileAsync(owner, request.Id, CancellationToken.None) is not null
        && await service.GetResponseFileAsync(other, request.Id, CancellationToken.None) is null,
        "Seul l'auteur de la demande peut télécharger sa réponse.");
    var notifications = new MockPortalNotificationRepository(notificationStore);
    Ensure((await notifications.GetNotificationsAsync(owner, CancellationToken.None)).Count == 3
        && (await notifications.GetNotificationsAsync(other, CancellationToken.None)).Count == 0,
        "Les notifications de réponse restent personnelles au demandeur.");
}

static async Task VerifySitePageBuilderAsync()
{
    var service = new SitePageService(
        new SqlRuntimeConfiguration(PortalPersistenceMode.Mock, "mock", null, "test", true),
        new MockSitePageStore());
    var original = await service.GetAsync("public", "/a-propos", CancellationToken.None);
    var rightsLayout = await service.GetAsync("public", "/demander-mes-donnees", CancellationToken.None);
    Ensure(rightsLayout.Blocks.Count(block => block.Type == "data_rights_intro") == 1
        && rightsLayout.Blocks.Count(block => block.WidgetKey == "data_rights_actions") == 1,
        "La page publique de données conserve un titre et les deux chemins de demande.");
    var editedRights = await service.SaveAsync(new SitePageMutationPayload(
        "/demander-mes-donnees", "public", 0,
        rightsLayout.Blocks.Select(block => block.Type == "data_rights_intro"
            ? block with { Title = "Comprendre mes droits" } : block).Reverse().ToArray()),
        "actor", CancellationToken.None);
    Ensure(editedRights?.Blocks.Single(block => block.Type == "data_rights_intro").Title
        == "Comprendre mes droits",
        "Le texte de la page de données est publiable et ses blocs peuvent être réordonnés.");
    foreach (var forbidden in new[] { "data_rights_intro", "data_rights_actions" })
    {
        try
        {
            await service.SaveAsync(new SitePageMutationPayload(
                "/demander-mes-donnees", "public", 1,
                editedRights!.Blocks.Where(block => block.Type != forbidden
                    && block.WidgetKey != forbidden).ToArray()),
                "actor", CancellationToken.None);
            throw new InvalidOperationException("Une action ou le titre obligatoire aurait dû bloquer la publication.");
        }
        catch (PortalValidationException) { }
    }
    var restoredRights = await service.RestoreAsync(
        "public", "/demander-mes-donnees", 0, 1, "actor", CancellationToken.None);
    Ensure(restoredRights?.Version == 2
        && restoredRights.Blocks.Single(block => block.Type == "data_rights_intro").Title
            == "Vos données, vos choix",
        "La restauration de la page de données rétablit la version initiale.");
    var offersLayout = await service.GetAsync("public", "/offres", CancellationToken.None);
    Ensure(offersLayout.Blocks.Any(block => block.WidgetKey == "offers_overview")
        && offersLayout.Blocks.Any(block => block.WidgetKey == "offers_comparison"),
        "La vitrine d'offres conserve sa vue simple et son comparatif.");
    var story = offersLayout.Blocks.Single(block => block.Type == "offers_story");
    Ensure(story.Items?.Count == 3 && story.Href == "/contact",
        "La présentation des offres est livrée comme contenu modifiable.");
    var offersWithoutDemo = await service.SaveAsync(new SitePageMutationPayload(
        "/offres", "public", 0,
        offersLayout.Blocks.Where(block => block.WidgetKey != "offers_demo")
            .Select(block => block.Type == "offers_story"
                ? block with { Title = "Une copie pour repartir plus vite" } : block)
            .ToArray()),
        "actor", CancellationToken.None);
    Ensure(offersWithoutDemo?.Blocks.All(block => block.WidgetKey != "offers_demo") == true,
        "La démonstration peut être retirée sans toucher aux offres.");
    Ensure(offersWithoutDemo?.Blocks.Single(block => block.Type == "offers_story").Title
        == "Une copie pour repartir plus vite",
        "Le récit de la page d'offres peut être publié sans code.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/offres", "public", 1,
            offersWithoutDemo!.Blocks.Select(block => block.Type == "offers_story"
                ? block with { Body = "" } : block).ToArray()),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("Un récit incomplet aurait dû bloquer la publication.");
    }
    catch (PortalValidationException) { }
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/offres", "public", 1,
            offersLayout.Blocks.Where(block => block.WidgetKey != "offers_configure").ToArray()),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("Le chemin de configuration obligatoire aurait dû bloquer la publication.");
    }
    catch (PortalValidationException) { }
    var tariffsLayout = await service.GetAsync("public", "/tarifs", CancellationToken.None);
    Ensure(tariffsLayout.Blocks.Any(block => block.WidgetKey == "tariffs_catalog")
        && tariffsLayout.Blocks.Any(block => block.WidgetKey == "tariffs_contact"),
        "Les tarifs conservent le catalogue et le chemin vers la demande de devis.");
    var tariffsWithoutFaq = await service.SaveAsync(new SitePageMutationPayload(
        "/tarifs", "public", 0,
        tariffsLayout.Blocks.Where(block => block.WidgetKey != "tariffs_faq").ToArray()),
        "actor", CancellationToken.None);
    Ensure(tariffsWithoutFaq?.Blocks.All(block => block.WidgetKey != "tariffs_faq") == true,
        "Les questions facultatives peuvent être retirées de la page tarifs.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/tarifs", "public", 1,
            tariffsWithoutFaq!.Blocks.Where(block => block.WidgetKey != "tariffs_catalog").ToArray()),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("Le catalogue tarifaire obligatoire aurait dû bloquer la publication.");
    }
    catch (PortalValidationException) { }
    var servicesLayout = await service.GetAsync("public", "/services", CancellationToken.None);
    Ensure(servicesLayout.Blocks.Any(block => block.WidgetKey == "services_needs")
        && servicesLayout.Blocks.Any(block => block.WidgetKey == "services_categories"),
        "Les services publics séparent les besoins et les domaines d'intervention.");
    var servicesWithoutFaq = await service.SaveAsync(new SitePageMutationPayload(
        "/services", "public", 0,
        servicesLayout.Blocks.Where(block => block.WidgetKey != "services_faq").ToArray()),
        "actor", CancellationToken.None);
    Ensure(servicesWithoutFaq?.Blocks.All(block => block.WidgetKey != "services_faq") == true,
        "La FAQ des services peut être retirée sans toucher à l'orientation.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/services", "public", 1,
            servicesWithoutFaq!.Blocks.Where(block => block.WidgetKey != "services_needs").ToArray()),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("Le choix par besoin aurait dû bloquer la publication.");
    }
    catch (PortalValidationException) { }
    var clientHome = await service.GetAsync("client", "/dashboard", CancellationToken.None);
    Ensure(clientHome.Blocks.Any(block => block.WidgetKey == "client_home_services")
        && clientHome.Blocks.Any(block => block.WidgetKey == "client_home_status"),
        "L'accueil client sépare les services et l'état du chargement.");
    var clientHomeWithoutMetrics = await service.SaveAsync(new SitePageMutationPayload(
        "/dashboard", "client", 0,
        clientHome.Blocks.Where(block => block.WidgetKey != "client_home_metrics").ToArray()),
        "actor", CancellationToken.None);
    Ensure(clientHomeWithoutMetrics?.Blocks.All(block => block.WidgetKey != "client_home_metrics") == true,
        "Les indicateurs facultatifs peuvent être retirés de l'accueil client.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/dashboard", "client", 1,
            clientHomeWithoutMetrics!.Blocks.Where(block => block.WidgetKey != "client_home_services").ToArray()),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("Les services et démarches client auraient dû rester obligatoires.");
    }
    catch (PortalValidationException) { }
    var adminHome = await service.GetAsync("admin", "/admin", CancellationToken.None);
    Ensure(adminHome.Blocks.Count(block => block.Type == "widget") == 6,
        "L'accueil administrateur expose ses six ensembles distincts.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/admin", "admin", 0,
            adminHome.Blocks.Where(block => block.WidgetKey != "admin_home_shortcuts").ToArray()),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("Les accès administrateur détaillés auraient dû rester obligatoires.");
    }
    catch (PortalValidationException) { }
    var diagnosticLayout = await service.GetAsync("public", "/diagnostic", CancellationToken.None);
    Ensure(diagnosticLayout.Blocks.Count(block => block.Type == "diagnostic_intro") == 1
        && diagnosticLayout.Blocks.Any(block => block.WidgetKey == "diagnostic_questionnaire")
        && diagnosticLayout.Blocks.Any(block => block.WidgetKey == "diagnostic_result"),
        "Le diagnostic sépare son introduction éditable du questionnaire et du résultat.");
    var diagnosticEdited = await service.SaveAsync(new SitePageMutationPayload(
        "/diagnostic", "public", 0,
        diagnosticLayout.Blocks.Select(block => block.Type == "diagnostic_intro"
            ? block with { Title = "Parlons de votre situation" } : block).ToArray()),
        "actor", CancellationToken.None);
    Ensure(diagnosticEdited?.Blocks.Single(block => block.Type == "diagnostic_intro").Title
        == "Parlons de votre situation",
        "L'introduction du diagnostic peut être publiée sans code.");
    foreach (var missing in new[] { "diagnostic_intro", "diagnostic_questionnaire", "diagnostic_result" })
    {
        try
        {
            await service.SaveAsync(new SitePageMutationPayload(
                "/diagnostic", "public", 1,
                diagnosticEdited!.Blocks.Where(block => block.Type != missing
                    && block.WidgetKey != missing).ToArray()),
                "actor", CancellationToken.None);
            throw new InvalidOperationException("Une étape indispensable du diagnostic aurait dû bloquer la publication.");
        }
        catch (PortalValidationException) { }
    }
    var contactLayout = await service.GetAsync("public", "/contact", CancellationToken.None);
    Ensure(contactLayout.Blocks.Count(block => block.Type == "contact_intro") == 1
        && contactLayout.Blocks.Any(block => block.WidgetKey == "contact_form"),
        "Le contact conserve son introduction et son formulaire comme modules distincts.");
    var editedContact = await service.SaveAsync(new SitePageMutationPayload(
        "/contact", "public", 0,
        contactLayout.Blocks.Where(block => block.Type != "contact_steps")
            .Select(block => block.Type == "contact_intro"
                ? block with { Title = "Décrivez votre projet" } : block).ToArray()),
        "actor", CancellationToken.None);
    Ensure(editedContact?.Blocks.Single(block => block.Type == "contact_intro").Title
        == "Décrivez votre projet",
        "L'introduction peut être publiée sans supprimer le formulaire ni imposer les étapes facultatives.");
    foreach (var missing in new[] { "contact_intro", "contact_form", "contact_offer" })
    {
        try
        {
            await service.SaveAsync(new SitePageMutationPayload(
                "/contact", "public", 1,
                editedContact!.Blocks.Where(block => block.Type != missing
                    && block.WidgetKey != missing).ToArray()),
                "actor", CancellationToken.None);
            throw new InvalidOperationException("Un élément essentiel du contact aurait dû bloquer la publication.");
        }
        catch (PortalValidationException) { }
    }
    var formulesLayout = await service.GetAsync("public", "/formules", CancellationToken.None);
    Ensure(formulesLayout.Blocks.Select(block => block.WidgetKey)
        .SequenceEqual(["formules_intro", "formules_catalog", "formules_note"]),
        "Le chemin de vente sépare présentation, catalogue et conseil.");
    var withoutOptionalNote = await service.SaveAsync(new SitePageMutationPayload(
        "/formules", "public", 0,
        formulesLayout.Blocks.Where(block => block.WidgetKey != "formules_note").ToArray()),
        "actor", CancellationToken.None);
    Ensure(withoutOptionalNote?.Blocks.Count == 2,
        "Un conseil de présentation peut être retiré sans modifier le catalogue.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/formules", "public", 1,
            formulesLayout.Blocks.Where(block => block.WidgetKey != "formules_catalog").ToArray()),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("Le catalogue Billing requis aurait dû bloquer la publication.");
    }
    catch (PortalValidationException) { }
    var formulaDetail = await service.GetAsync("public", "/formules/[code]", CancellationToken.None);
    Ensure(formulaDetail.Blocks.Count(block => block.WidgetKey == "formule_detail_intro") == 1
        && formulaDetail.Blocks.Count(block => block.WidgetKey == "formule_detail_configurator") == 1
        && formulaDetail.Blocks.Any(block => block.Type == "text"),
        "Chaque fiche d'offre garde sa présentation, son configurateur et un conseil éditable.");
    var reorderedFormulaDetail = await service.SaveAsync(new SitePageMutationPayload(
        "/formules/[code]", "public", 0,
        [formulaDetail.Blocks[0], formulaDetail.Blocks[1], formulaDetail.Blocks[2],
         formulaDetail.Blocks[4], formulaDetail.Blocks[3]]),
        "actor", CancellationToken.None);
    Ensure(reorderedFormulaDetail?.Blocks[3].Type == "link",
        "Les conseils de la fiche d'offre peuvent être réordonnés sans code.");
    foreach (var required in new[] {
        "formule_detail_breadcrumb", "formule_detail_intro", "formule_detail_configurator" })
    {
        try
        {
            await service.SaveAsync(new SitePageMutationPayload(
                "/formules/[code]", "public", 1,
                reorderedFormulaDetail!.Blocks.Where(block => block.WidgetKey != required).ToArray()),
                "actor", CancellationToken.None);
            throw new InvalidOperationException("Un module d'offre indispensable aurait dû bloquer la publication.");
        }
        catch (PortalValidationException) { }
    }
    var restoredFormulaDetail = await service.RestoreAsync(
        "public", "/formules/[code]", 0, 1, "actor", CancellationToken.None);
    Ensure(restoredFormulaDetail?.Version == 2
        && restoredFormulaDetail.Blocks[3].Type == "text",
        "La version initiale de la fiche d'offre peut être restaurée.");
    foreach (var (area, pageKey, modules) in new[] {
        ("public", "/offres/[slug]", new[] { "offer_sheet_intro", "offer_sheet_back",
            "offer_sheet_summary", "offer_sheet_services", "offer_sheet_details", "offer_sheet_source" }),
        ("public", "/panier", new[] { "cart_intro", "cart_items", "cart_summary" }),
        ("public", "/souscription", new[] { "checkout_intro", "checkout_details", "checkout_summary" }),
        ("client", "/profile", new[] { "profile_intro", "profile_contact",
            "profile_security", "profile_source" }),
        ("admin", "/admin/catalog", new[] { "admin_catalog_intro",
            "admin_catalog_vitrine", "admin_catalog_editor" })
    })
    {
        var page = await service.GetAsync(area, pageKey, CancellationToken.None);
        Ensure(page.Blocks.Select(block => block.WidgetKey).SequenceEqual(modules),
            $"La page {pageKey} expose ses modules métier séparément.");
        var reordered = page.Blocks.ToArray();
        (reordered[0], reordered[1]) = (reordered[1], reordered[0]);
        var published = await service.SaveAsync(new SitePageMutationPayload(
            pageKey, area, 0, reordered), "actor", CancellationToken.None);
        Ensure(published?.Version == 1 && published.Blocks[0].WidgetKey == modules[1],
            $"Les modules de {pageKey} peuvent être déplacés.");
        foreach (var required in modules)
        {
            try
            {
                await service.SaveAsync(new SitePageMutationPayload(
                    pageKey, area, 1,
                    published!.Blocks.Where(block => block.WidgetKey != required).ToArray()),
                    "actor", CancellationToken.None);
                throw new InvalidOperationException($"Le module {required} aurait dû rester obligatoire.");
            }
            catch (PortalValidationException) { }
        }
        var restoredBusinessPage = await service.RestoreAsync(area, pageKey, 0, 1,
            "actor", CancellationToken.None);
        Ensure(restoredBusinessPage?.Version == 2
            && restoredBusinessPage.Blocks[0].WidgetKey == modules[0],
            $"La mise en page initiale de {pageKey} peut être restaurée.");
    }
    var signupLayout = await service.GetAsync("public", "/signup", CancellationToken.None);
    Ensure(signupLayout.Blocks.Any(block => block.WidgetKey == "signup_selection")
        && signupLayout.Blocks.Any(block => block.WidgetKey == "signup_form"),
        "L'inscription garde le récapitulatif et le formulaire séparés.");
    Ensure(Array.FindIndex(signupLayout.Blocks.ToArray(), block => block.WidgetKey == "signup_form")
        < Array.FindIndex(signupLayout.Blocks.ToArray(), block => block.WidgetKey == "signup_steps"),
        "Le formulaire est présenté avant les étapes secondaires du parcours.");
    var signupWithoutSteps = await service.SaveAsync(new SitePageMutationPayload(
        "/signup", "public", 0,
        signupLayout.Blocks.Where(block => block.WidgetKey != "signup_steps").ToArray()),
        "actor", CancellationToken.None);
    Ensure(signupWithoutSteps?.Blocks.All(block => block.WidgetKey != "signup_steps") == true,
        "Les explications facultatives peuvent être retirées.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/signup", "public", 1,
            signupLayout.Blocks.Where(block => block.WidgetKey != "signup_form").ToArray()),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("Le formulaire d'inscription obligatoire aurait dû bloquer la publication.");
    }
    catch (PortalValidationException) { }
    var subscribeLayout = await service.GetAsync("client", "/souscrire", CancellationToken.None);
    Ensure(subscribeLayout.Blocks.Select(block => block.WidgetKey)
        .SequenceEqual(["subscribe_intro", "subscribe_offers", "subscribe_direct"]),
        "La souscription client distingue les offres et le choix direct.");
    var reorderedSubscribe = await service.SaveAsync(new SitePageMutationPayload(
        "/souscrire", "client", 0,
        [subscribeLayout.Blocks[0], subscribeLayout.Blocks[2], subscribeLayout.Blocks[1]]),
        "actor", CancellationToken.None);
    Ensure(reorderedSubscribe?.Blocks[1].WidgetKey == "subscribe_direct",
        "Le client peut voir le choix direct avant les offres.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/souscrire", "client", 1,
            subscribeLayout.Blocks.Where(block => block.WidgetKey != "subscribe_direct").ToArray()),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("La souscription directe obligatoire aurait dû bloquer la publication.");
    }
    catch (PortalValidationException) { }
    var dataPage = await service.GetAsync("client", "/profile/donnees", CancellationToken.None);
    Ensure(dataPage.Blocks.Count(block => block.Type == "widget") == 3,
        "Le suivi des données expose ses modules métier séparément.");
    var reorderedDataPage = await service.SaveAsync(new SitePageMutationPayload(
        "/profile/donnees", "client", 0,
        [dataPage.Blocks[0], dataPage.Blocks[2],
         new SitePageBlock("help", "widget", WidgetKey: "data_request_help"),
         dataPage.Blocks[1]]), "actor", CancellationToken.None);
    Ensure(reorderedDataPage?.Blocks[1].WidgetKey == "data_request_history"
        && reorderedDataPage.Blocks[^1].WidgetKey == "data_request_form",
        "Les modules fonctionnels peuvent être réordonnés sans changer leur logique.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/profile/donnees", "client", 1,
            [dataPage.Blocks[0], dataPage.Blocks[2]]), "actor", CancellationToken.None);
        throw new InvalidOperationException("Le formulaire obligatoire aurait dû bloquer la publication.");
    }
    catch (PortalValidationException) { }
    var adminDataPage = await service.GetAsync("admin", "/admin/data-requests", CancellationToken.None);
    Ensure(adminDataPage.Blocks.Count(block => block.Type == "widget") == 2,
        "Le traitement administratif expose ses modules séparément.");
    var reorderedAdminDataPage = await service.SaveAsync(new SitePageMutationPayload(
        "/admin/data-requests", "admin", 0,
        [adminDataPage.Blocks[1], adminDataPage.Blocks[0]]), "actor", CancellationToken.None);
    Ensure(reorderedAdminDataPage?.Blocks[0].WidgetKey == "admin_data_request_list",
        "La liste administrative peut être repositionnée.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/admin/data-requests", "admin", 1,
            [adminDataPage.Blocks[0]]), "actor", CancellationToken.None);
        throw new InvalidOperationException("La liste administrative obligatoire aurait dû bloquer la publication.");
    }
    catch (PortalValidationException) { }
    var clientDetailLayout = await service.GetAsync("client", "/profile/donnees/[id]", CancellationToken.None);
    Ensure(clientDetailLayout.Blocks.Count(block => block.Type == "widget") == 5,
        "La fiche client sépare le résumé, les échanges, le fichier et la réponse.");
    var clientDetailReordered = await service.SaveAsync(new SitePageMutationPayload(
        "/profile/donnees/[id]", "client", 0,
        [clientDetailLayout.Blocks[0], clientDetailLayout.Blocks[2],
         clientDetailLayout.Blocks[1], clientDetailLayout.Blocks[3],
         clientDetailLayout.Blocks[4]]), "actor", CancellationToken.None);
    Ensure(clientDetailReordered?.Blocks[1].WidgetKey == "client_data_detail_messages",
        "Les échanges client peuvent être repositionnés.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/profile/donnees/[id]", "client", 1,
            clientDetailLayout.Blocks.Where(block => block.WidgetKey != "client_data_detail_file").ToArray()),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("Le téléchargement client obligatoire aurait dû bloquer la publication.");
    }
    catch (PortalValidationException) { }
    var adminDetailLayout = await service.GetAsync("admin", "/admin/data-requests/[id]", CancellationToken.None);
    Ensure(adminDetailLayout.Blocks.Count(block => block.Type == "widget") == 5,
        "La fiche admin sépare la réponse et la remise de fichier.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/admin/data-requests/[id]", "admin", 0,
            adminDetailLayout.Blocks.Where(block => block.WidgetKey != "admin_data_detail_reply").ToArray()),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("La réponse admin obligatoire aurait dû bloquer la publication.");
    }
    catch (PortalValidationException) { }
    var home = await service.GetAsync("public", "/", CancellationToken.None);
    Ensure(home.Blocks.Any(block => block.Type == "hero")
        && home.Blocks.Any(block => block.Href == "/contact"
            || block.Items?.Any(item => item.Href == "/contact") == true),
        "L'accueil administrable conserve une entrée claire vers le contact.");
    await service.GetAsync("admin", "/admin/data-requests/[id]", CancellationToken.None);
    await service.GetAsync("public", "/login", CancellationToken.None);
    Ensure(original.Version == 0 && original.Blocks.Single().Type == "route_content",
        "Une page non modifiée conserve son contenu actuel.");
    var blocks = new[]
    {
        new SitePageBlock("intro", "text", "Notre accompagnement", "Expliquez votre besoin."),
        new SitePageBlock("main", "route_content")
    };
    var saved = await service.SaveAsync(new SitePageMutationPayload(
        "/a-propos", "public", 0, blocks), "actor", CancellationToken.None);
    Ensure(saved?.Version == 1 && saved.Blocks.Count == 2, "La mise en page est publiée.");
    var conflict = await service.SaveAsync(new SitePageMutationPayload(
        "/a-propos", "public", 0, blocks), "actor", CancellationToken.None);
    Ensure(conflict is null, "Une version périmée ne remplace pas la page publiée.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/a-propos", "public", 1, [new SitePageBlock("other", "text", "Vide", "Sans contenu")]),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("La suppression du contenu requis aurait dû être refusée.");
    }
    catch (PortalValidationException) { }
    foreach (var freePrice in new[] { "À partir de 25 €", "€ 25 par mois", "25 euros par mois" })
    {
        try
        {
            await service.SaveAsync(new SitePageMutationPayload("/a-propos", "public", 1,
                [new SitePageBlock("main", "route_content"),
                 new SitePageBlock("price", "text", freePrice, "Tarif non issu du catalogue")]),
                "actor", CancellationToken.None);
            throw new InvalidOperationException("Un prix libre aurait dû être refusé.");
        }
        catch (PortalValidationException) { }
    }
    try
    {
        await service.SaveAsync(new SitePageMutationPayload("/a-propos", "public", 1,
            [new SitePageBlock("main", "route_content"),
             new SitePageBlock("missing-image", "image", Label: "Image de test", MediaId: Guid.NewGuid().ToString("D"))]),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("Une image absente aurait dû bloquer la publication.");
    }
    catch (PortalValidationException) { }
    var later = await service.SaveAsync(new SitePageMutationPayload(
        "/a-propos", "public", 1, [new SitePageBlock("main", "route_content")]),
        "actor", CancellationToken.None);
    Ensure(later?.Version == 2, "La nouvelle version est publiée.");
    var restored = await service.RestoreAsync("public", "/a-propos", 1, 2, "actor", CancellationToken.None);
    Ensure(restored?.Version == 3 && restored.Blocks.Count == 2,
        "Une ancienne version est restaurée et republiée.");
    Ensure((await service.RevisionsAsync("public", "/a-propos", CancellationToken.None)).Count == 4,
        "L'historique conserve les versions et le rendu initial.");
    var initial = await service.RestoreAsync("public", "/a-propos", 0, 3, "actor", CancellationToken.None);
    Ensure(initial?.Blocks.Count == 1 && initial.Blocks[0].Type == "route_content",
        "Le rendu initial peut être restauré.");
    var footer = await service.GetAsync("public", "/footer", CancellationToken.None);
    Ensure(footer.Blocks.Any(block => block.Type == "footer_brand")
        && footer.Blocks.SelectMany(block => block.Items ?? []).Any(item => item.Href == "/demander-mes-donnees"),
        "Le pied de page administrable conserve le lien de demande de données.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload("/footer", "public", 0,
            [new SitePageBlock("brand", "footer_brand", "Zachary IT")]),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("Les liens légaux requis auraient dû être conservés.");
    }
    catch (PortalValidationException) { }
    var customForm = await service.SaveAsync(new SitePageMutationPayload(
        "/a-propos", "public", 4,
        [new SitePageBlock("main", "route_content"),
         new SitePageBlock("form", "form", "Parlez-nous de votre projet",
             Label: "Envoyer", Action: "contact", Fields:
             [new SitePageFormField("contexte", "Votre situation", "select", true,
                 ["Particulier", "Professionnel"])])]),
        "actor", CancellationToken.None);
    Ensure(customForm?.Version == 5, "Un formulaire à champs complémentaires peut être publié.");
    try
    {
        await service.SaveAsync(new SitePageMutationPayload(
            "/a-propos", "public", 5,
            [new SitePageBlock("main", "route_content"),
             new SitePageBlock("bad", "form", "Formulaire", Label: "Envoyer",
                 Action: "contact", Fields:
                 [new SitePageFormField("email", "Champ réservé", "text", true)])]),
            "actor", CancellationToken.None);
        throw new InvalidOperationException("Un champ réservé aurait dû être refusé.");
    }
    catch (PortalValidationException) { }

    var legacyStore = new MockSitePageStore();
    var legacyBlocks = new SitePageBlock[]
    {
        new("client_home_intro", "text", "Mon message", "Contenu éditorial conservé."),
        new("main", "route_content"),
        new("contact-extra", "link", "Une question ?", "Nous pouvons vous aider.",
            "/contact", "Nous contacter")
    };
    legacyStore.Pages["client:/dashboard"] = new SitePageLayout(
        "/dashboard", "client", 4, legacyBlocks, null);
    legacyStore.Snapshots["client:/dashboard"] = new Dictionary<long, IReadOnlyList<SitePageBlock>>
    {
        [3] = legacyBlocks
    };
    var compatibleService = new SitePageService(
        new SqlRuntimeConfiguration(PortalPersistenceMode.Mock, "mock", null, "test", true),
        legacyStore);
    var projectedLegacy = await compatibleService.GetAsync("client", "/dashboard", CancellationToken.None);
    Ensure(projectedLegacy.Version == 4
        && projectedLegacy.Blocks[0].Title == "Mon message"
        && projectedLegacy.Blocks[^1].Id == "contact-extra"
        && projectedLegacy.Blocks.Count(block => block.Type == "widget") == 7
        && projectedLegacy.Blocks.All(block => block.Type != "route_content")
        && projectedLegacy.Blocks.Select(block => block.Id).Distinct().Count() == projectedLegacy.Blocks.Count,
        "Une ancienne mise en page reste lisible, conserve ses blocs et ses identifiants distincts.");
    var migratedLegacy = await compatibleService.SaveAsync(new SitePageMutationPayload(
        "/dashboard", "client", 4, projectedLegacy.Blocks), "actor", CancellationToken.None);
    Ensure(migratedLegacy?.Version == 5,
        "L'ancienne mise en page peut être publiée dans le modèle à modules.");
    var restoredLegacy = await compatibleService.RestoreAsync(
        "client", "/dashboard", 3, 5, "actor", CancellationToken.None);
    Ensure(restoredLegacy?.Version == 6
        && restoredLegacy.Blocks.All(block => block.Type != "route_content")
        && restoredLegacy.Blocks[0].Title == "Mon message",
        "Une ancienne version est restaurée avec ses modules et son contenu éditorial.");
}

static async Task VerifySignupGuardrailsAsync()
{
    var settingsRepository = new TestApplicationSettingsRepository();
    var settings = new ApplicationSettingsService(settingsRepository, NullLogger<ApplicationSettingsService>.Instance);
    var token = CancellationToken.None;
    const string actor = "00000000-0000-0000-0000-0000000000cc";
    const string correlation = "smoke-signup-guardrails";

    // Configuration de demarrage volontairement permissive : tout durcissement
    // observe ensuite vient donc bien du registre ou de la base.
    var startup = new SignupRuntimeConfiguration(true, 3, 10, 24, 24, false);

    var initialSnapshot = await settings.GetSnapshotAsync(token, startup);
    var visibleSignup = initialSnapshot.Settings.Single(item => item.Key == "signup_enabled");
    var visibleApproval = initialSnapshot.Settings.Single(item => item.Key == "signup_auto_approve");
    Ensure(visibleSignup.Value.GetBoolean() && visibleSignup.Source == "env"
        && !visibleApproval.Value.GetBoolean() && visibleApproval.Source == "default",
        "L'administration affiche le mode d'inscription réellement lu et conserve l'approbation automatique désactivée.");

    // --- Activation explicite, puis retour au mode manuel -----------------
    var enabled = await settings.UpdateAsync(
        "signup_auto_approve",
        new ApplicationSettingUpdateRequest(ParseJson("true"), 0),
        actor,
        correlation,
        token);
    Ensure(
        enabled.Code == "SETTINGS_UPDATED",
        "Un administrateur autorise doit pouvoir activer l'approbation automatique.");
    Ensure(
        (await settings.GetSignupConfigurationAsync(startup, token)).AutoApprove,
        "Le reglage active doit etre applique apres relecture.");
    var editableItem = (await settings.GetSnapshotAsync(token))
        .Settings.Single(item => item.Key == "signup_auto_approve");
    Ensure(
        editableItem.Editable && editableItem.Value.GetBoolean(),
        "L'administration doit afficher la valeur appliquee.");
    var manualMode = await settings.UpdateAsync(
        "signup_auto_approve",
        new ApplicationSettingUpdateRequest(ParseJson("false"), enabled.Setting!.Version),
        actor,
        correlation,
        token);
    Ensure(manualMode.Code == "SETTINGS_UPDATED"
        && !(await settings.GetSignupConfigurationAsync(startup, token)).AutoApprove,
        "Le mode manuel doit pouvoir etre retabli immediatement.");

    // --- Bornes preservees a la lecture ----------------------------------
    settingsRepository.Seed("signup_rate_limit_per_ip_per_hour", "signup", "100000", "int");
    Ensure(
        (await settings.GetSignupConfigurationAsync(startup, token)).RateLimitPerIpPerHour
            == startup.RateLimitPerIpPerHour,
        "Une valeur hors bornes lue en base doit etre ignoree, pas appliquee.");
    settingsRepository.Seed("signup_rate_limit_per_ip_per_hour", "signup", "1", "int");
    Ensure(
        (await settings.GetSignupConfigurationAsync(startup, token)).RateLimitPerIpPerHour == 1,
        "Une valeur dans les bornes doit bien devenir la valeur appliquee.");

    // --- Kill switch applique cote API -----------------------------------
    settingsRepository.Seed("signup_enabled", "signup", "false", "bool");
    var authStore = CreateMockAuthenticationStore();
    var signupStore = new MockSignupStore();
    var service = NewSignupService(signupStore, authStore, startup, settings);
    var disabled = await service.SubmitAsync(
        SmokeSignupPayload("kill-switch@example.invalid", "203.0.113.10"),
        correlation,
        token);
    Ensure(
        !disabled.Succeeded && disabled.Code == "SIGNUP_DISABLED",
        "Le kill switch doit fermer l'inscription cote API, meme si la configuration de demarrage l'ouvre.");
    Ensure(
        signupStore.Rows.IsEmpty,
        "Une inscription refusee ne doit laisser aucune demande en base.");

    // --- Limite par adresse : refus explicite -----------------------------
    settingsRepository.Seed("signup_enabled", "signup", "true", "bool");
    var accepted = await service.SubmitAsync(
        SmokeSignupPayload("premiere@example.invalid", "203.0.113.10"),
        correlation,
        token);
    Ensure(accepted.Succeeded, "La premiere demande doit etre acceptee.");
    var limited = await service.SubmitAsync(
        SmokeSignupPayload("seconde@example.invalid", "203.0.113.10"),
        correlation,
        token);
    Ensure(
        !limited.Succeeded && limited.Code == "RATE_LIMITED",
        "Une seconde demande depuis la meme adresse doit etre refusee quand la limite vaut 1.");
    Ensure(
        signupStore.Rows.Count == 1,
        "Une demande limitee ne doit pas etre enregistree.");

    // Une autre adresse n'est pas concernee : la limite porte bien sur la
    // source, pas sur le service entier.
    Ensure(
        (await service.SubmitAsync(
            SmokeSignupPayload("autre-source@example.invalid", "203.0.113.11"),
            correlation,
            token)).Succeeded,
        "Une adresse differente ne doit pas heriter du compteur de la premiere.");

    // --- Limite par e-mail : silencieuse ----------------------------------
    // Une demande encore active bloque deja par non-divulgation ; la limite de
    // debit couvre le cas suivant, ou la demande precedente a ete refusee et ou
    // seule la fenetre de 24 h empeche de recommencer indefiniment.
    foreach (var row in signupStore.Rows.Values.Where(row =>
        string.Equals(row.Email, "premiere@example.invalid", StringComparison.Ordinal)))
    {
        row.Status = "rejected";
    }

    settingsRepository.Seed("signup_rate_limit_per_email_per_24h", "signup", "1", "int");
    var before = signupStore.Rows.Count;
    var silent = await service.SubmitAsync(
        SmokeSignupPayload("premiere@example.invalid", "203.0.113.12"),
        correlation,
        token);
    Ensure(
        silent.Succeeded && silent.Code == "SIGNUP_ACCEPTED",
        "Une demande au-dela de la limite par e-mail doit rester indiscernable d'un succes.");
    Ensure(
        signupStore.Rows.Count == before,
        "Une demande au-dela de la limite par e-mail ne doit rien enregistrer.");

    // Au-dela de la fenetre, la meme adresse redevient recevable.
    settingsRepository.Seed("signup_rate_limit_per_email_per_24h", "signup", "2", "int");
    Ensure(
        (await service.SubmitAsync(
            SmokeSignupPayload("premiere@example.invalid", "203.0.113.13"),
            correlation,
            token)).Succeeded
        && signupStore.Rows.Count == before + 1,
        "Relever la limite par e-mail doit reellement autoriser une demande de plus.");

    settingsRepository.Clear();
}

/// <summary>
/// Mentions fiscales : le texte est administrable, le calcul ne l'est pas, et
/// une mention ne doit jamais changer un document deja etabli.
/// </summary>
// Les modeles de demonstration passent d'un registre C# a une persistance
// administrable. Ce qui est verifie ici, c'est la bascule elle-meme : tant que
// la table est vide, le code fait autorite ; des qu'elle contient un modele,
// c'est elle — et jamais une fusion des deux, qui produirait des modeles
// fantomes.
static async Task VerifyDemoContentTemplatesAsync()
{
    MockDemoContentTemplateRepository.Clear();
    var repository = new MockDemoContentTemplateRepository();
    var profiles = new MockDemoProfileRepository();
    var adConfiguration = new AdRuntimeConfiguration(
        AdIntegrationMode.Mock,
        "clients.home.bzh",
        "OU=Clients,DC=clients,DC=home,DC=bzh",
        "OU=Clients,DC=clients,DC=home,DC=bzh",
        ["OU=KoXoAdm,DC=clients,DC=home,DC=bzh"],
        false,
        null,
        null,
        3000,
        5000,
        25,
        true);
    var service = new DemoContentTemplateService(
        repository,
        profiles,
        adConfiguration,
        new DemoConversionRuntimeConfiguration(
            "OU=CLI-DEMO,OU=KoXoAdm,DC=clients,DC=home,DC=bzh"),
        LoggerFactory.Create(_ => { }).CreateLogger<DemoContentTemplateService>());
    var token = CancellationToken.None;
    const string actor = "00000000-0000-0000-0000-0000000000de";
    const string correlation = "smoke-demo-templates";

    var view = await service.GetAdminViewAsync(token);
    Ensure(
        view.Authority == "code"
        && view.Templates.Count == DemoContentTemplateRegistry.All.Count
        && view.Templates.All(template => !template.Editable && template.Version == 0),
        "Table vide : le registre du code doit faire autorite, en lecture seule.");
    Ensure(
        view.Conversion.Configured
        && view.Conversion.WithinAllowedRoots
        && view.Conversion.RestartRequired
        && view.Conversion.Classification == "restart_required",
        "La destination de conversion doit etre presentee, validee et non editable.");

    var outsideRoots = new DemoContentTemplateService(
        repository,
        profiles,
        adConfiguration,
        new DemoConversionRuntimeConfiguration("OU=Ailleurs,DC=home,DC=bzh"),
        LoggerFactory.Create(_ => { }).CreateLogger<DemoContentTemplateService>());
    Ensure(
        !(await outsideRoots.GetAdminViewAsync(token)).Conversion.WithinAllowedRoots,
        "Une destination hors des racines autorisees doit etre signalee comme telle.");

    var active = await service.ListActiveAsync(token);
    Ensure(
        active.Count == DemoContentTemplateRegistry.All.Count,
        "Sans persistance, les modeles servis doivent etre exactement ceux du code.");

    // Registre ferme des types de service : l'administration ne doit pas pouvoir
    // introduire un type que le code ne sait ni provisionner ni afficher.
    var unknownType = await service.SaveAsync(
        new DemoContentTemplateSavePayload(
            "atelier", "Atelier", string.Empty, true, 10, 0,
            [new DemoContentTemplateServicePayload("quantique", "Service", "Description", "Perimetre")]),
        actor, correlation, token);
    Ensure(
        unknownType.Code == "DEMO_TEMPLATE_UNKNOWN_SERVICE_TYPE",
        "Un type de service inconnu du code doit etre refuse.");

    Ensure(
        (await service.SaveAsync(
            new DemoContentTemplateSavePayload(
                "Atelier Majuscule", "Atelier", string.Empty, true, 10, 0,
                [new DemoContentTemplateServicePayload("storage", "Service", "Description", "Perimetre")]),
            actor, correlation, token)).Code == "DEMO_TEMPLATE_INVALID_KEY",
        "Une cle non normalisee doit etre refusee.");

    Ensure(
        (await service.SaveAsync(
            new DemoContentTemplateSavePayload(
                "atelier", "Atelier", string.Empty, true, 10, 0, []),
            actor, correlation, token)).Code == "DEMO_TEMPLATE_NO_SERVICE",
        "Un modele sans service doit etre refuse.");

    // La composition a la carte identifie un service par son nom, sans casse :
    // deux noms equivalents rendraient la selection ambigue.
    Ensure(
        (await service.SaveAsync(
            new DemoContentTemplateSavePayload(
                "atelier", "Atelier", string.Empty, true, 10, 0,
                [
                    new DemoContentTemplateServicePayload("storage", "Stockage", "Description", "Perimetre"),
                    new DemoContentTemplateServicePayload("backup", "STOCKAGE", "Description", "Perimetre"),
                ]),
            actor, correlation, token)).Code == "DEMO_TEMPLATE_DUPLICATE_SERVICE_NAME",
        "Deux services d'un meme modele ne doivent pas pouvoir porter le meme nom.");

    var created = await service.SaveAsync(
        new DemoContentTemplateSavePayload(
            "atelier", "Atelier", "Modele administre.", true, 10, 0,
            [
                new DemoContentTemplateServicePayload("storage", "Stockage", "Stockage de demonstration.", "Perimetre"),
                new DemoContentTemplateServicePayload("vpn", "Acces VPN", "VPN de demonstration.", "Perimetre"),
            ]),
        actor, correlation, token);
    Ensure(created.Code == "DEMO_TEMPLATE_SAVED", "Un modele valide doit etre enregistre.");

    view = await service.GetAdminViewAsync(token);
    Ensure(
        view.Authority == "database"
        && view.Templates.Count == 1
        && view.Templates[0].TemplateKey == "atelier"
        && view.Templates[0].Editable,
        "Des qu'un modele est enregistre, la base fait autorite seule : pas de fusion avec le code.");
    Ensure(
        view.Revisions.Any(revision => revision.TemplateKey == "atelier" && revision.Outcome == "saved"),
        "Chaque ecriture doit laisser une trace dans l'historique.");

    active = await service.ListActiveAsync(token);
    Ensure(
        active.Count == 1 && active[0].Services.Count == 2,
        "Les modeles servis doivent venir de la base des qu'elle en contient.");

    // Concurrence optimiste : la seconde ecriture sur la meme version perd.
    Ensure(
        (await service.SaveAsync(
            new DemoContentTemplateSavePayload(
                "atelier", "Atelier", string.Empty, true, 10, 0,
                [new DemoContentTemplateServicePayload("storage", "Stockage", "Description", "Perimetre")]),
            actor, correlation, token)).Code == "DEMO_TEMPLATE_VERSION_CONFLICT",
        "Une ecriture sur une version perimee doit etre refusee.");

    // Amorce : elle n'est pas une restauration et ne doit pas ecraser l'existant.
    Ensure(
        (await service.ImportCodeTemplatesAsync(actor, correlation, token)).Code
            == "DEMO_TEMPLATE_ALREADY_ADMINISTERED",
        "L'amorce ne doit s'appliquer qu'a une table vide.");

    // Un modele desactive ne doit plus etre propose, sans disparaitre de l'admin.
    Ensure(
        (await service.SaveAsync(
            new DemoContentTemplateSavePayload(
                "atelier", "Atelier", "Modele administre.", false, 10, 1,
                [new DemoContentTemplateServicePayload("storage", "Stockage", "Stockage.", "Perimetre")]),
            actor, correlation, token)).Code == "DEMO_TEMPLATE_SAVED",
        "La desactivation d'un modele doit etre acceptee.");
    Ensure(
        (await service.ListActiveAsync(token)).Count == 0
        && (await service.GetAdminViewAsync(token)).Templates.Count == 1,
        "Un modele desactive ne doit plus etre propose mais rester administrable.");
    Ensure(
        await service.FindActiveAsync("atelier", token) is null,
        "Un modele desactive ne doit plus etre resolu a la creation d'un compte.");

    // Un profil qui pointe vers un modele supprime creerait des comptes sans
    // aucun service, silencieusement.
    await profiles.UpsertAsync(
        new DemoProfile(
            string.Empty, "vitrine", "Vitrine", DemoKinds.Showcase, "atelier",
            "mock", "mock", "mock", "off", [], null, "none", 7, "active"),
        token);
    Ensure(
        (await service.DeleteAsync("atelier", 2, actor, correlation, token)).Code
            == "DEMO_TEMPLATE_IN_USE",
        "Un modele reference par un profil ne doit pas etre supprimable.");

    await profiles.DeleteByKeyAsync("vitrine", token);
    Ensure(
        (await service.DeleteAsync("atelier", 99, actor, correlation, token)).Code
            == "DEMO_TEMPLATE_VERSION_CONFLICT",
        "Une suppression sur une version perimee doit etre refusee.");

    var deleted = await service.DeleteAsync("atelier", 2, actor, correlation, token);
    Ensure(deleted.Code == "DEMO_TEMPLATE_DELETED", "Un modele libre doit etre supprimable.");

    // Retour au repli : vider la table suffit a revenir au code, la bascule est
    // donc reversible.
    view = await service.GetAdminViewAsync(token);
    Ensure(
        view.Authority == "code"
        && (await service.ListActiveAsync(token)).Count == DemoContentTemplateRegistry.All.Count,
        "Table videe : le registre du code doit reprendre autorite.");

    MockDemoContentTemplateRepository.Clear();
}

// La console d'integrations a une seule promesse structurante : « observer et
// tester sans reveler les secrets ». Ce test la verifie litteralement — aucune
// valeur secrete configuree ne doit apparaitre dans la reponse — puis controle
// que l'unique operation de test cablee reste bornee par l'allowlist d'envoi.
static async Task VerifyIntegrationsOverviewAsync()
{
    const string smtpPassword = "mot-de-passe-smtp-tres-secret";
    const string stripeKey = "sk_test_cle_secrete_stripe";
    const string paypalSecret = "secret-client-paypal";
    const string bpceToken = "jeton-de-rafraichissement-bpce";
    const string koxoToken = "jeton-webhook-koxo";
    var token = CancellationToken.None;

    var email = new EmailRuntimeConfiguration(
        EmailIntegrationMode.Mock,
        "ssl0.ovh.net",
        587,
        true,
        "contact@example.test",
        smtpPassword,
        "contact@example.test",
        "Kermaria",
        "https://example.test",
        null,
        10000,
        LiveAllowlistOnly: true,
        LiveAllowlist: ["autorise@example.test"],
        ConfigurationValid: true);
    var service = new IntegrationsOverviewService(
        email,
        new StripeRuntimeConfiguration(StripeMode.Test, stripeKey),
        new PayPalRuntimeConfiguration(PayPalMode.Sandbox, "client-id", paypalSecret),
        new BpceRuntimeConfiguration(
            BpceIntegrationMode.Live,
            "https://www.gestion-factures.banquepopulaire.fr",
            bpceToken,
            "EMETTEUR",
            10000,
            ConfigurationValid: true),
        new KoxoSyncWebhookRuntimeConfiguration(
            new Uri("https://koxo.example.test/internal/koxo/sync/"),
            koxoToken,
            TimeSpan.FromSeconds(10),
            AllowInsecureHttp: false),
        new BillingV2RuntimeConfiguration(false, false, false, false, false, false),
        new MockEmailLogRepository(),
        new MockEmailService(
            email,
            LoggerFactory.Create(_ => { }).CreateLogger<MockEmailService>()),
        new MockBackupRepository(
            new MockBackupStore(),
            new BackupProtectionService()),
        LoggerFactory.Create(_ => { }).CreateLogger<IntegrationsOverviewService>());

    var overview = await service.GetAsync(token);
    Ensure(
        overview.Integrations.Count == 6,
        "La console doit couvrir SMTP, Stripe, PayPal, BPCE, Veeam et KoXo.");

    var serialized = JsonSerializer.Serialize(overview);
    foreach (var secret in new[] { smtpPassword, stripeKey, paypalSecret, bpceToken, koxoToken })
    {
        Ensure(
            !serialized.Contains(secret, StringComparison.Ordinal),
            "Aucune valeur secrete ne doit apparaitre dans la vue des integrations.");
    }

    Ensure(
        overview.Integrations
            .SelectMany(integration => integration.Facts)
            .Where(fact => fact.Kind == "secret")
            .All(fact => fact.Value is "Configure" or "Non configure"),
        "Un secret ne doit etre reduit qu'a sa presence.");

    // Une operation indisponible doit porter sa raison : sans elle, l'absence
    // de test se lit comme un test reussi.
    Ensure(
        overview.Integrations
            .SelectMany(integration => integration.Operations)
            .Where(operation => !operation.Available)
            .All(operation => !string.IsNullOrWhiteSpace(operation.UnavailableReason)),
        "Une operation indisponible doit expliquer pourquoi elle l'est.");

    // Le garde-fou central de l'envoi de test : l'allowlist, pas le mode.
    Ensure(
        (await service.SendSmtpTestAsync("inconnu@example.test", "smoke-smtp", token)).Code
            == "SMTP_TEST_BLOCKED_ALLOWLIST",
        "Un destinataire hors allowlist doit etre refuse.");
    Ensure(
        (await service.SendSmtpTestAsync("pas-une-adresse", "smoke-smtp", token)).Code
            == "SMTP_TEST_INVALID_RECIPIENT",
        "Une adresse invalide doit etre refusee avant tout envoi.");
    Ensure(
        (await service.SendSmtpTestAsync("autorise@example.test", "smoke-smtp", token)).Code
            == "SMTP_TEST_SENT",
        "Un destinataire de l'allowlist doit etre accepte.");

    var disabledEmail = email with { Mode = EmailIntegrationMode.Disabled };
    var disabled = new IntegrationsOverviewService(
        disabledEmail,
        new StripeRuntimeConfiguration(StripeMode.Disabled),
        new PayPalRuntimeConfiguration(PayPalMode.Sandbox, null, null),
        new BpceRuntimeConfiguration(
            BpceIntegrationMode.Disabled, "https://example.test", null, null, 10000, true),
        new KoxoSyncWebhookRuntimeConfiguration(null, null, TimeSpan.FromSeconds(10), false),
        new BillingV2RuntimeConfiguration(false, false, false, false, false, false),
        new MockEmailLogRepository(),
        new MockEmailService(
            disabledEmail,
            LoggerFactory.Create(_ => { }).CreateLogger<MockEmailService>()),
        new MockBackupRepository(
            new MockBackupStore(),
            new BackupProtectionService()),
        LoggerFactory.Create(_ => { }).CreateLogger<IntegrationsOverviewService>());
    Ensure(
        (await disabled.SendSmtpTestAsync("autorise@example.test", "smoke-smtp", token)).Code
            == "SMTP_TEST_DISABLED",
        "Aucun envoi ne doit etre tente quand l'integration e-mail est desactivee.");

    // Une cle Stripe live sur un mode test serait acceptee sans controle : la
    // console doit le dire, c'est exactement le genre d'ecart invisible.
    var mismatched = new IntegrationsOverviewService(
        disabledEmail,
        new StripeRuntimeConfiguration(StripeMode.Test, "sk_live_cle_de_production"),
        new PayPalRuntimeConfiguration(PayPalMode.Sandbox, null, null),
        new BpceRuntimeConfiguration(
            BpceIntegrationMode.Disabled, "https://example.test", null, null, 10000, true),
        new KoxoSyncWebhookRuntimeConfiguration(null, null, TimeSpan.FromSeconds(10), false),
        new BillingV2RuntimeConfiguration(false, false, false, false, false, false),
        new MockEmailLogRepository(),
        new MockEmailService(
            disabledEmail,
            LoggerFactory.Create(_ => { }).CreateLogger<MockEmailService>()),
        new MockBackupRepository(
            new MockBackupStore(),
            new BackupProtectionService()),
        LoggerFactory.Create(_ => { }).CreateLogger<IntegrationsOverviewService>());
    var stripe = (await mismatched.GetAsync(token))
        .Integrations.Single(integration => integration.Key == "stripe");
    Ensure(
        !stripe.Configured && stripe.Warning is not null,
        "Une cle Stripe incoherente avec le mode doit etre signalee.");
}

// La vue runtime a une promesse etroite : rendre l'exploitation lisible sans
// exposer la configuration brute. Le piege reel est la chaine de connexion, qui
// porte le mot de passe SQL : elle ne doit jamais sortir, meme partiellement.
static async Task VerifyRuntimeOverviewAsync()
{
    const string sqlPassword = "mot-de-passe-sql-tres-secret";
    var connectionString =
        $"Server=sql.example.test;Port=3306;Database=kermaria;User ID=kermaria_api;Password={sqlPassword};";
    var token = CancellationToken.None;

    var configuration = new ConfigurationBuilder()
        .AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["LOG_LEVEL"] = "Warning",
            ["SESSION_COOKIE_SECURE"] = "true",
        })
        .Build();

    var service = new RuntimeOverviewService(
        new TestHostEnvironment("Staging"),
        configuration,
        new SqlRuntimeConfiguration(
            PortalPersistenceMode.MariaDb,
            "mariadb",
            connectionString,
            "MariaDB configuree",
            ConfigurationValid: true),
        new AdRuntimeConfiguration(
            AdIntegrationMode.Disabled,
            "clients.home.bzh",
            null,
            null,
            ["OU=KoXoAdm,DC=clients,DC=home,DC=bzh"],
            false,
            null,
            null,
            3000,
            5000,
            25,
            true),
        new DownloadStorageRuntimeConfiguration(
            Path.Combine(Path.GetTempPath(), "kermaria-smoke-downloads"),
            IsExplicitlyConfigured: true),
        new AuthRuntimeConfiguration(
            TimeSpan.FromMinutes(60),
            5,
            TimeSpan.FromMinutes(10)),
        LoggerFactory.Create(_ => { }).CreateLogger<RuntimeOverviewService>());

    var overview = await service.GetAsync(token);
    var serialized = JsonSerializer.Serialize(overview);

    Ensure(
        !serialized.Contains(sqlPassword, StringComparison.Ordinal),
        "Le mot de passe SQL ne doit jamais apparaitre dans la vue runtime.");
    Ensure(
        !serialized.Contains("Password=", StringComparison.OrdinalIgnoreCase)
        && !serialized.Contains("User ID=", StringComparison.OrdinalIgnoreCase),
        "La chaine de connexion ne doit jamais etre renvoyee, meme partiellement.");

    var database = overview.Sections.Single(section => section.Key == "database");
    Ensure(
        database.Parameters.Any(parameter =>
            parameter.Key == "SQL_HOST" && parameter.Value == "sql.example.test")
        && database.Parameters.Any(parameter =>
            parameter.Key == "SQL_USERNAME" && parameter.Value == "kermaria_api"),
        "Les composants non sensibles de la connexion doivent rester lisibles.");
    Ensure(
        database.Parameters.Single(parameter => parameter.Key == "SQL_PASSWORD")
            is { Value: "Configure", Sensitive: true },
        "Le mot de passe SQL ne doit apparaitre que par sa presence.");

    // La source rend l'exploitation comprehensible : une valeur posee en
    // variable d'environnement et une valeur venue du fichier JSON se corrigent
    // a des endroits differents, et l'une annule l'autre a la regeneration.
    var logging = overview.Sections.Single(section => section.Key == "logging");
    Ensure(
        logging.Parameters.Single(parameter => parameter.Key == "LOG_LEVEL")
            is { Value: "Warning", Source: "json" },
        "Une valeur venue de la configuration en memoire doit etre attribuee, pas presentee comme un defaut.");

    Ensure(
        overview.Sections
            .SelectMany(section => section.Parameters)
            .Where(parameter => parameter.Classification is "restart_required" or "secret")
            .All(parameter => parameter.RestartRequired),
        "Un parametre de classe restart_required doit etre annonce comme tel.");

    // Persistance mock hors developpement : c'est une perte de donnees
    // silencieuse, elle doit remonter en bloquant.
    var mock = new RuntimeOverviewService(
        new TestHostEnvironment("Production"),
        configuration,
        new SqlRuntimeConfiguration(
            PortalPersistenceMode.Mock, "mock", null, "Persistance mock", true),
        new AdRuntimeConfiguration(
            AdIntegrationMode.Disabled, null, null, null, [], false, null, null,
            3000, 5000, 25, true),
        new DownloadStorageRuntimeConfiguration(
            Path.Combine(Path.GetTempPath(), "kermaria-smoke-downloads"), true),
        new AuthRuntimeConfiguration(
            TimeSpan.FromMinutes(60), 5, TimeSpan.FromMinutes(10)),
        LoggerFactory.Create(_ => { }).CreateLogger<RuntimeOverviewService>());
    Ensure(
        (await mock.GetAsync(token))
            .Sections.Single(section => section.Key == "database").State == "critical",
        "Une persistance mock hors developpement doit etre signalee comme bloquante.");
}

/// <summary>
/// Atomicite mutation + revision, et concurrence fiscale reelle.
/// </summary>
/// <remarks>
/// Ces scenarios ne verifient pas qu'une ecriture fonctionne — c'est deja
/// couvert ailleurs. Ils verifient ce qui se passe quand elle echoue a
/// mi-parcours : une valeur appliquee sans trace, ou deux administrateurs qui
/// ecrivent l'un sur l'autre sans le savoir, sont des resultats faux et
/// silencieux, la seule categorie que l'exploitation ne peut pas rattraper.
/// </remarks>
static async Task VerifyConfigurationAtomicityAsync()
{
    var token = CancellationToken.None;
    const string actor = "00000000-0000-0000-0000-0000000000ee";
    const string correlation = "smoke-atomicity";

    // --- Parametres applicatifs ------------------------------------------
    var settingsRepository = new TestApplicationSettingsRepository();
    var settings = new ApplicationSettingsService(
        settingsRepository,
        NullLogger<ApplicationSettingsService>.Instance);

    var first = await settings.UpdateAsync(
        "brand_name",
        new ApplicationSettingUpdateRequest(
            JsonSerializer.SerializeToElement("Zachary IT"), 0),
        actor,
        correlation,
        token);
    Ensure(
        first.Code == "SETTINGS_UPDATED" && settingsRepository.RevisionCount == 1,
        "Une ecriture reussie doit poser la valeur et sa revision.");

    settingsRepository.FailRevision = true;
    var refused = await settings.UpdateAsync(
        "brand_name",
        new ApplicationSettingUpdateRequest(
            JsonSerializer.SerializeToElement("Nom fantome"), 1),
        actor,
        correlation,
        token);
    settingsRepository.FailRevision = false;

    Ensure(
        refused.Code == "SETTINGS_STORAGE_UNAVAILABLE",
        "Une historisation impossible doit etre annoncee comme un echec d'ecriture, pas comme un conflit.");
    var snapshot = await settings.GetSnapshotAsync(token);
    var brand = snapshot.Settings.Single(item => item.Key == "brand_name");
    Ensure(
        brand.Value.GetString() == "Zachary IT" && brand.Version == 1,
        "Une valeur ne doit pas survivre a l'echec de sa propre revision.");
    Ensure(
        settingsRepository.RevisionCount == 1,
        "Aucune revision supplementaire ne doit avoir ete enregistree.");

    // --- Communications ---------------------------------------------------
    MockCommunicationTemplateRepository.Clear();
    MockRevisionFailureSwitch.Disarm();
    var communications = new CommunicationTemplateService(
        new MockCommunicationTemplateRepository(),
        LoggerFactory.Create(_ => { }).CreateLogger<CommunicationTemplateService>());
    var emailKey = CommunicationTemplateRegistry.EmailTemplateDefinitions[0].Key;
    var savedEmail = await communications.UpdateEmailTemplateAsync(
        emailKey,
        new EmailTemplateUpdateRequest("Sujet enregistre", "Corps enregistre.", true, 0),
        actor,
        correlation,
        token);
    Ensure(
        savedEmail.Code == "TEMPLATE_UPDATED"
        && MockCommunicationTemplateRepository.EmailRevisionCount(emailKey) == 1,
        "Un modele enregistre doit laisser exactement une revision.");

    MockRevisionFailureSwitch.ArmOnce();
    var refusedEmail = await communications.UpdateEmailTemplateAsync(
        emailKey,
        new EmailTemplateUpdateRequest("Sujet fantome", "Corps fantome.", true, 1),
        actor,
        correlation,
        token);
    MockRevisionFailureSwitch.Disarm();

    Ensure(
        refusedEmail.Code == "TEMPLATE_STORAGE_UNAVAILABLE",
        "Une historisation impossible doit refuser l'enregistrement du modele.");
    var storedEmail = MockCommunicationTemplateRepository.PeekEmail(emailKey);
    Ensure(
        storedEmail is not null
        && storedEmail.Subject == "Sujet enregistre"
        && storedEmail.Version == 1,
        "Le modele doit rester a sa version precedente.");
    Ensure(
        MockCommunicationTemplateRepository.EmailRevisionCount(emailKey) == 1,
        "Aucune revision de modele ne doit avoir ete ajoutee.");
    MockCommunicationTemplateRepository.Clear();

    // --- Modeles de demonstration ----------------------------------------
    MockDemoContentTemplateRepository.Clear();
    var demo = new DemoContentTemplateService(
        new MockDemoContentTemplateRepository(),
        new MockDemoProfileRepository(),
        CreateDisabledAdConfiguration(),
        new DemoConversionRuntimeConfiguration(null),
        LoggerFactory.Create(_ => { }).CreateLogger<DemoContentTemplateService>());

    var imported = await demo.ImportCodeTemplatesAsync(actor, correlation, token);
    Ensure(
        imported.Code == "DEMO_TEMPLATE_IMPORTED"
        && MockDemoContentTemplateRepository.TemplateCount()
            == DemoContentTemplateRegistry.All.Count
        && MockDemoContentTemplateRepository.RevisionCount()
            == DemoContentTemplateRegistry.All.Count,
        "L'amorce doit recopier tous les modeles du code, chacun avec sa revision.");

    // Amorce interrompue : tout ou rien. Une table a moitie peuplee serait
    // ensuite consideree comme faisant autorite, et les modeles manquants
    // deviendraient invisibles sans possibilite de reamorcer.
    MockDemoContentTemplateRepository.Clear();
    MockRevisionFailureSwitch.ArmOnce();
    var brokenImport = await demo.ImportCodeTemplatesAsync(actor, correlation, token);
    MockRevisionFailureSwitch.Disarm();
    Ensure(
        brokenImport.Code == "DEMO_TEMPLATE_STORAGE_UNAVAILABLE",
        "Une amorce interrompue doit etre annoncee comme un echec.");
    Ensure(
        MockDemoContentTemplateRepository.TemplateCount() == 0
        && MockDemoContentTemplateRepository.RevisionCount() == 0,
        "Une amorce interrompue ne doit laisser aucun modele derriere elle.");

    // Une amorce ne s'applique qu'a une table vide.
    await demo.ImportCodeTemplatesAsync(actor, correlation, token);
    var secondImport = await demo.ImportCodeTemplatesAsync(actor, correlation, token);
    Ensure(
        secondImport.Code == "DEMO_TEMPLATE_ALREADY_ADMINISTERED",
        "Une seconde amorce sur une table peuplee doit etre refusee.");
    MockDemoContentTemplateRepository.Clear();

    // --- Concurrence fiscale ---------------------------------------------
    MockFiscalPolicyRepository.Clear();
    FiscalMentionDirectory.Reset();
    var fiscalRepository = new MockFiscalPolicyRepository();
    var fiscal = new FiscalPolicyService(
        fiscalRepository,
        LoggerFactory.Create(_ => { }).CreateLogger<FiscalPolicyService>());
    var horizon = DateTime.UtcNow.AddDays(45);

    // Deux administrateurs partis du meme ecran : meme version attendue, dates
    // d'effet differentes. Sans verification sous verrou, les deux passaient et
    // la mention appliquee devenait celle de la date la plus proche, sans que
    // personne ne soit averti d'avoir ete double.
    var contenders = await Task.WhenAll(
        fiscal.AddMentionAsync(
            new FiscalMentionCreateRequest(
                FiscalRegimes.Standard,
                "TVA au taux en vigueur (version A).",
                Iso(horizon),
                0),
            actor,
            correlation,
            token),
        fiscal.AddMentionAsync(
            new FiscalMentionCreateRequest(
                FiscalRegimes.Standard,
                "TVA au taux en vigueur (version B).",
                Iso(horizon.AddDays(1)),
                0),
            actor,
            correlation,
            token));

    Ensure(
        contenders.Count(item => item.Code == "FISCAL_MENTION_SCHEDULED") == 1
        && contenders.Count(item => item.Code == "FISCAL_VERSION_CONFLICT") == 1,
        "Deux ajouts concurrents partant de la meme version : un seul doit passer, l'autre doit voir le conflit.");

    var fiscalStored = await fiscalRepository.ListAsync(token);
    Ensure(
        fiscalStored.Count(item => item.Regime == FiscalRegimes.Standard) == 1,
        "Une seule des deux mentions concurrentes doit avoir ete enregistree.");

    MockFiscalPolicyRepository.Clear();
    FiscalMentionDirectory.Reset();
}

/// <summary>
/// Autorite KoXo : ni ecriture LDAP de cycle de vie, ni mot de passe pose
/// directement quand KoXo fait autorite.
/// </summary>
static async Task VerifyDirectoryAuthorityEnforcementAsync()
{
    var token = CancellationToken.None;

    AdRuntimeConfiguration Ad(AdIntegrationMode mode)
        => new(
            mode,
            "clients.home.bzh",
            "OU=KoXoAdm,DC=clients,DC=home,DC=bzh",
            "OU=KoXoAdm,DC=clients,DC=home,DC=bzh",
            ["OU=KoXoAdm,DC=clients,DC=home,DC=bzh"],
            false,
            "HOME\\svc_api_portal_ad",
            "mot-de-passe-ldap",
            3000,
            5000,
            25,
            ConfigurationValid: true);

    var ldap = new LdapActiveDirectoryService(
        Ad(AdIntegrationMode.ControlledWrite),
        LoggerFactory.Create(_ => { }).CreateLogger<LdapActiveDirectoryService>());

    // Le refus doit intervenir AVANT toute liaison LDAP : ces appels ne
    // touchent aucun annuaire, et c'est precisement ce qui est verifie.
    var lifecycle = new (string Operation, Task<AdServiceResult<AdDirectoryObjectSummary>> Result)[]
    {
        ("create", ldap.CreateUserAsync(
            "CLI-000001",
            new CreateAdUserRequest(
                "a.dupont", "Alice Dupont", null, null, null, null, null, null,
                "alice@example.invalid", null, null, "CLI-000001"),
            token)),
        ("disable", ldap.DisableUserAsync("CLI-000001", "a.dupont", token)),
        ("move_to_disabled", ldap.MoveUserToDisabledAsync("CLI-000001", "a.dupont", token)),
        ("rename", ldap.RenameUserAsync(
            "CLI-000001", "a.dupont", new RenameAdUserRequest(null, "Alice Martin", null), token)),
        ("move", ldap.MoveUserAsync(
            "CLI-000001",
            "a.dupont",
            new MoveAdUserRequest(null, null, "OU=KoXoAdm,DC=clients,DC=home,DC=bzh"),
            token)),
        ("set_password", ldap.SetUserPasswordAsync(
            "CLI-000001", "a.dupont", "NOT_A_REAL_PASSWORD", token)),
        ("change_password", ldap.ChangeUserPasswordAsync(
            "CLI-000001", "a.dupont", "NOT_A_REAL_PASSWORD", "NOT_A_REAL_PASSWORD_2", token)),
    };

    foreach (var (operation, task) in lifecycle)
    {
        var result = await task;
        Ensure(
            result.Code == "AD_LIFECYCLE_KOXO_AUTHORITY"
            && result.StatusCode == 409
            && !result.Changed,
            $"Sous autorite KoXo, l'operation {operation} ne doit jamais atteindre l'annuaire.");
    }

    // Le mandat conserve : les groupes de services restent pilotes ici. Le
    // refus attendu est une validation d'entree, pas l'autorite KoXo.
    var membership = await ldap.AddGroupMemberAsync(
        "reference-invalide", "GRP-TEST", "a.dupont", token);
    Ensure(
        membership.Code != "AD_LIFECYCLE_KOXO_AUTHORITY",
        "L'appartenance aux groupes de services reste du ressort d'API-INTERNAL.");

    // --- Fail-closed du relais de mot de passe ---------------------------
    var configuration = new ConfigurationBuilder()
        .AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["DEMO_PORTAL_EMAIL"] = mockEmail,
            ["DEMO_PORTAL_PASSWORD"] = mockPassword,
            ["DEMO_PORTAL_STATUS"] = "active",
            ["DEMO_INTERNAL_ADMIN_EMAIL"] = mockAdminEmail,
            ["DEMO_INTERNAL_ADMIN_PASSWORD"] = mockAdminPassword
        })
        .Build();
    var authStore = new MockAuthenticationStore(configuration, new PortalPasswordService());
    var signupRepository = new MockSignupRepository(new MockSignupStore(), authStore);
    const string signupId = "signup-koxo-failclosed";
    const string userId = "portal-user-koxo-failclosed";
    const string customerId = "customer-koxo-failclosed";
    const string customerReference = "CLI-DEMO-0043";
    const string passwordToken = "token-koxo-failclosed";

    var customer = new SignupCustomerData(
        "professionnel",
        "Client KoXo fail-closed",
        "koxo.failclosed@example.invalid",
        "0102030405",
        "1 rue du Relais",
        null,
        "29000",
        "Quimper",
        "France");
    var user = new SignupUserData(
        "madame",
        "Alice",
        "Relais",
        "1990-01-02",
        "AR",
        "Alice Relais",
        "koxo.failclosed@example.invalid",
        "0102030405",
        true);

    await signupRepository.InsertPendingAsync(
        new SignupInsert(
            signupId,
            "Client KoXo fail-closed",
            "Alice Relais",
            "koxo.failclosed@example.invalid",
            "0102030405",
            "Relais KoXo",
            customer,
            user,
            "verification-hash-failclosed",
            DateTime.UtcNow.AddHours(4),
            "127.0.0.1",
            "SmokeTests"),
        token);
    await signupRepository.MarkEmailVerifiedAsync(signupId, token);
    await signupRepository.ApproveAsync(
        new SignupApprovalRequest(
            signupId,
            customerId,
            customerReference,
            customer,
            user,
            userId,
            HashTokenForTests(passwordToken),
            DateTime.UtcNow.AddHours(24)),
        token);

    var adConfiguration = Ad(AdIntegrationMode.ControlledWrite);
    var linkRepository = new MockActiveDirectoryLinkRepository();
    await linkRepository.UpsertPortalUserLinkAsync(
        customerReference,
        userId,
        null,
        new AdDirectoryObjectSummary(
            Guid.NewGuid().ToString("D"),
            "S-1-5-21-0-0-0-1001",
            "user",
            "alice.relais",
            "alice.relais@clients.home.bzh",
            "Alice Relais",
            "CN=Alice Relais,OU=KoXoAdm,DC=clients,DC=home,DC=bzh",
            customerReference,
            false),
        adConfiguration.Domain,
        "succeeded",
        DateTime.UtcNow,
        null,
        null,
        "koxo_provisioned",
        token);

    var membershipStore = new MockAdGroupMembershipStore();
    var recordingDirectory = new RecordingActiveDirectoryService(
        new MockActiveDirectoryService(adConfiguration, membershipStore));
    var signup = new SignupService(
        signupRepository,
        new TestEmailDispatchService(),
        new PortalPasswordService(),
        NewAuthenticationService(
            CreateMockAuthenticationStore(),
            NewApplicationSettingsService()),
        recordingDirectory,
        linkRepository,
        new MockAdGroupProvisioner(membershipStore),
        new UnavailableKoxoPendingPasswordStore(),
        new RecordingKoxoSyncWebhookTriggerService(),
        new SignupRuntimeConfiguration(true, 3, 1, 24, 24, false),
        NewApplicationSettingsService(),
        CreateMockEmailConfiguration(),
        adConfiguration,
        LoggerFactory.Create(_ => { }).CreateLogger<SignupService>());

    var outcome = await signup.SetPasswordAsync(passwordToken, "NOT_A_REAL_PASSWORD_KOXO", token);
    Ensure(
        !outcome.Succeeded && outcome.Code == "KOXO_PASSWORD_HANDOFF_UNAVAILABLE",
        "Sans relais KoXo exploitable, la definition du mot de passe doit etre refusee, pas ecrite en LDAP.");
    Ensure(
        recordingDirectory.LifecycleWriteCount == 0,
        "Aucune ecriture de cycle de vie ne doit avoir ete tentee sur l'annuaire.");
}

static async Task VerifyDirectoryOverviewAsync()
{
    var token = CancellationToken.None;
    const string ldapPassword = "mot-de-passe-ldap-tres-secret";
    const string koxoToken = "jeton-koxo-tres-secret";

    var koxo = new KoxoSyncWebhookRuntimeConfiguration(
        new Uri("https://srv-21.home.bzh:8443/internal/koxo/sync/"),
        koxoToken,
        TimeSpan.FromSeconds(10),
        AllowInsecureHttp: false);

    AdRuntimeConfiguration Ad(
        AdIntegrationMode mode,
        bool useCurrentWindowsCredentials = false)
        => new(
            mode,
            "clients.home.bzh",
            "OU=KoXoAdm,DC=clients,DC=home,DC=bzh",
            "OU=KoXoAdm,DC=clients,DC=home,DC=bzh",
            ["OU=KoXoAdm,DC=clients,DC=home,DC=bzh"],
            useCurrentWindowsCredentials,
            "HOME\\svc_api_portal_ad",
            ldapPassword,
            3000,
            5000,
            25,
            ConfigurationValid: true);

    DirectoryOverviewService Service(
        AdRuntimeConfiguration ad,
        IDirectoryAuditRepository? repository = null)
        => new(
            ad,
            koxo,
            repository ?? new MockDirectoryAuditRepository(),
            LoggerFactory.Create(_ => { }).CreateLogger<DirectoryOverviewService>());

    var controlled = await Service(Ad(AdIntegrationMode.ControlledWrite))
        .GetAsync(token);
    var serialized = JsonSerializer.Serialize(controlled);

    // Un secret d'annuaire dans une page web serait exactement le contraire du
    // bornage que cette page documente.
    Ensure(
        !serialized.Contains(ldapPassword, StringComparison.Ordinal)
        && !serialized.Contains(koxoToken, StringComparison.Ordinal),
        "Ni le mot de passe LDAP ni le jeton KoXo ne doivent apparaitre dans la vue annuaire.");
    Ensure(
        controlled.Policies
            .Where(policy => policy.Sensitive)
            .All(policy => policy.Value is "Configure" or "Non configure"),
        "Un reglage sensible ne doit apparaitre que par sa presence.");

    // L'autorite est un mandat, pas une capacite : meme quand l'API sait ecrire
    // en LDAP, la creation d'identite reste a KoXo.
    Ensure(
        controlled.Authorities
            .Single(item => item.Operation == "Creation d'un utilisateur")
            .Authority == "KoXo",
        "En controlled_write, la creation d'identite doit rester a KoXo.");
    Ensure(
        controlled.Authorities
            .Single(item => item.Operation == "Suppression d'un utilisateur")
            .Authority == "Aucune",
        "La suppression d'utilisateur doit rester interdite a API-INTERNAL.");

    // Aucune ligne d'annuaire ne doit se presenter comme modifiable a chaud :
    // ce serait autoriser l'elargissement du perimetre depuis un navigateur.
    Ensure(
        controlled.Policies.All(policy => policy.RestartRequired)
        && controlled.Policies.All(policy =>
            policy.Classification is "restart_required" or "secret" or "code_invariant"),
        "Aucun reglage d'annuaire ne doit etre annonce modifiable a chaud.");
    Ensure(
        controlled.Policies
            .Single(policy => policy.Key == "manual_admin_write_policy")
            is { Value: "Interdite", Classification: "code_invariant" },
        "L'ecriture administrateur manuelle doit rester interdite par le code.");

    // Sans persistance, il n'y a pas d'ecriture a montrer : en inventer ferait
    // croire que l'annuaire a ete touche.
    Ensure(
        controlled.Writes.Count == 0 && !controlled.WritesPersistent,
        "Sans persistance, aucune ecriture d'annuaire ne doit etre affichee.");

    // Se lier sous l'identite du service Windows ignore le compte delegue : le
    // refus qui suit ressemble a une delegation manquante.
    var windowsIdentity = await Service(
            Ad(AdIntegrationMode.ControlledWrite, useCurrentWindowsCredentials: true))
        .GetAsync(token);
    Ensure(
        windowsIdentity.State == "warning"
        && windowsIdentity.Warning is not null
        && windowsIdentity.Warning.Contains(
            "AD_USE_CURRENT_WINDOWS_CREDENTIALS",
            StringComparison.Ordinal),
        "L'identite Windows du service doit etre signalee explicitement.");

    // Mode desactive : la lecture reste possible, mais rien ne doit laisser
    // croire qu'une ecriture partirait.
    var disabled = await Service(Ad(AdIntegrationMode.Disabled)).GetAsync(token);
    Ensure(
        disabled.Authorities
            .Single(item => item.Operation == "Appartenance aux groupes de services")
            .Authority == "Aucune",
        "En mode desactive, aucune autorite d'ecriture de groupe ne doit etre annoncee.");

    // Configuration invalide : bloquant, et le message le dit.
    var invalid = await Service(
            Ad(AdIntegrationMode.ControlledWrite) with { ConfigurationValid = false })
        .GetAsync(token);
    Ensure(
        invalid.State == "critical" && invalid.Warning is not null,
        "Une configuration d'annuaire invalide doit etre remontee comme bloquante.");
}

static async Task VerifySettingsAuditAsync()
{
    MockSettingsAuditRepository.Clear();
    var token = CancellationToken.None;
    var repository = new MockSettingsAuditRepository();
    var service = new SettingsAuditService(
        repository,
        new MockEditorialRepository(new MockEditorialStore()),
        LoggerFactory.Create(_ => { }).CreateLogger<SettingsAuditService>());

    // Le registre d'audit et le registre de permissions se referencent : une
    // action classee dans une categorie absente du registre serait invisible
    // dans la page, sans qu'aucun test ne le signale.
    Ensure(
        SettingsAuditRegistry.All.All(action =>
            SettingsAuditRegistry.Categories.Contains(action.Category)
            && SettingsAuditRegistry.Risks.Contains(action.Risk)),
        "Chaque action auditee doit porter une categorie et un risque connus.");

    var empty = await service.SearchAsync(
        null, null, null, null, null, null, null, null, null, token);
    Ensure(
        empty.Entries.Count == 0 && empty.Actions.Count == SettingsAuditRegistry.All.Count,
        "Sans evenement, la vue doit rester vide mais decrire le registre complet.");
    Ensure(
        !empty.Persistent,
        "La persistance mock doit etre annoncee comme non durable.");

    // Le journal general contient toute l'activite du portail : un evenement
    // hors registre ne doit pas apparaitre dans l'audit de configuration.
    MockSettingsAuditRepository.Append(new AuditEvent(
        "smoke-audit-hors-perimetre",
        "customer_profile_updated",
        "success",
        ActorUserId: "Alice Martin"));
    MockSettingsAuditRepository.Append(new AuditEvent(
        "smoke-audit-parametre",
        "setting_changed",
        "success",
        ReasonCode: "SETTING_SAVED",
        TargetType: "application_setting",
        TargetReference: "portal.support.hours",
        ActorUserId: "Alice Martin",
        SourceAddress: "192.168.100.37"));
    MockSettingsAuditRepository.Append(new AuditEvent(
        "smoke-audit-fiscal",
        "fiscal_mention_scheduled",
        "success",
        TargetType: "fiscal_mention",
        TargetReference: "franchise_base",
        ActorUserId: "Bruno Le Gall"));
    MockSettingsAuditRepository.Append(new AuditEvent(
        "smoke-audit-refus",
        "diagnostic_published",
        "refused",
        ReasonCode: "DIAGNOSTIC_VERSION_CONFLICT",
        ActorUserId: "Bruno Le Gall"));

    var all = await service.SearchAsync(
        null, null, null, null, null, null, null, null, null, token);
    Ensure(
        all.Entries.Count == 3,
        "Seuls les evenements du registre de configuration doivent etre retenus.");
    Ensure(
        all.Entries.All(entry => entry.Action != "customer_profile_updated"),
        "Une action hors registre ne doit jamais apparaitre dans l'audit de configuration.");

    // La categorie et le risque viennent du registre, pas de la base : les
    // deduire du nom produirait des classements faux au premier renommage.
    var fiscal = all.Entries.Single(entry => entry.Action == "fiscal_mention_scheduled");
    Ensure(
        fiscal is { Category: "billing", Risk: "critical" },
        "Une mention fiscale planifiee doit etre classee en facturation, au risque critique.");

    // L'adresse source est masquee avant de sortir : l'audit ne doit pas
    // devenir un moyen detourne de lire une adresse complete.
    var setting = all.Entries.Single(entry => entry.Action == "setting_changed");
    Ensure(
        setting.SourceAddress == "192.168.100.0",
        "L'adresse source doit etre masquee comme dans le reste de l'administration.");
    Ensure(
        setting.TargetReference == "portal.support.hours"
        && setting.ActionLabel != setting.Action,
        "La cible et le libelle lisible doivent accompagner l'evenement.");

    // Un refus est un evenement d'audit a part entiere : c'est lui qui montre
    // qu'une mutation a ete tentee sans aboutir.
    var refused = await service.SearchAsync(
        null, null, null, null, null, "refused", null, null, null, token);
    Ensure(
        refused.Entries.Count == 1
        && refused.Entries[0].ReasonCode == "DIAGNOSTIC_VERSION_CONFLICT",
        "Le filtre par resultat doit isoler les mutations refusees.");

    var billing = await service.SearchAsync(
        null, null, null, "billing", null, null, null, null, null, token);
    Ensure(
        billing.Entries.Count == 1 && billing.Warning is null,
        "Un filtre par domaine connu doit restreindre sans avertir.");

    var byActor = await service.SearchAsync(
        null, null, "alice", null, null, null, null, null, null, token);
    Ensure(
        byActor.Entries.Count == 1 && byActor.Entries[0].Actor == "Alice Martin",
        "La recherche par acteur doit etre insensible a la casse.");

    var byCorrelation = await service.SearchAsync(
        null, null, null, null, null, null, "smoke-audit-fiscal", null, null, token);
    Ensure(
        byCorrelation.Entries.Count == 1,
        "Une reference de correlation doit retrouver l'evenement exact.");

    // Un filtre inconnu ne selectionne rien plutot que d'etre ignore : un
    // filtre ignore laisserait croire que l'exhaustivite a ete verifiee.
    var unknownCategory = await service.SearchAsync(
        null, null, null, "inventee", null, null, null, null, null, token);
    Ensure(
        unknownCategory.Entries.Count == 0 && unknownCategory.Warning is not null,
        "Une categorie inconnue doit ne rien selectionner et le dire.");

    var unknownRisk = await service.SearchAsync(
        null, null, null, null, "apocalyptique", null, null, null, null, token);
    Ensure(
        unknownRisk.Entries.Count == 0 && unknownRisk.Warning is not null,
        "Un niveau de risque inconnu doit ne rien selectionner et le dire.");

    // Une fenetre inversee est refusee et non redressee : la corriger en
    // silence masquerait la saisie fautive.
    var inverted = await service.SearchAsync(
        Iso(DateTime.UtcNow.AddDays(1)),
        Iso(DateTime.UtcNow.AddDays(-1)),
        null, null, null, null, null, null, null, token);
    Ensure(
        inverted.Entries.Count == 0 && inverted.Warning is not null,
        "Une periode inversee doit etre refusee explicitement.");

    var future = await service.SearchAsync(
        Iso(DateTime.UtcNow.AddMinutes(5)), null, null, null, null, null, null, null, null, token);
    Ensure(
        future.Entries.Count == 0,
        "Une borne de debut posterieure aux evenements ne doit rien retenir.");

    var limited = await service.SearchAsync(
        null, null, null, null, null, null, null, null, 1, token);
    Ensure(
        limited.Entries.Count == 1 && limited.Truncated,
        "Un resultat coupe par la limite doit etre annonce comme tronque.");

    // Les permissions du Centre sont fail-closed : sans attribution explicite,
    // elles sont refusees. Le bootstrap historique ne s'applique qu'a l'editorial.
    var permissions = await service.GetPermissionsAsync(token);
    Ensure(
        permissions.Permissions.Count == SettingsPermissionRegistry.All.Count
        && permissions.Permissions.All(permission => permission.State == "denied")
        && !permissions.BootstrapOpen,
        "Sans attribution, chaque permission Settings doit etre refusee (fail-closed).");
    Ensure(
        permissions.Permissions.All(permission =>
            permission.Surfaces.Count > 0
            && SettingsAuditRegistry.Risks.Contains(permission.Risk)),
        "Chaque permission doit nommer ses surfaces et porter un risque connu.");

    // Rien de ce qui sort ne doit ressembler a une valeur de parametre : la
    // page d'audit n'est pas une porte derobee vers la configuration.
    var serialized = JsonSerializer.Serialize(all);
    Ensure(
        !serialized.Contains("Password", StringComparison.OrdinalIgnoreCase)
        && !serialized.Contains("secret", StringComparison.OrdinalIgnoreCase),
        "L'audit de configuration ne doit transporter aucun secret ni valeur sensible.");

    MockSettingsAuditRepository.Clear();
}

// Atomicite metier entre les deux autorites du mot de passe. Le condensat
// portail et le secret destine a KoXo doivent former une seule unite de
// travail : sinon une panne entre les deux laisse KoXo appliquer plus tard a
// l'annuaire un mot de passe que le portail ne connait pas, et la personne
// ouvre NextCloud, RDS et VPN avec un mot de passe et le portail avec un
// autre. Le test verifie l'etat reel apres l'echec, pas un code HTTP.
static async Task VerifyPasswordHandoffAtomicityAsync()
{
    MockPortalPasswordFailureSwitch.Disarm();
    var token = CancellationToken.None;
    var passwordService = new PortalPasswordService();
    var authStore = CreateMockAuthenticationStore();
    var pendingPasswords = NewPendingPasswordStore();
    var repository = new MockAuthenticationRepository(authStore)
    {
        SealSink = pendingPasswords
    };

    const string userId = "mock-portal-user";
    const string firstPassword = "NOT_A_REAL_PASSWORD_HANDOFF_1";
    const string secondPassword = "NOT_A_REAL_PASSWORD_HANDOFF_2";

    bool HashMatches(string candidate)
    {
        var credential = authStore.Users.Values.Single(user => user.Id == userId);
        return credential.PasswordHash is { } hash
            && passwordService.Verify(userId, hash, candidate)
                != Microsoft.AspNetCore.Identity.PasswordVerificationResult.Failed;
    }

    // Chemin nominal : les deux ecritures aboutissent ensemble.
    var firstSecret = pendingPasswords.Seal(userId, firstPassword);
    Ensure(
        firstSecret is not null,
        "Le magasin en memoire doit pouvoir sceller un mot de passe.");
    Ensure(
        await repository.TryChangePasswordWithKoxoHandoffAsync(
            userId,
            passwordService.HashPassword(userId, firstPassword),
            firstSecret,
            DateTime.UtcNow,
            token),
        "Le changement de mot de passe nominal doit aboutir.");
    Ensure(
        await pendingPasswords.PeekAsync(userId, token) == firstPassword,
        "Apres succes, KoXo doit retenir exactement le mot de passe enregistre.");
    Ensure(
        HashMatches(firstPassword),
        "Apres succes, le condensat portail doit correspondre au meme mot de passe.");

    // Le scenario signale : le scelle est attache, puis l'ecriture du condensat
    // echoue. Rien ne doit survivre de la moitie deja ecrite.
    var secondSecret = pendingPasswords.Seal(userId, secondPassword);
    MockPortalPasswordFailureSwitch.ArmOnce();
    var threw = false;
    try
    {
        await repository.TryChangePasswordWithKoxoHandoffAsync(
            userId,
            passwordService.HashPassword(userId, secondPassword),
            secondSecret,
            DateTime.UtcNow,
            token);
    }
    catch (InvalidOperationException)
    {
        threw = true;
    }

    Ensure(
        threw,
        "Une persistance indisponible doit remonter, jamais etre avalee.");
    Ensure(
        await pendingPasswords.PeekAsync(userId, token) == firstPassword,
        "Apres echec, KoXo ne doit jamais detenir un mot de passe que le portail ignore.");
    Ensure(
        HashMatches(firstPassword) && !HashMatches(secondPassword),
        "Apres echec, le condensat portail doit etre reste celui d'avant.");
    MockPortalPasswordFailureSwitch.Disarm();

    // Une nouvelle tentative converge : rien n'a ete consomme.
    var retrySecret = pendingPasswords.Seal(userId, secondPassword);
    Ensure(
        await repository.TryChangePasswordWithKoxoHandoffAsync(
            userId,
            passwordService.HashPassword(userId, secondPassword),
            retrySecret,
            DateTime.UtcNow,
            token),
        "Une nouvelle tentative apres echec doit aboutir.");
    Ensure(
        await pendingPasswords.PeekAsync(userId, token) == secondPassword
        && HashMatches(secondPassword),
        "Apres la reprise, les deux autorites doivent porter le meme mot de passe.");

    // Le troisieme membre de l'unite de travail : l'etat de synchronisation.
    // Sans lien annuaire touche, le secret partirait a KoXo sans que rien ne
    // dise qu'une synchronisation est due. Rien ne doit etre valide.
    var strandedSecret = pendingPasswords.Seal(userId, firstPassword);
    repository.PasswordSyncRowsAffected = 0;
    var syncThrew = false;
    try
    {
        await repository.TryChangePasswordWithKoxoHandoffAsync(
            userId,
            passwordService.HashPassword(userId, firstPassword),
            strandedSecret,
            DateTime.UtcNow,
            token);
    }
    catch (InvalidOperationException)
    {
        syncThrew = true;
    }

    repository.PasswordSyncRowsAffected = 1;
    Ensure(
        syncThrew,
        "Un etat de synchronisation non pose doit lever, jamais etre ignore.");
    Ensure(
        await pendingPasswords.PeekAsync(userId, token) == secondPassword,
        "Sans etat de synchronisation, aucun secret ne doit rester pour KoXo.");
    Ensure(
        HashMatches(secondPassword) && !HashMatches(firstPassword),
        "Sans etat de synchronisation, le condensat portail doit rester celui d'avant.");

    // Un utilisateur portail introuvable n'ecrit rien, et ne laisse donc aucun
    // secret derriere lui.
    const string unknownUserId = "portal-user-handoff-inconnu";
    var orphanSecret = pendingPasswords.Seal(unknownUserId, firstPassword);
    Ensure(
        !await repository.TryChangePasswordWithKoxoHandoffAsync(
            unknownUserId,
            passwordService.HashPassword(unknownUserId, firstPassword),
            orphanSecret,
            DateTime.UtcNow,
            token),
        "Un utilisateur portail inconnu doit rendre faux.");
    Ensure(
        await pendingPasswords.PeekAsync(unknownUserId, token) is null,
        "Un refus ne doit deposer aucun secret pour KoXo.");

    // Hors autorite KoXo, aucun secret n'est depose du tout.
    Ensure(
        await repository.TryChangePasswordWithKoxoHandoffAsync(
            userId,
            passwordService.HashPassword(userId, firstPassword),
            null,
            DateTime.UtcNow,
            token),
        "Sans secret KoXo, le changement de mot de passe doit rester possible.");
    Ensure(
        await pendingPasswords.PeekAsync(userId, token) == secondPassword,
        "Un changement sans autorite KoXo ne doit pas toucher au secret en attente.");
}

// Meme invariant sur le parcours d'inscription, qui partage le magasin.
static async Task VerifySignupPasswordHandoffAsync()
{
    MockPortalPasswordFailureSwitch.Disarm();
    var token = CancellationToken.None;
    var passwordService = new PortalPasswordService();

    // Chemin nominal.
    var nominalTrigger = new RecordingKoxoSyncWebhookTriggerService();
    var nominal = await CreateSignupHandoffFixtureAsync("nominal", nominalTrigger);
    const string password = "NOT_A_REAL_PASSWORD_SIGNUP_HANDOFF";
    var applied = await nominal.Service.SetPasswordAsync(
        nominal.PasswordToken,
        password,
        token);
    Ensure(
        applied.Succeeded && applied.Code == "PASSWORD_SET",
        "Sous autorite KoXo, la definition du mot de passe d'inscription doit aboutir.");
    Ensure(
        await nominal.PendingPasswords.PeekAsync(nominal.PortalUserId, token) == password,
        "Le secret destine a KoXo doit etre en attente apres succes.");
    Ensure(
        nominalTrigger.Requests.Count == 1,
        "Le declenchement KoXo doit avoir lieu apres l'ecriture, exactement une fois.");
    Ensure(
        nominal.Directory.LifecycleWriteCount == 0,
        "Sous autorite KoXo, aucune ecriture de cycle de vie ne doit etre tentee.");

    // Persistance indisponible : ni secret, ni jeton consomme.
    var failingTrigger = new RecordingKoxoSyncWebhookTriggerService();
    var failing = await CreateSignupHandoffFixtureAsync("panne", failingTrigger);
    MockPortalPasswordFailureSwitch.ArmOnce();
    var refused = await failing.Service.SetPasswordAsync(
        failing.PasswordToken,
        password,
        token);
    MockPortalPasswordFailureSwitch.Disarm();
    Ensure(
        !refused.Succeeded && refused.Code == "PASSWORD_CHANGE_STORAGE_UNAVAILABLE",
        "Une persistance indisponible doit etre annoncee telle quelle, sans succes partiel.");
    Ensure(
        await failing.PendingPasswords.PeekAsync(failing.PortalUserId, token) is null,
        "Apres echec, aucun secret ne doit rester en attente pour KoXo.");
    Ensure(
        failingTrigger.Requests.Count == 0,
        "Aucune synchronisation ne doit etre demandee sur une ecriture qui n'a pas eu lieu.");
    Ensure(
        failing.Directory.LifecycleWriteCount == 0,
        "Un echec de persistance ne doit avoir laisse aucune trace dans l'annuaire.");

    // Le jeton reste utilisable : la reprise converge.
    var retried = await failing.Service.SetPasswordAsync(
        failing.PasswordToken,
        password,
        token);
    Ensure(
        retried.Succeeded && retried.Code == "PASSWORD_SET",
        "Le jeton doit rester utilisable apres un echec de persistance.");
    Ensure(
        await failing.PendingPasswords.PeekAsync(failing.PortalUserId, token) == password,
        "La reprise doit deposer le secret destine a KoXo.");

    // Meme unite de travail a l'inscription : sans lien annuaire touche, ni
    // secret, ni condensat, ni jeton consomme.
    var strandedTrigger = new RecordingKoxoSyncWebhookTriggerService();
    var stranded = await CreateSignupHandoffFixtureAsync("lien", strandedTrigger);
    stranded.Repository.PasswordSyncRowsAffected = 0;
    var strandedResult = await stranded.Service.SetPasswordAsync(
        stranded.PasswordToken,
        password,
        token);
    stranded.Repository.PasswordSyncRowsAffected = 1;
    Ensure(
        !strandedResult.Succeeded
        && strandedResult.Code == "PASSWORD_CHANGE_STORAGE_UNAVAILABLE",
        "Un etat de synchronisation non pose doit refuser, sans succes partiel.");
    Ensure(
        await stranded.PendingPasswords.PeekAsync(stranded.PortalUserId, token) is null,
        "Aucun secret ne doit rester pour KoXo si l'etat de synchronisation manque.");
    Ensure(
        strandedTrigger.Requests.Count == 0,
        "Aucune synchronisation ne doit etre demandee sur une ecriture annulee.");
    Ensure(
        (await stranded.Service.SetPasswordAsync(stranded.PasswordToken, password, token))
            is { Succeeded: true },
        "Le jeton doit etre reste utilisable apres l'annulation.");

    // Declenchement KoXo en panne : c'est un rattrapage, pas une condition de
    // succes. Le secret est deja durable, la synchronisation planifiee le
    // reprendra.
    var brokenTrigger = new FailingKoxoSyncWebhookTriggerService();
    var recoverable = await CreateSignupHandoffFixtureAsync("rattrapage", brokenTrigger);
    var stillApplied = await recoverable.Service.SetPasswordAsync(
        recoverable.PasswordToken,
        password,
        token);
    Ensure(
        stillApplied.Succeeded && stillApplied.Code == "PASSWORD_SET",
        "Un declenchement KoXo en panne ne doit pas annuler un mot de passe deja enregistre.");
    Ensure(
        await recoverable.PendingPasswords.PeekAsync(recoverable.PortalUserId, token) == password,
        "Le secret reste en attente : la synchronisation planifiee le reprendra.");
}

static async Task<SignupHandoffFixture> CreateSignupHandoffFixtureAsync(
    string discriminator,
    IKoxoSyncWebhookTriggerService trigger)
{
    var token = CancellationToken.None;
    var configuration = new ConfigurationBuilder()
        .AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["DEMO_PORTAL_EMAIL"] = mockEmail,
            ["DEMO_PORTAL_PASSWORD"] = mockPassword,
            ["DEMO_PORTAL_STATUS"] = "active",
            ["DEMO_INTERNAL_ADMIN_EMAIL"] = mockAdminEmail,
            ["DEMO_INTERNAL_ADMIN_PASSWORD"] = mockAdminPassword
        })
        .Build();
    var authStore = new MockAuthenticationStore(configuration, new PortalPasswordService());
    var pendingPasswords = NewPendingPasswordStore();
    var signupRepository = new MockSignupRepository(new MockSignupStore(), authStore)
    {
        SealSink = pendingPasswords
    };

    var signupId = $"signup-handoff-{discriminator}";
    var portalUserId = $"portal-user-handoff-{discriminator}";
    var passwordToken = $"token-handoff-{discriminator}";
    const string customerReference = "CLI-DEMO-0042";
    var customerData = new SignupCustomerData(
        "professionnel",
        "Client remise KoXo",
        "handoff@example.invalid",
        "0102030405",
        "1 rue de la Remise",
        null,
        "29000",
        "Quimper",
        "France");
    var userData = new SignupUserData(
        "madame",
        "Anne",
        "Remise",
        "1990-01-02",
        "AR",
        "Anne Remise",
        "handoff@example.invalid",
        "0102030405",
        true);

    await signupRepository.InsertPendingAsync(
        new SignupInsert(
            signupId,
            "Client remise KoXo",
            "Anne Remise",
            "handoff@example.invalid",
            "0102030405",
            "Remise KoXo",
            customerData,
            userData,
            $"verification-hash-{discriminator}",
            DateTime.UtcNow.AddHours(4),
            "127.0.0.1",
            "SmokeTests"),
        token);
    await signupRepository.MarkEmailVerifiedAsync(signupId, token);
    await signupRepository.ApproveAsync(
        new SignupApprovalRequest(
            signupId,
            $"customer-handoff-{discriminator}",
            customerReference,
            customerData,
            userData,
            portalUserId,
            HashTokenForTests(passwordToken),
            DateTime.UtcNow.AddHours(24)),
        token);

    // KoXo fait autorite : c'est le seul mode ou le mot de passe part par le
    // magasin plutot que par une ecriture LDAP.
    var adConfiguration = new AdRuntimeConfiguration(
        AdIntegrationMode.ControlledWrite,
        "clients.home.bzh",
        "OU=Clients,DC=clients,DC=home,DC=bzh",
        "OU=Clients,DC=clients,DC=home,DC=bzh",
        ["OU=Clients,DC=clients,DC=home,DC=bzh"],
        false,
        null,
        null,
        3000,
        5000,
        25,
        true);
    var adMembershipStore = new MockAdGroupMembershipStore();
    var directory = new RecordingActiveDirectoryService(
        new MockActiveDirectoryService(adConfiguration, adMembershipStore));
    var linkRepository = new MockActiveDirectoryLinkRepository();

    // Identite deja creee par KoXo et adoptee : le parcours prend alors la
    // branche « lien existant », celle qui scelle le mot de passe.
    var now = DateTime.UtcNow;
    await linkRepository.UpsertPortalUserLinkAsync(
        customerReference,
        portalUserId,
        null,
        new AdDirectoryObjectSummary(
            Guid.NewGuid().ToString("D"),
            $"S-1-5-21-0-0-0-{Math.Abs(discriminator.GetHashCode() % 100000)}",
            "user",
            $"anne.remise.{discriminator}",
            $"anne.remise.{discriminator}@clients.home.bzh",
            "Anne Remise",
            $"CN=Anne Remise {discriminator},OU=Clients,DC=clients,DC=home,DC=bzh",
            customerReference,
            false),
        "clients.home.bzh",
        "succeeded",
        now,
        "succeeded",
        now,
        "koxo_pending",
        token);

    var service = new SignupService(
        signupRepository,
        new TestEmailDispatchService(),
        new PortalPasswordService(),
        NewAuthenticationService(
            CreateMockAuthenticationStore(),
            NewApplicationSettingsService()),
        directory,
        linkRepository,
        new MockAdGroupProvisioner(adMembershipStore),
        pendingPasswords,
        trigger,
        new SignupRuntimeConfiguration(true, 3, 1, 24, 24, false),
        NewApplicationSettingsService(),
        new EmailRuntimeConfiguration(
            EmailIntegrationMode.Mock,
            "smtp.example.invalid",
            25,
            false,
            null,
            null,
            "noreply@example.invalid",
            "Kermaria",
            "https://portal.example.invalid",
            "contact@example.invalid",
            10000,
            false,
            Array.Empty<string>(),
            true),
        adConfiguration,
        LoggerFactory.Create(_ => { }).CreateLogger<SignupService>());

    return new SignupHandoffFixture(
        service,
        signupRepository,
        pendingPasswords,
        directory,
        portalUserId,
        passwordToken);
}

// La version d'un regime fiscal ne doit jamais redescendre. Le decompte des
// mentions jouait ce role, mais une annulation le fait diminuer : apres
// « ajout, ajout, annulation », un `expectedVersion` perime redevenait valide,
// et l'ecran d'un administrateur qui n'avait jamais vu la version
// intermediaire passait sans conflit — sur un texte imprime sur des factures.
static async Task VerifyFiscalVersionMonotonicityAsync()
{
    MockFiscalPolicyRepository.Clear();
    FiscalMentionDirectory.Reset();
    var repository = new MockFiscalPolicyRepository();
    var service = new FiscalPolicyService(
        repository,
        LoggerFactory.Create(_ => { }).CreateLogger<FiscalPolicyService>());
    var token = CancellationToken.None;
    const string actor = "00000000-0000-0000-0000-0000000000ee";
    const string correlation = "smoke-fiscal-version";

    int VersionOf(FiscalPolicyMutationResponse response)
        => response.View!.Regimes
            .Single(regime => regime.Regime == FiscalRegimes.FranchiseBase)
            .Version;

    var first = DateTime.UtcNow.AddDays(30);
    var second = DateTime.UtcNow.AddDays(60);

    var added = await service.AddMentionAsync(
        new FiscalMentionCreateRequest(
            FiscalRegimes.FranchiseBase, "Premiere mention de version.", Iso(first), 0),
        actor, correlation, token);
    Ensure(added.Code == "FISCAL_MENTION_SCHEDULED", "Le premier ajout doit aboutir.");
    Ensure(VersionOf(added) == 1, "Le premier ajout doit porter la version a 1.");

    var addedAgain = await service.AddMentionAsync(
        new FiscalMentionCreateRequest(
            FiscalRegimes.FranchiseBase, "Deuxieme mention de version.", Iso(second), 1),
        actor, correlation, token);
    Ensure(addedAgain.Code == "FISCAL_MENTION_SCHEDULED", "Le second ajout doit aboutir.");
    Ensure(VersionOf(addedAgain) == 2, "Le second ajout doit porter la version a 2.");

    var scheduledId = addedAgain.View!.Regimes
        .Single(regime => regime.Regime == FiscalRegimes.FranchiseBase)
        .Versions.Single(item => item.Mention == "Deuxieme mention de version.")
        .Id;
    var cancelled = await service.DeleteScheduledMentionAsync(scheduledId, correlation, token);
    Ensure(cancelled.Code == "FISCAL_MENTION_CANCELLED", "L'annulation doit aboutir.");

    var afterCancel = cancelled.View!.Regimes
        .Single(regime => regime.Regime == FiscalRegimes.FranchiseBase);
    Ensure(
        afterCancel.Versions.Count == 1,
        "L'annulation doit avoir retire la mention planifiee.");
    Ensure(
        afterCancel.Version == 3,
        "L'annulation doit compter comme une modification : la version ne redescend pas.");

    // Le coeur de la regression : la version d'avant l'annulation ne doit plus
    // jamais etre acceptee.
    var stale = await service.AddMentionAsync(
        new FiscalMentionCreateRequest(
            FiscalRegimes.FranchiseBase, "Mention issue d'un ecran perime.", Iso(second), 2),
        actor, correlation, token);
    Ensure(
        stale.Code == "FISCAL_VERSION_CONFLICT",
        "Une version anterieure a l'annulation ne doit jamais redevenir acceptable.");
    Ensure(
        (await repository.ListAsync(token)).Count == 1,
        "Un envoi refuse ne doit rien avoir enregistre.");

    var fresh = await service.AddMentionAsync(
        new FiscalMentionCreateRequest(
            FiscalRegimes.FranchiseBase, "Mention issue d'un ecran a jour.", Iso(second), 3),
        actor, correlation, token);
    Ensure(
        fresh.Code == "FISCAL_MENTION_SCHEDULED",
        "La version courante doit rester acceptee.");
    Ensure(VersionOf(fresh) == 4, "Un ajout accepte incremente encore la version.");

    // Le snapshot doit venir d'une seule unite de lecture. Assemble par deux
    // lectures separees, il rendait les mentions d'avant une mutation
    // concurrente avec le numero de version d'apres : l'ecran paraissait
    // coherent, et le prochain envoi partait sur une version jamais vue.
    var snapshot = await repository.GetSnapshotAsync(token);
    Ensure(
        snapshot.Mentions.Count == 2
        && snapshot.Versions[FiscalRegimes.FranchiseBase] == 4,
        "Le snapshot doit rendre mentions et version ensemble.");

    // Une mutation concurrente survenue apres la prise du snapshot ne doit pas
    // le modifier : les deux moities decrivent le meme instant.
    Ensure(
        await service.DeleteScheduledMentionAsync(
            snapshot.Mentions.Single(item => item.Mention == "Mention issue d'un ecran a jour.").Id,
            correlation,
            token) is { Code: "FISCAL_MENTION_CANCELLED" },
        "L'annulation concurrente doit aboutir.");
    Ensure(
        snapshot.Mentions.Count == 2
        && snapshot.Versions[FiscalRegimes.FranchiseBase] == 4,
        "Un snapshot deja rendu ne doit pas bouger sous une mutation concurrente.");

    var after = await repository.GetSnapshotAsync(token);
    Ensure(
        after.Mentions.Count == 1
        && after.Versions[FiscalRegimes.FranchiseBase] == 5,
        "Le snapshot suivant doit rendre les deux moities a jour, ensemble.");

    // Ce que la vue publie vient du meme snapshot que ses mentions.
    var view = (await service.GetAdminViewAsync(token)).Regimes
        .Single(regime => regime.Regime == FiscalRegimes.FranchiseBase);
    Ensure(
        view.Versions.Count == after.Mentions.Count && view.Version == 5,
        "La vue d'administration doit publier la version de la meme lecture que ses mentions.");

    MockFiscalPolicyRepository.Clear();
    FiscalMentionDirectory.Reset();
}

static async Task VerifyFiscalPolicyAsync()
{
    MockFiscalPolicyRepository.Clear();
    FiscalMentionDirectory.Reset();
    var repository = new MockFiscalPolicyRepository();
    var service = new FiscalPolicyService(
        repository,
        LoggerFactory.Create(_ => { }).CreateLogger<FiscalPolicyService>());
    var token = CancellationToken.None;
    const string actor = "00000000-0000-0000-0000-0000000000dd";
    const string correlation = "smoke-fiscal";

    var view = await service.GetAdminViewAsync(token);
    Ensure(
        view.Regimes.Count == 2
        && view.Regimes.All(regime => regime.ActiveSource == "code"),
        "Sans version enregistree, les deux regimes doivent afficher la mention du code.");
    Ensure(
        view.Regimes.Single(regime => regime.Regime == FiscalRegimes.FranchiseBase)
            .ActiveMention == FiscalPolicy.FranchiseBaseMention,
        "La mention appliquee par defaut doit etre celle du code.");

    var future = DateTime.UtcNow.AddDays(30);

    // Registre ferme : un regime inconnu n'est pas administrable.
    Ensure(
        (await service.AddMentionAsync(
            new FiscalMentionCreateRequest("exoneration_speciale", "Mention inventee.", Iso(future), 0),
            actor, correlation, token)).Code == "FISCAL_UNKNOWN_REGIME",
        "Un regime hors registre doit etre refuse.");

    // Aucune balise : la mention part dans des documents rendus.
    Ensure(
        (await service.AddMentionAsync(
            new FiscalMentionCreateRequest(
                FiscalRegimes.FranchiseBase, "<b>TVA non applicable</b>", Iso(future), 0),
            actor, correlation, token)).Code == "FISCAL_INVALID_MENTION",
        "Une mention contenant du balisage doit etre refusee.");

    // Antidatage interdit : c'est l'invariant de non-retroactivite.
    Ensure(
        (await service.AddMentionAsync(
            new FiscalMentionCreateRequest(
                FiscalRegimes.FranchiseBase,
                "TVA non applicable, art. 293 B du CGI (ancienne).",
                Iso(DateTime.UtcNow.AddDays(-1)),
                0),
            actor, correlation, token)).Code == "FISCAL_EFFECTIVE_DATE_IN_PAST",
        "Une date d'effet passee doit etre refusee : un document emis ne doit jamais changer.");

    const string nextMention = "TVA au taux en vigueur, art. 293 B abandonne.";
    var scheduled = await service.AddMentionAsync(
        new FiscalMentionCreateRequest(FiscalRegimes.FranchiseBase, nextMention, Iso(future), 0),
        actor, correlation, token);
    Ensure(
        scheduled.Code == "FISCAL_MENTION_SCHEDULED",
        "Une mention future valide doit etre acceptee.");

    var franchise = scheduled.View!.Regimes
        .Single(regime => regime.Regime == FiscalRegimes.FranchiseBase);
    Ensure(
        franchise.ActiveSource == "code" && franchise.ActiveMention == FiscalPolicy.FranchiseBaseMention,
        "Une mention planifiee ne doit pas s'appliquer avant sa date d'effet.");
    Ensure(
        franchise.Versions.Count == 1 && franchise.Versions[0].Scheduled,
        "La version doit apparaitre comme planifiee, pas comme appliquee.");

    // Le coeur de l'invariant : la resolution est faite « a la date ».
    var policy = new FiscalPolicy();
    Ensure(
        policy.Resolve(null, new DateTime(2026, 9, 1, 12, 0, 0, DateTimeKind.Utc))
            .FiscalMention == FiscalPolicy.FranchiseBaseMention,
        "Une operation historique conserve la mention de franchise.");
    Ensure(
        policy.Resolve(null, DateTime.UtcNow).FiscalRegime == FiscalRegimes.ReviewRequired,
        "Un taux absent depuis octobre ne peut plus etre classe franchise par defaut.");
    Ensure(
        policy.Resolve(BillingVatPolicy.HistoricalFranchise, null,
            future.AddDays(1), FiscalPolicy.FranchiseBaseMention).FiscalMention
            == FiscalPolicy.FranchiseBaseMention,
        "Une facture historique conserve son texte fige meme apres une revision.");

    Ensure(
        (await service.AddMentionAsync(
            new FiscalMentionCreateRequest(
                FiscalRegimes.FranchiseBase, "Autre mention de test.", Iso(future.AddDays(2)), 0),
            actor, correlation, token)).Code == "FISCAL_VERSION_CONFLICT",
        "Une version attendue perimee doit etre refusee.");

    Ensure(
        (await service.AddMentionAsync(
            new FiscalMentionCreateRequest(FiscalRegimes.FranchiseBase, "Doublon exact.", Iso(future), 1),
            actor, correlation, token)).Code == "FISCAL_EFFECTIVE_DATE_TAKEN",
        "Deux versions ne peuvent pas prendre effet au meme instant.");

    // Une version deja appliquee documente ce qui a ete imprime : elle n'est
    // pas supprimable.
    var applied = new StoredFiscalMention(
        Guid.NewGuid().ToString("D"),
        FiscalRegimes.Standard,
        "TVA au taux en vigueur (historique).",
        DateTime.UtcNow.AddDays(-10),
        DateTime.UtcNow.AddDays(-10),
        actor);
    Ensure(
        await repository.TryAddAsync(applied, 0, correlation, token)
            == FiscalMentionAddOutcome.Added,
        "Le double de depot doit accepter une version historique.");
    Ensure(
        (await service.DeleteScheduledMentionAsync(applied.Id, correlation, token)).Code
            == "FISCAL_MENTION_NOT_CANCELLABLE",
        "Une mention deja en vigueur ne doit pas pouvoir etre supprimee.");

    var cancelled = await service.DeleteScheduledMentionAsync(
        scheduled.View!.Regimes
            .Single(regime => regime.Regime == FiscalRegimes.FranchiseBase)
            .Versions[0].Id,
        correlation,
        token);
    Ensure(
        cancelled.Code == "FISCAL_MENTION_CANCELLED",
        "Une mention encore planifiee doit pouvoir etre annulee.");
    Ensure(
        policy.Resolve(null, future.AddDays(1)).FiscalRegime == FiscalRegimes.ReviewRequired,
        "Apres annulation, une operation courante sans taux reste a qualifier.");

    MockFiscalPolicyRepository.Clear();
    FiscalMentionDirectory.Reset();
}

/// <summary>
/// Les drapeaux Billing V2 sont decrits, pas seulement listes : sans contexte,
/// un exploitant ne peut pas decider.
/// </summary>
static void VerifyBillingV2FeatureFlagRegistry()
{
    var keys = BillingV2FeatureFlagRegistry.Definitions
        .Select(definition => definition.Key)
        .ToArray();
    Ensure(
        keys.Length == keys.Distinct(StringComparer.Ordinal).Count(),
        "Deux drapeaux ne peuvent pas partager la meme cle.");
    Ensure(
        BillingV2FeatureFlagRegistry.Definitions.All(definition =>
            definition.Dependencies.All(dependency => keys.Contains(dependency))),
        "Une dependance doit designer un drapeau existant.");

    var described = BillingV2FeatureFlagRegistry.Describe(
        new BillingV2RuntimeConfiguration(
            NewSubscriptionsEnabled: true,
            AuthoritativeCheckoutEnabled: false,
            FirstRealSubscriptionApproved: false,
            ProviderOutboxEnabled: false,
            ProviderExecutorEnabled: false,
            ProvisioningEnabled: false));
    Ensure(
        described.Count == keys.Length
        && described.All(flag =>
            flag.RestartRequired
            && flag.Classification == "restart_required"),
        "Tous les drapeaux Billing V2 sont resolus au demarrage : aucun ne doit se declarer dynamique.");
    Ensure(
        described.All(flag => !string.IsNullOrWhiteSpace(flag.Description)
            && !string.IsNullOrWhiteSpace(flag.EnvironmentVariable)
            && flag.Risk is "low" or "medium" or "high" or "critical"),
        "Chaque drapeau doit porter description, variable et niveau de risque.");

    var checkout = described.Single(flag => flag.Key == "authoritative_checkout");
    Ensure(
        !checkout.Enabled && checkout.UnsatisfiedDependencies.Count == 0,
        "Un drapeau ferme ne signale pas de dependance manquante : il ne promet rien.");
    var subscriptions = described.Single(flag => flag.Key == "new_subscriptions");
    Ensure(
        subscriptions.Enabled && subscriptions.UnsatisfiedDependencies.Count == 0,
        "Un drapeau ouvert sans dependance ne doit rien signaler.");

    var changes = BillingV2FeatureFlagRegistry.Describe(
        new BillingV2RuntimeConfiguration(
            NewSubscriptionsEnabled: false,
            AuthoritativeCheckoutEnabled: false,
            FirstRealSubscriptionApproved: false,
            ProviderOutboxEnabled: false,
            ProviderExecutorEnabled: false,
            ProvisioningEnabled: false) with { SubscriptionChangesEnabled = true })
        .Single(flag => flag.Key == "subscription_changes");
    Ensure(
        changes.Enabled && changes.UnsatisfiedDependencies.Count == 2,
        "Un drapeau ouvert dont les dependances sont fermees doit etre signale comme sans effet.");
}

static string Iso(DateTime value)
    => DateTime.SpecifyKind(value, DateTimeKind.Utc)
        .ToString("yyyy-MM-ddTHH:mm:ssZ", System.Globalization.CultureInfo.InvariantCulture);

/// <summary>
/// Service d'authentification reel branche sur le magasin mock partage avec
/// l'inscription : la session ouverte apres une creation de compte en
/// libre-service est ainsi reellement verifiee, et non simulee.
/// </summary>
static IAuthenticationService NewAuthenticationService(
    MockAuthenticationStore authStore,
    IApplicationSettingsService settings)
    => new AuthenticationService(
        new MockAuthenticationRepository(authStore),
        new PortalPasswordService(),
        new SessionTokenService(),
        new NoopAuditService(),
        new AuthRuntimeConfiguration(
            TimeSpan.FromMinutes(60),
            5,
            TimeSpan.FromMinutes(10)),
        settings);

static SignupService NewSignupService(
    MockSignupStore signupStore,
    MockAuthenticationStore authStore,
    SignupRuntimeConfiguration startup,
    IApplicationSettingsService settings,
    ISignupRepository? repository = null,
    TestEmailDispatchService? email = null)
{
    var adConfiguration = CreateDisabledAdConfiguration();
    var adMembershipStore = new MockAdGroupMembershipStore();
    return new SignupService(
        repository ?? new MockSignupRepository(signupStore, authStore),
        email ?? new TestEmailDispatchService(),
        new PortalPasswordService(),
        NewAuthenticationService(authStore, settings),
        new MockActiveDirectoryService(adConfiguration, adMembershipStore),
        new MockActiveDirectoryLinkRepository(),
        new MockAdGroupProvisioner(adMembershipStore),
        NewPendingPasswordStore(),
        new RecordingKoxoSyncWebhookTriggerService(),
        startup,
        settings,
        CreateMockEmailConfiguration(),
        adConfiguration,
        LoggerFactory.Create(_ => { }).CreateLogger<SignupService>());
}

static SignupSubmitPayload SmokeSignupPayload(string email, string sourceAddress)
    => new(
        "Societe Garde-fou",
        "Alice Martin",
        email,
        "0102030405",
        "Test des garde-fous d'inscription.",
        new SignupCustomerData(
            "professional",
            "Societe Garde-fou",
            email,
            "0102030405",
            "1 rue du Test",
            null,
            "75001",
            "Paris",
            "FR"),
        new SignupUserData(
            "madame",
            "Alice",
            "Martin",
            "1990-01-02",
            null,
            "Alice Martin",
            email,
            "0102030405",
            true),
        sourceAddress,
        "api-smoke-test");

static KoxoPendingPasswordStore NewPendingPasswordStore()
    => new(LoggerFactory.Create(_ => { }).CreateLogger<KoxoPendingPasswordStore>());

// Registre de parametres en memoire : les smoke tests n'ont pas de MariaDB, donc
// le service retombe sur les valeurs par defaut du registre ferme.
static IApplicationSettingsService NewApplicationSettingsService()
    => new ApplicationSettingsService(new MockApplicationSettingsRepository(), NullLogger<ApplicationSettingsService>.Instance);

static AdRuntimeConfiguration CreateDisabledAdConfiguration()
    => new(
        AdIntegrationMode.Disabled,
        null,
        null,
        null,
        [],
        false,
        null,
        null,
        3000,
        5000,
        25,
        true);

static EmailRuntimeConfiguration CreateMockEmailConfiguration()
    => new(
        EmailIntegrationMode.Mock,
        "smtp.example.invalid",
        25,
        false,
        null,
        null,
        "noreply@example.invalid",
        "Kermaria",
        "https://portal.example.invalid",
        "contact@example.invalid",
        10000,
        false,
        [],
        true);

static MockAuthenticationStore CreateMockAuthenticationStore()
{
    var configuration = new ConfigurationBuilder()
        .AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["DEMO_PORTAL_EMAIL"] = mockEmail,
            ["DEMO_PORTAL_PASSWORD"] = mockPassword,
            ["DEMO_PORTAL_STATUS"] = "active",
            ["DEMO_INTERNAL_ADMIN_EMAIL"] = mockAdminEmail,
            ["DEMO_INTERNAL_ADMIN_PASSWORD"] = mockAdminPassword
        })
        .Build();
    return new MockAuthenticationStore(
        configuration,
        new PortalPasswordService());
}

async Task RunKoxoPendingPasswordTestsAsync()
{
    var repository = new InMemoryKoxoRepository(
    [
        new KoxoExportCandidate(
            "portal-user-1",
            "CLI-A",
            "CLI-000001",
            "madame",
            "Aardvark",
            "Zoe",
            "1992-10-02",
            "zoe.aardvark@example.invalid")
    ]);
    var store = NewPendingPasswordStore();
    var service = new KoxoExportService(repository, store);

    await store.PublishAsync(
        "portal-user-1",
        "NOT_A_REAL_PASSWORD_V041",
        CancellationToken.None);

    // Le tableau de bord rejoue la preparation a la demande. S'il consommait
    // l'entree, le mot de passe disparaitrait avant d'atteindre KoXo — et
    // serait au passage affiche a l'administrateur dans l'apercu.
    var dashboard = await service.GetDashboardAsync(CancellationToken.None);
    Ensure(
        dashboard.Preview is not null
        && dashboard.Preview.Users.All(user => user.MotDePasse is null),
        "L'apercu admin ne doit jamais porter de mot de passe.");

    var exported = await service.ExportAsync(
        "api",
        "v0.41-koxo-password",
        "127.0.0.1",
        CancellationToken.None);
    Ensure(
        exported.Users.Single().MotDePasse == "NOT_A_REAL_PASSWORD_V041",
        "L'export reel doit publier le mot de passe en attente.");

    // Relecture NON destructive : tant que l'identite annuaire n'est pas
    // confirmee, un second instantane doit reporter le meme mot de passe.
    // L'ancien comportement a usage unique perdait le seul secret reversible
    // du systeme des que l'export echouait apres lecture, ou que l'API
    // redemarrait entre les deux — sans aucune erreur visible.
    var again = await service.ExportAsync(
        "api",
        "v0.41-koxo-password-2",
        "127.0.0.1",
        CancellationToken.None);
    Ensure(
        again.Users.Single().MotDePasse == "NOT_A_REAL_PASSWORD_V041",
        "Un second export doit republier le mot de passe tant qu'il n'est "
        + "pas acquitte.");

    // L'acquittement n'intervient qu'apres preuve du lien annuaire.
    await store.AcknowledgeAsync("portal-user-1", CancellationToken.None);
    var acknowledged = await service.ExportAsync(
        "api",
        "v0.41-koxo-password-3",
        "127.0.0.1",
        CancellationToken.None);
    Ensure(
        acknowledged.Users.Single().MotDePasse is null,
        "Apres acquittement, le mot de passe ne doit plus etre republie.");

    Ensure(
        await store.PeekAsync("portal-user-inconnu", CancellationToken.None)
            is null,
        "Un identifiant sans mot de passe en attente doit rendre null.");
}

static string HashTokenForTests(string token)
{
    var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(token));
    return Convert.ToHexString(bytes).ToLowerInvariant();
}

async Task RunMockActiveDirectoryModeTestsAsync()
{
    var mockBaseUrl = SmokeTestRuntimeHelpers.CreateLoopbackBaseUrl();
    using var api = StartApi(
        mockBaseUrl,
        startInfo =>
        {
            ConfigureMockAuthentication(startInfo, "active", "60");
            startInfo.Environment["AD_INTEGRATION_MODE"] = "mock";
            startInfo.Environment["AD_DOMAIN"] = "clients.home.bzh";
            startInfo.Environment["AD_CLIENTS_OU_DN"] =
                "OU=Clients,DC=clients,DC=home,DC=bzh";
            startInfo.Environment["AD_CONNECT_TIMEOUT_MS"] = "3000";
            startInfo.Environment["AD_QUERY_TIMEOUT_MS"] = "5000";
            startInfo.Environment["AD_MAX_RESULTS"] = "25";
            startInfo.Environment.Remove("AD_SERVICE_ACCOUNT_USERNAME");
            startInfo.Environment.Remove("AD_SERVICE_ACCOUNT_PASSWORD");
        });
    using var handler = new HttpClientHandler { UseProxy = false };
    using var client = new HttpClient(handler);

    try
    {
        using var healthResponse = await WaitForHealthAsync(
            client,
            api.Process,
            mockBaseUrl,
            api.Logs);
        Ensure(
            healthResponse.IsSuccessStatusCode,
            "Le health check mock AD ne rÃ©pond pas correctement.");

        var adminSessionToken = await LoginAsAdminAsync(client, mockBaseUrl);
        await VerifyMockActiveDirectoryAdminRoutesAsync(
            client,
            mockBaseUrl,
            adminSessionToken);

        var logs = SnapshotLogs(api.Logs);
        Ensure(
            logs.Contains(
                "admin.customers.ad_users.write",
                StringComparison.Ordinal)
            && logs.Contains(
                "admin.customers.ad_group_members.write",
                StringComparison.Ordinal)
            && logs.Contains(
                "admin.customers.ad_users.move_to_disabled",
                StringComparison.Ordinal),
            "Les actions AD mock doivent Ãªtre journalisÃ©es sans exposer de secrets.");
    }
    finally
    {
        await api.StopAsync();
    }
}

async Task RunMockBpceIssuingTestsAsync()
{
    var mockBaseUrl = SmokeTestRuntimeHelpers.CreateLoopbackBaseUrl();
    using var api = StartApi(
        mockBaseUrl,
        startInfo =>
        {
            startInfo.Environment["ASPNETCORE_ENVIRONMENT"] = "Development";
            startInfo.Environment["DOTNET_ENVIRONMENT"] = "Development";
            startInfo.Environment["BPCE_INTEGRATION_MODE"] = "mock";
            startInfo.Environment["AD_INTEGRATION_MODE"] = "disabled";
            startInfo.Environment["DEMO_PORTAL_EMAIL"] = mockEmail;
            startInfo.Environment["DEMO_PORTAL_PASSWORD"] = mockPassword;
            startInfo.Environment["DEMO_PORTAL_STATUS"] = "active";
            startInfo.Environment["DEMO_INTERNAL_ADMIN_EMAIL"] = mockAdminEmail;
            startInfo.Environment["DEMO_INTERNAL_ADMIN_PASSWORD"] =
                mockAdminPassword;
            startInfo.Environment["SESSION_DURATION_MINUTES"] = "60";
            startInfo.Environment["LOGIN_MAX_FAILURES"] = "5";
            startInfo.Environment["LOGIN_LOCKOUT_MINUTES"] = "10";
            foreach (var variable in new[]
            {
                "SQL_PROVIDER", "SQL_HOST", "SQL_PORT",
                "SQL_DATABASE", "SQL_USERNAME", "SQL_PASSWORD"
            })
            {
                startInfo.Environment.Remove(variable);
            }
        });
    using var handler = new HttpClientHandler { UseProxy = false };
    using var client = new HttpClient(handler);

    try
    {
        using var healthResponse = await WaitForHealthAsync(
            client, api.Process, mockBaseUrl, api.Logs);
        Ensure(
            healthResponse.IsSuccessStatusCode,
            "Le health check BPCE mock doit répondre.");

        var adminSessionToken = await LoginAsAdminAsync(client, mockBaseUrl);

        // V0.20-1 : le mode BPCE mock est bien actif
        using var bpceStatusRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/bpce/status",
            adminSessionToken);
        using var bpceStatusResponse = await client.SendAsync(bpceStatusRequest);
        using var bpceStatusPayload = JsonDocument.Parse(
            await bpceStatusResponse.Content.ReadAsStringAsync());
        Ensure(
            bpceStatusResponse.StatusCode == HttpStatusCode.OK
            && bpceStatusPayload.RootElement.GetProperty("mode").GetString()
                == "mock"
            && bpceStatusPayload.RootElement.GetProperty("status").GetString()
                == "mock",
            "Le statut BPCE doit être mock dans cet environnement de test.");

        // V0.20-2 : création d'un document commercial
        using var createDocRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/admin/commercial-documents",
            adminSessionToken);
        createDocRequest.Content = JsonContent.Create(new
        {
            customerReference = MockCustomerReference(),
            documentType = "quote_draft",
            title = "Facture test V0.20",
            currency = "EUR",
            disclaimer = "Document de test smoke V0.20."
        });
        using var createDocResponse = await client.SendAsync(createDocRequest);
        using var createDocPayload = JsonDocument.Parse(
            await createDocResponse.Content.ReadAsStringAsync());
        Ensure(
            createDocResponse.StatusCode == HttpStatusCode.OK,
            "La création du document commercial doit réussir.");
        var documentId =
            createDocPayload.RootElement.GetProperty("id").GetString()
            ?? throw new InvalidOperationException(
                "ID manquant après création du document commercial.");

        // V0.20-3 : ajout d'une ligne (montant non nul)
        using var addLineRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/admin/commercial-documents/{documentId}/lines",
            adminSessionToken);
        addLineRequest.Content = JsonContent.Create(new
        {
            label = "Service test BPCE",
            description = "Ligne de test pour émission BPCE mock.",
            quantity = 1m,
            unitLabel = "unité",
            unitPriceCents = 10000,
            taxRateBasisPoints = 2000,
            sortOrder = 10
        });
        using var addLineResponse = await client.SendAsync(addLineRequest);
        Ensure(
            addLineResponse.StatusCode == HttpStatusCode.OK,
            "L'ajout de ligne doit réussir.");

        using var vatDetailRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/commercial-documents/{documentId}",
            adminSessionToken);
        using var vatDetailResponse = await client.SendAsync(vatDetailRequest);
        using var vatDetail = JsonDocument.Parse(
            await vatDetailResponse.Content.ReadAsStringAsync());
        Ensure(
            vatDetailResponse.StatusCode == HttpStatusCode.OK
            && vatDetail.RootElement.GetProperty("subtotalAmountCents").GetInt32() == 10000
            && vatDetail.RootElement.GetProperty("taxAmountCents").GetInt32() == 2000
            && vatDetail.RootElement.GetProperty("totalAmountCents").GetInt32() == 12000
            && vatDetail.RootElement.GetProperty("lines")[0]
                .GetProperty("taxRateBasisPoints").GetInt32() == 2000,
            "Le document envoye au fournisseur PDF mock doit porter 100 EUR HT, 20 EUR TVA et 120 EUR TTC.");

        // V0.20-4 : partage du document (statut → shared_with_customer)
        using var shareRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/admin/commercial-documents/{documentId}/share",
            adminSessionToken);
        shareRequest.Content = JsonContent.Create(new { });
        using var shareResponse = await client.SendAsync(shareRequest);
        using var sharePayload = JsonDocument.Parse(
            await shareResponse.Content.ReadAsStringAsync());
        Ensure(
            shareResponse.StatusCode == HttpStatusCode.OK
            && sharePayload.RootElement.GetProperty("status").GetString()
                == "shared_with_customer",
            "Le partage doit passer le document en shared_with_customer.");

        // V0.20-5 : émission de la facture en mode BPCE mock
        using var issueRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/admin/commercial-documents/{documentId}/issue",
            adminSessionToken);
        issueRequest.Content = JsonContent.Create(new { sendEmail = false });
        using var issueResponse = await client.SendAsync(issueRequest);
        var issueText = await issueResponse.Content.ReadAsStringAsync();
        using var issuePayload = JsonDocument.Parse(issueText);
        Ensure(
            issueResponse.StatusCode == HttpStatusCode.OK,
            "L'émission BPCE mock doit réussir avec HTTP 200.");
        Ensure(
            issuePayload.RootElement.TryGetProperty("invoice", out var invoiceEl)
            && invoiceEl.ValueKind != JsonValueKind.Null,
            "La réponse d'émission doit contenir les données de la facture.");
        Ensure(
            invoiceEl.TryGetProperty("fiscalNumber", out var fiscalEl)
            && !string.IsNullOrEmpty(fiscalEl.GetString()),
            "La facture mock doit avoir un numéro fiscal non vide.");
        Ensure(
            invoiceEl.TryGetProperty("status", out var invoiceStatusEl)
            && invoiceStatusEl.GetString() == "validated",
            "La facture mock doit avoir le statut validated.");
        Ensure(
            invoiceEl.TryGetProperty("pdfAvailable", out var pdfAvailableEl)
            && pdfAvailableEl.GetBoolean(),
            "Le PDF mock doit être disponible immédiatement après émission.");

        // V0.20-6 : relecture de l'enregistrement de facture
        using var getInvoiceRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/commercial-documents/{documentId}/invoice",
            adminSessionToken);
        using var getInvoiceResponse = await client.SendAsync(getInvoiceRequest);
        using var getInvoicePayload = JsonDocument.Parse(
            await getInvoiceResponse.Content.ReadAsStringAsync());
        Ensure(
            getInvoiceResponse.StatusCode == HttpStatusCode.OK,
            "La lecture de la facture émise doit réussir (GET /invoice).");
        Ensure(
            getInvoicePayload.RootElement.GetProperty("pdfAvailable").GetBoolean(),
            "Le PDF doit être disponible lors de la relecture.");

        // V0.20-7 : une seconde tentative d'émission doit être refusée
        using var issueAgainRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/admin/commercial-documents/{documentId}/issue",
            adminSessionToken);
        issueAgainRequest.Content = JsonContent.Create(new { sendEmail = false });
        using var issueAgainResponse = await client.SendAsync(issueAgainRequest);
        using var issueAgainPayload = JsonDocument.Parse(
            await issueAgainResponse.Content.ReadAsStringAsync());
        Ensure(
            issueAgainResponse.StatusCode == HttpStatusCode.Conflict,
            "Une double émission doit être refusée avec HTTP 409.");
        Ensure(
            issueAgainPayload.RootElement.GetProperty("code").GetString()
                == "INVOICE_ALREADY_ISSUED",
            "Le code de refus doit être INVOICE_ALREADY_ISSUED.");

        // V0.20-8 : récupération du PDF mis en cache
        using var getPdfRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/commercial-documents/{documentId}/invoice/pdf",
            adminSessionToken);
        using var getPdfResponse = await client.SendAsync(getPdfRequest);
        var pdfBytes = await getPdfResponse.Content.ReadAsByteArrayAsync();
        Ensure(
            getPdfResponse.StatusCode == HttpStatusCode.OK,
            "La récupération du PDF mock doit réussir.");
        Ensure(
            getPdfResponse.Content.Headers.ContentType?.MediaType == "application/pdf",
            "Le PDF doit être retourné avec Content-Type application/pdf.");
        Ensure(
            pdfBytes.Length > 0
            && Encoding.ASCII.GetString(
                pdfBytes, 0, Math.Min(5, pdfBytes.Length)) == "%PDF-",
            "Le contenu du PDF mock doit commencer par %PDF-.");

        using var paidRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/admin/commercial-documents/{documentId}/mark-as-paid",
            adminSessionToken);
        paidRequest.Content = JsonContent.Create(new { });
        using var paidResponse = await client.SendAsync(paidRequest);
        Ensure(paidResponse.StatusCode == HttpStatusCode.OK,
            "La confirmation de paiement BPCE mock doit réussir.");
        using var pdfAfterPaymentRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/commercial-documents/{documentId}/invoice/pdf",
            adminSessionToken);
        using var pdfAfterPaymentResponse = await client.SendAsync(
            pdfAfterPaymentRequest);
        var pdfAfterPayment = await pdfAfterPaymentResponse.Content
            .ReadAsByteArrayAsync();
        Ensure(pdfAfterPaymentResponse.StatusCode == HttpStatusCode.OK
            && pdfAfterPayment.SequenceEqual(pdfBytes),
            "Le règlement ne doit jamais effacer ni modifier le PDF fiscal déjà émis.");

        // V0.20-9 : sans invoice, GET /invoice doit retourner 404
        var logs = SnapshotLogs(api.Logs);
        Ensure(
            logs.Contains("admin.commercial_documents.invoice.read",
                StringComparison.Ordinal),
            "L'audit de lecture de facture doit etre journalise.");
    }
    finally
    {
        await api.StopAsync();
    }
}

async Task RunReadOnlyActiveDirectoryModeTestsAsync()
{
    var mockBaseUrl = SmokeTestRuntimeHelpers.CreateLoopbackBaseUrl();
    const string adPasswordSentinel = "NOT_A_REAL_AD_SERVICE_PASSWORD_V018";
    using var api = StartApi(
        mockBaseUrl,
        startInfo =>
        {
            ConfigureMockAuthentication(startInfo, "active", "60");
            startInfo.Environment["AD_INTEGRATION_MODE"] = "read_only";
            startInfo.Environment["AD_DOMAIN"] = "clients.home.bzh";
            startInfo.Environment["AD_CLIENTS_OU_DN"] =
                "OU=Clients,DC=clients,DC=home,DC=bzh";
            startInfo.Environment["AD_SERVICE_ACCOUNT_USERNAME"] =
                @"HOME\svc_api_portal_ad";
            startInfo.Environment["AD_SERVICE_ACCOUNT_PASSWORD"] =
                adPasswordSentinel;
            startInfo.Environment["AD_CONNECT_TIMEOUT_MS"] = "3000";
            startInfo.Environment["AD_QUERY_TIMEOUT_MS"] = "5000";
            startInfo.Environment["AD_MAX_RESULTS"] = "25";
        });
    using var handler = new HttpClientHandler { UseProxy = false };
    using var client = new HttpClient(handler);

    try
    {
        using var healthResponse = await WaitForHealthAsync(
            client,
            api.Process,
            mockBaseUrl,
            api.Logs);
        Ensure(
            healthResponse.IsSuccessStatusCode,
            "Le health check read_only ne rÃ©pond pas correctement.");

        var adminSessionToken = await LoginAsAdminAsync(client, mockBaseUrl);

        using var statusRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{mockBaseUrl}/internal/admin/ad/status",
            adminSessionToken);
        using var statusResponse = await client.SendAsync(statusRequest);
        var statusText = await statusResponse.Content.ReadAsStringAsync();
        using var statusPayload = JsonDocument.Parse(statusText);
        Ensure(
            statusResponse.StatusCode == HttpStatusCode.OK
            && statusPayload.RootElement.GetProperty("mode").GetString()
                == "read_only"
            && statusPayload.RootElement
                .GetProperty("configurationValid")
                .GetBoolean()
            && !statusPayload.RootElement
                .GetProperty("writesEnabled")
                .GetBoolean(),
            "Le statut AD read_only est invalide.");

        using var createUserRequest = CreateSessionRequest(
            HttpMethod.Post,
            $"{mockBaseUrl}/internal/admin/customers/{MockCustomerReference()}/ad/users",
            adminSessionToken);
        createUserRequest.Content = JsonContent.Create(new
        {
            samAccountName = "test.web.0042.readonly",
            displayName = "Read Only User"
        });
        using var createUserResponse = await client.SendAsync(createUserRequest);
        var createUserText =
            await createUserResponse.Content.ReadAsStringAsync();
        using var createUserPayload = JsonDocument.Parse(createUserText);
        Ensure(
            createUserResponse.StatusCode == HttpStatusCode.Forbidden
            && createUserPayload.RootElement.GetProperty("code").GetString()
                == "AD_READ_ONLY",
            "Les Ã©critures AD doivent Ãªtre refusÃ©es en mode read_only.");
        Ensure(
            !statusText.Contains(adPasswordSentinel, StringComparison.Ordinal)
            && !createUserText.Contains(
                adPasswordSentinel,
                StringComparison.Ordinal)
            && !SnapshotLogs(api.Logs).Contains(
                adPasswordSentinel,
                StringComparison.Ordinal),
            "Le secret du compte de service AD ne doit apparaÃ®tre ni dans les rÃ©ponses ni dans les logs.");
    }
    finally
    {
        await api.StopAsync();
    }
}

async Task<string> LoginAsAdminAsync(HttpClient client, string baseUrl)
{
    using var adminLoginResponse = await client.PostAsJsonAsync(
        $"{baseUrl}/internal/auth/sessions",
        new
        {
            email = mockAdminEmail,
            password = mockAdminPassword
        });
    using var adminLoginPayload = JsonDocument.Parse(
        await adminLoginResponse.Content.ReadAsStringAsync());
    Ensure(
        adminLoginResponse.StatusCode == HttpStatusCode.OK,
        "Le login internal_admin requis pour les tests AD doit rÃ©ussir.");

    return adminLoginPayload.RootElement
        .GetProperty("sessionToken")
        .GetString()
        ?? throw new InvalidOperationException(
            "Le login admin AD ne retourne aucun token interne.");
}

async Task VerifyDisabledActiveDirectoryAdminRoutesAsync(
    HttpClient client,
    string baseUrl,
    string adminSessionToken)
{
    using var statusRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/ad/status",
        adminSessionToken);
    using var statusResponse = await client.SendAsync(statusRequest);
    var statusText = await statusResponse.Content.ReadAsStringAsync();
    using var statusPayload = JsonDocument.Parse(statusText);
    Ensure(
        statusResponse.StatusCode == HttpStatusCode.OK
        && statusPayload.RootElement.GetProperty("mode").GetString()
            == "disabled"
        && statusPayload.RootElement.GetProperty("status").GetString()
            == "disabled"
        && !statusPayload.RootElement.GetProperty("readsEnabled").GetBoolean()
        && !statusPayload.RootElement.GetProperty("writesEnabled").GetBoolean(),
        "Le statut AD disabled exposÃ© Ã  l'admin est invalide.");
    Ensure(
        !statusText.Contains("password", StringComparison.OrdinalIgnoreCase)
        && !statusText.Contains("username", StringComparison.OrdinalIgnoreCase),
        "Le statut AD disabled ne doit exposer aucune information sensible.");

    using var searchUsersRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/ad/users?query=0042",
        adminSessionToken);
    using var searchUsersResponse = await client.SendAsync(searchUsersRequest);
    using var searchUsersPayload = JsonDocument.Parse(
        await searchUsersResponse.Content.ReadAsStringAsync());
    Ensure(
        searchUsersResponse.StatusCode == HttpStatusCode.NotImplemented
        && searchUsersPayload.RootElement.GetProperty("code").GetString()
            == "AD_INTEGRATION_DISABLED",
        "La recherche AD doit Ãªtre refusÃ©e en mode disabled.");

    const string logSentinel = "NOT_A_REAL_AD_SECRET_LOG_SENTINEL";
    using var createUserRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/{MockCustomerReference()}/ad/users",
        adminSessionToken);
    createUserRequest.Content = JsonContent.Create(new
    {
        samAccountName = "test.web.0042.disabled",
        displayName = logSentinel
    });
    using var createUserResponse = await client.SendAsync(createUserRequest);
    var createUserText =
        await createUserResponse.Content.ReadAsStringAsync();
    using var createUserPayload = JsonDocument.Parse(createUserText);
    Ensure(
        createUserResponse.StatusCode == HttpStatusCode.NotImplemented
        && createUserPayload.RootElement.GetProperty("code").GetString()
            == "AD_INTEGRATION_DISABLED",
        "Les Ã©critures AD doivent Ãªtre refusÃ©es en mode disabled.");
    Ensure(
        !createUserText.Contains(logSentinel, StringComparison.Ordinal),
        "Une rÃ©ponse AD refusÃ©e ne doit pas rejouer le payload d'entrÃ©e.");

    using var hardDeleteRequest = CreateSessionRequest(
        HttpMethod.Delete,
        $"{baseUrl}/internal/admin/customers/{MockCustomerReference()}/ad/users/test.web.0042.user",
        adminSessionToken);
    using var hardDeleteResponse = await client.SendAsync(hardDeleteRequest);
    Ensure(
        hardDeleteResponse.StatusCode == HttpStatusCode.NotFound
        || hardDeleteResponse.StatusCode == HttpStatusCode.MethodNotAllowed,
        "Aucune suppression dÃ©finitive AD ne doit Ãªtre exposÃ©e.");
}

async Task VerifyDisabledBpceAdminRoutesAsync(
    HttpClient client,
    string baseUrl,
    string adminSessionToken)
{
    using var statusRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/bpce/status",
        adminSessionToken);
    using var statusResponse = await client.SendAsync(statusRequest);
    var statusText = await statusResponse.Content.ReadAsStringAsync();
    using var statusPayload = JsonDocument.Parse(statusText);
    Ensure(
        statusResponse.StatusCode == HttpStatusCode.OK
        && statusPayload.RootElement.GetProperty("mode").GetString()
            == "disabled"
        && statusPayload.RootElement.GetProperty("status").GetString()
            == "disabled"
        && statusPayload.RootElement
            .GetProperty("configurationValid").GetBoolean()
        && !statusPayload.RootElement
            .GetProperty("senderConfigured").GetBoolean(),
        "Le statut BPCE disabled expose a l'admin est invalide.");
    Ensure(
        !statusText.Contains("refresh", StringComparison.OrdinalIgnoreCase)
        && !statusText.Contains("token", StringComparison.OrdinalIgnoreCase)
        && !statusText.Contains("bearer", StringComparison.OrdinalIgnoreCase),
        "Le statut BPCE disabled ne doit exposer aucun secret.");
}

async Task VerifyMockActiveDirectoryAdminRoutesAsync(
    HttpClient client,
    string baseUrl,
    string adminSessionToken)
{
    using var statusRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/ad/status",
        adminSessionToken);
    using var statusResponse = await client.SendAsync(statusRequest);
    using var statusPayload = JsonDocument.Parse(
        await statusResponse.Content.ReadAsStringAsync());
    Ensure(
        statusResponse.StatusCode == HttpStatusCode.OK
        && statusPayload.RootElement.GetProperty("mode").GetString()
            == "mock"
        && statusPayload.RootElement.GetProperty("status").GetString()
            == "mock"
        && statusPayload.RootElement.GetProperty("readsEnabled").GetBoolean()
        && statusPayload.RootElement.GetProperty("writesEnabled").GetBoolean(),
        "Le statut AD mock est invalide.");

    using var searchUsersRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/ad/users?query=0042&customerReference=CLI-DEMO-0042",
        adminSessionToken);
    using var searchUsersResponse = await client.SendAsync(searchUsersRequest);
    using var searchUsersPayload = JsonDocument.Parse(
        await searchUsersResponse.Content.ReadAsStringAsync());
    Ensure(
        searchUsersResponse.StatusCode == HttpStatusCode.OK
        && searchUsersPayload.RootElement.EnumerateArray().Any(item =>
            item.GetProperty("samAccountName").GetString()
                == "test.web.0042.user"
            && item.GetProperty("customerReference").GetString()
                == "CLI-DEMO-0042"),
        "La recherche des utilisateurs AD mock doit retourner les utilisateurs 0042.");

    using var searchGroupsRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/ad/groups?query=PORTAL&customerReference=CLI-DEMO-0042",
        adminSessionToken);
    using var searchGroupsResponse = await client.SendAsync(searchGroupsRequest);
    using var searchGroupsPayload = JsonDocument.Parse(
        await searchGroupsResponse.Content.ReadAsStringAsync());
    Ensure(
        searchGroupsResponse.StatusCode == HttpStatusCode.OK
        && searchGroupsPayload.RootElement.EnumerateArray().Any(item =>
            item.GetProperty("samAccountName").GetString()
                == "KERMARIA_CLI-DEMO-0042_PORTAL_USERS"
            && item.GetProperty("customerReference").GetString()
                == "CLI-DEMO-0042"),
        "La recherche des groupes AD mock doit retourner les groupes 0042.");
    var linkCandidateGroup = searchGroupsPayload.RootElement
        .EnumerateArray()
        .First(item =>
            item.GetProperty("samAccountName").GetString()
                == "KERMARIA_CLI-DEMO-0042_PORTAL_USERS");
    var linkCandidateGroupSam = linkCandidateGroup
        .GetProperty("samAccountName")
        .GetString()
        ?? throw new InvalidOperationException(
            "Le groupe AD mock candidat pour la liaison est introuvable.");
    var linkCandidateGroupDn = linkCandidateGroup
        .GetProperty("distinguishedName")
        .GetString()
        ?? throw new InvalidOperationException(
            "Le DN du groupe AD mock candidat pour la liaison est introuvable.");

    const string createdUserSamAccountName = "test.web.0042.v018";
    using var createUserRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad/users",
        adminSessionToken);
    createUserRequest.Content = JsonContent.Create(new
    {
        samAccountName = createdUserSamAccountName,
        displayName = "Test Web 0042 V018",
        givenName = "Test",
        surname = "V018",
        description = "Compte de test V0.20"
    });
    using var createUserResponse = await client.SendAsync(createUserRequest);
    using var createUserPayload = JsonDocument.Parse(
        await createUserResponse.Content.ReadAsStringAsync());
    Ensure(
        createUserResponse.StatusCode == HttpStatusCode.Created
        && createUserPayload.RootElement.GetProperty("code").GetString()
            == "AD_USER_CREATED"
        && createUserPayload.RootElement.GetProperty("changed").GetBoolean(),
        "La crÃ©ation d'un utilisateur AD mock doit rÃ©ussir.");
    var createdUserDn = createUserPayload.RootElement
        .GetProperty("object")
        .GetProperty("distinguishedName")
        .GetString()
        ?? throw new InvalidOperationException(
            "La crÃ©ation AD mock de l'utilisateur ne retourne pas de DN.");
    Ensure(
        createdUserDn.Contains(
            "OU=Users,OU=CLI-DEMO-0042,OU=Clients,DC=clients,DC=home,DC=bzh",
            StringComparison.Ordinal),
        "Le DN utilisateur mock doit rester bornÃ© Ã  l'OU autorisÃ©e.");

    const string createdGroupSamAccountName =
        "KERMARIA_CLI-DEMO-0042_V018_USERS";
    using var createGroupRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad/groups",
        adminSessionToken);
    createGroupRequest.Content = JsonContent.Create(new
    {
        samAccountName = createdGroupSamAccountName,
        displayName = "Kermaria CLI-DEMO-0042 V018 Users",
        description = "Groupe de test V0.20"
    });
    using var createGroupResponse = await client.SendAsync(createGroupRequest);
    using var createGroupPayload = JsonDocument.Parse(
        await createGroupResponse.Content.ReadAsStringAsync());
    Ensure(
        createGroupResponse.StatusCode == HttpStatusCode.Created
        && createGroupPayload.RootElement.GetProperty("code").GetString()
            == "AD_GROUP_CREATED"
        && createGroupPayload.RootElement.GetProperty("changed").GetBoolean(),
        "La crÃ©ation d'un groupe AD mock doit rÃ©ussir.");
    var createdGroupDn = createGroupPayload.RootElement
        .GetProperty("object")
        .GetProperty("distinguishedName")
        .GetString()
        ?? throw new InvalidOperationException(
            "La crÃ©ation AD mock du groupe ne retourne pas de DN.");

    using var addMemberRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad/groups/{createdGroupSamAccountName}/members",
        adminSessionToken);
    addMemberRequest.Content = JsonContent.Create(new
    {
        userSamAccountName = createdUserSamAccountName
    });
    using var addMemberResponse = await client.SendAsync(addMemberRequest);
    using var addMemberPayload = JsonDocument.Parse(
        await addMemberResponse.Content.ReadAsStringAsync());
    Ensure(
        addMemberResponse.StatusCode == HttpStatusCode.OK
        && addMemberPayload.RootElement.GetProperty("code").GetString()
            == "AD_GROUP_MEMBER_ADDED"
        && addMemberPayload.RootElement.GetProperty("changed").GetBoolean(),
        "L'ajout d'un membre AD mock doit rÃ©ussir.");

    using var addMemberAgainRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad/groups/{createdGroupSamAccountName}/members",
        adminSessionToken);
    addMemberAgainRequest.Content = JsonContent.Create(new
    {
        userSamAccountName = createdUserSamAccountName
    });
    using var addMemberAgainResponse = await client.SendAsync(
        addMemberAgainRequest);
    using var addMemberAgainPayload = JsonDocument.Parse(
        await addMemberAgainResponse.Content.ReadAsStringAsync());
    Ensure(
        addMemberAgainResponse.StatusCode == HttpStatusCode.OK
        && addMemberAgainPayload.RootElement.GetProperty("code").GetString()
            == "AD_GROUP_MEMBER_ALREADY_PRESENT"
        && !addMemberAgainPayload.RootElement.GetProperty("changed")
            .GetBoolean(),
        "Ajouter un membre deja present doit repondre unchanged.");

    using var removeMemberRequest = CreateSessionRequest(
        HttpMethod.Delete,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad/groups/{createdGroupSamAccountName}/members/{createdUserSamAccountName}",
        adminSessionToken);
    using var removeMemberResponse = await client.SendAsync(removeMemberRequest);
    using var removeMemberPayload = JsonDocument.Parse(
        await removeMemberResponse.Content.ReadAsStringAsync());
    Ensure(
        removeMemberResponse.StatusCode == HttpStatusCode.OK
        && removeMemberPayload.RootElement.GetProperty("code").GetString()
            == "AD_GROUP_MEMBER_REMOVED"
        && removeMemberPayload.RootElement.GetProperty("changed").GetBoolean(),
        "Le retrait d'un membre AD mock doit rÃ©ussir.");

    using var removeMemberAgainRequest = CreateSessionRequest(
        HttpMethod.Delete,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad/groups/{createdGroupSamAccountName}/members/{createdUserSamAccountName}",
        adminSessionToken);
    using var removeMemberAgainResponse = await client.SendAsync(
        removeMemberAgainRequest);
    using var removeMemberAgainPayload = JsonDocument.Parse(
        await removeMemberAgainResponse.Content.ReadAsStringAsync());
    Ensure(
        removeMemberAgainResponse.StatusCode == HttpStatusCode.OK
        && removeMemberAgainPayload.RootElement.GetProperty("code")
            .GetString() == "AD_GROUP_MEMBER_ALREADY_ABSENT"
        && !removeMemberAgainPayload.RootElement.GetProperty("changed")
            .GetBoolean(),
        "Retirer un membre absent doit repondre unchanged.");

    using var disableUserRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad/users/{createdUserSamAccountName}/disable",
        adminSessionToken);
    using var disableUserResponse = await client.SendAsync(disableUserRequest);
    using var disableUserPayload = JsonDocument.Parse(
        await disableUserResponse.Content.ReadAsStringAsync());
    Ensure(
        disableUserResponse.StatusCode == HttpStatusCode.OK
        && disableUserPayload.RootElement.GetProperty("code").GetString()
            == "AD_USER_ALREADY_DISABLED",
        "La dÃ©sactivation AD mock doit rÃ©pondre proprement pour un compte dÃ©jÃ  dÃ©sactivÃ©.");

    using var moveUserRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad/users/{createdUserSamAccountName}/move-to-disabled",
        adminSessionToken);
    using var moveUserResponse = await client.SendAsync(moveUserRequest);
    using var moveUserPayload = JsonDocument.Parse(
        await moveUserResponse.Content.ReadAsStringAsync());
    Ensure(
        moveUserResponse.StatusCode == HttpStatusCode.OK
        && moveUserPayload.RootElement.GetProperty("code").GetString()
            == "AD_USER_MOVED_TO_DISABLED"
        && moveUserPayload.RootElement.GetProperty("changed").GetBoolean()
        && moveUserPayload.RootElement
            .GetProperty("object")
            .GetProperty("distinguishedName")
            .GetString()!
            .Contains(
                "OU=Disabled,OU=CLI-DEMO-0042,OU=Clients,DC=clients,DC=home,DC=bzh",
                StringComparison.Ordinal),
        "Le dÃ©placement mock vers l'OU Disabled doit rester dans l'OU autorisÃ©e.");

    using var createLinkRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad-links",
        adminSessionToken);
    createLinkRequest.Content = JsonContent.Create(new
    {
        distinguishedName = linkCandidateGroupDn
    });
    using var createLinkResponse = await client.SendAsync(createLinkRequest);
    using var createLinkPayload = JsonDocument.Parse(
        await createLinkResponse.Content.ReadAsStringAsync());
    Ensure(
        createLinkResponse.StatusCode == HttpStatusCode.Created
        && createLinkPayload.RootElement.GetProperty("code").GetString()
            == "AD_LINK_CREATED"
        && createLinkPayload.RootElement.GetProperty("changed").GetBoolean(),
        "La crÃ©ation d'un lien AD client doit rÃ©ussir.");
    var createdLinkId = createLinkPayload.RootElement
        .GetProperty("id")
        .GetString()
        ?? throw new InvalidOperationException(
            "La liaison AD mock ne retourne pas d'identifiant.");

    using var listLinksRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad-links",
        adminSessionToken);
    using var listLinksResponse = await client.SendAsync(listLinksRequest);
    using var listLinksPayload = JsonDocument.Parse(
        await listLinksResponse.Content.ReadAsStringAsync());
    Ensure(
        listLinksResponse.StatusCode == HttpStatusCode.OK
        && listLinksPayload.RootElement.EnumerateArray().Any(item =>
            item.GetProperty("id").GetString() == createdLinkId
            && item.GetProperty("samAccountName").GetString()
                == linkCandidateGroupSam),
        "La liste des liaisons AD doit reflÃ©ter l'objet liÃ©.");

    using var deleteLinkRequest = CreateSessionRequest(
        HttpMethod.Delete,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad-links/{createdLinkId}",
        adminSessionToken);
    using var deleteLinkResponse = await client.SendAsync(deleteLinkRequest);
    using var deleteLinkPayload = JsonDocument.Parse(
        await deleteLinkResponse.Content.ReadAsStringAsync());
    Ensure(
        deleteLinkResponse.StatusCode == HttpStatusCode.OK
        && deleteLinkPayload.RootElement.GetProperty("code").GetString()
            == "AD_LINK_DELETED",
        "La suppression d'un lien AD doit rÃ©ussir.");

    using var invalidDnLinkRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad-links",
        adminSessionToken);
    invalidDnLinkRequest.Content = JsonContent.Create(new
    {
        distinguishedName = "CN=forbidden,CN=Users,DC=home,DC=bzh"
    });
    using var invalidDnLinkResponse = await client.SendAsync(invalidDnLinkRequest);
    using var invalidDnLinkPayload = JsonDocument.Parse(
        await invalidDnLinkResponse.Content.ReadAsStringAsync());
    Ensure(
        invalidDnLinkResponse.StatusCode == HttpStatusCode.Forbidden
        && invalidDnLinkPayload.RootElement.GetProperty("code").GetString()
            == "AD_TARGET_OUTSIDE_ALLOWED_OU",
        "Un DN hors de l'OU autorisÃ©e doit Ãªtre refusÃ©.");

    using var invalidSamCreateUserRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad/users",
        adminSessionToken);
    invalidSamCreateUserRequest.Content = JsonContent.Create(new
    {
        samAccountName = "sam invalide",
        displayName = "Invalid Sam"
    });
    using var invalidSamCreateUserResponse = await client.SendAsync(
        invalidSamCreateUserRequest);
    using var invalidSamCreateUserPayload = JsonDocument.Parse(
        await invalidSamCreateUserResponse.Content.ReadAsStringAsync());
    Ensure(
        invalidSamCreateUserResponse.StatusCode == HttpStatusCode.BadRequest
        && invalidSamCreateUserPayload.RootElement.GetProperty("code")
            .GetString() == "INVALID_REQUEST",
        "Un sAMAccountName invalide doit etre refuse.");

    using var invalidUpnCreateUserRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad/users",
        adminSessionToken);
    invalidUpnCreateUserRequest.Content = JsonContent.Create(new
    {
        samAccountName = "test.web.0042.invalidupn",
        displayName = "Invalid Upn",
        userPrincipalName = "bad upn@example.invalid"
    });
    using var invalidUpnCreateUserResponse = await client.SendAsync(
        invalidUpnCreateUserRequest);
    using var invalidUpnCreateUserPayload = JsonDocument.Parse(
        await invalidUpnCreateUserResponse.Content.ReadAsStringAsync());
    Ensure(
        invalidUpnCreateUserResponse.StatusCode == HttpStatusCode.BadRequest
        && invalidUpnCreateUserPayload.RootElement.GetProperty("code")
            .GetString() == "INVALID_REQUEST",
        "Un userPrincipalName invalide doit etre refuse.");

    using var missingCustomerRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-9999/ad/users",
        adminSessionToken);
    missingCustomerRequest.Content = JsonContent.Create(new
    {
        samAccountName = "test.web.9999.user",
        displayName = "Missing Customer"
    });
    using var missingCustomerResponse = await client.SendAsync(
        missingCustomerRequest);
    Ensure(
        missingCustomerResponse.StatusCode == HttpStatusCode.NotFound,
        "Un client inexistant doit Ãªtre refusÃ© pour les actions AD.");

    using var crossCustomerRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0100/ad/groups/KERMARIA_CLI-DEMO-0100_PORTAL_USERS/members",
        adminSessionToken);
    crossCustomerRequest.Content = JsonContent.Create(new
    {
        userSamAccountName = "test.web.0042.user"
    });
    using var crossCustomerResponse = await client.SendAsync(
        crossCustomerRequest);
    using var crossCustomerPayload = JsonDocument.Parse(
        await crossCustomerResponse.Content.ReadAsStringAsync());
    Ensure(
        crossCustomerResponse.StatusCode == HttpStatusCode.Forbidden
        && crossCustomerPayload.RootElement.GetProperty("code").GetString()
            == "AD_CROSS_CUSTOMER_FORBIDDEN",
        "L'ajout d'un utilisateur 0042 dans un groupe 0100 doit Ãªtre refusÃ©.");

    using var hardDeleteRequest = CreateSessionRequest(
        HttpMethod.Delete,
        $"{baseUrl}/internal/admin/customers/CLI-DEMO-0042/ad/users/{createdUserSamAccountName}",
        adminSessionToken);
    using var hardDeleteResponse = await client.SendAsync(hardDeleteRequest);
    Ensure(
        hardDeleteResponse.StatusCode == HttpStatusCode.NotFound
        || hardDeleteResponse.StatusCode == HttpStatusCode.MethodNotAllowed,
        "Aucune suppression dÃ©finitive AD ne doit Ãªtre exposÃ©e.");
}

async Task<string> FindRequestIdAsync(
    HttpClient client,
    string baseUrl,
    string path,
    string sessionToken,
    string reference)
{
    using var request = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}{path}",
        sessionToken);
    using var response = await client.SendAsync(request);
    using var payload = JsonDocument.Parse(
        await response.Content.ReadAsStringAsync());
    return payload.RootElement
        .EnumerateArray()
        .First(item =>
            item.GetProperty("reference").GetString() == reference)
        .GetProperty("id")
        .GetString()
        ?? throw new InvalidOperationException(
            "La demande MariaDB créée ne retourne aucun identifiant.");
}

async Task VerifyWorkflowPersistenceAsync(
    string supportRequestId,
    string serviceRequestId)
{
    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();
    await using var command = connection.CreateCommand();
    command.CommandText =
        """
        SELECT
            (SELECT COUNT(*) FROM request_events
             WHERE request_type = 'support' AND request_id = @support_id)
                AS support_event_count,
            (SELECT COUNT(*) FROM request_events
             WHERE request_type = 'service' AND request_id = @service_id)
                AS service_event_count,
            (SELECT COUNT(*) FROM request_internal_notes
             WHERE request_type = 'support' AND request_id = @support_id)
                AS note_count,
            (SELECT COUNT(*) FROM request_public_messages
             WHERE request_type = 'support' AND request_id = @support_id)
                AS support_message_count,
            (SELECT COUNT(*) FROM request_public_messages
             WHERE request_type = 'service' AND request_id = @service_id)
                AS service_message_count,
            (SELECT COUNT(*) FROM portal_notifications
             WHERE request_type = 'support' AND request_id = @support_id)
                AS support_notification_count,
            (SELECT COUNT(*) FROM portal_notifications
             WHERE request_type = 'service' AND request_id = @service_id)
                AS service_notification_count;
        """;
    AddDbParameter(command, "@support_id", supportRequestId);
    AddDbParameter(command, "@service_id", serviceRequestId);
    await using var reader = await command.ExecuteReaderAsync();
    Ensure(await reader.ReadAsync(), "Le workflow MariaDB est illisible.");
    Ensure(
        Convert.ToInt32(reader["support_event_count"]) >= 3
        && Convert.ToInt32(reader["service_event_count"]) >= 3
        && Convert.ToInt32(reader["note_count"]) == 1
        && Convert.ToInt32(reader["support_message_count"]) == 2
        && Convert.ToInt32(reader["service_message_count"]) == 2
        && Convert.ToInt32(reader["support_notification_count"]) == 2
        && Convert.ToInt32(reader["service_notification_count"]) == 2,
        "Les événements ou notes du workflow MariaDB sont incomplets.");
}

async Task CleanupWorkflowFixtureAsync(
    string? supportRequestId,
    string? serviceRequestId)
{
    if (supportRequestId is null && serviceRequestId is null)
    {
        return;
    }

    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();
    await using var transaction = await connection.BeginTransactionAsync();

    foreach (var table in new[]
    {
        "portal_notifications",
        "request_internal_notes",
        "request_public_messages",
        "request_events"
    })
    {
        await using var command = connection.CreateCommand();
        command.Transaction = transaction;
        command.CommandText =
            $"DELETE FROM {table} WHERE request_id IN (@support_id, @service_id);";
        AddDbParameter(command, "@support_id", supportRequestId ?? string.Empty);
        AddDbParameter(command, "@service_id", serviceRequestId ?? string.Empty);
        await command.ExecuteNonQueryAsync();
    }

    if (supportRequestId is not null)
    {
        await using var supportCommand = connection.CreateCommand();
        supportCommand.Transaction = transaction;
        supportCommand.CommandText =
            "DELETE FROM support_requests WHERE id = @id;";
        AddDbParameter(supportCommand, "@id", supportRequestId);
        await supportCommand.ExecuteNonQueryAsync();
    }

    if (serviceRequestId is not null)
    {
        await using (var commercialLinesCommand = connection.CreateCommand())
        {
            commercialLinesCommand.Transaction = transaction;
            commercialLinesCommand.CommandText =
                """
                DELETE line
                FROM commercial_document_lines line
                INNER JOIN commercial_documents document
                    ON document.id = line.document_id
                WHERE document.service_request_id = @service_id;
                """;
            AddDbParameter(commercialLinesCommand, "@service_id", serviceRequestId);
            await commercialLinesCommand.ExecuteNonQueryAsync();
        }

        await using (var commercialDocumentsCommand = connection.CreateCommand())
        {
            commercialDocumentsCommand.Transaction = transaction;
            commercialDocumentsCommand.CommandText =
                "DELETE FROM commercial_documents WHERE service_request_id = @service_id;";
            AddDbParameter(commercialDocumentsCommand, "@service_id", serviceRequestId);
            await commercialDocumentsCommand.ExecuteNonQueryAsync();
        }

        await using var serviceCommand = connection.CreateCommand();
        serviceCommand.Transaction = transaction;
        serviceCommand.CommandText =
            "DELETE FROM service_requests WHERE id = @id;";
        AddDbParameter(serviceCommand, "@id", serviceRequestId);
        await serviceCommand.ExecuteNonQueryAsync();
    }

    await transaction.CommitAsync();
}
async Task VerifyPersistedSessionHashAsync(string sessionToken)
{
    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();
    await using var command = connection.CreateCommand();
    command.CommandText =
        """
        SELECT session_token_hash
        FROM portal_sessions
        ORDER BY created_at DESC
        LIMIT 1;
        """;
    var storedHash = Convert.ToString(await command.ExecuteScalarAsync());
    var expectedHash = Convert.ToHexString(
        SHA256.HashData(Encoding.UTF8.GetBytes(sessionToken)))
        .ToLowerInvariant();

    Ensure(
        !string.IsNullOrWhiteSpace(storedHash),
        "Le hash de session MariaDB est absent.");
    Ensure(
        !string.Equals(storedHash, sessionToken, StringComparison.Ordinal),
        "Le token brut ne doit jamais être stocké dans MariaDB.");
    Ensure(
        string.Equals(storedHash, expectedHash, StringComparison.Ordinal),
        "Le hash de session MariaDB ne correspond pas au token créé.");
}

async Task VerifyNotificationMigrationAsync()
{
    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();
    await using var command = connection.CreateCommand();
    command.CommandText =
        """
        SELECT COUNT(*)
        FROM schema_migrations
        WHERE migration_id = '005_portal_notifications';
        """;
    var count = Convert.ToInt32(await command.ExecuteScalarAsync());
    Ensure(
        count == 1,
        "La migration 005_portal_notifications doit être appliquée avant les tests opt-in.");
}

async Task VerifyCommercialMigrationAsync()
{
    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();
    await using var command = connection.CreateCommand();
    command.CommandText =
        """
        SELECT COUNT(*)
        FROM schema_migrations
        WHERE migration_id = '006_commercial_foundation';
        """;
    var count = Convert.ToInt32(await command.ExecuteScalarAsync());
    Ensure(
        count == 1,
        "La migration 006_commercial_foundation doit être appliquée avant les tests opt-in.");
}

async Task VerifyManagedContentAsync(
    HttpClient client,
    string baseUrl,
    string clientSessionToken,
    string adminSessionToken,
    bool persistent)
{
    var expectedDataSource = persistent ? "mariadb" : "mock";
    const string legalKey = "legal:cgv";
    const string packSheetKey = "pack-sheet:pack-dossier-securise";
    const string storefrontKey = "storefront:vpn-entreprise";
    var encodedLegalKey = Uri.EscapeDataString(legalKey);
    var encodedPackSheetKey = Uri.EscapeDataString(packSheetKey);
    var encodedStorefrontKey = Uri.EscapeDataString(storefrontKey);

    using var publicLegalRequest = new HttpRequestMessage(
        HttpMethod.Get,
        $"{baseUrl}/internal/portal/content/{encodedLegalKey}");
    publicLegalRequest.Headers.Add(correlationHeader, "managed-content-public");
    using var publicLegalResponse = await client.SendAsync(publicLegalRequest);
    using var publicLegalPayload = JsonDocument.Parse(
        await publicLegalResponse.Content.ReadAsStringAsync());
    Ensure(
        publicLegalResponse.StatusCode == HttpStatusCode.OK
        && publicLegalResponse.Headers.GetValues(dataSourceHeader).Single()
            == expectedDataSource
        && publicLegalPayload.RootElement.GetProperty("key").GetString()
            == legalKey
        && publicLegalPayload.RootElement
            .GetProperty("versionLabel")
            .GetString()
            ?.StartsWith("Version du :", StringComparison.Ordinal) == true
        && publicLegalPayload.RootElement
            .GetProperty("bodyMarkdown")
            .GetString()
            ?.Contains("Les présentes Conditions Générales de Vente", StringComparison.Ordinal) == true,
        "Le contenu public des CGV doit être seedé et lisible en UTF-8.");

    using var publicPackSheetRequest = new HttpRequestMessage(
        HttpMethod.Get,
        $"{baseUrl}/internal/portal/content/{encodedPackSheetKey}");
    publicPackSheetRequest.Headers.Add(correlationHeader, "managed-content-pack");
    using var publicPackSheetResponse = await client.SendAsync(
        publicPackSheetRequest);
    using var publicPackSheetPayload = JsonDocument.Parse(
        await publicPackSheetResponse.Content.ReadAsStringAsync());
    Ensure(
        publicPackSheetResponse.StatusCode == HttpStatusCode.OK
        && publicPackSheetPayload.RootElement.GetProperty("key").GetString()
            == packSheetKey
        && publicPackSheetPayload.RootElement
            .GetProperty("bodyMarkdown")
            .GetString()
            ?.Contains("## Présentation", StringComparison.Ordinal) == true,
        "Une fiche technique pack doit être disponible côté public.");

    using var publicStorefrontRequest = new HttpRequestMessage(
        HttpMethod.Get,
        $"{baseUrl}/internal/portal/content/{encodedStorefrontKey}");
    publicStorefrontRequest.Headers.Add(correlationHeader, "managed-content-storefront");
    using var publicStorefrontResponse = await client.SendAsync(publicStorefrontRequest);
    using var publicStorefrontPayload = JsonDocument.Parse(
        await publicStorefrontResponse.Content.ReadAsStringAsync());
    var publicStorefrontBody = publicStorefrontPayload.RootElement
        .GetProperty("bodyMarkdown").GetString()
        ?? throw new InvalidOperationException("Le body storefront est absent.");
    using var publicStorefrontDocument = JsonDocument.Parse(publicStorefrontBody);
    Ensure(
        publicStorefrontResponse.StatusCode == HttpStatusCode.OK
        && publicStorefrontPayload.RootElement.GetProperty("key").GetString() == storefrontKey
        && publicStorefrontPayload.RootElement.GetProperty("contentType").GetString() == "storefront_page"
        && publicStorefrontDocument.RootElement.GetProperty("title").GetString()
            ?.Contains("Travaillez à distance avec un accès protégé", StringComparison.Ordinal) == true,
        "La landing storefront SEO doit être seedée et lisible côté public.");

    using var clientForbiddenAdminListRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/content",
        clientSessionToken);
    using var clientForbiddenAdminListResponse = await client.SendAsync(
        clientForbiddenAdminListRequest);
    Ensure(
        clientForbiddenAdminListResponse.StatusCode == HttpStatusCode.Forbidden,
        "Un client ne doit pas accéder à la liste admin des contenus.");

    using var adminListRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/content",
        adminSessionToken);
    using var adminListResponse = await client.SendAsync(adminListRequest);
    using var adminListPayload = JsonDocument.Parse(
        await adminListResponse.Content.ReadAsStringAsync());
    var adminEntries = adminListPayload.RootElement.EnumerateArray().ToArray();
    Ensure(
        adminListResponse.StatusCode == HttpStatusCode.OK
        && adminListResponse.Headers.GetValues(dataSourceHeader).Single()
            == expectedDataSource
        && adminEntries.Length >= 6
        && adminEntries.Any(item =>
            item.GetProperty("key").GetString() == legalKey
            && item.GetProperty("contentType").GetString() == "legal")
        && adminEntries.Any(item =>
            item.GetProperty("key").GetString() == packSheetKey
            && item.GetProperty("contentType").GetString() == "pack_sheet")
        && adminEntries.Any(item =>
            item.GetProperty("key").GetString() == storefrontKey
            && item.GetProperty("contentType").GetString() == "storefront_page"),
        "La liste admin des contenus doit exposer les contenus légaux, les fiches packs et les pages storefront.");

    using var adminDetailRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/content/{encodedLegalKey}",
        adminSessionToken);
    using var adminDetailResponse = await client.SendAsync(adminDetailRequest);
    using var adminDetailPayload = JsonDocument.Parse(
        await adminDetailResponse.Content.ReadAsStringAsync());
    Ensure(
        adminDetailResponse.StatusCode == HttpStatusCode.OK
        && adminDetailResponse.Headers.GetValues(dataSourceHeader).Single()
            == expectedDataSource
        && adminDetailPayload.RootElement.GetProperty("key").GetString()
            == legalKey
        && adminDetailPayload.RootElement
            .GetProperty("bodyMarkdown")
            .GetString()
            ?.Contains("FR85105111520", StringComparison.Ordinal) == true,
        "Le détail admin des CGV doit rester accessible.");

    using var originalPackDetailRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/content/{encodedPackSheetKey}",
        adminSessionToken);
    using var originalPackDetailResponse = await client.SendAsync(
        originalPackDetailRequest);
    using var originalPackDetailPayload = JsonDocument.Parse(
        await originalPackDetailResponse.Content.ReadAsStringAsync());
    Ensure(
        originalPackDetailResponse.StatusCode == HttpStatusCode.OK,
        "La fiche technique admin initiale doit être lisible.");

    var originalBodyMarkdown = originalPackDetailPayload.RootElement
        .GetProperty("bodyMarkdown")
        .GetString()
        ?? throw new InvalidOperationException(
            "Le bodyMarkdown initial de la fiche pack est absent.");
    var originalVersionLabel = originalPackDetailPayload.RootElement
        .GetProperty("versionLabel")
        .ValueKind == JsonValueKind.Null
            ? null
            : originalPackDetailPayload.RootElement
                .GetProperty("versionLabel")
                .GetString();

    var updatedVersionLabel = $"Smoke test {DateTime.UtcNow:yyyyMMddHHmmssfff}";
    const string updatedBodyMarkdown =
        "## Présentation\n\nContenu de test administrable avec accents : accès, sécurité, pré-requis.\n\n## Support\n\nPoint de contrôle smoke test.";

    try
    {
        using var updateRequest = CreateSessionRequest(
            HttpMethod.Patch,
            $"{baseUrl}/internal/admin/content/{encodedPackSheetKey}",
            adminSessionToken);
        updateRequest.Content = JsonContent.Create(new
        {
            bodyMarkdown = updatedBodyMarkdown,
            versionLabel = updatedVersionLabel
        });
        using var updateResponse = await client.SendAsync(updateRequest);
        using var updatePayload = JsonDocument.Parse(
            await updateResponse.Content.ReadAsStringAsync());
        Ensure(
            updateResponse.StatusCode == HttpStatusCode.OK
            && updateResponse.Headers.GetValues(dataSourceHeader).Single()
                == expectedDataSource
            && updatePayload.RootElement.GetProperty("key").GetString()
                == packSheetKey
            && updatePayload.RootElement.GetProperty("changed").GetBoolean()
            && updatePayload.RootElement
                .GetProperty("correlation_id")
                .GetString() is { Length: > 0 },
            "La mise à jour admin d'une fiche pack doit être persistée.");

        using var refreshedPackDetailRequest = CreateSessionRequest(
            HttpMethod.Get,
            $"{baseUrl}/internal/admin/content/{encodedPackSheetKey}",
            adminSessionToken);
        using var refreshedPackDetailResponse = await client.SendAsync(
            refreshedPackDetailRequest);
        using var refreshedPackDetailPayload = JsonDocument.Parse(
            await refreshedPackDetailResponse.Content.ReadAsStringAsync());
        Ensure(
            refreshedPackDetailResponse.StatusCode == HttpStatusCode.OK
            && refreshedPackDetailPayload.RootElement
                .GetProperty("bodyMarkdown")
                .GetString() == updatedBodyMarkdown
            && refreshedPackDetailPayload.RootElement
                .GetProperty("versionLabel")
                .GetString() == updatedVersionLabel,
            "La fiche pack mise à jour doit être relisible côté admin.");
    }
    finally
    {
        using var restoreRequest = CreateSessionRequest(
            HttpMethod.Patch,
            $"{baseUrl}/internal/admin/content/{encodedPackSheetKey}",
            adminSessionToken);
        restoreRequest.Content = JsonContent.Create(new
        {
            bodyMarkdown = originalBodyMarkdown,
            versionLabel = originalVersionLabel
        });
        using var restoreResponse = await client.SendAsync(restoreRequest);
        Ensure(
            restoreResponse.StatusCode == HttpStatusCode.OK,
            "La restauration de la fiche pack après smoke test doit réussir.");
    }

    using var originalStorefrontRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/content/{encodedStorefrontKey}",
        adminSessionToken);
    using var originalStorefrontResponse = await client.SendAsync(originalStorefrontRequest);
    using var originalStorefrontPayload = JsonDocument.Parse(
        await originalStorefrontResponse.Content.ReadAsStringAsync());
    var originalStorefrontBody = originalStorefrontPayload.RootElement
        .GetProperty("bodyMarkdown").GetString()
        ?? throw new InvalidOperationException("Le seed storefront est absent.");

    const string updatedStorefrontBody = """
        {"seoTitle":"VPN entreprise test | Zachary IT","seoDescription":"Une description de test suffisamment détaillée pour valider la persistance du contenu storefront administrable.","title":"Accès VPN administrable","lead":"Contenu de test pour valider la mise à jour structurée d’une page storefront depuis le back-office.","ctaLabel":"Demander un audit","ctaHref":"/diagnostic","sections":[{"heading":"Accès privé","bodyMarkdown":"Un accès VPN cadré pour les usages autorisés."}],"faq":[{"question":"Le VPN est-il administrable ?","answer":"Oui, cette question est un test de persistance."},{"question":"Les prix sont-ils inclus ?","answer":"Non, le contenu ne porte aucun montant."}],"relatedLinks":[{"label":"Diagnostic","href":"/diagnostic"}]}
        """;
    try
    {
        using var updateStorefrontRequest = CreateSessionRequest(
            HttpMethod.Patch,
            $"{baseUrl}/internal/admin/content/{encodedStorefrontKey}",
            adminSessionToken);
        updateStorefrontRequest.Content = JsonContent.Create(new
        {
            bodyMarkdown = updatedStorefrontBody,
            versionLabel = (string?)null
        });
        using var updateStorefrontResponse = await client.SendAsync(updateStorefrontRequest);
        Ensure(
            updateStorefrontResponse.StatusCode == HttpStatusCode.OK,
            "La mise à jour admin d’une page storefront structurée doit réussir.");

        var allowedEditorialQuantities = new[]
        {
            "24 heures",
            "30 jours",
            "2 utilisateurs"
        };
        foreach (var allowedPhrase in allowedEditorialQuantities)
        {
            using var allowedQuantityRequest = CreateSessionRequest(
                HttpMethod.Patch,
                $"{baseUrl}/internal/admin/content/{encodedStorefrontKey}",
                adminSessionToken);
            allowedQuantityRequest.Content = JsonContent.Create(new
            {
                bodyMarkdown = updatedStorefrontBody.Replace("aucun montant", allowedPhrase),
                versionLabel = (string?)null
            });
            using var allowedQuantityResponse = await client.SendAsync(allowedQuantityRequest);
            Ensure(
                allowedQuantityResponse.StatusCode == HttpStatusCode.OK,
                $"Une quantité éditoriale non tarifaire doit rester autorisée : {allowedPhrase}.");
        }

        var forbiddenPricePhrases = new[]
        {
            "25 €",
            "25€",
            "25 euro",
            "25 euros",
            "25 EUR",
            "25EUR",
            "25 EUR / mois",
            "25 eur/mois",
            "29 EUR",
            "29EUR/mois",
            "29 euros HT"
        };
        foreach (var forbiddenPricePhrase in forbiddenPricePhrases)
        {
            using var invalidPriceRequest = CreateSessionRequest(
                HttpMethod.Patch,
                $"{baseUrl}/internal/admin/content/{encodedStorefrontKey}",
                adminSessionToken);
            invalidPriceRequest.Content = JsonContent.Create(new
            {
                bodyMarkdown = updatedStorefrontBody.Replace("aucun montant", forbiddenPricePhrase),
                versionLabel = (string?)null
            });
            using var invalidPriceResponse = await client.SendAsync(invalidPriceRequest);
            Ensure(
                invalidPriceResponse.StatusCode == HttpStatusCode.BadRequest,
                $"Un montant CMS doit être refusé quelle que soit sa notation : {forbiddenPricePhrase}.");
        }
    }
    finally
    {
        using var restoreStorefrontRequest = CreateSessionRequest(
            HttpMethod.Patch,
            $"{baseUrl}/internal/admin/content/{encodedStorefrontKey}",
            adminSessionToken);
        restoreStorefrontRequest.Content = JsonContent.Create(new
        {
            bodyMarkdown = originalStorefrontBody,
            versionLabel = (string?)null
        });
        using var restoreStorefrontResponse = await client.SendAsync(restoreStorefrontRequest);
        Ensure(
            restoreStorefrontResponse.StatusCode == HttpStatusCode.OK,
            "La restauration de la page storefront après smoke test doit réussir.");
    }
}

async Task VerifyCommercialFoundationAsync(
    HttpClient client,
    string baseUrl,
    string clientSessionToken,
    string adminSessionToken,
    string customerReference,
    string? serviceRequestId,
    bool persistent,
    string? foreignCustomerId = null)
{
    var expectedDataSource = persistent ? "mariadb" : "mock";

    // Le catalogue commercial legacy n'existe plus : l'autorite est Billing
    // V2, et les documents commerciaux ne s'y rattachent plus. Ce qui reste a
    // verifier ici, c'est que l'ancienne surface est bien morte.
    using var legacyClientCatalogRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/portal/catalog",
        clientSessionToken);
    using var legacyClientCatalogResponse = await client.SendAsync(
        legacyClientCatalogRequest);
    Ensure(
        legacyClientCatalogResponse.StatusCode == HttpStatusCode.NotFound,
        "L'ancienne route catalogue client ne doit plus exister.");

    using var legacyAdminCatalogRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/catalog",
        adminSessionToken);
    using var legacyAdminCatalogResponse = await client.SendAsync(
        legacyAdminCatalogRequest);
    Ensure(
        legacyAdminCatalogResponse.StatusCode == HttpStatusCode.NotFound,
        "L'ancienne route catalogue admin ne doit plus exister.");

    using var adminCatalogRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/billing-v2/catalog",
        adminSessionToken);
    using var adminCatalogResponse = await client.SendAsync(
        adminCatalogRequest);
    using var adminCatalogPayload = JsonDocument.Parse(
        await adminCatalogResponse.Content.ReadAsStringAsync());
    var adminCatalogRoot = adminCatalogPayload.RootElement;
    var adminCatalogSource = adminCatalogRoot.GetProperty("source").GetString();
    var adminCatalogEditable = adminCatalogRoot.GetProperty("editable").GetBoolean();
    Ensure(
        adminCatalogResponse.StatusCode == HttpStatusCode.OK,
        "L'administration du catalogue Billing V2 doit répondre à l'admin.");
    if (persistent)
    {
        Ensure(
            adminCatalogSource == "mariadb"
            && adminCatalogEditable
            && adminCatalogRoot.GetProperty("services").GetArrayLength() >= 1,
            "En persistance réelle, le catalogue Billing V2 doit être lisible et éditable.");
    }
    else
    {
        // Pas de repli fictif : editer un catalogue absent donnerait
        // l'illusion d'un enregistrement.
        Ensure(
            adminCatalogSource == "unavailable"
            && !adminCatalogEditable
            && adminCatalogRoot.GetProperty("services").GetArrayLength() == 0,
            "Sans persistance, l'administration Billing V2 doit se déclarer non éditable plutôt que d'inventer un catalogue.");
    }

    using var clientDocumentsRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/portal/commercial-documents",
        clientSessionToken);
    using var clientDocumentsResponse = await client.SendAsync(
        clientDocumentsRequest);
    using var initialClientDocumentsPayload = JsonDocument.Parse(
        await clientDocumentsResponse.Content.ReadAsStringAsync());
    Ensure(
        clientDocumentsResponse.StatusCode == HttpStatusCode.OK
        && clientDocumentsResponse.Headers.GetValues(dataSourceHeader).Single()
            == expectedDataSource,
        "La liste client des documents commerciaux doit être accessible.");
    var initialSharedDocumentCount =
        initialClientDocumentsPayload.RootElement.GetArrayLength();

    using var adminDocumentsRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/commercial-documents",
        adminSessionToken);
    using var adminDocumentsResponse = await client.SendAsync(
        adminDocumentsRequest);
    var adminDocumentsBody =
        await adminDocumentsResponse.Content.ReadAsStringAsync();
    var adminDocumentsDataSource =
        adminDocumentsResponse.Headers.TryGetValues(
            dataSourceHeader,
            out var adminDocumentsDataSourceValues)
            ? adminDocumentsDataSourceValues.SingleOrDefault() ?? "<missing>"
            : "<missing>";
    var adminDocumentsDebugExceptionType =
        adminDocumentsResponse.Headers.TryGetValues(
            "X-Debug-Exception-Type",
            out var adminDocumentsDebugExceptionTypeValues)
            ? adminDocumentsDebugExceptionTypeValues.SingleOrDefault()
                ?? "<missing>"
            : "<missing>";
    var adminDocumentsDebugExceptionMessage =
        adminDocumentsResponse.Headers.TryGetValues(
            "X-Debug-Exception-Message",
            out var adminDocumentsDebugExceptionMessageValues)
            ? adminDocumentsDebugExceptionMessageValues.SingleOrDefault()
                ?? "<missing>"
            : "<missing>";
    var adminDocumentsDebugCorrelationId =
        adminDocumentsResponse.Headers.TryGetValues(
            "X-Debug-Correlation-Id",
            out var adminDocumentsDebugCorrelationIdValues)
            ? adminDocumentsDebugCorrelationIdValues.SingleOrDefault()
                ?? "<missing>"
            : "<missing>";
    string adminDocumentsValueKind;
    var adminDocumentsCount = -1;
    try
    {
        using var adminDocumentsPayload = JsonDocument.Parse(adminDocumentsBody);
        adminDocumentsValueKind =
            adminDocumentsPayload.RootElement.ValueKind.ToString();
        if (adminDocumentsPayload.RootElement.ValueKind == JsonValueKind.Array)
        {
            adminDocumentsCount =
                adminDocumentsPayload.RootElement.GetArrayLength();
        }
    }
    catch (JsonException)
    {
        adminDocumentsValueKind = "<invalid-json>";
    }
    if (!(adminDocumentsResponse.StatusCode == HttpStatusCode.OK
        && adminDocumentsDataSource == expectedDataSource
        && adminDocumentsCount >= 1))
    {
        throw new InvalidOperationException(
            "La liste admin des documents commerciaux doit être accessible. "
            + $"Status={adminDocumentsResponse.StatusCode}; "
            + $"DataSource={adminDocumentsDataSource}; "
            + $"ValueKind={adminDocumentsValueKind}; "
            + $"Count={adminDocumentsCount}; "
            + $"Body={adminDocumentsBody.Replace('\r', ' ').Replace('\n', ' ').Trim()}; "
            + $"DebugExceptionType={adminDocumentsDebugExceptionType}; "
            + $"DebugExceptionMessage={adminDocumentsDebugExceptionMessage}; "
            + $"DebugCorrelationId={adminDocumentsDebugCorrelationId}");
    }
    Ensure(
        adminDocumentsResponse.StatusCode == HttpStatusCode.OK
        && adminDocumentsDataSource == expectedDataSource
        && adminDocumentsCount >= 1,
        "La liste admin des documents commerciaux doit être accessible.");

    using var forbiddenCreateRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/commercial-documents",
        clientSessionToken);
    forbiddenCreateRequest.Content = JsonContent.Create(new
    {
        customerReference,
        documentType = "quote_draft",
        title = "Tentative client interdite",
        currency = "EUR",
        serviceRequestId,
        disclaimer = "Document informatif — ne constitue pas une facture officielle.",
        status = "draft"
    });
    using var forbiddenCreateResponse = await client.SendAsync(
        forbiddenCreateRequest);
    Ensure(
        forbiddenCreateResponse.StatusCode == HttpStatusCode.Forbidden,
        "Un client ne doit pas pouvoir créer un document commercial.");

    // Les offres commerciales legacy ne sont plus creables : le tarif se
    // publie en versions immuables sur billing_v2_service_prices.
    using var legacyCreateOfferRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/catalog",
        adminSessionToken);
    legacyCreateOfferRequest.Content = JsonContent.Create(new
    {
        name = "Offre legacy interdite",
        priceAmountCents = 12345
    });
    using var legacyCreateOfferResponse = await client.SendAsync(
        legacyCreateOfferRequest);
    Ensure(
        legacyCreateOfferResponse.StatusCode == HttpStatusCode.NotFound,
        "La création d'offre commerciale legacy ne doit plus être possible.");

    using var clientPricePublishRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/billing-v2/catalog/prices",
        clientSessionToken);
    clientPricePublishRequest.Content = JsonContent.Create(new
    {
        serviceId = "service-inexistant",
        amountCents = 1000,
        currency = "EUR",
        billingCadence = "monthly"
    });
    using var clientPricePublishResponse = await client.SendAsync(
        clientPricePublishRequest);
    Ensure(
        clientPricePublishResponse.StatusCode == HttpStatusCode.Forbidden,
        "Un client ne doit pas pouvoir publier une révision de tarif Billing V2.");

    using var createDocumentRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/commercial-documents",
        adminSessionToken);
    createDocumentRequest.Content = JsonContent.Create(new
    {
        customerReference,
        documentType = "quote_draft",
        title = "Brouillon commercial V0.15",
        currency = "EUR",
        serviceRequestId,
        disclaimer = "Document informatif — ne constitue pas une facture officielle.",
        status = "draft"
    });
    using var createDocumentResponse = await client.SendAsync(
        createDocumentRequest);
    using var createDocumentPayload = JsonDocument.Parse(
        await createDocumentResponse.Content.ReadAsStringAsync());
    Ensure(
        createDocumentResponse.StatusCode == HttpStatusCode.OK
        && createDocumentPayload.RootElement.GetProperty("status").GetString()
            == "draft",
        "L'admin doit pouvoir créer un document commercial brouillon.");
    var createdDocumentId = createDocumentPayload.RootElement
        .GetProperty("id")
        .GetString()
        ?? throw new InvalidOperationException(
            "La création du document commercial ne retourne aucun identifiant.");

    using var preShareClientDetailRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/portal/commercial-documents/{createdDocumentId}",
        clientSessionToken);
    using var preShareClientDetailResponse = await client.SendAsync(
        preShareClientDetailRequest);
    Ensure(
        preShareClientDetailResponse.StatusCode == HttpStatusCode.NotFound,
        "Un document non partagé ne doit pas être visible côté client.");

    using var invalidLineRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/commercial-documents/{createdDocumentId}/lines",
        adminSessionToken);
    invalidLineRequest.Content = JsonContent.Create(new
    {
        label = "Ligne invalide",
        description = "Cette ligne doit être refusée.",
        quantity = 1,
        unitLabel = "forfait",
        unitPriceCents = -10,
        sortOrder = 10
    });
    using var invalidLineResponse = await client.SendAsync(invalidLineRequest);
    Ensure(
        invalidLineResponse.StatusCode == HttpStatusCode.BadRequest,
        "Les montants invalides doivent être refusés.");

    using var addLineRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/commercial-documents/{createdDocumentId}/lines",
        adminSessionToken);
    // Une ligne de document est un instantane autonome : elle porte son propre
    // libelle et son propre prix, et ne pointe vers aucune entree de catalogue.
    // Une revision tarifaire ne doit pas reecrire un devis deja emis.
    addLineRequest.Content = JsonContent.Create(new
    {
        label = "Prestation informative",
        description = "Ligne informative ajoutée par les smoke tests.",
        quantity = 2,
        unitLabel = "forfait",
        unitPriceCents = 12345,
        taxRateBasisPoints = 2000,
        sortOrder = 10
    });
    using var addLineResponse = await client.SendAsync(addLineRequest);
    using var addLinePayload = JsonDocument.Parse(
        await addLineResponse.Content.ReadAsStringAsync());
    Ensure(
        addLineResponse.StatusCode == HttpStatusCode.OK
        && addLinePayload.RootElement.GetProperty("changed").GetBoolean(),
        "L'admin doit pouvoir ajouter une ligne de document.");
    var createdLineId = addLinePayload.RootElement
        .GetProperty("id")
        .GetString()
        ?? throw new InvalidOperationException(
            "La création de ligne commerciale ne retourne aucun identifiant.");

    using var updateLineRequest = CreateSessionRequest(
        HttpMethod.Patch,
        $"{baseUrl}/internal/admin/commercial-documents/{createdDocumentId}/lines/{createdLineId}",
        adminSessionToken);
    updateLineRequest.Content = JsonContent.Create(new
    {
        label = "Prestation informative révisée",
        description = "Ligne informative modifiée par les smoke tests.",
        quantity = 3,
        unitLabel = "forfait",
        unitPriceCents = 13000,
        taxRateBasisPoints = 2000,
        sortOrder = 20
    });
    using var updateLineResponse = await client.SendAsync(updateLineRequest);
    using var updateLinePayload = JsonDocument.Parse(
        await updateLineResponse.Content.ReadAsStringAsync());
    Ensure(
        updateLineResponse.StatusCode == HttpStatusCode.OK
        && updateLinePayload.RootElement.GetProperty("changed").GetBoolean(),
        "L'admin doit pouvoir modifier une ligne de document.");

    using var invalidStatusRequest = CreateSessionRequest(
        HttpMethod.Patch,
        $"{baseUrl}/internal/admin/commercial-documents/{createdDocumentId}",
        adminSessionToken);
    invalidStatusRequest.Content = JsonContent.Create(new
    {
        customerReference,
        documentType = "quote_draft",
        title = "Brouillon commercial V0.15",
        currency = "EUR",
        serviceRequestId,
        disclaimer = "Document informatif — ne constitue pas une facture officielle.",
        status = "shared_with_customer"
    });
    using var invalidStatusResponse = await client.SendAsync(
        invalidStatusRequest);
    Ensure(
        invalidStatusResponse.StatusCode == HttpStatusCode.BadRequest,
        "Un statut commercial invalide doit être refusé.");

    using var updateDocumentRequest = CreateSessionRequest(
        HttpMethod.Patch,
        $"{baseUrl}/internal/admin/commercial-documents/{createdDocumentId}",
        adminSessionToken);
    updateDocumentRequest.Content = JsonContent.Create(new
    {
        customerReference,
        documentType = "quote_draft",
        title = "Brouillon commercial V0.15 à vérifier",
        currency = "EUR",
        serviceRequestId,
        disclaimer = "Document informatif — ne constitue pas une facture officielle.",
        status = "pending_review"
    });
    using var updateDocumentResponse = await client.SendAsync(
        updateDocumentRequest);
    using var updateDocumentPayload = JsonDocument.Parse(
        await updateDocumentResponse.Content.ReadAsStringAsync());
    Ensure(
        updateDocumentResponse.StatusCode == HttpStatusCode.OK
        && updateDocumentPayload.RootElement.GetProperty("status").GetString()
            == "pending_review",
        "L'admin doit pouvoir mettre un document commercial en attente de vérification.");

    using var shareRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/commercial-documents/{createdDocumentId}/share",
        adminSessionToken);
    using var shareResponse = await client.SendAsync(shareRequest);
    using var sharePayload = JsonDocument.Parse(
        await shareResponse.Content.ReadAsStringAsync());
    Ensure(
        shareResponse.StatusCode == HttpStatusCode.OK
        && sharePayload.RootElement.GetProperty("status").GetString()
            == "shared_with_customer",
        "L'admin doit pouvoir partager un document commercial au client.");

    using var sharedClientListRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/portal/commercial-documents",
        clientSessionToken);
    using var sharedClientListResponse = await client.SendAsync(
        sharedClientListRequest);
    using var sharedClientListPayload = JsonDocument.Parse(
        await sharedClientListResponse.Content.ReadAsStringAsync());
    Ensure(
        sharedClientListResponse.StatusCode == HttpStatusCode.OK
        && sharedClientListPayload.RootElement.GetArrayLength()
            >= initialSharedDocumentCount + 1
        && sharedClientListPayload.RootElement
            .EnumerateArray()
            .Any(item => item.GetProperty("id").GetString() == createdDocumentId),
        "Le document partagé doit devenir visible côté client.");

    using var clientDetailRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/portal/commercial-documents/{createdDocumentId}",
        clientSessionToken);
    using var clientDetailResponse = await client.SendAsync(clientDetailRequest);
    var clientDetailText = await clientDetailResponse.Content.ReadAsStringAsync();
    using var clientDetailPayload = JsonDocument.Parse(clientDetailText);
    Ensure(
        clientDetailResponse.StatusCode == HttpStatusCode.OK
        && clientDetailPayload.RootElement.GetProperty("status").GetString()
            == "shared_with_customer"
        && clientDetailPayload.RootElement.GetProperty("lines").GetArrayLength()
            == 1
        && clientDetailPayload.RootElement.GetProperty("disclaimer").GetString()
            == "Document informatif — ne constitue pas une facture officielle."
        && clientDetailPayload.RootElement.GetProperty("totalAmountCents")
            .GetInt32() > 0,
        "Le détail client du document partagé doit être cohérent.");
    if (serviceRequestId is not null)
    {
        Ensure(
            clientDetailPayload.RootElement.GetProperty("serviceRequestId")
                .GetString() == serviceRequestId,
            "Le document commercial partagé doit conserver la demande liée.");
    }
    Ensure(
        !clientDetailText.Contains("PayPal", StringComparison.OrdinalIgnoreCase)
        && !clientDetailText.Contains("Stripe", StringComparison.OrdinalIgnoreCase),
        "Aucune fonctionnalité de paiement ne doit être exposée.");

    if (persistent && foreignCustomerId is not null)
    {
        var foreignDocumentId = await InsertForeignCommercialDocumentAsync(
            foreignCustomerId);
        try
        {
            using var foreignDetailRequest = CreateSessionRequest(
                HttpMethod.Get,
                $"{baseUrl}/internal/portal/commercial-documents/{foreignDocumentId}",
                clientSessionToken);
            using var foreignDetailResponse = await client.SendAsync(
                foreignDetailRequest);
            Ensure(
                foreignDetailResponse.StatusCode == HttpStatusCode.NotFound,
                "Un client ne doit jamais voir le document commercial d'un autre client.");
        }
        finally
        {
            await DeleteCommercialDocumentAsync(foreignDocumentId);
        }
    }

    using var cancelRequest = CreateSessionRequest(
        HttpMethod.Post,
        $"{baseUrl}/internal/admin/commercial-documents/{createdDocumentId}/cancel",
        adminSessionToken);
    using var cancelResponse = await client.SendAsync(cancelRequest);
    using var cancelPayload = JsonDocument.Parse(
        await cancelResponse.Content.ReadAsStringAsync());
    Ensure(
        cancelResponse.StatusCode == HttpStatusCode.OK
        && cancelPayload.RootElement.GetProperty("status").GetString()
            == "cancelled",
        "L'annulation d'un document commercial doit être possible.");

    using var cancelledClientDetailRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/portal/commercial-documents/{createdDocumentId}",
        clientSessionToken);
    using var cancelledClientDetailResponse = await client.SendAsync(
        cancelledClientDetailRequest);
    using var cancelledClientDetailPayload = JsonDocument.Parse(
        await cancelledClientDetailResponse.Content.ReadAsStringAsync());
    Ensure(
        cancelledClientDetailResponse.StatusCode == HttpStatusCode.OK
        && cancelledClientDetailPayload.RootElement.GetProperty("status")
            .GetString() == "cancelled",
        "Un document annulé déjà partagé doit rester lisible côté client.");

    using var adminDetailRequest = CreateSessionRequest(
        HttpMethod.Get,
        $"{baseUrl}/internal/admin/commercial-documents/{createdDocumentId}",
        adminSessionToken);
    using var adminDetailResponse = await client.SendAsync(adminDetailRequest);
    using var adminDetailPayload = JsonDocument.Parse(
        await adminDetailResponse.Content.ReadAsStringAsync());
    Ensure(
        adminDetailResponse.StatusCode == HttpStatusCode.OK
        && adminDetailPayload.RootElement.GetProperty("status").GetString()
            == "cancelled",
        "Le document annulé doit rester lisible côté admin.");
}

async Task<string> InsertForeignCommercialDocumentAsync(string customerId)
{
    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();
    await using var command = connection.CreateCommand();
    var adminUserId = await FindInternalAdminUserIdAsync();
    var id = Guid.NewGuid().ToString("D");
    var reference = $"COM-ISO-{Guid.NewGuid():N}"[..16].ToUpperInvariant();
    var now = DateTime.UtcNow;
    command.CommandText =
        """
        INSERT INTO commercial_documents (
            id,
            customer_id,
            service_request_id,
            document_type,
            status,
            title,
            internal_reference,
            currency,
            subtotal_amount_cents,
            tax_amount_cents,
            total_amount_cents,
            disclaimer,
            created_by_user_id,
            created_at,
            updated_at,
            shared_at,
            cancelled_at
        ) VALUES (
            @id,
            @customer_id,
            NULL,
            'quote_draft',
            'shared_with_customer',
            'Document isolation test',
            @reference,
            'EUR',
            1000,
            0,
            1000,
            'Document informatif — ne constitue pas une facture officielle.',
            @created_by_user_id,
            @now,
            @now,
            @now,
            NULL
        );
        """;
    AddDbParameter(command, "@id", id);
    AddDbParameter(command, "@customer_id", customerId);
    AddDbParameter(command, "@created_by_user_id", adminUserId);
    AddDbParameter(command, "@reference", reference);
    AddDbParameter(command, "@now", now);
    await command.ExecuteNonQueryAsync();
    return id;
}

async Task<string> FindInternalAdminUserIdAsync()
{
    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();

    await using var command = connection.CreateCommand();
    command.CommandText =
        """
        SELECT id
        FROM portal_users
        WHERE email = @email
          AND role = 'internal_admin'
        LIMIT 1;
        """;

    AddDbParameter(
        command,
        "@email",
        Environment.GetEnvironmentVariable("DEMO_INTERNAL_ADMIN_EMAIL")
            ?? string.Empty);

    var value = await command.ExecuteScalarAsync();

    var adminUserId = value switch
    {
        null => null,
        DBNull => null,
        Guid guidValue => guidValue.ToString("D"),
        string stringValue => stringValue,
        _ => value.ToString()
    };

    Ensure(
        !string.IsNullOrWhiteSpace(adminUserId),
        "L'utilisateur admin démo MariaDB requis pour les documents commerciaux est introuvable.");

    return adminUserId!;
}

async Task<string> FindCustomerIdAsync(string customerReference)
{
    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();

    await using var command = connection.CreateCommand();
    command.CommandText =
        """
        SELECT id
        FROM customers
        WHERE external_reference = @customer_reference
        LIMIT 1;
        """;

    AddDbParameter(command, "@customer_reference", customerReference);

    var value = await command.ExecuteScalarAsync();
    var customerId = value switch
    {
        null => null,
        DBNull => null,
        Guid guidValue => guidValue.ToString("D"),
        string stringValue => stringValue,
        _ => value.ToString()
    };

    Ensure(
        !string.IsNullOrWhiteSpace(customerId),
        $"Le client MariaDB {customerReference} requis pour les liens AD est introuvable.");

    return customerId!;
}

async Task<string> InsertCustomerAdLinkAsync(string customerReference)
{
    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();
    await using var command = connection.CreateCommand();

    var id = Guid.NewGuid().ToString("D");
    var objectGuid = Guid.NewGuid().ToString("D");
    var customerId = await FindCustomerIdAsync(customerReference);
    var adminUserId = await FindInternalAdminUserIdAsync();
    var samAccountName = $"KERMARIA_{customerReference}_AD_LINK_TEST";
    var distinguishedName =
        $"CN={samAccountName},OU=Groups,OU={customerReference},OU=Clients,DC=clients,DC=home,DC=bzh";

    command.CommandText =
        """
        INSERT INTO customer_ad_links (
            id,
            customer_id,
            object_guid,
            object_sid,
            object_type,
            sam_account_name,
            user_principal_name,
            display_name,
            distinguished_name,
            linked_at,
            linked_by_user_id
        ) VALUES (
            @id,
            @customer_id,
            @object_guid,
            @object_sid,
            'group',
            @sam_account_name,
            NULL,
            @display_name,
            @distinguished_name,
            @linked_at,
            @linked_by_user_id
        );
        """;

    AddDbParameter(command, "@id", id);
    AddDbParameter(command, "@customer_id", customerId);
    AddDbParameter(command, "@object_guid", objectGuid);
    AddDbParameter(command, "@object_sid", $"S-1-5-21-{Guid.NewGuid():N}");
    AddDbParameter(command, "@sam_account_name", samAccountName);
    AddDbParameter(command, "@display_name", $"AD Link Test {customerReference}");
    AddDbParameter(command, "@distinguished_name", distinguishedName);
    AddDbParameter(command, "@linked_at", DateTime.UtcNow);
    AddDbParameter(command, "@linked_by_user_id", adminUserId);
    await command.ExecuteNonQueryAsync();

    return id;
}

async Task DeleteCustomerAdLinkAsync(string linkId)
{
    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();
    await using var command = connection.CreateCommand();
    command.CommandText =
        "DELETE FROM customer_ad_links WHERE id = @id;";
    AddDbParameter(command, "@id", linkId);
    await command.ExecuteNonQueryAsync();
}

async Task DeleteCommercialDocumentAsync(string documentId)
{
    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();
    await using var transaction = await connection.BeginTransactionAsync();

    await using (var linesCommand = connection.CreateCommand())
    {
        linesCommand.Transaction = transaction;
        linesCommand.CommandText =
            "DELETE FROM commercial_document_lines WHERE document_id = @document_id;";
        AddDbParameter(linesCommand, "@document_id", documentId);
        await linesCommand.ExecuteNonQueryAsync();
    }

    await using (var documentCommand = connection.CreateCommand())
    {
        documentCommand.Transaction = transaction;
        documentCommand.CommandText =
            "DELETE FROM commercial_documents WHERE id = @document_id;";
        AddDbParameter(documentCommand, "@document_id", documentId);
        await documentCommand.ExecuteNonQueryAsync();
    }

    await transaction.CommitAsync();
}

async Task PrepareIsolationFixtureAsync(
    string customerId,
    string serviceId,
    string supportRequestId)
{
    await CleanupIsolationFixtureAsync(
        customerId,
        serviceId,
        supportRequestId);
    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();
    await using var transaction = await connection.BeginTransactionAsync();

    await using (var customerCommand = connection.CreateCommand())
    {
        customerCommand.Transaction = transaction;
        customerCommand.CommandText =
            """
            INSERT INTO customers (
                id,
                external_reference,
                display_name,
                status,
                created_at,
                updated_at
            ) VALUES (
                @id,
                'CLI-ISOLATION-V07',
                'Client isolation V0.7',
                'active',
                @now,
                @now
            );
            """;
        AddDbParameter(customerCommand, "@id", customerId);
        AddDbParameter(customerCommand, "@now", DateTime.UtcNow);
        await customerCommand.ExecuteNonQueryAsync();
    }

    await using (var serviceCommand = connection.CreateCommand())
    {
        serviceCommand.Transaction = transaction;
        serviceCommand.CommandText =
            """
            INSERT INTO customer_services (
                id,
                customer_id,
                external_reference,
                service_type,
                name,
                status,
                description,
                scope,
                commercial_terms,
                created_at,
                updated_at
            ) VALUES (
                @id,
                @customer_id,
                'SVC-ISOLATION-V07',
                'support',
                'Service isolation V0.7',
                'active',
                'Donnée fictive de test opt-in.',
                'Test automatisé',
                'Selon devis',
                @now,
                @now
            );
            """;
        AddDbParameter(serviceCommand, "@id", serviceId);
        AddDbParameter(serviceCommand, "@customer_id", customerId);
        AddDbParameter(serviceCommand, "@now", DateTime.UtcNow);
        await serviceCommand.ExecuteNonQueryAsync();
    }

    await using (var notificationCommand = connection.CreateCommand())
    {
        notificationCommand.Transaction = transaction;
        notificationCommand.CommandText =
            """
            INSERT INTO portal_notifications (
                id,
                customer_id,
                request_type,
                request_id,
                notification_type,
                title,
                message,
                link_url,
                read_at,
                created_at
            ) VALUES (
                '90000000-0000-0000-0000-000000000073',
                @customer_id,
                NULL,
                NULL,
                'support_status_changed',
                'Notification isolation',
                'Donnée fictive de test.',
                NULL,
                NULL,
                @now
            );
            """;
        AddDbParameter(
            notificationCommand,
            "@customer_id",
            customerId);
        AddDbParameter(notificationCommand, "@now", DateTime.UtcNow);
        await notificationCommand.ExecuteNonQueryAsync();
    }

    await using (var supportRequestCommand = connection.CreateCommand())
    {
        supportRequestCommand.Transaction = transaction;
        supportRequestCommand.CommandText =
            """
            INSERT INTO support_requests (
                id,
                customer_id,
                created_by_user_id,
                service_id,
                reference,
                subject,
                description,
                priority,
                category,
                status,
                closed_at,
                created_at,
                updated_at
            ) VALUES (
                @id,
                @customer_id,
                NULL,
                @service_id,
                'SUP-ISOLATION-V013',
                'Demande isolation V0.13',
                'Donnée fictive de test opt-in.',
                'normal',
                'support',
                'open',
                NULL,
                @now,
                @now
            );
            """;
        AddDbParameter(supportRequestCommand, "@id", supportRequestId);
        AddDbParameter(
            supportRequestCommand,
            "@customer_id",
            customerId);
        AddDbParameter(supportRequestCommand, "@service_id", serviceId);
        AddDbParameter(supportRequestCommand, "@now", DateTime.UtcNow);
        await supportRequestCommand.ExecuteNonQueryAsync();
    }

    await transaction.CommitAsync();
}

async Task CleanupIsolationFixtureAsync(
    string customerId,
    string serviceId,
    string supportRequestId)
{
    if (!IsMariaDbTestRequested())
    {
        return;
    }

    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();
    await using var transaction = await connection.BeginTransactionAsync();

    foreach (var table in new[]
    {
        "request_public_messages",
        "request_events"
    })
    {
        await using var requestDataCommand = connection.CreateCommand();
        requestDataCommand.Transaction = transaction;
        requestDataCommand.CommandText =
            $"DELETE FROM {table} WHERE request_type = 'support' AND request_id = @request_id;";
        AddDbParameter(
            requestDataCommand,
            "@request_id",
            supportRequestId);
        await requestDataCommand.ExecuteNonQueryAsync();
    }

    await using (var commercialLinesCommand = connection.CreateCommand())
    {
        commercialLinesCommand.Transaction = transaction;
        commercialLinesCommand.CommandText =
            """
            DELETE line
            FROM commercial_document_lines line
            INNER JOIN commercial_documents document
                ON document.id = line.document_id
            WHERE document.customer_id = @customer_id;
            """;
        AddDbParameter(
            commercialLinesCommand,
            "@customer_id",
            customerId);
        await commercialLinesCommand.ExecuteNonQueryAsync();
    }

    await using (var commercialDocumentsCommand = connection.CreateCommand())
    {
        commercialDocumentsCommand.Transaction = transaction;
        commercialDocumentsCommand.CommandText =
            "DELETE FROM commercial_documents WHERE customer_id = @customer_id;";
        AddDbParameter(
            commercialDocumentsCommand,
            "@customer_id",
            customerId);
        await commercialDocumentsCommand.ExecuteNonQueryAsync();
    }

    await using (var notificationCommand = connection.CreateCommand())
    {
        notificationCommand.Transaction = transaction;
        notificationCommand.CommandText =
            "DELETE FROM portal_notifications WHERE customer_id = @customer_id;";
        AddDbParameter(notificationCommand, "@customer_id", customerId);
        await notificationCommand.ExecuteNonQueryAsync();
    }

    await using (var supportRequestCommand = connection.CreateCommand())
    {
        supportRequestCommand.Transaction = transaction;
        supportRequestCommand.CommandText =
            "DELETE FROM support_requests WHERE id = @id;";
        AddDbParameter(
            supportRequestCommand,
            "@id",
            supportRequestId);
        await supportRequestCommand.ExecuteNonQueryAsync();
    }

    await using (var serviceCommand = connection.CreateCommand())
    {
        serviceCommand.Transaction = transaction;
        serviceCommand.CommandText =
            "DELETE FROM customer_services WHERE id = @id;";
        AddDbParameter(serviceCommand, "@id", serviceId);
        await serviceCommand.ExecuteNonQueryAsync();
    }

    await using (var customerCommand = connection.CreateCommand())
    {
        customerCommand.Transaction = transaction;
        customerCommand.CommandText =
            "DELETE FROM customers WHERE id = @id;";
        AddDbParameter(customerCommand, "@id", customerId);
        await customerCommand.ExecuteNonQueryAsync();
    }

    await transaction.CommitAsync();
}

async Task ResetLoginFailureFixtureAsync(string email)
{
    if (!IsMariaDbTestRequested())
    {
        return;
    }

    await using var connection = CreateMariaDbTestConnection();
    await connection.OpenAsync();
    await using var command = connection.CreateCommand();
    command.CommandText =
        """
        UPDATE portal_users
        SET failed_login_count = 0,
            last_failed_login_at = NULL,
            locked_until = NULL,
            updated_at = @updated_at
        WHERE LOWER(email) = @email;
        """;
    AddDbParameter(command, "@updated_at", DateTime.UtcNow);
    AddDbParameter(command, "@email", email.Trim().ToLowerInvariant());
    await command.ExecuteNonQueryAsync();
}

DbConnection CreateMariaDbTestConnection()
{
    var builder = new DbConnectionStringBuilder
    {
        ["Server"] = Environment.GetEnvironmentVariable("SQL_HOST"),
        ["Port"] = Environment.GetEnvironmentVariable("SQL_PORT"),
        ["Database"] = Environment.GetEnvironmentVariable("SQL_DATABASE"),
        ["User ID"] = Environment.GetEnvironmentVariable("SQL_USERNAME"),
        ["Password"] = Environment.GetEnvironmentVariable("SQL_PASSWORD"),
        ["Character Set"] = "utf8mb4",
        ["SSL Mode"] = "Preferred"
    };
    var connectorPath = Path.Combine(
        Path.GetDirectoryName(apiAssembly)!,
        "MySqlConnector.dll");
    var connectorAssembly = SmokeTestRuntimeHelpers.LoadAssemblyWithoutLock(
        connectorPath);
    var connectionType = connectorAssembly.GetType(
        "MySqlConnector.MySqlConnection",
        throwOnError: true)!;

    return Activator.CreateInstance(
            connectionType,
            builder.ConnectionString) as DbConnection
        ?? throw new InvalidOperationException(
            "Impossible de créer la connexion MariaDB des tests opt-in.");
}

static void AddDbParameter(
    DbCommand command,
    string name,
    object value)
{
    var parameter = command.CreateParameter();
    parameter.ParameterName = name;
    parameter.Value = value;
    command.Parameters.Add(parameter);
}

void VerifyIdentifierMapping()
{
    var apiAssemblyForMapping = SmokeTestRuntimeHelpers.LoadAssemblyWithoutLock(
        apiAssembly);
    var readerType = apiAssemblyForMapping.GetType(
        "Kermaria.ApiInternal.Data.Repositories.MariaDbIdentifierReader",
        throwOnError: true)!;
    var requiredMethod = readerType.GetMethod(
        "ConvertRequiredValue",
        BindingFlags.Static | BindingFlags.NonPublic)
        ?? throw new InvalidOperationException(
            "Le helper MariaDB d'identifiant requis est introuvable.");
    var nullableMethod = readerType.GetMethod(
        "ConvertNullableValue",
        BindingFlags.Static | BindingFlags.NonPublic)
        ?? throw new InvalidOperationException(
            "Le helper MariaDB d'identifiant nullable est introuvable.");
    var guid = Guid.NewGuid();

    Ensure(
        InvokeIdentifier(requiredMethod, guid, "test.id")
            == guid.ToString("D"),
        "Le mapping MariaDB Guid vers string est invalide.");
    Ensure(
        InvokeIdentifier(requiredMethod, "catalog-vpn", "test.id")
            == "catalog-vpn",
        "Le mapping MariaDB string est invalide.");
    Ensure(
        InvokeIdentifier(requiredMethod, guid.ToByteArray(), "test.id")
            == guid.ToString("D"),
        "Le mapping MariaDB BINARY(16) vers GUID est invalide.");
    Ensure(
        nullableMethod.Invoke(
            null,
            [DBNull.Value, "test.nullable_id"]) is null,
        "Le mapping MariaDB nullable ne gère pas DBNull.");
}

static string InvokeIdentifier(
    MethodInfo method,
    object value,
    string columnName)
{
    return method.Invoke(null, [value, columnName]) as string
        ?? throw new InvalidOperationException(
            $"Le mapping de l'identifiant {columnName} n'a pas retourné de chaîne.");
}

static void EnsureSequenceEqual(
    IReadOnlyList<string> actual,
    IReadOnlyList<string> expected,
    string message)
{
    Ensure(
        actual.Count == expected.Count
        && actual.SequenceEqual(expected, StringComparer.Ordinal),
        message);
}

HttpRequestMessage CreateSessionRequest(
    HttpMethod method,
    string url,
    string sessionToken)
{
    var request = new HttpRequestMessage(method, url);
    request.Headers.Add(sessionHeader, sessionToken);
    return request;
}

static string MockCustomerReference() => "CLI-DEMO-0042";

void ConfigureMockAuthentication(
    ProcessStartInfo startInfo,
    string status,
    string durationMinutes)
{
    startInfo.Environment["ASPNETCORE_ENVIRONMENT"] = "Development";
    startInfo.Environment["DOTNET_ENVIRONMENT"] = "Development";
    startInfo.Environment["AD_INTEGRATION_MODE"] = "disabled";
    startInfo.Environment["DEMO_PORTAL_EMAIL"] = mockEmail;
    startInfo.Environment["DEMO_PORTAL_PASSWORD"] = mockPassword;
    startInfo.Environment["DEMO_PORTAL_STATUS"] = status;
    startInfo.Environment["DEMO_INTERNAL_ADMIN_EMAIL"] = mockAdminEmail;
    startInfo.Environment["DEMO_INTERNAL_ADMIN_PASSWORD"] =
        mockAdminPassword;
    startInfo.Environment["SESSION_DURATION_MINUTES"] = durationMinutes;
    startInfo.Environment["LOGIN_MAX_FAILURES"] = "5";
    startInfo.Environment["LOGIN_LOCKOUT_MINUTES"] = "10";
    foreach (var variable in new[]
    {
        "SQL_PROVIDER",
        "SQL_HOST",
        "SQL_PORT",
        "SQL_DATABASE",
        "SQL_USERNAME",
        "SQL_PASSWORD"
    })
    {
        startInfo.Environment.Remove(variable);
    }
}

RunningApi StartApi(
    string baseUrl,
    Action<ProcessStartInfo> configure)
{
    var startInfo = new ProcessStartInfo
    {
        FileName = dotnetExecutable,
        WorkingDirectory = Path.GetDirectoryName(apiAssembly)!,
        UseShellExecute = false,
        CreateNoWindow = true,
        RedirectStandardOutput = true,
        RedirectStandardError = true
    };
    startInfo.ArgumentList.Add(apiAssembly);
    startInfo.ArgumentList.Add("--urls");
    startInfo.ArgumentList.Add(baseUrl);
    configure(startInfo);
    ApplyChildProcessEnvironmentGuardrails(startInfo);
    startInfo.Environment.TryGetValue(
        "DOWNLOAD_STORAGE_ROOT",
        out var downloadStorageRootValue);
    if (string.IsNullOrWhiteSpace(downloadStorageRootValue))
    {
        var downloadStorageRoot = Path.Combine(
            Path.GetTempPath(),
            "kermaria-api-internal-download-tests",
            Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(downloadStorageRoot);
        startInfo.Environment["DOWNLOAD_STORAGE_ROOT"] = downloadStorageRoot;
    }

    var logs = new StringBuilder();
    var process = new Process { StartInfo = startInfo };
    process.OutputDataReceived += (_, eventArgs) =>
    {
        if (eventArgs.Data is not null)
        {
            lock (logs)
            {
                logs.AppendLine(eventArgs.Data);
            }
        }
    };
    process.ErrorDataReceived += (_, eventArgs) =>
    {
        if (eventArgs.Data is not null)
        {
            lock (logs)
            {
                logs.AppendLine(eventArgs.Data);
            }
        }
    };

    if (!process.Start())
    {
        throw new InvalidOperationException("Impossible de démarrer API-INTERNAL.");
    }

    process.BeginOutputReadLine();
    process.BeginErrorReadLine();
    return new RunningApi(process, logs);
}

void VerifyChildProcessEnvironmentGuardrails()
{
    var nonDevelopmentStartInfo = new ProcessStartInfo();
    nonDevelopmentStartInfo.Environment["ASPNETCORE_ENVIRONMENT"] = "Staging";
    nonDevelopmentStartInfo.Environment["DOTNET_ENVIRONMENT"] = "Staging";
    nonDevelopmentStartInfo.Environment["RUN_MARIADB_TESTS"] = "true";
    ApplyChildProcessEnvironmentGuardrails(nonDevelopmentStartInfo);
    Ensure(
        !string.Equals(
            nonDevelopmentStartInfo.Environment["RUN_MARIADB_TESTS"],
            "true",
            StringComparison.OrdinalIgnoreCase),
        "Un process enfant non Development ne doit pas heriter de RUN_MARIADB_TESTS=true.");

    var developmentStartInfo = new ProcessStartInfo();
    developmentStartInfo.Environment["ASPNETCORE_ENVIRONMENT"] = "Development";
    developmentStartInfo.Environment["DOTNET_ENVIRONMENT"] = "Development";
    developmentStartInfo.Environment["RUN_MARIADB_TESTS"] = "true";
    ApplyChildProcessEnvironmentGuardrails(developmentStartInfo);
    Ensure(
        string.Equals(
            developmentStartInfo.Environment["RUN_MARIADB_TESTS"],
            "true",
            StringComparison.OrdinalIgnoreCase),
        "Un process enfant Development doit conserver RUN_MARIADB_TESTS=true.");
}

void ApplyChildProcessEnvironmentGuardrails(ProcessStartInfo startInfo)
{
    if (IsDevelopmentEnvironment(startInfo.Environment))
    {
        return;
    }

    startInfo.Environment["RUN_MARIADB_TESTS"] = "false";
}

bool IsDevelopmentEnvironment(
    IDictionary<string, string?> environment)
{
    environment.TryGetValue(
        "ASPNETCORE_ENVIRONMENT",
        out var aspNetEnvironment);
    environment.TryGetValue(
        "DOTNET_ENVIRONMENT",
        out var dotNetEnvironment);
    return string.Equals(
               aspNetEnvironment,
               "Development",
               StringComparison.OrdinalIgnoreCase)
        || string.Equals(
               dotNetEnvironment,
               "Development",
               StringComparison.OrdinalIgnoreCase);
}

void ValidateRuntimeConfiguration(
    IConfiguration configuration,
    string environmentName)
{
    var configurationContracts = GetRuntimeConfigurationContracts();
    configurationContracts.ValidateMethod.Invoke(
        null,
        [configuration, new TestHostEnvironment(environmentName)]);
}

bool TryGetRuntimeConfigurationException(
    TargetInvocationException invocationException,
    out Exception runtimeException)
{
    var configurationContracts = GetRuntimeConfigurationContracts();
    if (invocationException.InnerException is not null
        && configurationContracts.ExceptionType.IsInstanceOfType(
            invocationException.InnerException))
    {
        runtimeException = invocationException.InnerException;
        return true;
    }

    runtimeException = invocationException;
    return false;
}

RuntimeConfigurationContracts GetRuntimeConfigurationContracts()
{
    return runtimeConfiguration
        ?? throw new InvalidOperationException(
            "Les contrats de configuration runtime ne sont pas initialises.");
}

bool IsMariaDbTestRequested()
    => string.Equals(
        Environment.GetEnvironmentVariable("RUN_MARIADB_TESTS"),
        "true",
        StringComparison.OrdinalIgnoreCase);

static async Task<HttpResponseMessage> WaitForHealthAsync(
    HttpClient client,
    Process apiProcess,
    string baseUrl,
    StringBuilder logs)
{
    HttpRequestException? lastException = null;
    for (var attempt = 0; attempt < 40; attempt++)
    {
        if (apiProcess.HasExited)
        {
            throw new InvalidOperationException(
                $"API-INTERNAL s'est arrêtée prématurément. {SnapshotLogs(logs)}");
        }

        try
        {
            return await client.GetAsync($"{baseUrl}/health");
        }
        catch (HttpRequestException exception)
        {
            lastException = exception;
            await Task.Delay(250);
        }
    }

    throw new InvalidOperationException(
        "Le health check de l'API n'a pas répondu dans le délai prévu.");
}

static async Task<HttpResponseMessage> WaitForEndpointAsync(
    HttpClient client,
    Process apiProcess,
    string endpoint,
    StringBuilder logs)
{
    for (var attempt = 0; attempt < 40; attempt++)
    {
        if (apiProcess.HasExited)
        {
            throw new InvalidOperationException(
                $"API-INTERNAL s'est arrêtée prématurément. {SnapshotLogs(logs)}");
        }

        try
        {
            return await client.GetAsync(endpoint);
        }
        catch (HttpRequestException)
        {
            await Task.Delay(250);
        }
    }

    throw new InvalidOperationException(
        "L'endpoint attendu n'a pas répondu dans le délai prévu.");
}

static void Ensure(bool condition, string message)
{
    if (!condition)
    {
        throw new InvalidOperationException(message);
    }
}

static string SnapshotLogs(StringBuilder logs)
{
    lock (logs)
    {
        return logs.ToString();
    }
}

static async Task RunAdminCustomerCreationTestsAsync()
{
    var token = CancellationToken.None;
    var store = new MockSignupStore();
    var authentication = CreateMockAuthenticationStore();
    var initialUserCount = authentication.Users.Count;
    var initialSessionCount = authentication.Sessions.Count;
    var settings = new ApplicationSettingsService(
        new TestApplicationSettingsRepository(),
        NullLogger<ApplicationSettingsService>.Instance);
    var service = NewSignupService(
        store,
        authentication,
        new SignupRuntimeConfiguration(false, 3, 10, 24, 24, false),
        settings);
    var valid = new AdminCustomerCreatePayload(
        "professional",
        "Atelier des tests",
        "CLIENT@EXAMPLE.INVALID",
        "0102030405",
        "1 rue du Test",
        null,
        "75001",
        "Paris",
        "France");

    var created = await service.CreateManualCustomerAsync(valid, token);
    Ensure(created.Result.Succeeded && created.Result.Code == "CUSTOMER_CREATED",
        "Une fiche admin valide doit etre creee.");
    Ensure(created.Customer is not null
        && created.Customer.BillingEmail == "client@example.invalid"
        && created.Customer.Status == "active",
        "L e-mail doit etre normalise et le resultat ne doit contenir qu une fiche active.");
    Ensure(store.ManualCustomersByEmail.Count == 1 && store.Rows.IsEmpty,
        "La creation manuelle ne doit creer ni demande signup ni acces portail.");
    Ensure(authentication.Users.Count == initialUserCount
        && authentication.Sessions.Count == initialSessionCount,
        "La creation manuelle ne doit creer ni identite portail ni session.");

    var adminRepository = new MockAdminRepository(authentication, store);
    var createdCustomer = created.Customer
        ?? throw new InvalidOperationException("La creation manuelle doit retourner sa fiche.");
    var deleted = await adminRepository.DeleteCustomerIfEmptyAsync(
        createdCustomer.CustomerReference, token);
    Ensure(deleted.Code == "CUSTOMER_DELETED"
        && !store.ManualCustomersByEmail.ContainsKey("client@example.invalid"),
        "Une fiche manuelle sans historique doit pouvoir etre supprimee localement.");

    var recreated = await service.CreateManualCustomerAsync(valid, token);
    Ensure(recreated.Result.Succeeded && recreated.Customer is not null,
        "Apres suppression, le meme e-mail peut etre reutilise par une nouvelle fiche.");

    var protectedCustomer = await adminRepository.DeleteCustomerIfEmptyAsync(
        MockPortalData.Profile.CustomerReference, token);
    Ensure(protectedCustomer.Code == "CUSTOMER_DELETE_BLOCKED",
        "Une fiche mockee avec historique ne doit jamais etre supprimee en cascade.");

    var duplicate = await service.CreateManualCustomerAsync(valid, token);
    Ensure(!duplicate.Result.Succeeded
        && duplicate.Result.Code == "CUSTOMER_EMAIL_ALREADY_USED",
        "Un e-mail deja utilise doit etre refuse.");
    Ensure(store.ManualCustomersByEmail.Count == 1,
        "Un doublon ne doit pas creer de seconde fiche.");

    var invalid = await service.CreateManualCustomerAsync(
        valid with { BillingEmail = "invalide" }, token);
    Ensure(!invalid.Result.Succeeded && invalid.Result.Code == "INVALID_CUSTOMER",
        "L e-mail invalide doit etre refuse par le domaine signup.");
}

static async Task RunAdminCustomerInvitationTestsAsync(bool useMariaDb)
{
    var ct = CancellationToken.None;
    var store = new MockSignupStore();
    var authStore = CreateMockAuthenticationStore();
    var settings = new ApplicationSettingsService(
        new TestApplicationSettingsRepository(), NullLogger<ApplicationSettingsService>.Instance);
    var email = new TestEmailDispatchService { AccountApprovedDeliverySucceeds = false };
    SqlRuntimeConfiguration? sql = null;
    if (useMariaDb)
    {
        var connectionString = Environment.GetEnvironmentVariable("INVITATION_TEST_MARIADB_CONNECTION")
            ?? throw new InvalidOperationException("Configurez INVITATION_TEST_MARIADB_CONNECTION.");
        var database = new MySqlConnector.MySqlConnectionStringBuilder(connectionString);
        Ensure(database.Server == "127.0.0.1" && database.Database == "kermaria_invitation_dev",
            "Ce test écrit uniquement dans une base de recette MariaDB locale dédiée.");
        sql = new SqlRuntimeConfiguration(PortalPersistenceMode.MariaDb, "mariadb", connectionString, "test", true);
    }

    ISignupRepository repository = sql is null
        ? new MockSignupRepository(store, authStore)
        : new MariaDbSignupRepository(sql);
    IAuthenticationRepository authRepository = sql is null
        ? new MockAuthenticationRepository(authStore)
        : new MariaDbAuthenticationRepository(sql);
    var service = NewSignupService(
        store, authStore, new SignupRuntimeConfiguration(false, 3, 10, 24, 24, false), settings,
        repository, email);
    var suffix = Guid.NewGuid().ToString("N")[..12];
    var targetId = Guid.NewGuid().ToString("D");
    var otherId = Guid.NewGuid().ToString("D");
    var targetReference = $"CLI-I{suffix}";
    var otherReference = $"CLI-J{suffix}";
    var targetEmail = $"compta-{suffix}@example.invalid";
    var portalEmail = $"titulaire-{suffix}@example.invalid";
    var customer = new SignupCustomerData(
        "professional", "Atelier exemple", targetEmail, null, "1 rue du Test", null, "75001", "Paris", "France");
    await repository.CreateManualCustomerAsync(new(targetId, targetReference, customer), ct);
    await repository.CreateManualCustomerAsync(new(otherId, otherReference,
        customer with { BillingEmail = $"autre-{suffix}@example.invalid" }), ct);
    var documentId = sql is null ? null : await InsertIssuedInvitationTestDocumentAsync(
        sql, targetId, otherId, suffix);

    var payload = new AdminCustomerPortalInvitationPayload(portalEmail, "madame", "Alice", "Martin", "1988-03-22");
    var invalid = await service.InviteCustomerPortalUserAsync(
        targetReference, payload with { BirthDate = "bad date" }, "test-invitation", ct);
    Ensure(!invalid.Result.Succeeded, "L’état civil invalide doit être refusé.");
    var requests = await Task.WhenAll(
        service.InviteCustomerPortalUserAsync(targetReference, payload, "test-invitation", ct),
        service.InviteCustomerPortalUserAsync(targetReference, payload, "test-invitation-concurrente", ct));
    var invited = requests.Single(result => result.Result.Succeeded);
    Ensure(invited.Result.Code == "PORTAL_INVITATION_EMAIL_PENDING",
        "Un échec d’envoi doit laisser un accès rattaché dont le lien peut être renvoyé.");
    Ensure(requests.Single(result => !result.Result.Succeeded).Result.Code == "PORTAL_INVITATION_CONFLICT",
        "Deux invitations concurrentes ne doivent pas créer deux comptes.");
    var signupId = invited.SignupId ?? throw new InvalidOperationException("Identifiant d’invitation absent.");
    var credential = await authRepository.FindUserByEmailAsync(portalEmail, ct)
        ?? throw new InvalidOperationException("Identité portail absente.");
    Ensure(credential.CustomerId == targetId && credential.CustomerReference == targetReference
        && credential.Role == PortalRoles.ClientUser && credential.PasswordHash is null,
        "L’identité doit être créée sur le client existant avec le rôle client, sans mot de passe initial.");
    Ensure(!(await repository.GetPortalUserEmailVerificationStateAsync(credential.Id, ct)).EmailVerified,
        "L’adresse doit rester non vérifiée avant activation.");
    Ensure(!(await service.InviteCustomerPortalUserAsync(otherReference, payload, "test-dup", ct)).Result.Succeeded,
        "Une identité existante ne doit jamais être déplacée vers un autre client.");
    Ensure(!(await service.InitializePasswordAsync(signupId, "NOT_A_REAL_INVITATION_PASSWORD", ct)).Succeeded,
        "Seul le destinataire du lien peut activer l’invitation.");

    email.AccountApprovedDeliverySucceeds = true;
    Ensure((await service.ResendPasswordSetupEmailAsync(signupId, "test-renvoi", ct)).Succeeded,
        "Le renvoi d’invitation doit fonctionner sur la même demande.");
    Ensure(email.PasswordSetupMessages.Count == 2 && email.PasswordSetupMessages.All(mail => mail.Email == portalEmail),
        "L’invitation et son renvoi doivent cibler le titulaire et pas l’adresse de facturation.");
    var oldToken = ReadSetupToken(email.PasswordSetupMessages[0].Url);
    var newToken = ReadSetupToken(email.PasswordSetupMessages[1].Url);
    Ensure(!(await service.ValidateSetPasswordTokenAsync(oldToken, ct)).Succeeded,
        "Le renvoi révoque le lien précédent.");
    var activation = await Task.WhenAll(
        service.SetPasswordAsync(newToken, "NOT_A_REAL_INVITATION_PASSWORD", ct),
        service.SetPasswordAsync(newToken, "NOT_A_REAL_INVITATION_PASSWORD", ct));
    Ensure(activation.Count(result => result.Succeeded) == 1,
        "Le même lien d’activation doit pouvoir être consommé exactement une fois.");
    Ensure((await repository.GetPortalUserEmailVerificationStateAsync(credential.Id, ct)).EmailVerified,
        "La consommation du lien doit vérifier l’adresse e-mail.");

    var authentication = new AuthenticationService(
        authRepository, new PortalPasswordService(), new SessionTokenService(), new NoopAuditService(),
        new AuthRuntimeConfiguration(TimeSpan.FromHours(1), 5, TimeSpan.FromMinutes(10)), settings);
    var login = await authentication.CreateSessionAsync(
        new LoginRequest(portalEmail, "NOT_A_REAL_INVITATION_PASSWORD"), "test-invitation", null, null, ct);
    var session = await authentication.ResolveSessionAsync(login.SessionToken, "test-invitation", null, ct);
    Ensure(session.CustomerId == targetId && session.CustomerReference == targetReference,
        "La connexion doit ouvrir une session rattachée à la fiche d’origine.");

    if (sql is not null)
    {
        var documents = new MariaDbCommercialDocumentRepository(sql);
        var document = await documents.GetClientDocumentAsync(session, documentId!, ct);
        Ensure(document?.Status == "issued" && document.TotalAmountCents == 25000,
            "La facture émise avant l’invitation doit être accessible et conserver son statut et son montant.");
        Ensure(await documents.GetClientDocumentAsync(session with { CustomerId = otherId }, documentId!, ct) is null,
            "La même facture reste inaccessible depuis une autre fiche.");
    }
}

static string ReadSetupToken(string url)
    => Uri.UnescapeDataString(new Uri(url).Query.Split("token=", 2)[1].Split('&')[0]);

static async Task<string> InsertIssuedInvitationTestDocumentAsync(
    SqlRuntimeConfiguration sql, string targetId, string authorCustomerId, string suffix)
{
    await using var connection = new MySqlConnector.MySqlConnection(sql.ConnectionString);
    await connection.OpenAsync();
    await using var command = connection.CreateCommand();
    command.CommandText =
        """
        INSERT INTO portal_users (
            id, customer_id, identity_provider_subject, email, display_name, status, role, created_at, updated_at
        ) VALUES (
            @author, @author_customer, @subject, @email, 'Auteur de recette', 'active', 'internal_admin',
            UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)
        );

        INSERT INTO commercial_documents (
            id, customer_id, document_type, status, title, internal_reference,
            subtotal_amount_cents, tax_amount_cents, total_amount_cents, disclaimer,
            created_by_user_id, created_at, updated_at, shared_at
        ) VALUES (
            @id, @customer_id, 'billing_document', 'issued', 'Facture de recette', @reference,
            20833, 4167, 25000, '', @author, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)
        );
        """;
    var documentId = Guid.NewGuid().ToString("D");
    command.Parameters.AddWithValue("@id", documentId);
    command.Parameters.AddWithValue("@customer_id", targetId);
    command.Parameters.AddWithValue("@author", Guid.NewGuid().ToString("D"));
    command.Parameters.AddWithValue("@author_customer", authorCustomerId);
    command.Parameters.AddWithValue("@email", $"auteur-{suffix}@example.invalid");
    command.Parameters.AddWithValue("@subject", $"auteur-{suffix}");
    command.Parameters.AddWithValue("@reference", $"COM-RECETTE-{suffix}");
    await command.ExecuteNonQueryAsync();
    return documentId;
}

sealed class RunningApi : IDisposable
{
    public RunningApi(Process process, StringBuilder logs)
    {
        Process = process;
        Logs = logs;
    }

    public Process Process { get; }
    public StringBuilder Logs { get; }

    public async Task StopAsync()
    {
        if (!Process.HasExited)
        {
            Process.Kill(entireProcessTree: true);
            await Process.WaitForExitAsync();
        }
    }

    public void Dispose()
    {
        Process.Dispose();
    }
}

sealed class TestHostEnvironment : IHostEnvironment
{
    public TestHostEnvironment(string environmentName)
    {
        EnvironmentName = environmentName;
    }

    public string EnvironmentName { get; set; }
    public string ApplicationName { get; set; } = "SmokeTests";
    public string ContentRootPath { get; set; } = Directory.GetCurrentDirectory();
    public IFileProvider ContentRootFileProvider { get; set; } =
        new NullFileProvider();
}

sealed class ApiRuntime : IDisposable
{
    public ApiRuntime(string workingDirectory, string assemblyPath)
    {
        WorkingDirectory = workingDirectory;
        AssemblyPath = assemblyPath;
    }

    public string WorkingDirectory { get; }
    public string AssemblyPath { get; }

    public void Dispose()
    {
        try
        {
            if (Directory.Exists(WorkingDirectory))
            {
                Directory.Delete(WorkingDirectory, recursive: true);
            }
        }
        catch (IOException)
        {
        }
        catch (UnauthorizedAccessException)
        {
        }
    }
}

sealed class InMemoryKoxoRepository : IKoxoRepository
{
    private readonly List<KoxoExportCandidate> _candidates;
    private readonly List<KoxoRunSummary> _runs = [];

    public InMemoryKoxoRepository(IEnumerable<KoxoExportCandidate> candidates)
    {
        _candidates = candidates.ToList();
    }

    public bool IsPersistent => false;

    public Task<IReadOnlyList<KoxoExportCandidate>> ListExportCandidatesAsync(
        CancellationToken cancellationToken)
        => Task.FromResult<IReadOnlyList<KoxoExportCandidate>>(_candidates);

    public Task InsertRunAsync(
        KoxoRunInsert run,
        CancellationToken cancellationToken)
    {
        _runs.Insert(0, new KoxoRunSummary(
            DateTime.UtcNow.ToString("O"),
            run.Source,
            run.Status,
            run.SchemaVersion,
            run.UserCount,
            run.InvalidUserCount,
            run.CorrelationId,
            run.SourceAddress,
            run.SummaryMessage,
            run.GeneratedAtUtc?.ToString("O")));
        return Task.CompletedTask;
    }

    public Task<KoxoRunSummary?> GetLatestRunAsync(CancellationToken cancellationToken)
        => Task.FromResult(_runs.FirstOrDefault());

    public Task<KoxoRunSummary?> GetLatestRunBySourceAsync(
        string source,
        CancellationToken cancellationToken)
        => Task.FromResult(
            _runs.FirstOrDefault(run =>
                string.Equals(run.Source, source, StringComparison.Ordinal)));
}

sealed class RuntimeConfigurationContracts
{
    public RuntimeConfigurationContracts(
        Type exceptionType,
        MethodInfo validateMethod,
        PropertyInfo variablesProperty)
    {
        ExceptionType = exceptionType;
        ValidateMethod = validateMethod;
        VariablesProperty = variablesProperty;
    }

    public Type ExceptionType { get; }
    public MethodInfo ValidateMethod { get; }
    public PropertyInfo VariablesProperty { get; }

    public IReadOnlyCollection<string> GetVariables(Exception exception)
    {
        return VariablesProperty.GetValue(exception)
            as IReadOnlyCollection<string>
            ?? throw new InvalidOperationException(
                "La liste des variables invalides est introuvable.");
    }
}

sealed class SingleHttpClientFactory : IHttpClientFactory
{
    private readonly HttpClient _client;

    public SingleHttpClientFactory(HttpClient client)
    {
        _client = client;
    }

    public HttpClient CreateClient(string name) => _client;
}

sealed class CapturedRequestHandler : HttpMessageHandler
{
    private readonly Action<HttpRequestMessage, string> _assertion;

    public CapturedRequestHandler(Action<HttpRequestMessage, string> assertion)
    {
        _assertion = assertion;
    }

    public int RequestCount { get; private set; }

    protected override async Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request,
        CancellationToken cancellationToken)
    {
        RequestCount++;
        var body = request.Content is null
            ? string.Empty
            : await request.Content.ReadAsStringAsync(cancellationToken);
        _assertion(request, body);
        return new HttpResponseMessage(HttpStatusCode.Accepted)
        {
            Content = JsonContent.Create(new { status = "queued" })
        };
    }
}

/// <summary>
/// Journal d'audit en memoire. Les tests d'inscription verifient un resultat
/// fonctionnel, pas la persistance de l'audit ; conserver les evenements
/// permet toutefois d'affirmer qu'une tentative a bien ete tracee.
/// </summary>
sealed class NoopAuditService : IAuditService
{
    public List<AuditEvent> Events { get; } = [];

    public Task RecordAsync(
        AuditEvent auditEvent,
        CancellationToken cancellationToken = default)
    {
        Events.Add(auditEvent);
        return Task.CompletedTask;
    }
}

sealed class RecordingKoxoSyncWebhookTriggerService : IKoxoSyncWebhookTriggerService
{
    public List<KoxoSyncWebhookTriggerRequest> Requests { get; } = [];

    public Task TriggerAsync(
        KoxoSyncWebhookTriggerRequest request,
        CancellationToken cancellationToken)
    {
        Requests.Add(request);
        return Task.CompletedTask;
    }
}

/// <summary>
/// Enveloppe qui compte les ecritures de cycle de vie tentees sur l'annuaire.
/// </summary>
/// <remarks>
/// L'assertion utile n'est pas « l'ecriture a echoue » mais « l'ecriture n'a
/// pas ete tentee ». Sous autorite KoXo, un appel qui part et se fait refuser
/// laisse quand meme une trace d'intention dans l'annuaire de production.
/// </remarks>
sealed class RecordingActiveDirectoryService : IActiveDirectoryService
{
    private readonly IActiveDirectoryService _inner;

    public RecordingActiveDirectoryService(IActiveDirectoryService inner)
        => _inner = inner;

    public int LifecycleWriteCount { get; private set; }

    public string ModeName => _inner.ModeName;

    public Task<AdStatusResponse> GetStatusAsync(CancellationToken cancellationToken)
        => _inner.GetStatusAsync(cancellationToken);

    public Task<AdServiceResult<IReadOnlyList<AdDirectoryObjectSummary>>> SearchUsersAsync(
        string? query,
        string? customerReference,
        CancellationToken cancellationToken)
        => _inner.SearchUsersAsync(query, customerReference, cancellationToken);

    public Task<AdServiceResult<IReadOnlyList<AdDirectoryObjectSummary>>> SearchGroupsAsync(
        string? query,
        string? customerReference,
        CancellationToken cancellationToken)
        => _inner.SearchGroupsAsync(query, customerReference, cancellationToken);

    public Task<AdServiceResult<AdDirectoryObjectSummary>> ResolveObjectForLinkAsync(
        string customerReference,
        string? distinguishedName,
        CancellationToken cancellationToken)
        => _inner.ResolveObjectForLinkAsync(
            customerReference, distinguishedName, cancellationToken);

    public Task<AdServiceResult<AdDirectoryObjectSummary>> CreateUserAsync(
        string customerReference,
        CreateAdUserRequest? request,
        CancellationToken cancellationToken)
    {
        LifecycleWriteCount++;
        return _inner.CreateUserAsync(customerReference, request, cancellationToken);
    }

    public Task<AdServiceResult<AdDirectoryObjectSummary>> CreateGroupAsync(
        string customerReference,
        CreateAdGroupRequest? request,
        CancellationToken cancellationToken)
        => _inner.CreateGroupAsync(customerReference, request, cancellationToken);

    public Task<AdServiceResult<AdDirectoryObjectSummary>> AddGroupMemberAsync(
        string customerReference,
        string? groupSamAccountName,
        string? userSamAccountName,
        CancellationToken cancellationToken)
        => _inner.AddGroupMemberAsync(
            customerReference, groupSamAccountName, userSamAccountName, cancellationToken);

    public Task<AdServiceResult<AdDirectoryObjectSummary>> RemoveGroupMemberAsync(
        string customerReference,
        string? groupSamAccountName,
        string? userSamAccountName,
        CancellationToken cancellationToken)
        => _inner.RemoveGroupMemberAsync(
            customerReference, groupSamAccountName, userSamAccountName, cancellationToken);

    public Task<AdServiceResult<AdDirectoryObjectSummary>> DisableUserAsync(
        string customerReference,
        string? samAccountName,
        CancellationToken cancellationToken)
    {
        LifecycleWriteCount++;
        return _inner.DisableUserAsync(customerReference, samAccountName, cancellationToken);
    }

    public Task<AdServiceResult<AdDirectoryObjectSummary>> MoveUserToDisabledAsync(
        string customerReference,
        string? samAccountName,
        CancellationToken cancellationToken)
    {
        LifecycleWriteCount++;
        return _inner.MoveUserToDisabledAsync(customerReference, samAccountName, cancellationToken);
    }

    public Task<AdServiceResult<IReadOnlyList<AdDirectoryObjectSummary>>> GetUserEffectiveGroupsAsync(
        string customerReference,
        string? samAccountName,
        CancellationToken cancellationToken)
        => _inner.GetUserEffectiveGroupsAsync(customerReference, samAccountName, cancellationToken);

    public Task<AdServiceResult<AdDirectoryObjectSummary>> RenameUserAsync(
        string customerReference,
        string? currentSamAccountName,
        RenameAdUserRequest? request,
        CancellationToken cancellationToken)
    {
        LifecycleWriteCount++;
        return _inner.RenameUserAsync(
            customerReference, currentSamAccountName, request, cancellationToken);
    }

    public Task<AdServiceResult<AdDirectoryObjectSummary>> MoveUserAsync(
        string customerReference,
        string? samAccountName,
        MoveAdUserRequest? request,
        CancellationToken cancellationToken)
    {
        LifecycleWriteCount++;
        return _inner.MoveUserAsync(customerReference, samAccountName, request, cancellationToken);
    }

    public Task<AdServiceResult<AdDirectoryObjectSummary>> ChangeUserPasswordAsync(
        string customerReference,
        string? samAccountName,
        string? currentPassword,
        string? newPassword,
        CancellationToken cancellationToken)
    {
        LifecycleWriteCount++;
        return _inner.ChangeUserPasswordAsync(
            customerReference, samAccountName, currentPassword, newPassword, cancellationToken);
    }

    public Task<AdServiceResult<AdDirectoryObjectSummary>> SetUserPasswordAsync(
        string customerReference,
        string? samAccountName,
        string? newPassword,
        CancellationToken cancellationToken)
    {
        LifecycleWriteCount++;
        return _inner.SetUserPasswordAsync(
            customerReference, samAccountName, newPassword, cancellationToken);
    }
}

/// <summary>
/// Relais KoXo hors service : il ne retient rien et le dit.
/// </summary>
/// <remarks>
/// Reproduit une configuration incomplete en production. Le comportement
/// attendu est un refus avant tout point de non-retour : consommer le jeton a
/// usage unique pour decouvrir ensuite que le mot de passe n'atteindra jamais
/// l'annuaire laisserait le client sans second lien pour recommencer.
/// </remarks>
sealed class UnavailableKoxoPendingPasswordStore : IKoxoPendingPasswordStore
{
    public bool IsOperational => false;

    public PortalPasswordSecret? Seal(string portalUserId, string password) => null;

    public Task<bool> PublishAsync(
        string portalUserId,
        string password,
        CancellationToken cancellationToken) => Task.FromResult(false);

    public Task<string?> PeekAsync(
        string portalUserId,
        CancellationToken cancellationToken) => Task.FromResult<string?>(null);

    public Task AcknowledgeAsync(
        string portalUserId,
        CancellationToken cancellationToken) => Task.CompletedTask;

    public Task<IReadOnlyList<string>> DrainExpiredAsync(
        CancellationToken cancellationToken)
        => Task.FromResult<IReadOnlyList<string>>([]);
}

sealed class TestApplicationSettingsRepository : IApplicationSettingsRepository
{
    private readonly Dictionary<string, StoredApplicationSetting> _values =
        new(StringComparer.Ordinal);

    public bool IsPersistent => false;

    public void Seed(string key, string category, string valueJson, string valueType)
        => _values[key] = new StoredApplicationSetting(
            key,
            category,
            valueJson,
            valueType,
            _values.TryGetValue(key, out var current) ? current.Version + 1 : 1,
            DateTime.UtcNow);

    public void Clear() => _values.Clear();

    public Task<IReadOnlyList<StoredApplicationSetting>> GetAllAsync(
        CancellationToken cancellationToken)
        => Task.FromResult<IReadOnlyList<StoredApplicationSetting>>(_values.Values.ToArray());

    public Task<StoredApplicationSetting?> GetAsync(
        string key,
        CancellationToken cancellationToken)
        => Task.FromResult(_values.GetValueOrDefault(key));

    /// <summary>
    /// Panne d'historisation, pour prouver qu'une valeur ne survit pas seule.
    /// </summary>
    public bool FailRevision { get; set; }

    public int RevisionCount { get; private set; }

    public Task<bool> TryApplyAsync(
        StoredApplicationSetting setting,
        int expectedVersion,
        string correlationId,
        CancellationToken cancellationToken)
    {
        if (_values.TryGetValue(setting.Key, out var current))
        {
            if (current.Version != expectedVersion) return Task.FromResult(false);
        }
        else if (expectedVersion != 0) return Task.FromResult(false);

        // La panne survient avant toute publication : c'est la position du
        // ROLLBACK cote MariaDB.
        if (FailRevision)
        {
            throw new InvalidOperationException("Ecriture de revision indisponible.");
        }

        _values[setting.Key] = setting;
        RevisionCount++;
        return Task.FromResult(true);
    }
}

sealed class TestEmailDispatchService : IEmailDispatchService
{
    public List<string> VerificationUrls { get; } = [];
    public bool VerificationDeliverySucceeds { get; set; } = true;
    public bool AccountApprovedDeliverySucceeds { get; set; } = true;
    public List<(string Email, string Url)> PasswordSetupMessages { get; } = [];
    public Task<EmailDispatchResult> SendInvoiceIssuedAsync(
        string documentId,
        string correlationId,
        CancellationToken cancellationToken)
        => Task.FromResult(new EmailDispatchResult(true, "noop", string.Empty));

    public Task<EmailDispatchResult> SendPaymentReminderAsync(
        string documentId,
        string correlationId,
        CancellationToken cancellationToken)
        => Task.FromResult(new EmailDispatchResult(true, "noop", string.Empty));

    public Task<EmailDispatchResult> SendPaymentConfirmedAsync(
        string documentId,
        string correlationId,
        CancellationToken cancellationToken)
        => Task.FromResult(new EmailDispatchResult(true, "noop", string.Empty));

    public Task<EmailDispatchResult> SendContactFormAsync(
        ContactFormSubmission submission,
        string correlationId,
        CancellationToken cancellationToken)
        => Task.FromResult(new EmailDispatchResult(true, "noop", string.Empty));

    public Task<EmailDispatchResult> SendSignupVerificationAsync(
        string email,
        string contactName,
        string verificationUrl,
        string correlationId,
        CancellationToken cancellationToken)
    {
        VerificationUrls.Add(verificationUrl);
        return Task.FromResult(new EmailDispatchResult(VerificationDeliverySucceeds, VerificationDeliverySucceeds ? "sent" : "EMAIL_TEST_FAILURE", string.Empty));
    }

    public Task<EmailDispatchResult> SendAccountApprovedAsync(
        string email,
        string contactName,
        string setPasswordUrl,
        string correlationId,
        CancellationToken cancellationToken)
    {
        PasswordSetupMessages.Add((email, setPasswordUrl));
        return Task.FromResult(new EmailDispatchResult(AccountApprovedDeliverySucceeds, "test", string.Empty));
    }

    public Task<EmailDispatchResult> SendAccountRejectedAsync(
        string email,
        string contactName,
        string? reason,
        string correlationId,
        CancellationToken cancellationToken)
        => Task.FromResult(new EmailDispatchResult(true, "noop", string.Empty));
}

sealed class CapturingEmailService : IEmailService
{
    public List<EmailMessage> Messages { get; } = [];
    public string ModeName => "test";
    public bool SendsEnabled => true;

    public Task<EmailDeliveryResult> SendAsync(
        EmailMessage message,
        CancellationToken cancellationToken)
    {
        Messages.Add(message);
        return Task.FromResult(new EmailDeliveryResult(true, "test_sent", null));
    }
}

sealed class CapturingEmailLogRepository : IEmailLogRepository
{
    public List<string> Bodies { get; } = [];
    public bool IsPersistent => false;

    public Task<string> RecordAsync(
        string template,
        string recipient,
        string subject,
        string body,
        string status,
        string? errorMessage,
        string? relatedDocumentId,
        string correlationId,
        bool delivered,
        CancellationToken cancellationToken)
    {
        Bodies.Add(body);
        return Task.FromResult(Guid.NewGuid().ToString("D"));
    }

    public Task<IReadOnlyList<EmailLogEntry>> ListRecentAsync(
        int limit,
        CancellationToken cancellationToken)
        => Task.FromResult<IReadOnlyList<EmailLogEntry>>([]);
}

static class SmokeTestRuntimeHelpers
{
    public static string CreateLoopbackBaseUrl()
    {
        using var listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        var port = ((IPEndPoint)listener.LocalEndpoint).Port;
        listener.Stop();
        return $"http://127.0.0.1:{port}";
    }

    public static ApiRuntime CreateIsolatedApiRuntime(string sourceApiAssembly)
    {
        var sourceDirectory = Path.GetDirectoryName(sourceApiAssembly)
            ?? throw new InvalidOperationException(
                "Le repertoire de build API-INTERNAL est introuvable.");
        var runtimeDirectory = Path.Combine(
            Path.GetTempPath(),
            "kermaria-api-internal-smoketests",
            Guid.NewGuid().ToString("N"));

        Directory.CreateDirectory(runtimeDirectory);
        CopyDirectoryContents(sourceDirectory, runtimeDirectory);

        return new ApiRuntime(
            runtimeDirectory,
            Path.Combine(runtimeDirectory, Path.GetFileName(sourceApiAssembly)));
    }

    public static RuntimeConfigurationContracts LoadRuntimeConfigurationContracts(
        string apiAssemblyPath)
    {
        var loadedAssembly = LoadAssemblyWithoutLock(apiAssemblyPath);
        var exceptionType = loadedAssembly.GetType(
            "Kermaria.ApiInternal.Data.Configuration.RuntimeConfigurationException",
            throwOnError: true)!;
        var validatorType = loadedAssembly.GetType(
            "Kermaria.ApiInternal.Data.Configuration.RuntimeConfigurationValidator",
            throwOnError: true)!;
        var validateMethod = validatorType.GetMethod(
            "Validate",
            BindingFlags.Public | BindingFlags.Static)
            ?? throw new InvalidOperationException(
                "Le validateur de configuration runtime est introuvable.");
        var variablesProperty = exceptionType.GetProperty("Variables")
            ?? throw new InvalidOperationException(
                "La liste des variables invalides est introuvable.");

        return new RuntimeConfigurationContracts(
            exceptionType,
            validateMethod,
            variablesProperty);
    }

    public static Assembly LoadAssemblyWithoutLock(string assemblyPath)
    {
        return Assembly.Load(File.ReadAllBytes(assemblyPath));
    }

    private static void CopyDirectoryContents(
        string sourceDirectory,
        string destinationDirectory)
    {
        foreach (var directory in Directory.EnumerateDirectories(
            sourceDirectory,
            "*",
            SearchOption.AllDirectories))
        {
            var relativePath = Path.GetRelativePath(sourceDirectory, directory);
            Directory.CreateDirectory(
                Path.Combine(destinationDirectory, relativePath));
        }

        foreach (var file in Directory.EnumerateFiles(
            sourceDirectory,
            "*",
            SearchOption.AllDirectories))
        {
            var relativePath = Path.GetRelativePath(sourceDirectory, file);
            var destinationPath = Path.Combine(destinationDirectory, relativePath);
            Directory.CreateDirectory(
                Path.GetDirectoryName(destinationPath)
                ?? destinationDirectory);
            File.Copy(file, destinationPath, overwrite: true);
        }
    }
}

sealed record SignupHandoffFixture(
    SignupService Service,
    MockSignupRepository Repository,
    KoxoPendingPasswordStore PendingPasswords,
    RecordingActiveDirectoryService Directory,
    string PortalUserId,
    string PasswordToken);

/// <summary>
/// Declenchement KoXo en panne. Il n'est qu'un rattrapage : son echec ne doit
/// jamais annuler un mot de passe deja enregistre.
/// </summary>
sealed class FailingKoxoSyncWebhookTriggerService : IKoxoSyncWebhookTriggerService
{
    public Task TriggerAsync(
        KoxoSyncWebhookTriggerRequest request,
        CancellationToken cancellationToken)
        => throw new InvalidOperationException(
            "Recepteur KoXo injoignable (panne simulee).");
}
