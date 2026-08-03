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

type AuthStep = 'login' | 'register' | 'mobile' | 'otp' | 'forgot' | 'reset' | 'device_limit';

const API_BASE = '/api/auth';

const UserAuthModal: React.FC<UserAuthModalProps> = ({ isOpen, onClose, modalType = 'login', redirectOnSuccess = true }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  // Step state
  const [step, setStep] = useState<AuthStep>(modalType);
  const [activeDevices, setActiveDevices] = useState<any[]>([]);
  const [googlePendingData, setGooglePendingData] = useState<any | null>(null);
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
  // Login/Register
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', username: '', password: '', confirmPassword: '' });
  // Forgot/Reset
  const [resetTarget, setResetTarget] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  // Add new state for forgot password OTP flow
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
      setResetTarget(''); setResetToken('');
      setNewPassword(''); setConfirmNewPassword('');
    }
  }, [isOpen, modalType]);

  // Reset forgot password flow on modal open or when switching to forgot
  useEffect(() => {
    if (isOpen && step === 'forgot') {
      setForgotStep('input');
      setForgotOtp('');
      setSentOtpTo('');
      setErrorMessage('');
      setSuccessMessage('');
    }
  }, [isOpen, step]);

  // Initialize official Google Sign-In Button on mount/open
  useEffect(() => {
    if (!isOpen) return;

    const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || '393005060441-3853o2gk2f1es03g1mjd0a1prej1inu4.apps.googleusercontent.com';

    const initializeGoogleSignIn = () => {
      const google = (window as any).google;
      if (google) {
        google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (response: any) => {
            try {
              setIsLoading(true);
              setErrorMessage('');
              const jwtToken = response.credential;
              if (jwtToken) {
                const base64Url = jwtToken.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
                const payload = JSON.parse(jsonPayload);
                
                const nameToPass = payload.name || payload.email.split('@')[0];
                const reqPayload = { email: payload.email, name: nameToPass };
                setGooglePendingData(reqPayload);
                const res = await authService.googleLogin(reqPayload);
                if (res.success) {
                  setSuccessMessage('🎉 Google Sign-In successful!');
                  login(res.accessToken || res.token, res.user);
                  onClose();
                  if (redirectOnSuccess) navigate('/user/dashboard');
                } else if (res.code === 'DEVICE_LIMIT_REACHED') {
                  setActiveDevices(res.devices || []);
                  setStep('device_limit');
                } else {
                  setErrorMessage(res.message || 'Google Sign-In failed');
                }
              }
            } catch (err) {
              setErrorMessage('Google Sign-In failed. Please try again.');
            } finally {
              setIsLoading(false);
            }
          }
        });

        // Render official buttons into our placeholder containers if not already rendered
        setTimeout(() => {
          const loginBtn = document.getElementById('google-signin-btn-login');
          if (loginBtn && loginBtn.children.length === 0) {
            google.accounts.id.renderButton(loginBtn, {
              theme: 'outline',
              size: 'large',
              width: 344,
              text: 'continue_with',
              logo_alignment: 'center'
            });
          }
          const registerBtn = document.getElementById('google-signin-btn-register');
          if (registerBtn && registerBtn.children.length === 0) {
            google.accounts.id.renderButton(registerBtn, {
              theme: 'outline',
              size: 'large',
              width: 344,
              text: 'signup_with',
              logo_alignment: 'center'
            });
          }
        }, 150);
      }
    };

    if ((window as any).google?.accounts?.id) {
      initializeGoogleSignIn();
    } else {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.onload = initializeGoogleSignIn;
      document.body.appendChild(script);
    }
  }, [isOpen, step, login, navigate, onClose, redirectOnSuccess]);

  if (!isOpen) return null;

  // --- Validation helpers ---
  const validateLoginForm = () => {
    if (!loginData.email.trim()) return setErrorMessage('Email or mobile is required'), false;
    if (!loginData.password) return setErrorMessage('Password is required'), false;
    return true;
  };
  const validateRegisterForm = () => {
    if (!registerData.name.trim()) return setErrorMessage('Name is required'), false;
    if (!registerData.username.trim()) return setErrorMessage('Email or mobile is required'), false;
    if (registerData.username.includes('@') && !/^\S+@\S+\.\S+$/.test(registerData.username)) return setErrorMessage('Invalid email format'), false;
    if (!registerData.username.includes('@') && !/^\d{10}$/.test(registerData.username)) return setErrorMessage('Invalid mobile number'), false;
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
        const newPassword = name === 'password' ? value : registerData.password;
        const confirmPassword = name === 'confirmPassword' ? value : registerData.confirmPassword;
        
        const isValid = newPassword.length >= 6;
        const isMatched = newPassword.length > 0 && newPassword === confirmPassword;
        const showValidation = newPassword.length > 0 && confirmPassword.length > 0;
        
        setPasswordValidation({
          isValid,
          isMatched,
          showValidation
        });
      }
    }
    if (step === 'forgot') {
      if (forgotStep === 'input') setResetTarget(value);
      if (forgotStep === 'reset') {
        if (name === 'newPassword') setNewPassword(value);
        if (name === 'confirmNewPassword') setConfirmNewPassword(value);
      }
    }
    if (step === 'reset') {
      if (name === 'newPassword') setNewPassword(value);
      if (name === 'confirmNewPassword') setConfirmNewPassword(value);
    }
    if (name === 'newPassword') setNewPassword(value);
    if (name === 'confirmNewPassword') setConfirmNewPassword(value);
  };

  // --- Auth flows (real API) ---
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
        console.log('UserAuthModal: Login successful, user data:', data.user);
        setSuccessMessage('Login successful!');
        setSuccessMessage('');
        onClose();
        // Call AuthContext login function to set user state
        login(data.accessToken || data.token || '', data.user);
        if (redirectOnSuccess) {
          navigate('/user/dashboard');
        }
      } else if (data.code === 'DEVICE_LIMIT_REACHED') {
        setActiveDevices(data.devices || []);
        setStep('device_limit');
      } else {
        console.log('UserAuthModal: Login failed:', data.message || data.error);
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
        console.log('UserAuthModal: Registration successful, User data:', data.user);
        setSuccessMessage('Registration successful! You can now log in.');
        setSuccessMessage('');
        onClose();
        // Call AuthContext login function to set user state
        login(data.accessToken || data.token || '', data.user);
        if (redirectOnSuccess) {
          navigate('/user/dashboard');
        }
      } else {
        console.log('UserAuthModal: Registration failed:', data.message || data.error);
        setErrorMessage(data.message || data.error || 'Registration failed');
      }
    } catch (err) {
      setErrorMessage('Network error');
    } finally {
      setIsLoading(false);
    }
  };
  // Auth operations cleaned up
  // Mobile login/register (no OTP, just mobile+password)
  const handleMobileLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('Mobile login with OTP is not implemented. Use mobile + password on login/register.');
  };
  // --- Forgot password with OTP flow ---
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
        setSuccessMessage('OTP sent! Check your email/mobile.');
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
        setSuccessMessage('Password reset successful! You can now log in.');
        setTimeout(() => { setSuccessMessage(''); setStep('login'); }, 1200);
      } else {
        setErrorMessage(data.message || 'Failed to reset password');
      }
    } catch (err) {
      setErrorMessage('Network error');
    } finally {
      setIsLoading(false);
    }
  };

  // --- UI ---
  const renderLogin = () => (
    <form onSubmit={handleLoginSubmit} className="auth-form">
      <div id="google-signin-btn-login" style={{ display: 'flex', justifyContent: 'center', width: '100%', marginBottom: '14px', minHeight: '44px' }}></div>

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
      <div id="google-signin-btn-register" style={{ display: 'flex', justifyContent: 'center', width: '100%', marginBottom: '14px', minHeight: '44px' }}></div>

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
          onChange={e => setRegisterData(prev => ({ ...prev, username: e.target.value }))}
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
        {isLoading ? 'Please wait...' : 'Register'}
      </button>
    </form>
  );

  const renderMobile = () => (
    <form onSubmit={handleMobileLogin} className="auth-form">
      <button type="button" className="back-btn" onClick={() => setStep('login')}><FaArrowLeft /> Back</button>
      <div className="input-group">
        <FaPhone className="input-icon" />
        <input
          type="tel"
          name="mobile"
          placeholder="Mobile Number"
          value={loginData.email}
          onChange={e => setLoginData({ ...loginData, email: e.target.value })}
          autoComplete="tel"
          required
          maxLength={10}
        />
      </div>
      <div className="input-group">
        <FaLock className="input-icon" />
        <input
          type={showPassword ? 'text' : 'password'}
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
      <div className="info-message">Mobile login with OTP is not implemented. Use mobile + password.</div>
      {errorMessage && <div className="error-message">{errorMessage}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}
      <button className="submit-btn" type="submit" disabled={isLoading}>
        {isLoading ? 'Please wait...' : 'Login'}
      </button>
    </form>
  );

  // --- UI for forgot password OTP flow ---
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
              onChange={handleInputChange}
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
          <div className="forgot-row" style={{ justifyContent: 'center', marginTop: '6px' }}>
            <button className="forgot-btn" type="button" onClick={() => setStep('login')}>← Back to Login</button>
          </div>
        </form>
      );
    }
    return null;
  };

  // At the top of the component, add a function to get the modal title based on the step
  const getModalTitle = () => {
    if (step === 'login') return 'User Login';
    if (step === 'register') return 'User Registration';
    if (step === 'forgot') return 'Forgot Password';
    if (step === 'reset') return 'Reset Password';
    if (step === 'device_limit') return 'Device Limit Reached';
    return '';
  };

  const handleKickDevice = async (kickSessionId: string) => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      if (googlePendingData) {
        // Retry Google login with kickSessionId
        const res = await authService.googleLogin({ ...googlePendingData, kickSessionId });
        if (res.success) {
          setSuccessMessage('🎉 Google Sign-In successful!');
          login(res.accessToken || res.token, res.user);
          onClose();
          if (redirectOnSuccess) navigate('/user/dashboard');
        } else {
          setErrorMessage(res.message || 'Google Sign-In failed');
        }
      } else {
        // Retry manual login with kickSessionId
        const res = await fetch(`${API_BASE}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: loginData.email.includes('@') ? loginData.email : undefined,
            mobile: !loginData.email.includes('@') ? loginData.email : undefined,
            password: loginData.password,
            kickSessionId
          }),
          credentials: 'include'
        });
        const data = await res.json();
        if (res.ok && data.success) {
          console.log('UserAuthModal: Login successful after kick:', data.user);
          setSuccessMessage('Login successful!');
          onClose();
          login(data.accessToken || data.token || '', data.user);
          if (redirectOnSuccess) navigate('/user/dashboard');
        } else {
          setErrorMessage(data.message || data.error || 'Login failed');
        }
      }
    } catch (err) {
      setErrorMessage('Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const renderDeviceLimit = () => (
    <div className="auth-form device-limit-container">
      <div className="device-limit-warning">
        <span className="warning-icon">⚠️</span>
        <p className="warning-text">
          Aapki ID pehle se 2 devices me login hai. Kisi ek device ko logout karke yaha login karein.
        </p>
      </div>

      <div className="device-list">
        {activeDevices.map((device, idx) => (
          <div key={device.id || idx} className="device-item">
            <div className="device-meta">
              <span className="device-label-title">{device.label || 'Unknown Device'}</span>
              <span className="device-ip">IP: {device.ip || 'Unknown IP'}</span>
              <span className="device-time">Active since: {new Date(device.createdAt).toLocaleDateString()} {new Date(device.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <button
              type="button"
              className="kick-btn"
              disabled={isLoading}
              onClick={() => handleKickDevice(device.id)}
            >
              {isLoading ? 'Processing...' : 'Logout & Login'}
            </button>
          </div>
        ))}
      </div>

      {errorMessage && <div className="error-message">{errorMessage}</div>}

      <button
        type="button"
        className="back-to-login-btn"
        onClick={() => {
          setStep('login');
          setGooglePendingData(null);
        }}
      >
        ← Back to Login
      </button>
    </div>
  );

  // --- Render modal ---
  return (
    <div className="user-auth-modal-backdrop glass-bg" onClick={onClose}>
      <div 
        className="user-auth-modal modern-auth-modal" 
        style={{ fontFamily: 'Roboto Serif, serif' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header-bar">
          <span className="modal-title">{getModalTitle()}</span>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        
        {/* Mode toggle tabs for login/register */}
        {(step === 'login' || step === 'register') && (
          <div className="mode-toggle">
            <button 
              className={`toggle-tab-btn ${step === 'login' ? 'active' : ''}`}
              onClick={() => setStep('login')}
              type="button"
            >
              Login
            </button>
            <button 
              className={`toggle-tab-btn ${step === 'register' ? 'active' : ''}`}
              onClick={() => setStep('register')}
              type="button"
            >
              Register
            </button>
          </div>
        )}
        
        {step === 'login' && renderLogin()}
        {step === 'register' && renderRegister()}
        {step === 'mobile' && renderMobile()}
        {step === 'forgot' && renderForgot()}
        {step === 'reset' && renderForgot()}
        {step === 'device_limit' && renderDeviceLimit()}
      </div>
    </div>
  );
};

export default UserAuthModal; 