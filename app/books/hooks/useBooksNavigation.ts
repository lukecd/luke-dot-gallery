"use client";
import { useRef, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import type { BooksLocation, createLibraryRoutes } from "../navigation";

const changeEvent = "books-location-change";
function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(changeEvent, callback);
  return () => { window.removeEventListener("popstate", callback); window.removeEventListener(changeEvent, callback); };
}
const snapshot = () => window.location.pathname + window.location.search;

export function useBooksNavigation(initialUrl: string, routes: ReturnType<typeof createLibraryRoutes>) {
  const router = useRouter();
  const current = useSyncExternalStore(subscribe, snapshot, () => initialUrl);
  const state = routes.read(current) ?? routes.read(initialUrl)!;
  const searchEntry = useRef<string | null>(null);
  function navigate(patch: Partial<BooksLocation>, replace = false) {
    const url = routes.url({ ...state, ...patch });
    searchEntry.current = null;
    if (url === snapshot()) return;
    // Route changes load the new book's metadata. Typing and filtering stay local.
    if (url.split("?")[0] !== window.location.pathname) {
      router.push(url);
      return;
    }
    window.history[replace ? "replaceState" : "pushState"](null, "", url);
    window.dispatchEvent(new Event(changeEvent));
  }
  function changeQuery(query: string) {
    navigate({ query }, searchEntry.current === snapshot());
    searchEntry.current = snapshot();
  }
  return { state, navigate, changeQuery, finishQuery: () => { searchEntry.current = null; } };
}
