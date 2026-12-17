import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiCopy, FiCheck, FiSend, FiMail, FiAlertCircle, FiClock, FiMapPin, FiExternalLink } from "react-icons/fi";
import SectionHeading from "../components/ui/SectionHeading";
import SocialLinks from "../components/ui/SocialLinks";
import TiltCard from "../components/ui/TiltCard";
import Reveal from "../components/ui/Reveal";
import { SITE } from "../data/site";
import { CONTACT_ENDPOINT, LIMITS, gmailUrl, mailtoUrl, sendMessage, validate } from "../lib/contact";

const TOPICS = [
  { id: "Research collaboration", hint: "A line about your group and the problem you have in mind helps a lot." },
  { id: "Talk or workshop", hint: "Event name, date, audience and format (online or in person)." },
  { id: "Student question", hint: "Tell me a little about your background and what you’re stuck on." },
  { id: "Something else", hint: "Say hello. I read every message." },
];

const EMPTY = { topic: TOPICS[0].id, name: "", email: "", subject: "", message: "", website: "" };

/** My local time, so visitors know when to expect a reply. */
function LocalTime() {
  const fmt = () =>
    new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const [now, setNow] = useState(fmt);
  useEffect(() => {
    const t = setInterval(() => setNow(fmt()), 30_000);
    return () => clearInterval(t);
  }, []);
  return <>{now} IST</>;
}

/** Success tick that draws itself: circle first, then the check. */
function SuccessMark() {
  return (
    <span className="success-mark" aria-hidden="true">
      <svg viewBox="0 0 52 52">
        <motion.circle cx="26" cy="26" r="23" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }} />
        <motion.path d="M15.5 27.5l7 7 14-15" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ delay: 0.45, duration: 0.35, ease: "easeOut" }} />
      </svg>
    </span>
  );
}

const rise = (i) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.55 + i * 0.08, duration: 0.35 },
});

