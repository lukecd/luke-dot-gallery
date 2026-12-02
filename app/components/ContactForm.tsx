"use client";

import { LibraryInvitation } from "./LibraryInvitation";
import { useContactSubmission } from "./useContactSubmission";

export function ContactForm({ title = 'CONTACT / TRANSMISSION', showLibrary = true }: { title?: string; showLibrary?: boolean } = {}) {
  const { isSending, notice, handleSubmit } = useContactSubmission();

  return (
    <section className="contact-form-overlay" aria-label="Contact Luke">
      <form className="contact-form" onSubmit={handleSubmit} aria-busy={isSending}>
        <p className="contact-form__eyebrow">{title}</p>
        <p className="contact-form__intro">
          Working on something fun? Send a message, or email <a href="mailto:luke@spstories.com">luke@spstories.com</a>.
        </p>
        <label>
          <span>Name</span>
          <input name="name" autoComplete="name" required />
        </label>
        <label>
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          <span>Message</span>
          <textarea name="message" rows={4} required />
        </label>
        <button type="submit" disabled={isSending}>
          {isSending ? "Sending transmission…" : "Send transmission"} <span aria-hidden="true">↗</span>
        </button>
        <p className="contact-form__notice" aria-live="polite">{notice}</p>
      </form>
      {showLibrary && <LibraryInvitation />}
    </section>
  );
}
