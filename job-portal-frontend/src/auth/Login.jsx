import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await login(email, password);

    if (result.success) {
      const role = result.user.role;
      switch (role) {
        case 'ADMIN':
          navigate('/admin/dashboard');
          break;
        case 'EMPLOYER':
          navigate('/employer/dashboard');
          break;
        case 'JOB_SEEKER':
          navigate('/seeker/dashboard');
          break;
        default:
          navigate('/login');
      }
    } else {
      setError(result.message);
    }

    setIsLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <i className="fas fa-briefcase logo-icon"></i>
              <h1>JobPortal</h1>
            </div>
            <p className="auth-subtitle">Welcome back. Please sign in to continue.</p>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '1.5rem', borderRadius: '8px' }}>
              <i className="fas fa-circle-exclamation" style={{ marginRight: '0.5rem' }}></i>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="minimal-input-wrapper">
                <i className="far fa-envelope"></i>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="minimal-input-wrapper">
                <i className="far fa-lock-alt"></i>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              type="submit"
              className="minimal-btn"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner-sm" style={{ borderTopColor: 'white' }}></span>
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <i className="fas fa-arrow-right-long" style={{ fontSize: '0.8rem' }}></i>
                </>
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              New here?{' '}
              <Link to="/register">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
