import Link from "next/link";
import { CookieSettingsButton } from "./WebsiteAnalytics";
import styles from "./WebsitePrivacyContent.module.css";

export function WebsitePrivacyContent() {
  return <main className={styles.policy}>
    <Link href="/">← Back to luke.gallery</Link>
    <h1>Privacy on luke.gallery</h1>
    <p className={styles.date}>Updated 19 December 2026</p>
    <p>This policy covers the public portfolio, its contact form and the Mango Sky launch list. Luke Cassady-Dorion looks after the website. We do not sell your data.</p>
    <section id="analytics">
      <h2>Optional analytics</h2>
      <p>Google Analytics loads only after you choose Accept analytics. Choosing No analytics keeps the Google tag blocked. The public website works either way.</p>
      <p>When allowed, analytics measures page visits, which portfolio sections are viewed, navigation choices, and contact-form success or error events. Google receives cookie identifiers, browser and device information, and an approximate location derived from your IP address. Names, email addresses and message contents are not included in the events we send. Page query strings, fragments and referring-page paths are excluded. Administrative, authentication, lab and email-update routes are excluded from our analytics.</p>
      <p>Advertising storage, advertising personalization and Google signals are disabled in the website tag. Google Analytics cookies named _ga and _ga_… can last up to 180 days. Your accept or decline choice is saved in this browser’s local storage for 180 days; after that, we ask again.</p>
      <p>Use Cookie settings to change your choice at any time. Choosing No analytics stops further collection and removes this site’s Google Analytics cookies from this browser. It does not recall data already received by Google. A different browser or cleared browser storage may show the question again.</p>
      <CookieSettingsButton />
      <p>Google processes information on infrastructure that may be outside your country. See <a href="https://policies.google.com/privacy">Google’s privacy policy</a> and <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from sites that use its services</a>.</p>
    </section>
    <section id="mango-sky">
      <h2>Mango Sky launch list</h2>
      <p>If you sign up, we store your email address and a record of your consent in Supabase to let you know when Mango Sky is available on the App Store. This signup is only for the Mango Sky launch. To unsubscribe or request removal, email <a href="mailto:luke@spstories.com">luke@spstories.com</a>.</p>
    </section>
    <section>
      <h2>Contact messages and hosting</h2>
      <p>The contact form sends your name, email address and message through Resend to Luke’s inbox, so he can reply. It does not subscribe you to marketing emails. Correspondence is kept while needed to respond and follow up, and where required for legal obligations. Ordinary email is also handled by the email providers involved.</p>
      <p>Vercel hosts the website. Hosting and network providers may process IP addresses, browser details and request information to serve and protect it. See <a href="https://resend.com/legal/privacy-policy">Resend’s privacy policy</a> and <a href="https://vercel.com/legal/privacy-policy">Vercel’s privacy policy</a>.</p>
    </section>
    <section>
      <h2>Questions and requests</h2>
      <p>For privacy questions or requests about information you have sent, email <a href="mailto:luke@spstories.com">luke@spstories.com</a>.</p>
    </section>
  </main>;
}
