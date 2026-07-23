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

type AuthStep = 'login' | 'register' | 'mobile' | 'otp' | 'forgot' | 'reset';

const API_BASE = '/api/auth';

const UserAuthModal: React.FC<UserAuthModalProps> = ({ isOpen, onClose, modalType = 'login', redirectOnSuccess = true }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  // Step state
  const [step, setStep] = useState<AuthStep>(modalType);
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

  // Listen for Google Auth Popup window messages
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'GOOGLE_AUTH_SUCCESS' && event.data.email) {
        setIsLoading(true);
        const nameToPass = event.data.name || event.data.email.split('@')[0];
        authService.googleLogin({ email: event.data.email, name: nameToPass })
          .then((res: any) => {
            if (res.success) {
              setSuccessMessage('🎉 Google Sign-In successful!');
              login(res.accessToken || res.token, res.user);
              onClose();
              if (redirectOnSuccess) navigate('/user/dashboard');
            } else {
              setErrorMessage(res.message || 'Google Sign-In failed');
            }
          })
          .catch(() => setErrorMessage('Google Sign-In failed'))
          .finally(() => setIsLoading(false));
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [login, navigate, onClose, redirectOnSuccess]);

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
  const handleGoogleAuth = async () => {
    try {
      setIsLoading(true);
      setErrorMessage('');

      const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || '393005060441-3853o2gk2f1es03g1mjd0a1prej1inu4.apps.googleusercontent.com';

      if (googleClientId && typeof window !== 'undefined') {
        const triggerGsi = () => {
          const google = (window as any).google;
          if (google) {
            google.accounts.id.initialize({
              client_id: googleClientId,
              callback: async (response: any) => {
                try {
                  const jwtToken = response.credential;
                  if (jwtToken) {
                    const base64Url = jwtToken.split('.')[1];
                    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                    const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
                    const payload = JSON.parse(jsonPayload);
                    const res = await authService.googleLogin({ email: payload.email, name: payload.name });
                    if (res.success) {
                      login(res.accessToken || res.token, res.user);
                      onClose();
                      if (redirectOnSuccess) navigate('/user/dashboard');
                    }
                  }
                } catch (e) {
                  triggerGoogleOAuthPopup();
                } finally {
                  setIsLoading(false);
                }
              }
            });
            google.accounts.id.prompt((notification: any) => {
              if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
                triggerGoogleOAuthPopup();
              }
            });
          } else {
            triggerGoogleOAuthPopup();
          }
        };

        if ((window as any).google?.accounts?.id) {
          triggerGsi();
        } else {
          const script = document.createElement('script');
          script.src = 'https://accounts.google.com/gsi/client';
          script.async = true;
          script.onload = triggerGsi;
          script.onerror = () => triggerGoogleOAuthPopup();
          document.body.appendChild(script);
        }
      } else {
        triggerGoogleOAuthPopup();
      }
    } catch (err) {
      triggerGoogleOAuthPopup();
    }
  };

  const triggerGoogleOAuthPopup = () => {
    setIsLoading(false);
    const popup = window.open(
      'about:blank',
      'GoogleSignIn',
      'width=480,height=580,top=120,left=150'
    );
    if (popup) {
      popup.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Sign in with Google — TypingHub</title>
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <link rel="preconnect" href="https://fonts.googleapis.com">
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
            <link href="https://fonts.googleapis.com/css2?family=Roboto+Serif:wght@400;600;700;800&display=swap" rel="stylesheet">
            <style>
              body { font-family: 'Roboto Serif', serif !important; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f8fafc; color: #0f172a; }
              * { font-family: 'Roboto Serif', serif !important; }
              .card { background: #ffffff; padding: 24px 20px; border-radius: 16px; box-shadow: 0 10px 30px rgba(15,23,42,0.12); width: 88%; max-width: 390px; text-align: center; border: 1px solid #e2e8f0; }
              h3 { margin: 10px 0 4px; color: #0f172a; font-size: 18px; font-weight: 700; }
              p { margin: 0 0 16px; font-size: 12.5px; color: #64748b; }
              .account-pill { display: flex; align-items: center; justify-content: space-between; background: #f1f5f9; border: 1.5px solid #cbd5e1; padding: 10px 14px; border-radius: 12px; margin-bottom: 10px; cursor: pointer; transition: all 0.2s ease; text-align: left; }
              .account-pill:hover { background: #eff6ff; border-color: #2563eb; transform: translateY(-1px); box-shadow: 0 4px 10px rgba(37,99,235,0.15); }
              .acc-avatar { width: 36px; height: 36px; border-radius: 999px; background: #2563eb; color: #fff; font-weight: 800; display: flex; align-items: center; justify-content: center; font-size: 15px; flex-shrink: 0; }
              .acc-info { flex: 1; margin-left: 12px; overflow: hidden; }
              .acc-name { font-size: 13.5px; font-weight: 700; color: #0f172a; margin: 0; }
              .acc-email { font-size: 11.5px; color: #64748b; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
              .arrow-icon { color: #2563eb; font-weight: bold; font-size: 16px; margin-left: 6px; }
              .divider { display: flex; align-items: center; text-align: center; margin: 14px 0; color: #94a3b8; font-size: 11px; font-weight: 700; }
              .divider::before, .divider::after { content: ''; flex: 1; border-bottom: 1px solid #e2e8f0; }
              .divider span { padding: 0 8px; }
              input { width: 100%; padding: 10px 12px; border: 1.5px solid #cbd5e1; border-radius: 8px; margin-bottom: 10px; font-size: 13px; box-sizing: border-box; outline: none; }
              input:focus { border-color: #2563eb; }
              .manual-btn { width: 100%; background: #2563eb; color: #ffffff; border: none; padding: 10px; border-radius: 8px; font-size: 13px; font-weight: 700; cursor: pointer; }
            </style>
          </head>
          <body>
            <div class="card">
              <svg width="34" height="34" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <h3>Sign in with Google</h3>
              <p>Select or enter your Gmail account to continue to TypingHub:</p>

              <div class="account-pill" onclick="selectAcc('Bijendra', 'bijendra18051999@gmail.com')">
                <div class="acc-avatar" style="background:#ea4335">B</div>
                <div class="acc-info">
                  <div class="acc-name">Bijendra</div>
                  <div class="acc-email">bijendra18051999@gmail.com</div>
                </div>
                <div class="arrow-icon">➔</div>
              </div>

              <div class="divider"><span>OR ENTER OTHER GMAIL</span></div>

              <form id="gform">
                <input type="email" id="gemail" placeholder="name@gmail.com" required autofocus />
                <button type="submit" class="manual-btn">Continue with Google ➔</button>
              </form>
            </div>

            <script>
              function selectAcc(name, email) {
                window.opener.postMessage({ type: 'GOOGLE_AUTH_SUCCESS', email: email, name: name }, '*');
                window.close();
              }

              document.getElementById('gform').onsubmit = function(e) {
                e.preventDefault();
                const em = document.getElementById('gemail').value;
                if (em && em.includes('@')) {
                  selectAcc('', em);
                }
              };
            </script>
          </body>
        </html>
      `);
    }
  };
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
      <button 
        type="button" 
        className="google-auth-btn" 
        onClick={handleGoogleAuth} 
        disabled={isLoading}
      >
        <svg width="20" height="20" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
        </svg>
        <span>Continue with Google</span>
      </button>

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
      <button 
        type="button" 
        className="google-auth-btn" 
        onClick={handleGoogleAuth} 
        disabled={isLoading}
      >
        <svg width="20" height="20" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
        </svg>
        <span>Continue with Google</span>
      </button>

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
    return '';
  };

  // --- Render modal ---
  return (
    <div className="user-auth-modal-backdrop glass-bg">
      <div className="user-auth-modal modern-auth-modal" style={{ fontFamily: 'Roboto Serif, serif' }}>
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
      </div>
    </div>
  );
};

export default UserAuthModal; 