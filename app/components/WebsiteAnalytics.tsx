"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { applyAnalyticsChoice, CHOICE_EVENT, GA_MEASUREMENT_ID, getAnalyticsChoice, isPublicAnalyticsPath, saveAnalyticsChoice, SETTINGS_EVENT, type AnalyticsChoice } from "../lib/analytics";
import styles from "./WebsiteAnalytics.module.css";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener); window.addEventListener("focus", listener); window.addEventListener(CHOICE_EVENT, listener);
  const interval = window.setInterval(listener, 60_000);
  return () => { window.removeEventListener("storage", listener); window.removeEventListener("focus", listener); window.removeEventListener(CHOICE_EVENT, listener); clearInterval(interval); };
}
const serverChoice = (): AnalyticsChoice => "unset";
const clientReady = () => true;
const serverReady = () => false;

export function CookieSettingsButton() {
  return <button className={styles.settingsButton} type="button" onClick={() => window.dispatchEvent(new Event(SETTINGS_EVENT))}>Cookie settings</button>;
}

export function WebsiteAnalytics() {
  const pathname = usePathname();
  const choice = useSyncExternalStore(subscribe, getAnalyticsChoice, serverChoice);
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const [open, setOpen] = useState(false);
  const banner = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const visible = ready && (open || choice === "unset");

  useEffect(() => { if (ready) applyAnalyticsChoice(choice, pathname); }, [choice, pathname, ready]);
  useEffect(() => {
    const show = () => { opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setOpen(true); };
    window.addEventListener(SETTINGS_EVENT, show);
    return () => window.removeEventListener(SETTINGS_EVENT, show);
  }, []);
  useEffect(() => { if (open && visible) banner.current?.focus({ preventScroll: true }); }, [open, visible]);

  function close() { setOpen(false); opener.current?.focus({ preventScroll: true }); }
  function choose(next: Exclude<AnalyticsChoice, "unset">) { saveAnalyticsChoice(next); close(); }

  if (!GA_MEASUREMENT_ID || !isPublicAnalyticsPath(pathname)) return null;
  return <>
    <div className={styles.settings}><CookieSettingsButton /></div>
    {visible && <section ref={banner} className={styles.banner} role="dialog" aria-modal="false" aria-labelledby="cookie-title" aria-describedby="cookie-description" tabIndex={-1} onKeyDown={event => { if (event.key === "Escape" && open && choice !== "unset") close(); }}>
      <h2 id="cookie-title">Your privacy choices</h2>
      <p id="cookie-description">We save your choice in this browser. Google Analytics is optional and loads only if you accept it. We do not sell your data. <Link href="/privacy#analytics" onClick={() => setOpen(false)}>Privacy policy</Link>.</p>
      <div className={styles.actions}><button type="button" onClick={() => choose("declined")}>No analytics</button><button type="button" onClick={() => choose("accepted")}>Accept analytics</button></div>
      {choice !== "unset" && <button className={styles.close} type="button" onClick={close}>Close</button>}
    </section>}
  </>;
}
