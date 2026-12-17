import { Link } from "react-router-dom";
import { FiHome } from "react-icons/fi";

export default function NotFound() {
  return (
    <section className="section page-top not-found" aria-labelledby="nf-title">
      <div className="container narrow center-text">
        <img
          className="nf-wave"
          src="/illustrations/sudipta-wave.webp"
          alt=""
          width="960"
          height="650"
          decoding="async"
        />
        <p className="nf-code" aria-hidden="true">
          4<span className="nf-qubit">|ψ⟩</span>4
        </p>
        <h1 id="nf-title" className="section-title">This state collapsed to nowhere</h1>
        <p className="muted">The page you’re looking for doesn’t exist or has moved. Let me walk you back.</p>
        <Link to="/" className="btn btn-primary">
          <FiHome aria-hidden="true" /> Back home
        </Link>
      </div>
    </section>
  );
}
