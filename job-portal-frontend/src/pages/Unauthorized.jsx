import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const Unauthorized = () => {
  const { user, getRolePath } = useAuth();

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div className="unauthorized-icon">🚫</div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Access Denied</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
            You don't have permission to access this page.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            {user ? (
              <Link to={getRolePath()} className="btn btn-primary">
                Go to Dashboard
              </Link>
            ) : (
              <Link to="/login" className="btn btn-primary">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
