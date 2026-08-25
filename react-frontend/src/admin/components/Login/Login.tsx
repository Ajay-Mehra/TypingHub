import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaCamera } from 'react-icons/fa';
import { useAuth } from '../../../contexts/AuthContext';
import './Login.css';

interface LoginProps {
  isOpen: boolean;
  onClose: () => void;
  modalType?: 'login' | 'register';
}

const Login: React.FC<LoginProps> = ({ isOpen, onClose, modalType = 'login' }) => {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(modalType === 'login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    aadharNumber: '',
    password: '',
    confirmPassword: ''
  });
  const [aadharImage, setAadharImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  // Update mode when modalType changes
  useEffect(() => {
    setIsLoginMode(modalType === 'login');
  }, [modalType]);

  // Escape closes the modal, like every other dialog on the site
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (isLoginMode) {
      setLoginData(prev => ({ ...prev, [name]: value }));
    } else {
      setRegisterData(prev => ({ ...prev, [name]: value }));
    }
    if (errorMessage) setErrorMessage('');
    if (successMessage) setSuccessMessage('');
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAadharImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateLoginForm = () => {
    if (!loginData.email.trim()) {
      setErrorMessage('Email is required');
      return false;
    }
    if (!loginData.password) {
      setErrorMessage('Password is required');
      return false;
    }
    return true;
  };

  const validateRegisterForm = () => {
    if (!registerData.name.trim()) {
      setErrorMessage('Name is required');
      return false;
    }
    if (!registerData.email.trim()) {
      setErrorMessage('Email is required');
      return false;
    }
    if (!registerData.phone.trim()) {
      setErrorMessage('Phone number is required');
      return false;
    }
    if (!registerData.address.trim()) {
      setErrorMessage('Address is required');
      return false;
    }
    if (!registerData.aadharNumber.trim()) {
      setErrorMessage('Aadhar number is required');
      return false;
    }
    if (!registerData.password) {
      setErrorMessage('Password is required');
      return false;
    }
    // The server rejects anything under 10 characters for admin accounts.
    // This used to check 6, so a 6-character password failed only after the
    // round trip, with a generic server error.
    if (registerData.password.length < 10) {
      setErrorMessage('Password must be at least 10 characters long');
      return false;
    }
    if (registerData.password !== registerData.confirmPassword) {
      setErrorMessage('Passwords do not match');
      return false;
    }
    if (!aadharImage) {
      setErrorMessage('Aadhar card image is required');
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

      const data = await response.json();

      if (response.ok && data.success) {
        const { accessToken, user } = data;
        authLogin(accessToken, {
          id: user.id,
          email: user.email,
          role: user.role
        });
        onClose();
        navigate('/admin/dashboard');
      } else {
        setErrorMessage(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      setErrorMessage('An error occurred during login');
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
      const formData = new FormData();
      formData.append('name', registerData.name);
      formData.append('email', registerData.email);
      formData.append('phone', registerData.phone);
      formData.append('address', registerData.address);
      formData.append('aadharNumber', registerData.aadharNumber);
      formData.append('password', registerData.password);
      if (aadharImage) {
        formData.append('aadharImage', aadharImage);
      }

      const response = await fetch('/api/admin/auth/register', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccessMessage('Registration successful! Please wait for admin approval.');
        // Reset form
        setRegisterData({
          name: '',
          email: '',
          phone: '',
          address: '',
          aadharNumber: '',
          password: '',
          confirmPassword: ''
        });
        setAadharImage(null);
        setImagePreview('');
      } else {
        setErrorMessage(data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setErrorMessage('An error occurred during registration');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setErrorMessage('');
    setSuccessMessage('');
    setLoginData({ email: '', password: '' });
    setRegisterData({
      name: '',
      email: '',
      phone: '',
      address: '',
      aadharNumber: '',
      password: '',
      confirmPassword: ''
    });
    setAadharImage(null);
    setImagePreview('');
  };

  return (
    <div className="login-modal-overlay" onClick={handleBackdropClick}>
      <div
        className={`login-modal ${isLoginMode ? 'is-login' : 'is-register'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-login-title"
      >
        <div className="login-modal-header">
          <h2 id="admin-login-title">{isLoginMode ? 'Admin Login' : 'Admin Registration'}</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close">&times;</button>
        </div>

        <div className="mode-toggle">
          <button
            type="button"
            className={`toggle-btn ${isLoginMode ? 'active' : ''}`}
            onClick={() => !isLoginMode && toggleMode()}
          >
            Login
          </button>
          <button
            type="button"
            className={`toggle-btn ${!isLoginMode ? 'active' : ''}`}
            onClick={() => isLoginMode && toggleMode()}
          >
            Register
          </button>
        </div>

        {isLoginMode ? (
          <form onSubmit={handleLoginSubmit} className="login-form alm-form">
            <div className="alm-body">
              {/* placeholder=" " is required: the floating label is driven by
                  :placeholder-shown, which needs a non-empty placeholder. */}
              <div className="alm-field">
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={loginData.email}
                  onChange={handleInputChange}
                  placeholder=" "
                  autoComplete="username"
                  required
                />
                <label htmlFor="email">Email address</label>
              </div>

              <div className="alm-field alm-field--password">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={loginData.password}
                  onChange={handleInputChange}
                  placeholder=" "
                  autoComplete="current-password"
                  required
                />
                <label htmlFor="password">Password</label>
                <button
                  type="button"
                  className="alm-reveal"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              <p className="alm-note">
                Five failed attempts lock this email for 15&nbsp;minutes.
              </p>
            </div>

            {errorMessage && <div className="error-message">{errorMessage}</div>}

            <button type="submit" className="submit-btn" disabled={isLoading}>
              {isLoading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="register-form alm-form">
            <div className="alm-body">
              <div className="alm-grid">
                <div className="alm-field">
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={registerData.name}
                    onChange={handleInputChange}
                    placeholder=" "
                    autoComplete="name"
                    required
                  />
                  <label htmlFor="name">Full name</label>
                </div>

                <div className="alm-field">
                  <input
                    type="email"
                    id="reg-email"
                    name="email"
                    value={registerData.email}
                    onChange={handleInputChange}
                    placeholder=" "
                    autoComplete="email"
                    required
                  />
                  <label htmlFor="reg-email">Email address</label>
                </div>

                <div className="alm-field">
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={registerData.phone}
                    onChange={handleInputChange}
                    placeholder=" "
                    pattern="[0-9]{10}"
                    maxLength={10}
                    autoComplete="tel"
                    required
                  />
                  <label htmlFor="phone">Phone number (10 digits)</label>
                </div>

                <div className="alm-field">
                  <input
                    type="text"
                    id="aadharNumber"
                    name="aadharNumber"
                    value={registerData.aadharNumber}
                    onChange={handleInputChange}
                    placeholder=" "
                    pattern="[0-9]{12}"
                    maxLength={12}
                    required
                  />
                  <label htmlFor="aadharNumber">Aadhaar number (12 digits)</label>
                </div>

                <div className="alm-field alm-field--wide alm-field--area">
                  <textarea
                    id="address"
                    name="address"
                    value={registerData.address}
                    onChange={handleInputChange}
                    placeholder=" "
                    rows={2}
                    required
                  />
                  <label htmlFor="address">Full address</label>
                </div>

                <div className="alm-field alm-field--password">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="reg-password"
                    name="password"
                    value={registerData.password}
                    onChange={handleInputChange}
                    placeholder=" "
                    autoComplete="new-password"
                    required
                  />
                  <label htmlFor="reg-password">Password (min 10 characters)</label>
                  <button
                    type="button"
                    className="alm-reveal"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>

                <div className="alm-field alm-field--password">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={registerData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder=" "
                    autoComplete="new-password"
                    required
                  />
                  <label htmlFor="confirmPassword">Confirm password</label>
                  <button
                    type="button"
                    className="alm-reveal"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>

                <div className="alm-field--wide">
                  <input
                    type="file"
                    id="aadharImage"
                    name="aadharImage"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="alm-file-input"
                    required
                  />
                  <label htmlFor="aadharImage" className={`alm-file${aadharImage ? ' is-set' : ''}`}>
                    {imagePreview
                      ? <img src={imagePreview} alt="Aadhaar preview" className="alm-file-thumb" />
                      : <span className="alm-file-icon"><FaCamera /></span>}
                    <span className="alm-file-text">
                      {aadharImage ? aadharImage.name : 'Upload Aadhaar card image'}
                    </span>
                  </label>
                </div>
              </div>

              <p className="alm-note">
                Applications are reviewed by a super admin before the account can sign in.
              </p>
            </div>

            {errorMessage && <div className="error-message">{errorMessage}</div>}
            {successMessage && <div className="success-message">{successMessage}</div>}

            <button type="submit" className="submit-btn" disabled={isLoading}>
              {isLoading ? 'Submitting…' : 'Submit Application'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
