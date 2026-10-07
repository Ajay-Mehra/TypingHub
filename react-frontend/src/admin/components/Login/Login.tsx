import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaEnvelope, FaEye, FaEyeSlash, FaLock } from 'react-icons/fa';
import { useAuth } from '../../../contexts/AuthContext';
import { capsLockFrom, useDialogFocus } from '../../../hooks/useDialogFocus';
import './Login.css';

interface LoginProps {
  isOpen: boolean;
  onClose: () => void;
}

type View = 'login' | 'forgot';

/** Reads a JSON body if there is one; rate-limit and proxy errors may be plain text. */
const readJson = async (response: Response): Promise<any> => {
  try {
    return await response.json();
  } catch {
    return {};
  }
};

const failureMessage = (response: Response, data: any, fallback: string) => {
  if (response.status === 429) return data?.message || 'Too many attempts. Wait 15 minutes and try again.';
  return data?.message || fallback;
};

const Login: React.FC<LoginProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const [view, setView] = useState<View>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });
  const emailRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [capsOn, setCapsOn] = useState(false);
  useDialogFocus(dialogRef, isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  // The page behind stays put while the dialog is open.
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [isOpen]);

  // Start on the sign-in view each time, with the cursor in the email field.
  useEffect(() => {
    if (!isOpen) {
      setView('login');
      setErrorMessage('');
      setSuccessMessage('');
      setShowPassword(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) emailRef.current?.focus();
  }, [isOpen, view]);

  if (!isOpen) return null;

  const switchView = (next: View) => {
    setView(next);
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginData(prev => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage('');
  };

  const validateLoginForm = () => {
    if (!loginData.email.trim()) {
      setErrorMessage('Enter your email address.');
      return false;
    }
    if (!loginData.password) {
      setErrorMessage('Enter your password.');
      return false;
    }
    return true;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLoginForm()) return;

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
        credentials: 'include'
      });

      const data = await readJson(response);

      if (response.ok && data.success) {
        const { accessToken, user } = data;
        authLogin(accessToken, {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          departments: user.departments || []
        });
        onClose();
        navigate('/admin/dashboard');
      } else {
        setErrorMessage(failureMessage(response, data, 'Sign-in failed. Check your details and try again.'));
      }
    } catch (error) {
      console.error('Login error:', error);
      setErrorMessage('Could not reach the server. Check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // The server answers the same way whether or not the address is an admin,
  // so this never reveals which emails have accounts.
  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginData.email.trim()) {
      setErrorMessage('Enter the email address for your admin account.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await fetch('/api/admin/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginData.email.trim() }),
        credentials: 'include'
      });
      const data = await readJson(response);
      if (response.ok) {
        setSuccessMessage(data.message || 'If that address belongs to an administrator account, a password reset email has been sent.');
      } else {
        setErrorMessage(failureMessage(response, data, 'Could not send the reset email. Try again in a few minutes.'));
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      setErrorMessage('Could not reach the server. Check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const isForgot = view === 'forgot';

  return (
    <div className="login-modal-overlay" onClick={handleBackdropClick}>
      <div
        ref={dialogRef}
        className="login-modal is-login"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-login-title"
      >
        <div className="login-modal-header">
          <img src="/images/Main_LOGO.webp" alt="" className="al-logo" width={28} height={28} />
          <h2 id="admin-login-title">{isForgot ? 'Reset admin password' : 'Admin sign in'}</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close">&times;</button>
        </div>

        {isForgot ? (
          // Separate keys: without them React reuses the clicked "Forgot password?"
          // button as this form's submit button and the click submits it.
          <form key="forgot" onSubmit={handleForgotSubmit} className="login-form alm-form">
            <>
              <p className="alm-note alm-note--lead">
                Enter the email address for your admin account and we will send you a link to reset your password.
              </p>
              <div className="al-field">
                <FaEnvelope className="al-field-icon" aria-hidden="true" />
                <input
                  ref={emailRef}
                  type="email"
                  id="forgot-email"
                  name="email"
                  value={loginData.email}
                  onChange={handleInputChange}
                  placeholder="Admin email address"
                  aria-label="Admin email address"
                  autoComplete="username"
                  required
                />
              </div>
            </>

            {errorMessage && <div className="error-message" role="alert">{errorMessage}</div>}
            {successMessage && <div className="success-message" role="status">{successMessage}</div>}

            <button type="submit" className="submit-btn" disabled={isLoading}>
              {isLoading ? 'Sending…' : 'Send reset link'}
            </button>
            <button type="button" className="alm-link" onClick={() => switchView('login')}>
              Back to sign in
            </button>
          </form>
        ) : (
          <form key="login" onSubmit={handleLoginSubmit} className="login-form alm-form">
            <>
              <div className="al-field">
                <FaEnvelope className="al-field-icon" aria-hidden="true" />
                <input
                  ref={emailRef}
                  type="email"
                  id="email"
                  name="email"
                  value={loginData.email}
                  onChange={handleInputChange}
                  placeholder="Email address"
                  aria-label="Email address"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="al-field">
                <FaLock className="al-field-icon" aria-hidden="true" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={loginData.password}
                  onChange={handleInputChange}
                  placeholder="Password"
                  aria-label="Password"
                  autoComplete="current-password"
                  onKeyDown={(e) => setCapsOn(capsLockFrom(e))}
                  onKeyUp={(e) => setCapsOn(capsLockFrom(e))}
                  onBlur={() => setCapsOn(false)}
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

              {capsOn && <p className="caps-hint" role="status">Caps Lock is on</p>}

            </>

            {errorMessage && <div className="error-message" role="alert">{errorMessage}</div>}

            <button type="submit" className="submit-btn" disabled={isLoading}>
              {isLoading ? 'Signing in…' : 'Sign in'}
            </button>
            <button type="button" className="alm-link" onClick={() => switchView('forgot')}>
              Forgot password?
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
