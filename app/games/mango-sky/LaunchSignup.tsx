"use client";

import Link from "next/link";
import Image from "next/image";
import { useMailingSignup } from "@/admin-components/useMailingSignup";
import { assets } from "./story";
import styles from "./story.module.css";

export function LaunchSignup() {
  const { submit, state, error } = useMailingSignup("mango-sky", "launch", "mango-sky-launch-v1");
  return <footer className={styles.launch} id="notify" tabIndex={-1}>
    <Image src={assets + "logo.webp"} alt="Mango Sky" width={1774} height={887} unoptimized />
    <h2>Coming soon to iPhone</h2>
    {state === "sent" ? <p role="status">Thank you. We’ll email you when Mango Sky is available on the App Store.</p> :
      <form method="post" onSubmit={submit}>
        <label className={styles.consent}>
          <input type="checkbox" name="consent" required />
          <span>Sign up to hear when Mango Sky is available on the App Store.</span>
        </label>
        <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <div className={styles.fields}>
          <input name="email" type="email" required autoComplete="email" aria-label="Your email address"
            placeholder="Your email address" maxLength={254} />
          <button type="submit" disabled={state === "sending"}>{state === "sending" ? "Signing up…" : "Notify me"}</button>
        </div>
        {error && <p role="alert">{error}</p>}
      </form>}
    <div className={styles.links}>
      <a href="/privacy#mango-sky">Privacy</a>
      <Link href="/#apps">More Apps by Luke</Link>
    </div>
  </footer>;
}
