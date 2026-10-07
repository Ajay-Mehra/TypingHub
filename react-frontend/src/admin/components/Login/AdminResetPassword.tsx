import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaLock } from 'react-icons/fa';
import './Login.css';

const ADMIN_LOGIN_PATH = '/admin-secret-9382xj';

/**
 * Target of the admin "reset your password" email
 * (backend utils/authUtils.js: `${origin}/admin/reset-password/${token}`).
 * Sets a new password through POST /api/admin/auth/reset-password/:token.
 */
const AdminResetPassword: React.FC = () => {
  const { token = '' } = useParams<{ token: string }>();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [done, setDone] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => { passwordRef.current?.focus(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (password.length < 8) {
      setErrorMessage('Use at least 8 characters for your password.');
      return;
    }
    if (password !== confirm) {
      setErrorMessage('The passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/auth/reset-password/${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
        credentials: 'include'
      });
      let data: any = {};
      try { data = await response.json(); } catch { /* non-JSON error page */ }
      if (response.ok && data.success) {
        setDone(true);
        setPassword('');
        setConfirm('');
      } else {
        setErrorMessage(data.message || data.error || 'This reset link is invalid or has expired. Request a new link from the sign-in page.');
      }
    } catch (error) {
      console.error('Reset password error:', error);
      setErrorMessage('Could not reach the server. Check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Reset Admin Password — TypingHub</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="referrer" content="no-referrer" />
      </Helmet>

      <div className="login-modal-overlay admin-reset-page">
        <section className="login-modal is-login" aria-labelledby="admin-reset-title">
          <div className="login-modal-header">
            <img src="/images/Main_LOGO.webp" alt="" className="al-logo" width={28} height={28} />
            <h2 id="admin-reset-title">Set a new password</h2>
          </div>

          {done ? (
            <div className="login-form alm-form">
              <div className="success-message" role="status">
                Your password has been updated. You can now sign in with your new password.
              </div>
              <Link to={ADMIN_LOGIN_PATH} className="submit-btn" style={{ textDecoration: 'none' }}>
                Go to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="login-form alm-form">
              <>
                <div className="al-field">
                  <FaLock className="al-field-icon" aria-hidden="true" />
                  <input
                    ref={passwordRef}
                    type={showPassword ? 'text' : 'password'}
                    id="new-password"
                    name="password"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setErrorMessage(''); }}
                    placeholder="New password"
                    aria-label="New password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="alm-reveal"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>

                <div className="al-field">
                  <FaLock className="al-field-icon" aria-hidden="true" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="confirm-password"
                    name="confirm"
                    value={confirm}
                    onChange={(e) => { setConfirm(e.target.value); setErrorMessage(''); }}
                    placeholder="Confirm new password"
                    aria-label="Confirm new password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>

                <p className="alm-note">Use at least 8 characters.</p>
              </>

              {errorMessage && <div className="error-message" role="alert">{errorMessage}</div>}

              <button type="submit" className="submit-btn" disabled={isLoading}>
                {isLoading ? 'Updating…' : 'Update password'}
              </button>
              <Link to={ADMIN_LOGIN_PATH} className="alm-link" style={{ textDecoration: 'none' }}>
                Back to sign in
              </Link>
            </form>
          )}
        </section>
      </div>
    </>
  );
};

export default AdminResetPassword;
