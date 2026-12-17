/**
 * Portfolio contact form backend (Google Apps Script).
 *
 * Receives messages from the website's contact form, logs each one to the
 * Google Sheet this script is attached to, and emails it to you with
 * Reply-To set to the visitor, so "Reply" in Gmail answers them directly.
 *
 * Setup (once, about 5 minutes):
 *   1. Create a Google Sheet, e.g. "Portfolio messages".
 *   2. In the Sheet: Extensions → Apps Script. Delete the sample code and
 *      paste this whole file. Check CONFIG below, then Save.
 *   3. Run the `setup` function once (select it in the toolbar → Run) and
 *      accept the permissions. It adds the sheet headers and sends you a
 *      test email, which confirms mail delivery works.
 *   4. Deploy → New deployment → type "Web app":
 *        Execute as:      Me
 *        Who has access:  Anyone
 *      Copy the Web app URL (ends in /exec).
 *   5. In the website project, put it in `.env.local`:
 *        VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/…/exec
 *      then rebuild and deploy the site.
 *
 * After editing this script later: Deploy → Manage deployments → Edit →
 * Version: "New version" → Deploy. (The URL stays the same.)
 */

const CONFIG = {
  // Where messages are delivered.
  TO: "sudiptam.iitkgp.phy@gmail.com",
  // Shown as the sender name in your inbox.
  SENDER_NAME: "Portfolio contact form",
  // Sheet tab that keeps a copy of every message.
  SHEET_NAME: "Messages",
  // Abuse protection.
  MIN_SECONDS_BETWEEN_SAME_EMAIL: 60,
  MAX_PER_DAY: 40, // Gmail allows ~100 emails/day on a personal account
  LIMITS: { name: 80, email: 120, subject: 150, topic: 60, message: 4000, page: 300 },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ------------------------------------------------------------------ */
/* Web app entry points                                                */
/* ------------------------------------------------------------------ */

function doPost(e) {
  try {
    const data = parse_(e);

    // Honeypot: real visitors never fill the hidden "website" field.
    if (data.website) return json_({ success: true });

    const error = validate_(data);
    if (error) return json_({ success: false, message: error });

    const limited = rateLimit_(data.email);
    if (limited) return json_({ success: false, message: limited });

    log_(data);
    notify_(data);
    return json_({ success: true, message: "Message received" });
  } catch (err) {
    console.error(err);
    return json_({ success: false, message: "Server error, please email me directly." });
  }
}

/** Visiting the URL in a browser shows that the endpoint is alive. */
function doGet() {
  return json_({ ok: true, service: "portfolio-contact" });
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function parse_(e) {
  // The site sends JSON as text/plain (avoids a CORS preflight).
  const raw = (e && e.postData && e.postData.contents) || "{}";
  let body;
  try {
    body = JSON.parse(raw);
  } catch (_) {
    body = (e && e.parameter) || {};
  }
  const clean = (v, max) => String(v == null ? "" : v).trim().slice(0, max);
  const L = CONFIG.LIMITS;
  return {
    name: clean(body.name, L.name),
    email: clean(body.email, L.email),
    subject: clean(body.subject, L.subject),
    topic: clean(body.topic, L.topic),
    message: clean(body.message, L.message),
    page: clean(body.page, L.page),
    website: clean(body.website, 200),
  };
}

function validate_(d) {
  if (!d.name) return "Please enter your name.";
  if (!EMAIL_RE.test(d.email)) return "Please enter a valid email address.";
  if (d.message.length < 10) return "Message should be at least 10 characters.";
  return "";
}

function rateLimit_(email) {
  const cache = CacheService.getScriptCache();
  const key = "last:" + email.toLowerCase();
  if (cache.get(key)) return "You just sent a message. Please wait a minute before sending another.";
  cache.put(key, "1", CONFIG.MIN_SECONDS_BETWEEN_SAME_EMAIL);

  const props = PropertiesService.getScriptProperties();
  const today = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd");
  const count = props.getProperty("day:" + today);
  const n = count ? Number(count) : 0;
  if (n >= CONFIG.MAX_PER_DAY) return "The form is busy today. Please email me directly.";
  props.setProperty("day:" + today, String(n + 1));
  return "";
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return null; // script not attached to a Sheet: skip logging
  let sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) sh = ss.insertSheet(CONFIG.SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(["Received (IST)", "Name", "Email", "Topic", "Subject", "Message", "Page", "Replied?"]);
    sh.getRange(1, 1, 1, 8).setFontWeight("bold");
    sh.setFrozenRows(1);
    sh.setColumnWidth(6, 420);
  }
  return sh;
}

function log_(d) {
  const sh = sheet_();
  if (!sh) return;
  const when = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm");
  // Prefix with ' so a message starting with "=" is never run as a formula.
  const safe = (v) => (/^[=+\-@]/.test(v) ? "'" + v : v);
  sh.appendRow([when, safe(d.name), safe(d.email), safe(d.topic), safe(d.subject), safe(d.message), d.page, false]);
  sh.getRange(sh.getLastRow(), 8).insertCheckboxes();
}

function notify_(d) {
  const subject = "[Portfolio] " + (d.subject || (d.topic || "Website enquiry") + " from " + d.name);
  const esc = (s) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const row = (k, v) =>
    v
      ? '<tr><td style="padding:6px 14px 6px 0;color:#6b7280;white-space:nowrap;vertical-align:top">' + k +
        '</td><td style="padding:6px 0;color:#111827">' + v + "</td></tr>"
      : "";
  const html =
    '<div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:620px;margin:0 auto;color:#111827">' +
    '<div style="padding:18px 22px;border-radius:12px 12px 0 0;background:linear-gradient(120deg,#0891b2,#2563eb,#7c3aed);color:#fff">' +
    '<div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.85">New message · ' + esc(d.topic || "Website") + "</div>" +
    '<div style="font-size:20px;font-weight:600;margin-top:4px">' + esc(d.name) + "</div></div>" +
    '<div style="padding:20px 22px;border:1px solid #e5e7eb;border-top:0;border-radius:0 0 12px 12px">' +
    '<table style="border-collapse:collapse;font-size:14px;margin-bottom:16px">' +
    row("From", esc(d.name) + ' &lt;<a href="mailto:' + esc(d.email) + '">' + esc(d.email) + "</a>&gt;") +
    row("Topic", esc(d.topic)) +
    row("Subject", esc(d.subject)) +
    row("Page", d.page ? '<a href="' + esc(d.page) + '">' + esc(d.page) + "</a>" : "") +
    "</table>" +
    '<div style="white-space:pre-wrap;font-size:15px;line-height:1.6;padding:14px 16px;background:#f9fafb;border-left:3px solid #2563eb;border-radius:6px">' +
    esc(d.message) + "</div>" +
    '<p style="font-size:12px;color:#9ca3af;margin-top:18px">Reply to this email to answer ' + esc(d.name) + " directly.</p>" +
    "</div></div>";

  MailApp.sendEmail({
    to: CONFIG.TO,
    subject: subject,
    replyTo: d.email,
    name: CONFIG.SENDER_NAME,
    htmlBody: html,
    body: d.name + " <" + d.email + ">\nTopic: " + d.topic + "\n\n" + d.message + "\n\n" + d.page,
  });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ------------------------------------------------------------------ */
/* One-time setup / manual test                                        */
/* ------------------------------------------------------------------ */

/** Run once from the editor: creates the sheet headers and sends a test email. */
function setup() {
  sheet_();
  notify_({
    name: "Setup test",
    email: CONFIG.TO,
    subject: "Contact form is connected",
    topic: "Test",
    message: "If you can read this, the Apps Script contact form can send you email.\nNext: Deploy → New deployment → Web app.",
    page: "",
  });
}
