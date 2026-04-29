import { useState } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../services/axiosInstance';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axiosInstance.post('/auth/forgot-password', { email });
      setSubmitted(true);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <span className="logo-icon">💼</span>
            </div>
            <h1>Forgot Password</h1>
            <p className="auth-subtitle">
              {submitted
                ? "Check your email for a reset link."
                : "Enter your email to receive a password reset link."}
            </p>
          </div>

          {!submitted ? (
            <form className="auth-form" onSubmit={handleSubmit}>
              {error && (
                <div className="alert alert-danger">{error}</div>
              )}
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <div className="minimal-input-wrapper">
                  <i className="fas fa-envelope"></i>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="minimal-btn" disabled={loading}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          ) : (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <p style={{ color: '#10b981', fontWeight: 600, marginBottom: '1rem' }}>
                ✓ If an account exists with that email, a reset link has been sent.
              </p>
            </div>
          )}

          <div className="auth-footer">
            <Link to="/login">← Back to Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
