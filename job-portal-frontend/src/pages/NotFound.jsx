import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function NotFound() {
  const { isAuthenticated, getRolePath } = useAuth();

  return (
    <div className="not-found-page">
      <div className="not-found-container">
        <h1 className="not-found-code">404</h1>
        <h2 className="not-found-title">Page Not Found</h2>
        <p className="not-found-message">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to={isAuthenticated ? getRolePath() : "/login"}
          className="not-found-link"
        >
          {isAuthenticated ? "Go to Dashboard" : "Go to Login"}
        </Link>
      </div>
    </div>
  );
}
