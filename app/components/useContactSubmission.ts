'use client';

import { type FormEvent, useState } from 'react';
import { trackEvent } from '../lib/analytics';

/** Contact delivery and status messages, independent of the landing animation. */
export function useContactSubmission(successMessage = 'Transmission sent. I’ll get back to you soon.') {
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setIsSending(true);
    setNotice('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          message: formData.get('message'),
        }),
      });
      const result = (await response.json()) as { error?: string; ok?: boolean };
      if (!response.ok || !result.ok) {
        trackEvent('contact_error', { error_type: 'server' });
        setNotice(result.error ?? 'Your message could not be sent. Please try again.');
        return;
      }
      form.reset();
      trackEvent('generate_lead', { method: 'contact_form' });
      setNotice(successMessage);
    } catch {
      trackEvent('contact_error', { error_type: 'network' });
      setNotice('Your message could not be sent. Please try again or email luke@spstories.com.');
    } finally {
      setIsSending(false);
    }
  }

  return { isSending, notice, handleSubmit };
}
