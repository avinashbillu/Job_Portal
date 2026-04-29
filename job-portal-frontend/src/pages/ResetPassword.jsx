import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axiosInstance from '../services/axiosInstance';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      await axiosInstance.post('/auth/reset-password', {
        token,
        newPassword,
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Reset failed. The link may be expired.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <h1>Invalid Link</h1>
              <p className="auth-subtitle">
                This password reset link is invalid or missing the token.
              </p>
            </div>
            <div className="auth-footer">
              <Link to="/forgot-password">Request a new reset link</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <span className="logo-icon">🔒</span>
            </div>
            <h1>Reset Password</h1>
            <p className="auth-subtitle">
              {submitted
                ? 'Your password has been reset.'
                : 'Enter your new password below.'}
            </p>
          </div>

          {!submitted ? (
            <form className="auth-form" onSubmit={handleSubmit}>
              {error && (
                <div className="alert alert-danger">{error}</div>
              )}
              <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <div className="minimal-input-wrapper">
                  <i className="fas fa-lock"></i>
                  <input
                    id="newPassword"
                    type="password"
                    placeholder="Min 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="minimal-input-wrapper">
                  <i className="fas fa-lock"></i>
                  <input
                    id="confirmPassword"
                    type="password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <button type="submit" className="minimal-btn" disabled={loading}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          ) : (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <p style={{ color: '#10b981', fontWeight: 600, marginBottom: '1rem' }}>
                ✓ Password updated successfully!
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
