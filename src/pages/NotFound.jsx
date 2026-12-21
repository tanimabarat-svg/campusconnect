import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="page">
      <div className="empty-state">
        <span>404</span>
        <h2>We couldn't find that page.</h2>
        <p>The link may be broken or the page has been moved.</p>
        <div className="success-actions">
          <Link className="btn btn-primary" to="/">
            Go home
          </Link>
          <Link className="btn btn-light" to="/events">
            Browse events
          </Link>
        </div>
      </div>
    </div>
  );
}
