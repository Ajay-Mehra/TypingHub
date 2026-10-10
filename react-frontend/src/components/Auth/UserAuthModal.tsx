import React, { useState, useEffect, useRef } from 'react';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaUser, FaGoogle, FaPhone, FaArrowLeft, FaCheck, FaTimes } from 'react-icons/fa';
import './UserAuthModal.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/api';
import { getGoogleGsi, loadGoogleGsi } from '../../utils/googleGsi';
import { capsLockFrom, useDialogFocus } from '../../hooks/useDialogFocus';
import { trackEvent } from '../../utils/analytics';

interface UserAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  modalType?: 'login' | 'register';
  redirectOnSuccess?: boolean;
}

type AuthStep = 'login' | 'register' | 'forgot' | 'reset';

const API_BASE = '/api/auth';
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '393005060441-3853o2gk2f1es03g1mjd0a1prej1inu4.apps.googleusercontent.com';

/** Rate-limit and proxy errors can be HTML; never let them read as "network error". */
const readJson = async (res: Response): Promise<any> => {
  try {
    return await res.json();
  } catch {
    return res.status === 429 ? { message: 'Too many attempts. Wait a few minutes and try again.' } : {};
  }
};

const NETWORK_ERROR = 'Could not reach the server. Check your connection and try again.';

