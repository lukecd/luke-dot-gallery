"use client";

import { useState, type FormEvent } from "react";

export function useMailingSignup(app: string, list: string, consentVersion: string) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const form = new FormData(event.currentTarget);
    setState("sending");
    setError(null);
    try {
      const response = await fetch(`/api/mailing-lists/${app}/${list}/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"), name: form.get("name") ?? "", website: form.get("website"),
          consent: form.get("consent") === "on", consentVersion,
        }),
      });
      const result = await response.json();
      if (response.ok && result.ok) {
        setState("sent");
        return;
      }
      setError(result.error || "Please try again.");
    } catch {
      setError("We couldn’t reach the signup service. Please try again.");
    }
    setState("idle");
  }

  return { submit, state, error };
}
