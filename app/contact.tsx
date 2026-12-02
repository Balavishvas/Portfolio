'use client';

import { useRef, useState, type FormEvent } from 'react';

const recipient = 'balavishvas2005@gmail.com';
const formId = (process.env.NEXT_PUBLIC_FORMSPREE_ID ?? 'myewrobr').trim();
const endpoint = formId && /^[a-z0-9]+$/i.test(formId) ? `https://formspree.io/f/${formId}` : undefined;

export function Contact() {
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; error?: boolean }>();
  const sendingRef = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);

    if (!endpoint) {
      const body = [
        `Name: ${fields.get('name')}`,
        `Email: ${fields.get('email')}`,
        `Phone: ${fields.get('phone') || '—'}`,
        `Reason: ${fields.get('reason') || '—'}`,
        '',
        String(fields.get('message')),
      ].join('\n');
      window.location.href = `mailto:${recipient}?subject=${encodeURIComponent('Portfolio enquiry')}&body=${encodeURIComponent(body)}`;
      setFeedback({ message: 'Send the draft from your email app to complete your message.' });
      return;
    }

    sendingRef.current = true;
    setSending(true);
    setFeedback(undefined);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: fields,
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      });
      const result = response.ok ? await response.json() : null;
      if (!response.ok || !result || (result.ok !== true && typeof result.next !== 'string')) {
        setFeedback({
          error: true,
          message: response.status === 429
            ? 'Please wait a minute before trying again.'
            : 'Your message could not be sent. Try again or use the email link below.',
        });
        return;
      }
      form.reset();
      setFeedback({ message: 'Thanks. Your message was submitted.' });
    } catch {
      setFeedback({
        error: true,
        message: 'Delivery could not be confirmed. Your details are still here.',
      });
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  return (
    <section id="contact" className="contact" data-reveal>
      <small>(LEAVE YOUR DETAILS)</small>
      <h2>OPEN THE DOOR</h2>
      <form action={endpoint ?? `mailto:${recipient}`} method="POST" encType={endpoint ? undefined : 'text/plain'} onSubmit={submit} aria-busy={sending}>
        <input aria-label="Name" autoComplete="name" required name="name" placeholder="NAME" maxLength={120} />
        <input aria-label="Email" autoComplete="email" required type="email" name="email" placeholder="EMAIL" maxLength={254} />
        <input aria-label="Phone (optional)" autoComplete="tel" type="tel" name="phone" placeholder="PHONE" maxLength={40} />
        <select aria-label="Reason (optional)" name="reason" defaultValue="">
          <option value="" disabled>REASON</option>
          <option>Internship / Job opportunity</option>
          <option>Freelance project</option>
          <option>Just saying hi</option>
        </select>
        <textarea aria-label="Message" required name="message" placeholder="MESSAGE" maxLength={4000} />
        <button type="submit" disabled={sending}>
          {sending ? 'Sending…' : endpoint ? 'Send Details' : 'Open email draft'}
        </button>
        <p className="contact-feedback" role={feedback?.error ? 'alert' : 'status'}>{feedback?.message}</p>
      </form>
      <p>Or just write: <a href={`mailto:${recipient}`}>{recipient}</a><br />No spam. A real reply, usually the same day.</p>
    </section>
  );
}