const UserAuthModal: React.FC<UserAuthModalProps> = ({ isOpen, onClose, modalType = 'login', redirectOnSuccess = true }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [capsOn, setCapsOn] = useState(false);
  useDialogFocus(dialogRef, isOpen);
  const loginRef = useRef(login);
  const onCloseRef = useRef(onClose);
  const navigateRef = useRef(navigate);
  const redirectOnSuccessRef = useRef(redirectOnSuccess);
  loginRef.current = login;
  onCloseRef.current = onClose;
  navigateRef.current = navigate;
  redirectOnSuccessRef.current = redirectOnSuccess;

  // Step state
  const [step, setStep] = useState<AuthStep>('login');
  
  // Form states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const [passwordValidation, setPasswordValidation] = useState({
    isValid: false,
    isMatched: false,
    showValidation: false
  });

  // Form input data
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', username: '', password: '', confirmPassword: '' });
  
  // Forgot/Reset flow
  const [resetTarget, setResetTarget] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState<'input' | 'otp' | 'reset'>('input');
  const [forgotOtp, setForgotOtp] = useState('');
  const [sentOtpTo, setSentOtpTo] = useState('');

  // Modal open/close: prevent background scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Reset state on open
  useEffect(() => {
    if (isOpen) {
      setStep(modalType);
      setErrorMessage('');
      setSuccessMessage('');
      setIsLoading(false);
      setLoginData({ email: '', password: '' });
      setRegisterData({ name: '', username: '', password: '', confirmPassword: '' });
      setResetTarget('');
      setNewPassword('');
      setConfirmNewPassword('');
    }
  }, [isOpen, modalType]);

  // Sync reset fields when forgot step opens
  useEffect(() => {
    if (isOpen && step === 'forgot') {
      setForgotStep('input');
      setForgotOtp('');
      setSentOtpTo(loginData.email || registerData.username || '');
      setResetTarget(loginData.email || registerData.username || '');
      setErrorMessage('');
      setSuccessMessage('');
    }
  }, [isOpen, step]);

  // Official GSI button: Sign in on Login, Sign up on Register. Script is
  // warmed on app idle so this should paint as soon as the modal lays out.
  useEffect(() => {
    if (!isOpen || (step !== 'login' && step !== 'register')) return;
    let cancelled = false;

    const renderGoogleBtn = () => {
      if (cancelled) return;
      const gsi = getGoogleGsi();
      const container = googleBtnRef.current;
      if (!gsi || !container) return;

      const width = Math.max(Math.floor(container.getBoundingClientRect().width), 240);
      gsi.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response: { credential?: string }) => {
          setIsLoading(true);
          setErrorMessage('');
          try {
            const jwtToken = response.credential;
            if (jwtToken) {
              const res = await authService.googleLogin({ token: jwtToken });
              if (res.success) {
                loginRef.current(res.accessToken || res.token, res.user);
                trackEvent('login_success', { method: 'google' });
                onCloseRef.current();
                if (redirectOnSuccessRef.current) navigateRef.current('/user/dashboard');
              } else {
                setErrorMessage(res.message || 'Google sign-in failed. Please try again.');
              }
            }
          } catch (e) {
            setErrorMessage('We could not verify your Google account. Please try again.');
          } finally {
            setIsLoading(false);
          }
        }
      });

      container.replaceChildren();
      gsi.renderButton(container, {
        theme: 'outline',
        size: 'large',
        width,
        text: step === 'register' ? 'signup_with' : 'signin_with',
        shape: 'rectangular'
      });
    };

    loadGoogleGsi({ urgent: true })
      .then(() => {
        if (cancelled) return;
        requestAnimationFrame(() => requestAnimationFrame(renderGoogleBtn));
      })
      .catch(() => {
        if (!cancelled) {
          console.error('Google Sign-In script blocked or failed to load.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, step]);

  // Escape closes the modal, like every other dialog on the site
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // --- Validation helpers ---
  const validateLoginForm = () => {
    if (!loginData.email.trim()) return setErrorMessage('Enter your email or mobile number.'), false;
    if (!loginData.password) return setErrorMessage('Enter a password.'), false;
    return true;
  };

  const validateRegisterForm = () => {
    if (!registerData.name.trim()) return setErrorMessage('Enter your full name.'), false;
    if (!registerData.username.trim()) return setErrorMessage('Enter your email or mobile number.'), false;
    
    const isEmail = registerData.username.includes('@');
    if (isEmail && !/^\S+@\S+\.\S+$/.test(registerData.username)) {
      return setErrorMessage('Enter a valid email address.'), false;
    }
    if (!isEmail && !/^\d{10}$/.test(registerData.username)) {
      return setErrorMessage('Enter a valid 10-digit mobile number.'), false;
    }

    if (!registerData.password) return setErrorMessage('Enter a password.'), false;
    if (registerData.password.length < 8) return setErrorMessage('Use at least 8 characters for your password.'), false;
    if (registerData.password !== registerData.confirmPassword) return setErrorMessage('The passwords do not match.'), false;
    return true;
  };

  const validateResetPassword = () => {
    if (!newPassword) return setErrorMessage('Enter a password.'), false;
    if (newPassword.length < 8) return setErrorMessage('Use at least 8 characters for your password.'), false;
    if (newPassword !== confirmNewPassword) return setErrorMessage('The passwords do not match.'), false;
    return true;
  };

  // --- Handlers ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setErrorMessage('');
    setSuccessMessage('');
    if (step === 'login') setLoginData(prev => ({ ...prev, [name]: value }));
    if (step === 'register') {
      setRegisterData(prev => ({ ...prev, [name]: value }));
      
      // Password validation logic
      if (name === 'password' || name === 'confirmPassword') {
        const passVal = name === 'password' ? value : registerData.password;
        const confirmVal = name === 'confirmPassword' ? value : registerData.confirmPassword;
        
        const isValid = passVal.length >= 8;
        const isMatched = passVal.length > 0 && passVal === confirmVal;
        const showValidation = passVal.length > 0 && confirmVal.length > 0;
        
        setPasswordValidation({
          isValid,
          isMatched,
          showValidation
        });
      }
    }
    if (step === 'forgot' && forgotStep === 'reset') {
      if (name === 'newPassword') setNewPassword(value);
      if (name === 'confirmNewPassword') setConfirmNewPassword(value);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLoginForm()) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginData.email.includes('@') ? loginData.email : undefined,
          mobile: !loginData.email.includes('@') ? loginData.email : undefined,
          password: loginData.password
        }),
        credentials: 'include'
      });
      const data = await readJson(res);
      if (res.ok && data.success) {
        // Set auth state first, then close — closing first left one frame
        // with the modal gone and the app still logged out.
        login(data.accessToken || data.token || '', data.user);
        trackEvent('login_success', { method: 'password' });
        onClose();
        if (redirectOnSuccess) navigate('/user/dashboard');
      } else {
        setErrorMessage(data.message || data.error || 'Sign-in failed. Check your details and try again.');
      }
    } catch (err) {
      setErrorMessage(NETWORK_ERROR);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateRegisterForm()) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const isEmail = registerData.username.includes('@');
      const res = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: registerData.name,
          email: isEmail ? registerData.username : undefined,
          mobile: !isEmail ? registerData.username : undefined,
          password: registerData.password
        }),
        credentials: 'include'
      });
      const data = await readJson(res);
      if (res.ok && data.success) {
        login(data.accessToken || data.token || '', data.user);
        trackEvent('login_success', { method: 'signup' });
        onClose();
        if (redirectOnSuccess) navigate('/user/dashboard');
      } else {
        setErrorMessage(data.message || data.error || 'We could not create your account. Please try again.');
      }
    } catch (err) {
      setErrorMessage(NETWORK_ERROR);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Forgot password flows ---
  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget.trim()) return setErrorMessage('Enter your email or mobile number.'), false;
    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const isEmail = resetTarget.includes('@');
      const res = await fetch(`${API_BASE}/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: isEmail ? resetTarget : undefined,
          mobile: !isEmail ? resetTarget : undefined
        })
      });
      const data = await readJson(res);
      if (res.ok && data.success) {
        // The server emails the code to the account's registered email (there
        // is no SMS sender), so show its wording rather than guessing.
        setSuccessMessage(data.message || 'If an account exists for those details, a code has been sent to its registered email.');
        setSentOtpTo(resetTarget);
        setForgotStep('otp');
      } else {
        setErrorMessage(data.message || 'We could not send the code. Please try again.');
      }
    } catch (err) {
      setErrorMessage(NETWORK_ERROR);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotOtp || forgotOtp.length !== 6) return setErrorMessage('Enter the 6-digit code from your email.'), false;
    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const isEmail = sentOtpTo.includes('@');
      const res = await fetch(`${API_BASE}/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: isEmail ? sentOtpTo : undefined,
          mobile: !isEmail ? sentOtpTo : undefined,
          otp: forgotOtp
        })
      });
      const data = await readJson(res);
      if (res.ok && data.success) {
        setSuccessMessage('Code verified. Choose a new password.');
        setForgotStep('reset');
      } else {
        setErrorMessage(data.message || 'That code is incorrect or has expired.');
      }
    } catch (err) {
      setErrorMessage(NETWORK_ERROR);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateResetPassword()) return;
    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const isEmail = sentOtpTo.includes('@');
      const res = await fetch(`${API_BASE}/reset-password-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: isEmail ? sentOtpTo : undefined,
          mobile: !isEmail ? sentOtpTo : undefined,
          otp: forgotOtp,
          newPassword
        })
      });
      const data = await readJson(res);
      if (res.ok && data.success) {
        // This endpoint does not return a session, so the user has to sign in
        // with the new password. The old copy claimed it was logging them in.
        setSuccessMessage('Your password has been updated. Sign in with your new password.');
        setTimeout(() => {
          setStep('login');
        }, 1200);
      } else {
        setErrorMessage(data.message || 'We could not update your password. Please try again.');
      }
    } catch (err) {
      setErrorMessage(NETWORK_ERROR);
    } finally {
      setIsLoading(false);
    }
  };

  const googleButtonLabel = step === 'register' ? 'Sign up with Google' : 'Sign in with Google';

  const renderGoogleSlot = () => (
    <div
      className="google-btn-container"
      ref={googleBtnRef}
    >
      <div className="google-auth-btn google-auth-btn--pending" aria-hidden="true">
        <FaGoogle />
        <span>{googleButtonLabel}</span>
      </div>
    </div>
  );

  // --- Renders ---
  const renderLogin = () => (
    <form onSubmit={handleLoginSubmit} className="auth-form">
      {renderGoogleSlot()}

      <div className="auth-divider">
        <span>or</span>
      </div>

      <div className="input-group">
        <FaEnvelope className="field-inner-icon" />
        <input
          type="text"
          id="login-email"
          name="email"
          placeholder="Email or mobile number"
          value={loginData.email}
          onChange={handleInputChange}
          autoComplete="email"
          required
        />
      </div>

      <div className="input-group">
        <FaLock className="field-inner-icon" />
        <input
          type={showPassword ? 'text' : 'password'}
          id="login-password"
          name="password"
          placeholder="Password"
          value={loginData.password}
          onChange={handleInputChange}
          autoComplete="current-password"
          onKeyDown={e => setCapsOn(capsLockFrom(e))}
          onKeyUp={e => setCapsOn(capsLockFrom(e))}
          onBlur={() => setCapsOn(false)}
          required
        />
        <button type="button" className="toggle-password" onClick={() => setShowPassword((prev) => !prev)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>

      {capsOn && <p className="caps-hint" role="status">Caps Lock is on</p>}
      <div className="forgot-row">
        <button type="button" className="forgot-btn" onClick={() => setStep('forgot')}>Forgot password?</button>
      </div>

      {errorMessage && <div className="error-message" role="alert">{errorMessage}</div>}
      {successMessage && <div className="success-message" role="status">{successMessage}</div>}

      <button className="submit-btn" type="submit" disabled={isLoading}>
        {isLoading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );

  const renderRegister = () => (
    <form onSubmit={handleRegisterSubmit} className="auth-form">
      {renderGoogleSlot()}

      <div className="auth-divider">
        <span>or</span>
      </div>

      <div className="input-group">
        <FaUser className="field-inner-icon" />
        <input
          type="text"
          id="register-name"
          name="name"
          placeholder="Full name"
          value={registerData.name}
          onChange={e => setRegisterData(prev => ({ ...prev, name: e.target.value }))}
          autoComplete="name"
          required
        />
      </div>

      <div className="input-group">
        <FaEnvelope className="field-inner-icon" />
        <input
          type="text"
          id="register-username"
          name="username"
          placeholder="Email or mobile number"
          value={registerData.username}
          onChange={handleInputChange}
          autoComplete="email"
          required
        />
      </div>

      <div className={`input-group ${passwordValidation.isValid && registerData.password.length >= 8 ? 'valid' : ''}`}>
        <FaLock className={`field-inner-icon ${passwordValidation.isValid && registerData.password.length >= 8 ? 'valid' : ''}`} />
        <input
          type={showPassword ? 'text' : 'password'}
          id="register-password"
          name="password"
          placeholder="Password (8+ characters)"
          value={registerData.password}
          onChange={handleInputChange}
          autoComplete="new-password"
          onKeyDown={e => setCapsOn(capsLockFrom(e))}
          onKeyUp={e => setCapsOn(capsLockFrom(e))}
          onBlur={() => setCapsOn(false)}
          required
        />
        <button type="button" className={`toggle-password ${passwordValidation.isValid && registerData.password.length >= 8 ? 'valid' : ''}`} onClick={() => setShowPassword((prev) => !prev)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
          {passwordValidation.isValid && registerData.password.length >= 8 ? <FaCheck /> : showPassword ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>

      <div className={`input-group ${passwordValidation.isMatched && passwordValidation.showValidation ? 'valid' : ''} ${passwordValidation.showValidation && !passwordValidation.isMatched ? 'invalid' : ''}`}>
        <FaLock className={`field-inner-icon ${passwordValidation.isMatched && passwordValidation.showValidation ? 'valid' : ''} ${passwordValidation.showValidation && !passwordValidation.isMatched ? 'invalid' : ''}`} />
        <input
          type={showConfirmPassword ? 'text' : 'password'}
          id="register-confirm"
          name="confirmPassword"
          placeholder="Confirm password"
          value={registerData.confirmPassword}
          onChange={handleInputChange}
          autoComplete="new-password"
          required
        />
        <button type="button" className={`toggle-password ${passwordValidation.isMatched && passwordValidation.showValidation ? 'valid' : ''} ${passwordValidation.showValidation && !passwordValidation.isMatched ? 'invalid' : ''}`} onClick={() => setShowConfirmPassword((prev) => !prev)} aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}>
          {passwordValidation.isMatched && passwordValidation.showValidation ? <FaCheck /> : passwordValidation.showValidation && !passwordValidation.isMatched ? <FaTimes /> : showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>

      {capsOn && <p className="caps-hint" role="status">Caps Lock is on</p>}
      {errorMessage && <div className="error-message" role="alert">{errorMessage}</div>}
      {successMessage && <div className="success-message" role="status">{successMessage}</div>}

      <button className="submit-btn" type="submit" disabled={isLoading}>
        {isLoading ? 'Creating account…' : 'Create account'}
      </button>
    </form>
  );

  const renderForgot = () => {
    if (forgotStep === 'input') {
      return (
        <form onSubmit={handleForgotSubmit} className="auth-form">
          <div className="input-group">
            <FaEnvelope className="field-inner-icon" />
            <input
              type="text"
              name="resetTarget"
              placeholder="Email or mobile number"
              value={resetTarget}
              onChange={e => setResetTarget(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
          {errorMessage && <div className="error-message" role="alert">{errorMessage}</div>}
          {successMessage && <div className="success-message" role="status">{successMessage}</div>}
          <button className="submit-btn" type="submit" disabled={isLoading}>
            {isLoading ? 'Sending…' : 'Send reset code'}
          </button>
          <div className="forgot-row forgot-row--center">
            <button className="forgot-btn" type="button" onClick={() => setStep('login')}>Back to sign in</button>
          </div>
        </form>
      );
    }
    if (forgotStep === 'otp') {
      return (
        <form onSubmit={handleOtpVerify} className="auth-form">
          <div className="input-group">
            <FaLock className="field-inner-icon" />
            <input
              type="text"
              name="forgotOtp"
              placeholder="6-digit code"
              value={forgotOtp}
              onChange={e => setForgotOtp(e.target.value)}
              maxLength={6}
              required
            />
          </div>
          {errorMessage && <div className="error-message" role="alert">{errorMessage}</div>}
          {successMessage && <div className="success-message" role="status">{successMessage}</div>}
          <button className="submit-btn" type="submit" disabled={isLoading}>
            {isLoading ? 'Verifying…' : 'Verify code'}
          </button>
          <div className="forgot-row forgot-row--center">
            <button className="forgot-btn" type="button" onClick={() => { setForgotStep('input'); setForgotOtp(''); }}>Back</button>
          </div>
        </form>
      );
    }
    if (forgotStep === 'reset') {
      return (
        <form onSubmit={handleResetPasswordSubmit} className="auth-form">
          <div className="input-group">
            <FaLock className="field-inner-icon" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="newPassword"
              placeholder="New password (8+ characters)"
              value={newPassword}
              onChange={e => { setNewPassword(e.target.value); setErrorMessage(''); }}
              autoComplete="new-password"
              required
            />
            <button type="button" className="toggle-password" onClick={() => setShowPassword((prev) => !prev)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          <div className="input-group">
            <FaLock className="field-inner-icon" />
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmNewPassword"
              placeholder="Confirm new password"
              value={confirmNewPassword}
              onChange={e => { setConfirmNewPassword(e.target.value); setErrorMessage(''); }}
              autoComplete="new-password"
              required
            />
            <button type="button" className="toggle-password" onClick={() => setShowConfirmPassword((prev) => !prev)} aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}>
              {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          {errorMessage && <div className="error-message" role="alert">{errorMessage}</div>}
          {successMessage && <div className="success-message" role="status">{successMessage}</div>}
          <button className="submit-btn" type="submit" disabled={isLoading}>
            {isLoading ? 'Updating…' : 'Update password'}
          </button>
        </form>
      );
    }
    return null;
  };

  const getModalTitle = () => {
    if (step === 'login') return 'Sign in to TypingHub';
    if (step === 'register') return 'Create your account';
    if (step === 'forgot') return 'Reset your password';
    if (step === 'reset') return 'Reset your password';
    return '';
  };

  return (
    <div
      className="user-auth-modal-backdrop glass-bg"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={dialogRef}
        className="user-auth-modal modern-auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-auth-modal-title"
      >
        <div className="modal-header-bar">
          <img src="/images/Main_LOGO.webp" alt="" className="ua-logo" width={28} height={28} />
          <div className="ua-heading">
            <h2 className="modal-title" id="user-auth-modal-title">{getModalTitle()}</h2>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close">&times;</button>
        </div>

        {/* Mode toggle tabs for login/register */}
        {(step === 'login' || step === 'register') && (
          <div className="mode-toggle">
            <button 
              className={`toggle-tab-btn ${step === 'login' ? 'active' : ''}`}
              onClick={() => { setStep('login'); setErrorMessage(''); setSuccessMessage(''); }}
              type="button"
            >
              Sign in
            </button>
            <button 
              className={`toggle-tab-btn ${step === 'register' ? 'active' : ''}`}
              onClick={() => { setStep('register'); setErrorMessage(''); setSuccessMessage(''); }}
              type="button"
            >
              Create account
            </button>
          </div>
        )}
        
        {step === 'login' && renderLogin()}
        {step === 'register' && renderRegister()}
        {step === 'forgot' && renderForgot()}
        {step === 'reset' && renderForgot()}
      </div>
    </div>
  );
};

export default UserAuthModal;