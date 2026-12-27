"use client";

import type {
  AdminCustomerPortalInvitationPayload,
  AdminCustomerPortalInvitationResponse,
} from "@kermaria/shared";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

import { FormMessage } from "@/components/FormMessage";
import { SubmitButton } from "@/components/SubmitButton";
import { requestBffJson } from "@/lib/client-api";

import styles from "./AdminCustomerPortalInvitation.module.css";

type Props = {
  customerReference: string;
  billingEmail: string;
  canInvite: boolean;
};

export function AdminCustomerPortalInvitation({ customerReference, billingEmail, canInvite }: Props) {
  const router = useRouter();
  const inFlight = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invitation, setInvitation] = useState<AdminCustomerPortalInvitationResponse | null>(null);

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const form = new FormData(event.currentTarget);
    const payload: AdminCustomerPortalInvitationPayload = {
      email: String(form.get("email") ?? "").trim(),
      personalTitle: String(form.get("personalTitle") ?? ""),
      givenName: String(form.get("givenName") ?? "").trim(),
      surname: String(form.get("surname") ?? "").trim(),
      birthDate: String(form.get("birthDate") ?? ""),
    };

    inFlight.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const result = await requestBffJson<AdminCustomerPortalInvitationResponse>(
        `/api/admin/customers/${encodeURIComponent(customerReference)}/portal-invitations`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!result.ok) {
        setError(result.error.message);
        return;
      }

      setInvitation(result.data);
      router.refresh();
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  if (invitation) {
    const sent = invitation.code === "PORTAL_INVITATION_SENT";
    return (
      <FormMessage title={sent ? "Invitation envoyée" : "Envoi à reprendre"} tone={sent ? "success" : "info"}>
        <p>{invitation.message}</p>
        <Link href={"/admin/signups/" + encodeURIComponent(invitation.signupId)}>
          Suivre l’invitation
        </Link>
      </FormMessage>
    );
  }

  if (!canInvite) return null;

  return (
    <details className={styles.invitation}>
      <summary className={"button button-secondary " + styles.trigger}>
        Inviter un utilisateur portail
        <ChevronDown aria-hidden="true" className={styles.chevron} size={16} />
      </summary>
      <form className={"form-card " + styles.form} onSubmit={invite} autoComplete="off">
        <p className={styles.hint}>
          Vérifiez l’adresse du titulaire. Le lien envoyé lui permettra de définir son mot de
          passe et d’accéder aux documents de ce client.
        </p>
        {error ? <FormMessage title="Invitation impossible" tone="error">{error}</FormMessage> : null}
        <div className={"form-grid " + styles.fields}>
          <label className={styles.email}>
            Adresse e-mail
            <input type="email" name="email" defaultValue={billingEmail} maxLength={254} required />
          </label>
          <label>
            Prénom
            <input name="givenName" maxLength={120} required />
          </label>
          <label>
            Nom
            <input name="surname" maxLength={120} required />
          </label>
          <label>
            Civilité
            <select defaultValue="" name="personalTitle" required>
              <option disabled value="">Sélectionnez</option>
              <option value="madame">Madame</option>
              <option value="monsieur">Monsieur</option>
            </select>
          </label>
          <label>
            Date de naissance
            <input name="birthDate" type="date" required />
          </label>
        </div>
        <div className={styles.actions}>
          <SubmitButton idleLabel="Envoyer l’invitation" submittingLabel="Envoi…" isSubmitting={submitting} />
        </div>
      </form>
    </details>
  );
}
