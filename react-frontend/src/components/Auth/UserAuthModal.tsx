import React, { useState, useEffect } from 'react';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaUser, FaGoogle, FaPhone, FaArrowLeft, FaCheck, FaTimes } from 'react-icons/fa';
import './UserAuthModal.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/api';

interface UserAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  modalType?: 'login' | 'register';
  redirectOnSuccess?: boolean;
}

type AuthStep = 'login' | 'register' | 'forgot' | 'reset';

const API_BASE = '/api/auth';

const UserAuthModal: React.FC<UserAuthModalProps> = ({ isOpen, onClose, modalType = 'login', redirectOnSuccess = true }) => {
  const navigate = useNavigate();
  const { login } = useAuth();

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

  // Initialize and Render Official Google Button on Step Mount
  useEffect(() => {
    if (isOpen && (step === 'login' || step === 'register')) {
      const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || '393005060441-3853o2gk2f1es03g1mjd0a1prej1inu4.apps.googleusercontent.com';

      const renderGoogleBtn = () => {
        const google = (window as any).google;
        if (google) {
          google.accounts.id.initialize({
            client_id: googleClientId,
            callback: async (response: any) => {
              setIsLoading(true);
              setErrorMessage('');
              try {
                const jwtToken = response.credential;
                if (jwtToken) {
                  const res = await authService.googleLogin({ token: jwtToken });
                  if (res.success) {
                    // No success message: signing in is not an announcement,
                    // the app switching to the signed-in state is the feedback.
                    login(res.accessToken || res.token, res.user);
                    onClose();
                    if (redirectOnSuccess) navigate('/user/dashboard');
                  } else {
                    setErrorMessage(res.message || 'Google Sign-In failed');
                  }
                }
              } catch (e) {
                setErrorMessage('Google Sign-In verification failed.');
              } finally {
                setIsLoading(false);
              }
            }
          });

          const container = document.getElementById('google-btn-container');
          if (container) {
            google.accounts.id.renderButton(container, {
              theme: 'outline',
              size: 'large',
              width: container.clientWidth || 320,
              text: 'continue_with',
              shape: 'rectangular'
            });
          }
        }
      };

      const scheduleRender = () => setTimeout(renderGoogleBtn, 150);
      if ((window as any).google?.accounts?.id) {
        scheduleRender();
        return;
      }

      // Load the GSI client once. Without the id check a fresh <script> was
      // appended every time the modal opened before the previous one had
      // finished loading. If a previous load was blocked by CSP, replace it.
      const existing = document.getElementById('google-gsi-client') as HTMLScriptElement | null;
      if (existing) {
        if ((existing as any).dataset.loaded === '1') {
          scheduleRender();
        } else {
          existing.addEventListener('load', scheduleRender, { once: true });
        }
        return;
      }

      const script = document.createElement('script');
      script.id = 'google-gsi-client';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.onload = () => {
        script.dataset.loaded = '1';
        scheduleRender();
      };
      script.onerror = () => {
        console.error('Google Sign-In script blocked or failed to load.');
      };
      document.body.appendChild(script);
    }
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
    if (!loginData.email.trim()) return setErrorMessage('Email or Mobile is required'), false;
    if (!loginData.password) return setErrorMessage('Password is required'), false;
    return true;
  };

  const validateRegisterForm = () => {
    if (!registerData.name.trim()) return setErrorMessage('Name is required'), false;
    if (!registerData.username.trim()) return setErrorMessage('Email or Mobile is required'), false;
    
    const isEmail = registerData.username.includes('@');
    if (isEmail && !/^\S+@\S+\.\S+$/.test(registerData.username)) {
      return setErrorMessage('Invalid email format'), false;
    }
    if (!isEmail && !/^\d{10}$/.test(registerData.username)) {
      return setErrorMessage('Invalid mobile number (must be 10 digits)'), false;
    }

    if (!registerData.password) return setErrorMessage('Password is required'), false;
    if (registerData.password.length < 6) return setErrorMessage('Password must be at least 6 characters'), false;
    if (registerData.password !== registerData.confirmPassword) return setErrorMessage('Passwords do not match'), false;
    return true;
  };

  const validateResetPassword = () => {
    if (!newPassword) return setErrorMessage('Password is required'), false;
    if (newPassword.length < 6) return setErrorMessage('Password must be at least 6 characters'), false;
    if (newPassword !== confirmNewPassword) return setErrorMessage('Passwords do not match'), false;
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
        
        const isValid = passVal.length >= 6;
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
      const data = await res.json();
      if (res.ok && data.success) {
        // Set auth state first, then close — closing first left one frame
        // with the modal gone and the app still logged out.
        login(data.accessToken || data.token || '', data.user);
        onClose();
        if (redirectOnSuccess) navigate('/user/dashboard');
      } else {
        setErrorMessage(data.message || data.error || 'Login failed');
      }
    } catch (err) {
      setErrorMessage('Network error');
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
      const data = await res.json();
      if (res.ok && data.success) {
        login(data.accessToken || data.token || '', data.user);
        onClose();
        if (redirectOnSuccess) navigate('/user/dashboard');
      } else {
        setErrorMessage(data.message || data.error || 'Registration failed');
      }
    } catch (err) {
      setErrorMessage('Network error');
    } finally {
      setIsLoading(false);
    }
  };

  // --- Forgot password flows ---
  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget.trim()) return setErrorMessage('Enter your email or mobile'), false;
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
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMessage('OTP sent! Check your email.');
        setSentOtpTo(resetTarget);
        setForgotStep('otp');
      } else {
        setErrorMessage(data.message || 'Failed to send OTP');
      }
    } catch (err) {
      setErrorMessage('Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotOtp || forgotOtp.length !== 6) return setErrorMessage('Enter the 6-digit OTP'), false;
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
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMessage('OTP verified! Set your new password.');
        setForgotStep('reset');
      } else {
        setErrorMessage(data.message || 'Invalid OTP');
      }
    } catch (err) {
      setErrorMessage('Network error');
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
      const data = await res.json();
      if (res.ok && data.success) {
        // This endpoint does not return a session, so the user has to sign in
        // with the new password. The old copy claimed it was logging them in.
        setSuccessMessage('Password updated. Sign in with your new password.');
        setTimeout(() => {
          setStep('login');
        }, 1200);
      } else {
        setErrorMessage(data.message || 'Failed to reset password');
      }
    } catch (err) {
      setErrorMessage('Network error');
    } finally {
      setIsLoading(false);
    }
  };

  // --- Renders ---
  const renderLogin = () => (
    <form onSubmit={handleLoginSubmit} className="auth-form">
      <div id="google-btn-container" style={{ width: '100%', minHeight: '40px', display: 'flex', justifyContent: 'center', marginBottom: '2px' }}></div>

      <div className="auth-divider">
        <span>OR</span>
      </div>

      <div className="input-group">
        <FaEnvelope className="field-inner-icon" />
        <input
          type="text"
          id="login-email"
          name="email"
          placeholder="Email or Mobile Number"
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
          required
        />
        <span className="toggle-password" onClick={() => setShowPassword((prev) => !prev)}>
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>

      <div className="forgot-row">
        <button type="button" className="forgot-btn" onClick={() => setStep('forgot')}>Forgot password?</button>
      </div>

      {errorMessage && <div className="error-message">{errorMessage}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      <button className="submit-btn" type="submit" disabled={isLoading}>
        {isLoading ? 'Please wait...' : 'Login'}
      </button>
    </form>
  );

  const renderRegister = () => (
    <form onSubmit={handleRegisterSubmit} className="auth-form">
      <div id="google-btn-container" style={{ width: '100%', minHeight: '40px', display: 'flex', justifyContent: 'center', marginBottom: '2px' }}></div>

      <div className="auth-divider">
        <span>OR</span>
      </div>

      <div className="input-group">
        <FaUser className="field-inner-icon" />
        <input
          type="text"
          id="register-name"
          name="name"
          placeholder="Full Name"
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
          placeholder="Email or Mobile Number"
          value={registerData.username}
          onChange={handleInputChange}
          autoComplete="email"
          required
        />
      </div>

      <div className={`input-group ${passwordValidation.isValid && registerData.password.length >= 6 ? 'valid' : ''}`}>
        <FaLock className={`field-inner-icon ${passwordValidation.isValid && registerData.password.length >= 6 ? 'valid' : ''}`} />
        <input
          type={showPassword ? 'text' : 'password'}
          id="register-password"
          name="password"
          placeholder="Password (Min 6 chars)"
          value={registerData.password}
          onChange={handleInputChange}
          autoComplete="new-password"
          required
        />
        <span className={`toggle-password ${passwordValidation.isValid && registerData.password.length >= 6 ? 'valid' : ''}`} onClick={() => setShowPassword((prev) => !prev)}>
          {passwordValidation.isValid && registerData.password.length >= 6 ? <FaCheck /> : showPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>

      <div className={`input-group ${passwordValidation.isMatched && passwordValidation.showValidation ? 'valid' : ''} ${passwordValidation.showValidation && !passwordValidation.isMatched ? 'invalid' : ''}`}>
        <FaLock className={`field-inner-icon ${passwordValidation.isMatched && passwordValidation.showValidation ? 'valid' : ''} ${passwordValidation.showValidation && !passwordValidation.isMatched ? 'invalid' : ''}`} />
        <input
          type={showConfirmPassword ? 'text' : 'password'}
          id="register-confirm"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={registerData.confirmPassword}
          onChange={handleInputChange}
          autoComplete="new-password"
          required
        />
        <span className={`toggle-password ${passwordValidation.isMatched && passwordValidation.showValidation ? 'valid' : ''} ${passwordValidation.showValidation && !passwordValidation.isMatched ? 'invalid' : ''}`} onClick={() => setShowConfirmPassword((prev) => !prev)}>
          {passwordValidation.isMatched && passwordValidation.showValidation ? <FaCheck /> : passwordValidation.showValidation && !passwordValidation.isMatched ? <FaTimes /> : showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>

      {errorMessage && <div className="error-message">{errorMessage}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      <button className="submit-btn" type="submit" disabled={isLoading}>
        {isLoading ? 'Creating account...' : 'Register'}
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
              placeholder="Email or Mobile Number"
              value={resetTarget}
              onChange={e => setResetTarget(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
          {errorMessage && <div className="error-message">{errorMessage}</div>}
          {successMessage && <div className="success-message">{successMessage}</div>}
          <button className="submit-btn" type="submit" disabled={isLoading}>
            {isLoading ? 'Sending OTP...' : 'Send OTP'}
          </button>
          <div className="forgot-row" style={{ justifyContent: 'center', marginTop: '6px' }}>
            <button className="forgot-btn" type="button" onClick={() => setStep('login')}>← Back to Login</button>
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
              placeholder="Enter 6-digit OTP"
              value={forgotOtp}
              onChange={e => setForgotOtp(e.target.value)}
              maxLength={6}
              required
            />
          </div>
          {errorMessage && <div className="error-message">{errorMessage}</div>}
          {successMessage && <div className="success-message">{successMessage}</div>}
          <button className="submit-btn" type="submit" disabled={isLoading}>
            {isLoading ? 'Verifying...' : 'Verify OTP'}
          </button>
          <div className="forgot-row" style={{ justifyContent: 'center', marginTop: '6px' }}>
            <button className="forgot-btn" type="button" onClick={() => { setForgotStep('input'); setForgotOtp(''); }}>← Back</button>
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
              placeholder="New Password (Min 6 chars)"
              value={newPassword}
              onChange={e => { setNewPassword(e.target.value); setErrorMessage(''); }}
              autoComplete="new-password"
              required
            />
            <span className="toggle-password" onClick={() => setShowPassword((prev) => !prev)}>
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
          <div className="input-group">
            <FaLock className="field-inner-icon" />
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmNewPassword"
              placeholder="Confirm New Password"
              value={confirmNewPassword}
              onChange={e => { setConfirmNewPassword(e.target.value); setErrorMessage(''); }}
              autoComplete="new-password"
              required
            />
            <span className="toggle-password" onClick={() => setShowConfirmPassword((prev) => !prev)}>
              {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
          {errorMessage && <div className="error-message">{errorMessage}</div>}
          {successMessage && <div className="success-message">{successMessage}</div>}
          <button className="submit-btn" type="submit" disabled={isLoading}>
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      );
    }
    return null;
  };

  const getModalTitle = () => {
    if (step === 'login') return 'User Login';
    if (step === 'register') return 'User Registration';
    if (step === 'forgot') return 'Forgot Password';
    if (step === 'reset') return 'Reset Password';
    return '';
  };

  return (
    <div
      className="user-auth-modal-backdrop glass-bg"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="user-auth-modal modern-auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-auth-modal-title"
      >
        <div className="modal-header-bar">
          <span className="modal-title" id="user-auth-modal-title">{getModalTitle()}</span>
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
              Login
            </button>
            <button 
              className={`toggle-tab-btn ${step === 'register' ? 'active' : ''}`}
              onClick={() => { setStep('register'); setErrorMessage(''); setSuccessMessage(''); }}
              type="button"
            >
              Register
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