import assert from "node:assert/strict";
import test from "node:test";

process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "G-TESTCONSENT";
const analytics = await import(new URL("../../app/lib/analytics.ts", import.meta.url).href);

test("only explicit, current, versioned consent is accepted", () => {
  const now = 1_800_000_000_000;
  const value = (data: object) => JSON.stringify({ version: 1, choice: "accepted", time: now, ...data });
  assert.equal(analytics.parseChoice(value({}), now), "accepted");
  assert.equal(analytics.parseChoice(value({ choice: "declined" }), now), "declined");
  for (const input of [null, "accepted", "{}", value({ version: 2 }), value({ time: now + 1 }), value({ time: now - analytics.CONSENT_AGE })]) assert.equal(analytics.parseChoice(input, now), "unset");
});

test("private surfaces and referrer details stay outside measurement", () => {
  for (const pathname of ["/admin", "/admin/analytics", "/lab/test", "/updates/unsubscribe", "/auth/callback", "/api/contact"]) assert.equal(analytics.isPublicAnalyticsPath(pathname), false);
  for (const pathname of ["/", "/books", "/privacy"]) assert.equal(analytics.isPublicAnalyticsPath(pathname), true);
  assert.equal(analytics.referrerOrigin("https://example.com/private?email=private#note"), "https://example.com");
  assert.equal(analytics.referrerOrigin("javascript:alert(1)"), "");
});

test("before consent nothing queues; opt-in, navigation, withdrawal and reacceptance respect the boundary", () => {
  const originalEnv = Object.getOwnPropertyDescriptor(process.env, "NODE_ENV");
  const globals = ["window", "document", "location", "localStorage"].map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  const scripts: { id: string; src: string }[] = [];
  const cookies = new Map([["_ga", "old"], ["_ga_TEST", "old"], ["necessary", "keep"]]);
  const storage = new Map<string,string>();
  const location = new URL("https://luke.gallery/?email=private#contact");
  const browser: { dataLayer?: Array<ArrayLike<unknown>>; [key: string]: unknown } = { location, dispatchEvent() { return true; } };
  const document = {
    title: "Luke", referrer: "https://example.com/private?email=private",
    get cookie() { return [...cookies].map(([key,value]) => `${key}=${value}`).join("; "); },
    set cookie(value: string) { if (value.includes("Max-Age=0")) cookies.delete(value.split("=")[0] || ""); },
    getElementById(id: string) { return scripts.find(script => script.id === id); },
    createElement() { return {}; }, head: { appendChild(script: {id:string;src:string}) { scripts.push(script); } },
  };
  const localStorage = { getItem(key:string) { return storage.get(key) ?? null; }, setItem(key:string,value:string) { storage.set(key,value); } };
  for (const [name,value] of Object.entries({window:browser,document,location,localStorage})) Object.defineProperty(globalThis,name,{configurable:true,value});
  Object.defineProperty(process.env, "NODE_ENV", { configurable:true, enumerable:true, writable:true, value:"production" });
  const commands = () => (browser.dataLayer || []).map(command => Array.from(command));
  const events = () => commands().filter(command => command[0] === "event");
  try {
    analytics.trackEvent("section_view",{section_id:"private-before-consent"});
    analytics.applyAnalyticsChoice("unset", "/");
    analytics.applyAnalyticsChoice("declined", "/");
    assert.equal(browser.dataLayer, undefined); assert.equal(scripts.length, 0);
    analytics.saveAnalyticsChoice("accepted"); analytics.applyAnalyticsChoice(analytics.getAnalyticsChoice(), "/");
    assert.equal(scripts.length, 1); assert.equal(events().length, 1);
    assert.equal(JSON.stringify(commands()).includes("private-before-consent"), false);
    const config = commands().find(command=>command[0]==="config")?.[2] as Record<string,unknown>;
    assert.equal(config.send_page_view, false); assert.equal(config.allow_google_signals, false);
    assert.equal(config.allow_ad_personalization_signals, false);
    assert.equal(config.page_location,"https://luke.gallery/"); assert.equal(config.page_referrer,"https://example.com");
    analytics.applyAnalyticsChoice("accepted", "/"); assert.equal(events().length, 1);
    analytics.trackEvent("section_view",{section_id:"launch"}); assert.equal(events().length, 2);
    analytics.applyAnalyticsChoice("accepted", "/books"); assert.equal(events().length, 3);
    location.pathname="/admin"; analytics.applyAnalyticsChoice("accepted", "/admin"); analytics.trackEvent("private");
    assert.equal(browser[`ga-disable-${analytics.GA_MEASUREMENT_ID}`], true); assert.equal(events().length, 3);
    location.pathname="/"; analytics.applyAnalyticsChoice("accepted", "/");
    cookies.set("_ga","visitor"); cookies.set("_ga_TEST","session");
    analytics.saveAnalyticsChoice("declined"); analytics.trackEvent("after-withdrawal");
    assert.equal(browser[`ga-disable-${analytics.GA_MEASUREMENT_ID}`], true);
    assert.deepEqual([...cookies], [["necessary","keep"]]); assert.equal(events().length, 4);
    analytics.saveAnalyticsChoice("accepted"); analytics.applyAnalyticsChoice("accepted", "/");
    assert.equal(browser[`ga-disable-${analytics.GA_MEASUREMENT_ID}`], false); assert.equal(scripts.length, 1);
    analytics.applyAnalyticsChoice("unset", "/"); assert.equal(browser[`ga-disable-${analytics.GA_MEASUREMENT_ID}`], true);
  } finally {
    if (originalEnv) Object.defineProperty(process.env, "NODE_ENV", originalEnv); else Reflect.deleteProperty(process.env, "NODE_ENV");
    for (const [name,descriptor] of globals) { if (descriptor) Object.defineProperty(globalThis,name,descriptor); else Reflect.deleteProperty(globalThis,name); }
  }
});
