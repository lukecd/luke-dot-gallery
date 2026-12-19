"use client";
import { useMailingSignup } from "./useMailingSignup";
import type { AdminApp } from "@/admin-lib/admin/app-model";
import type { MailingList } from "@/admin-lib/admin/subscriber-model";
import { ActionButton } from "@/admin-components/ActionButton";
import styles from "@/app/admin/admin.module.css";
import theme from "@/app/admin/admin-theme.module.css";
export function MailingSignup({ app, list }: { app: AdminApp; list: MailingList }) {
  const { submit, state, error } = useMailingSignup(app.slug, list.slug, list.consent_copy_version);
  return <main className={`${theme.theme} ${styles.signupPage}`}><p>SP Stories</p><h1>{app.name}</h1><h2>{list.name}</h2>
    {state === "sent" ? <p role="status">Thank you. You’re on the list.</p> : <form onSubmit={submit}>
      <label>First name <span>(optional)</span><input name="name" autoComplete="given-name" maxLength={100} /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <div hidden aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className={styles.signupConsent}><input name="consent" type="checkbox" required />{list.consent_text}</label>
      <p>Luke Cassady-Dorion uses your name and email to send the messages described above. To unsubscribe or request removal, email <a href="mailto:luke@spstories.com">luke@spstories.com</a>.</p>
      <ActionButton type="submit" loading={state === "sending"} loadingLabel="Joining…">Join the list</ActionButton>
      {error ? <p role="alert">{error}</p> : null}
    </form>}
  </main>;
}
