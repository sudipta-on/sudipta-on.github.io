import { SITE } from "../data/site";

/**
 * Contact submission.
 *
 *  - VITE_APPS_SCRIPT_URL    → your own Google Apps Script web app
 *    (scripts/contact-form.gs): emails you and logs to a Google Sheet.
 *  - VITE_WEB3FORMS_KEY set  → delivered by Web3Forms (https://web3forms.com).
 *    The access key is public by design: it only lets this form send to the
 *    inbox it was created for.
 *  - VITE_CONTACT_ENDPOINT   → any endpoint accepting a JSON POST (Formspree etc.).
 *  - none of these           → opens Gmail's compose window in a new tab with
 *    the message pre-filled (the visitor presses Send themselves).
 */
const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || "";
const WEB3FORMS_KEY = APPS_SCRIPT_URL ? "" : import.meta.env.VITE_WEB3FORMS_KEY || "";
const WEB3FORMS_URL = "https://api.web3forms.com/submit";

export const CONTACT_ENDPOINT =
  APPS_SCRIPT_URL || (WEB3FORMS_KEY ? WEB3FORMS_URL : import.meta.env.VITE_CONTACT_ENDPOINT || "");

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

function payload(data) {
  const name = data.name.trim();
  const email = data.email.trim();
  const common = {
    name,
    email,
    topic: data.topic || "",
    message: data.message.trim(),
    page: window.location.href,
  };
  if (APPS_SCRIPT_URL) {
    return { ...common, subject: data.subject.trim(), website: data.website };
  }
  if (WEB3FORMS_KEY) {
    // Field order here is the order shown in the delivered email.
    return {
      access_key: WEB3FORMS_KEY,
      subject: `[Portfolio] ${subjectOf(data)}`,
      from_name: `${name} via ${new URL(SITE.url).host}`,
      replyto: email, // "Reply" in your inbox goes straight to the visitor
      ...common,
    };
  }
  return { ...common, subject: subjectOf(data), _replyto: email, _gotcha: data.website };
}

export async function sendMessage(data) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(CONTACT_ENDPOINT, {
      method: "POST",
      // Apps Script can't answer a CORS preflight, so send JSON as text/plain
      // (a "simple" request); it redirects to the response, which fetch follows.
      headers: APPS_SCRIPT_URL
        ? { "Content-Type": "text/plain;charset=utf-8" }
        : { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload(data)),
      redirect: "follow",
      signal: ctrl.signal,
    });
  } catch (err) {
    throw new Error(err.name === "AbortError" ? "the server took too long to respond" : "network error, check your connection");
  } finally {
    clearTimeout(timer);
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    /* non-JSON body */
  }
  // Apps Script and Web3Forms report failures as { success: false, message }.
  if (!res.ok || json?.success === false) {
    const detail = json?.message || json?.errors?.map((e) => e.message).join(", ");
    throw new Error(detail || `request failed (${res.status})`);
  }
}
