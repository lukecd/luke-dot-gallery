import type { ProjectSceneId } from "../data/projectScenes";

const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "";
export const GA_MEASUREMENT_ID = /^G-[A-Z0-9]+$/i.test(measurementId) ? measurementId : "";
export const GA_PRODUCTION_HOST = "luke.gallery";
export const CONSENT_KEY = "luke-gallery-analytics-v1";
export const CONSENT_AGE = 180 * 24 * 60 * 60 * 1000;
export const CHOICE_EVENT = "luke-gallery-analytics-choice";
export const SETTINGS_EVENT = "luke-gallery-cookie-settings";
export type AnalyticsChoice = "accepted" | "declined" | "unset";
export type AnalyticsSectionId = "launch" | ProjectSceneId;
export type NavigationMethod = "menu" | "hero_category" | "hero_launch" | "masthead";

const deniedConsent = { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" } as const;
let memoryChoice: string | null = null;
let initialized = false;
let lastPage: string | null = null;

declare global {
  interface Window {
    [key: `ga-disable-${string}`]: boolean | undefined;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function parseChoice(value: string | null, now = Date.now()): AnalyticsChoice {
  try {
    const data = JSON.parse(value || "null");
    return data?.version === 1 && Number.isFinite(data.time) && data.time <= now && now - data.time < CONSENT_AGE && (data.choice === "accepted" || data.choice === "declined") ? data.choice : "unset";
  } catch { return "unset"; }
}

export function getAnalyticsChoice(): AnalyticsChoice {
  try { return parseChoice(memoryChoice ?? localStorage.getItem(CONSENT_KEY)); } catch { return parseChoice(memoryChoice); }
}

export function isPublicAnalyticsPath(pathname: string): boolean {
  return !["admin", "lab", "updates", "auth", "api"].includes(pathname.split("/")[1] || "");
}

export function referrerOrigin(value: string): string {
  try { const url = new URL(value); return ["http:", "https:"].includes(url.protocol) ? url.origin : ""; } catch { return ""; }
}

function setDisabled() {
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  window.gtag?.("consent", "update", deniedConsent);
  lastPage = null;
}

export function stopAnalytics() {
  setDisabled();
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0]?.trim();
    if (!name || !(name === "_ga" || name.startsWith("_ga_"))) continue;
    for (const domain of ["", `; domain=${location.hostname}`, "; domain=.luke.gallery"]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    }
  }
}

export function saveAnalyticsChoice(choice: Exclude<AnalyticsChoice, "unset">) {
  if (choice === "declined") stopAnalytics();
  const value = JSON.stringify({ version: 1, choice, time: Date.now() });
  try { localStorage.setItem(CONSENT_KEY, value); memoryChoice = null; } catch { memoryChoice = value; }
  window.dispatchEvent(new Event(CHOICE_EVENT));
}

export function applyAnalyticsChoice(choice: AnalyticsChoice, pathname: string) {
  if (choice !== "accepted") { stopAnalytics(); return; }
  if (!GA_MEASUREMENT_ID || process.env.NODE_ENV !== "production" || location.hostname !== GA_PRODUCTION_HOST || location.protocol !== "https:" || !isPublicAnalyticsPath(pathname)) { setDisabled(); return; }
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
  window.dataLayer ??= [];
  // Google's documented queue uses Arguments objects.
  // eslint-disable-next-line prefer-rest-params -- Preserve the Google tag queue contract.
  window.gtag ??= function () { window.dataLayer?.push(arguments); };
  const page = `${location.origin}${pathname}`;
  const safePage = { page_location: page, page_referrer: referrerOrigin(document.referrer), page_title: document.title };
  if (!initialized) {
    window.gtag("consent", "default", deniedConsent);
    window.gtag("consent", "update", { ...deniedConsent, analytics_storage: "granted" });
    window.gtag("js", new Date());
    window.gtag("config", GA_MEASUREMENT_ID, { ...safePage, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: CONSENT_AGE / 1000, cookie_update: false });
    initialized = true;
  } else window.gtag("consent", "update", { ...deniedConsent, analytics_storage: "granted" });
  window.gtag("set", safePage);
  if (lastPage !== page) {
    window.gtag("event", "page_view", { ...safePage, send_to: GA_MEASUREMENT_ID });
    lastPage = page;
  }
  if (!document.getElementById("website-google-analytics")) {
    const script = document.createElement("script");
    script.id = "website-google-analytics"; script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }
}

type EventParameters = Record<string, string | number>;

export function trackEvent(name: string, parameters: EventParameters = {}) {
  if (!GA_MEASUREMENT_ID || process.env.NODE_ENV !== "production" || typeof window === "undefined" || window.location.hostname !== GA_PRODUCTION_HOST || !isPublicAnalyticsPath(window.location.pathname) || getAnalyticsChoice() !== "accepted" || window[`ga-disable-${GA_MEASUREMENT_ID}`] !== false) return;
  // Events before acceptance are dropped, never queued for later replay.
  window.gtag?.("event", name, { ...parameters, page_location: `${location.origin}${location.pathname}`, page_referrer: referrerOrigin(document.referrer), send_to: GA_MEASUREMENT_ID });
}

export function trackSectionView(sectionId: AnalyticsSectionId) {
  trackEvent("section_view", { section_id: sectionId, section_name: sectionId === "launch" ? "Launch" : sectionId });
}

export function trackSectionJump(menuTarget: AnalyticsSectionId, navigationMethod: NavigationMethod) {
  trackEvent("section_jump", { navigation_method: navigationMethod, menu_target: menuTarget });
}
