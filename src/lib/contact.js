import { SITE } from "../data/site";

/**
 * Contact form helpers. There is no backend: submitting opens Gmail's compose
 * window in a new tab with the visitor's message pre-filled, and they press
 * Send themselves. `mailtoUrl` is the "use my email app" alternative.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TIMEOUT_MS = 15_000;

export const LIMITS = { name: 80, email: 120, subject: 150, message: 4000 };

export function validate({ name, email, subject, message }) {
  const errors = {};
  if (!name.trim()) errors.name = "Please enter your name.";
  else if (name.length > LIMITS.name) errors.name = "Name is too long.";
  if (!EMAIL_RE.test(email.trim())) errors.email = "Please enter a valid email address.";
  if (subject.length > LIMITS.subject) errors.subject = "Subject is too long.";
  if (message.trim().length < 10) errors.message = "Message should be at least 10 characters.";
  else if (message.length > LIMITS.message) errors.message = "Message is too long.";
  return errors;
}

/** Subject line: the visitor's own, else "<topic> from <name>". */
export const subjectOf = ({ name, subject, topic }) =>
  subject.trim() || `${topic || "Website enquiry"} from ${name.trim()}`;

/** Gmail compose window, pre-filled: the fallback when no backend is set up. */
export function gmailUrl(data) {
  const body = `Name: ${data.name.trim()}\nEmail: ${data.email.trim()}\nTopic: ${data.topic || "Website enquiry"}\n\n${data.message.trim()}`;
  const enc = encodeURIComponent;
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(SITE.email)}&su=${enc(subjectOf(data))}&body=${enc(body)}`;
}

export function mailtoUrl(data) {
  const body = `${data.message}\n\n— ${data.name} (${data.email})`;
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subjectOf(data))}&body=${encodeURIComponent(body)}`;
}
