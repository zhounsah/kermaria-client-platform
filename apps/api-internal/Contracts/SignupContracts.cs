namespace Kermaria.ApiInternal.Contracts;

public sealed record AdminCustomerPortalInvitationPayload(
    string? Email,
    string? PersonalTitle,
    string? GivenName,
    string? Surname,
    string? BirthDate);

public sealed record PendingBillingV2SelectionSummary(
    string SignupId,
    string Status,
    string? ApprovedAt,
    string CreatedAt,
    Services.BillingV2PublicSelection Selection);

public sealed record SignupCustomerData(
    string? CustomerType,
    string? DisplayName,
    string? BillingEmail,
    string? Phone,
    string? AddressLine1,
    string? AddressLine2,
    string? PostalCode,
    string? City,
    string? Country);

public sealed record SignupUserData(
    string? PersonalTitle,
    string? GivenName,
    string? Surname,
    string? BirthDate,
    string? Initials,
    string? DisplayName,
    string? Email,
    string? Phone,
    bool? IsPrimaryContact);

/// <summary>
/// Intention non financiere d'une inscription immediate depuis le
/// configurateur VPS. Les codes restent revalides contre le catalogue public
/// Billing V2 avant toute creation de compte.
/// </summary>
public sealed record SignupSelfServiceVpsIntent(
    string? ServiceCode,
    string? TierCode);

/// <summary>
/// Intention non financiere d'une creation de compte immediate pour reprendre
/// un Cart anonyme. La possession du Cart est revalidee par le BFF via son
/// cookie HttpOnly ; l'identifiant seul ne confere aucune autorisation.
/// </summary>
public sealed record SignupSelfServiceCartIntent(string? CartId);

// V0.38 : l'inscription reste mono-utilisateur a ce stade, mais le contrat
// public devient structure pour preparer l'alignement site -> AD.
public sealed record SignupSubmitPayload(
    string? CompanyName,
    string? ContactName,
    string? Email,
    string? Phone,
    string? Message,
    SignupCustomerData? Customer,
    SignupUserData? PrimaryUser,
    string? SourceAddress,
    string? UserAgent,
    Services.BillingV2PublicSelectionInput? BillingV2Selection = null,
    SignupSelfServiceVpsIntent? SelfServiceVpsIntent = null,
    SignupSelfServiceCartIntent? SelfServiceCartIntent = null,
    string? Password = null);

public sealed record SignupVerifyPayload(string? Token);

public sealed record SignupSetPasswordPayload(string? Token, string? Password);

public sealed record SignupRejectPayload(string? Reason);

public sealed record SignupAdminInitializePasswordPayload(string? Password);

public sealed record SignupAdminAccountAccess(
    string? CustomerReference,
    bool PasswordDefined,
    string? PasswordSetupExpiresAt,
    string? AdProvisioningStatus,
    string? LastPasswordSyncStatus,
    string? KoxoExportStatus,
    string? SamAccountName,
    string? UserPrincipalName,
    bool InvitedFromCustomer = false);

public sealed record SignupAdminSummary(
    string Id,
    string Status,
    string CompanyName,
    string ContactName,
    string Email,
    bool EmailVerified,
    string CreatedAt,
    string? ApprovedAt,
    string? RejectedAt);

public sealed record SignupAdminDetail(
    string Id,
    string Status,
    string CompanyName,
    string ContactName,
    string Email,
    string? Phone,
    string? Message,
    Services.BillingV2PublicSelection? BillingV2Selection,
    string? SourceAddress,
    string? RejectedReason,
    string CreatedAt,
    string UpdatedAt,
    string? ApprovedAt,
    string? RejectedAt,
    SignupCustomerData? Customer,
    SignupUserData? PrimaryUser,
    SignupAdminAccountAccess? AccountAccess);