function Field({ id, label, error, as = "input", aside, ...props }) {
  const Tag = as;
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>{label}{aside}</label>
      <Tag id={id} name={id} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} {...props} />
      {error && <p id={`${id}-err`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [sent, setSent] = useState(null); // { name, email, topic, via, link, mailto, blocked }
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const formRef = useRef(null);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      formRef.current?.querySelector(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    if (form.website) return; // honeypot filled: silently drop bots

    if (!CONTACT_ENDPOINT) {
      openGmail();
      return;
    }

    setStatus("sending");
    try {
      await sendMessage(form);
      setSent({ ...who(), via: "form" });
      setStatus("sent");
      setForm(EMPTY);
      window.gtag?.("event", "generate_lead", { method: "contact_form" });
    } catch (err) {
      setErrorMsg(err.message);
      setStatus("error");
    }
  };

  const who = () => ({ name: form.name.trim().split(/\s+/)[0], email: form.email.trim(), topic: form.topic });

  /**
   * Opens a pre-filled Gmail compose tab. It must run inside the click itself
   * (no await before it) or popup blockers stop the new tab.
   */
  const openGmail = () => {
    const link = gmailUrl(form);
    const win = window.open(link, "_blank");
    if (win) win.opener = null;
    setStatus("sending"); // plays the send animation while the tab opens
    window.gtag?.("event", "generate_lead", { method: "gmail_compose" });
    setTimeout(() => {
      setSent({ ...who(), via: "gmail", link, mailto: mailtoUrl(form), blocked: !win });
      setStatus("sent");
    }, 900);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${SITE.email}`;
    }
  };

  return (
    <section className="section page-top" aria-labelledby="contact-title">
      <div className="container">
        <SectionHeading
          level={1}
          id="contact-title"
          eyebrow="Say hello"
          accent="Contact"
          title="Me"
          subtitle="Research collaboration, academic query or a QML project idea: I’m always open to discussion."
        />

        <div className="contact-grid">
          <Reveal>
            <TiltCard className="card contact-info" max={5}>
              <img
                className="contact-wave"
                src="/illustrations/sudipta-wave.webp"
                alt="Illustration of Sudipta waving hello from behind a laptop, with books on quantum computing, machine learning, optimization and RL"
                width="960"
                height="650"
                loading="lazy"
                decoding="async"
              />
              <h2 className="contact-heading">Let’s work together</h2>
              <p className="muted">
                Open to research collaborations, talks and questions from students. Email is the fastest way to reach me.
              </p>
              <ul className="contact-facts">
                <li><FiMapPin aria-hidden="true" /> West Bengal, India</li>
                <li><FiClock aria-hidden="true" /> It’s <LocalTime /> here · replies within a few days</li>
              </ul>
              <div className="email-row">
                <a href={`mailto:${SITE.email}`} className="text-link email-link">
                  <FiMail aria-hidden="true" /> {SITE.email}
                </a>
                <button type="button" className="icon-btn" onClick={copyEmail} aria-label="Copy email address" title="Copy email">
                  {copied ? <FiCheck /> : <FiCopy />}
                </button>
                <span className="sr-only" aria-live="polite">{copied ? "Email copied" : ""}</span>
              </div>
              <h3 className="footer-heading">Find me on</h3>
              <SocialLinks />
            </TiltCard>
          </Reveal>

          <Reveal delay={0.08}>
            <form ref={formRef} className="card contact-form" onSubmit={onSubmit} noValidate>
              <AnimatePresence mode="wait">
                {status === "sent" ? (
                  <motion.div key="sent" className="form-success" role="status"
                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                    <SuccessMark />
                    {sent?.via === "gmail" ? (
                      <>
                        <motion.h2 {...rise(0)}>
                          {sent.blocked ? "One more click" : `Almost there${sent.name ? `, ${sent.name}` : ""}!`}
                        </motion.h2>
                        <motion.p className="muted" {...rise(1)}>
                          {sent.blocked
                            ? "Your browser blocked the new tab. Open Gmail below; your message is already filled in."
                            : <>Your message is ready in a new Gmail tab. Just press <strong>Send</strong> there and it reaches me.</>}
                        </motion.p>
                        <motion.div className="success-actions" {...rise(2)}>
                          <a href={sent.link} target="_blank" rel="noopener noreferrer" className={`btn btn-sm ${sent.blocked ? "btn-primary" : "btn-ghost"}`}>
                            {sent.blocked ? "Open Gmail" : "Open Gmail again"} <FiExternalLink aria-hidden="true" />
                          </a>
                          <a href={sent.mailto} className="text-link">Use my email app instead</a>
                        </motion.div>
                      </>
                    ) : (
                      <>
                        <motion.h2 {...rise(0)}>Thanks{sent?.name ? `, ${sent.name}` : ""}! Message received.</motion.h2>
                        <motion.p className="muted" {...rise(1)}>
                          Your note about <strong>{sent?.topic?.toLowerCase()}</strong> is in my inbox. I’ll reply to <strong>{sent?.email}</strong>, usually within a few days.
                        </motion.p>
                      </>
                    )}
                    <motion.button type="button" className="btn btn-ghost btn-sm" {...rise(3)} onClick={() => { setStatus("idle"); setSent(null); }}>
                      {sent?.via === "gmail" ? "Back to the form" : "Send another"}
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.div key="form" className="form-fields" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <fieldset className="topic-field">
                      <legend>What’s it about?</legend>
                      <div className="topic-chips">
                        {TOPICS.map((t) => (
                          <label key={t.id} className={`topic-chip ${form.topic === t.id ? "is-active" : ""}`}>
                            <input type="radio" name="topic" value={t.id} checked={form.topic === t.id} onChange={onChange} />
                            {t.id}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="field-row">
                      <Field id="name" label="Name" value={form.name} onChange={onChange} error={errors.name}
                        autoComplete="name" maxLength={LIMITS.name} required />
                      <Field id="email" label="Email" type="email" value={form.email} onChange={onChange} error={errors.email}
                        autoComplete="email" inputMode="email" maxLength={LIMITS.email} required />
                    </div>
                    <Field id="subject" label="Subject (optional)" value={form.subject} onChange={onChange}
                      error={errors.subject} maxLength={LIMITS.subject}
                      placeholder={`${form.topic} from ${form.name.trim() || "you"}`} />
                    <Field id="message" label="Message" as="textarea" rows={6} value={form.message} onChange={onChange}
                      error={errors.message} maxLength={LIMITS.message} required
                      placeholder={TOPICS.find((t) => t.id === form.topic)?.hint}
                      aside={<span className="field-count" aria-hidden="true">{form.message.length} / {LIMITS.message}</span>} />
                    {/* Honeypot: hidden from humans, bots tend to fill it. */}
                    <div className="hp" aria-hidden="true">
                      <label htmlFor="website">Website</label>
                      <input id="website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={onChange} />
                    </div>

                    {status === "error" && (
                      <p className="form-error" role="alert">
                        <FiAlertCircle aria-hidden="true" /> Couldn’t send ({errorMsg}).{" "}
                        <button type="button" className="text-link link-btn" onClick={openGmail}>Send via Gmail instead</button>
                      </p>
                    )}

                    <button type="submit" className={`btn btn-primary btn-block send-btn ${status === "sending" ? "is-sending" : ""}`}
                      disabled={status === "sending"} aria-busy={status === "sending"}>
                      <span className="send-plane" aria-hidden="true"><FiSend /></span>
                      <span>{status === "sending" ? (CONTACT_ENDPOINT ? "Sending…" : "Opening Gmail…") : "Send message"}</span>
                    </button>
                    <p className="form-note muted">
                      {CONTACT_ENDPOINT
                        ? "Your details are only used to reply to you."
                        : "Opens Gmail in a new tab with your message pre-filled. Just press Send."}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
