export default function PageLoader({ label = "Loading" }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="loader-atom" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="sr-only">{label}…</span>
    </div>
  );
}
