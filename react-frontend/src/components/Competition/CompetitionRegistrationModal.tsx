import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTimes,
  faCreditCard,
  faTrophy,
  faUsers,
  faCheckCircle,
  faRefresh
} from '@fortawesome/free-solid-svg-icons';
import { useCompetition } from '../../contexts/CompetitionContext';
import Toast, { ToastType } from '../Toast/Toast';
import SecretIdPopup from './SecretIdPopup';
import paymentService from '../../services/paymentService';
import './CompetitionRegistrationModal.css';

interface CompetitionRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const formatMinutes = (seconds?: number) => {
  const minutes = Math.round((Number(seconds) || 0) / 60);
  return `${minutes} minute${minutes === 1 ? '' : 's'}`;
};

const CompetitionRegistrationModal: React.FC<CompetitionRegistrationModalProps> = ({ isOpen, onClose }) => {
  const { competitionStatus, registerForCompetition, isLoading, fetchCompetitionStatus, error } = useCompetition();
  const [formData, setFormData] = useState({
    name: '',
    mobile: ''
  });
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [toast, setToast] = useState<{
    show: boolean;
    type: ToastType;
    message: string;
  }>({
    show: false,
    type: 'info',
    message: ''
  });
  const [showSecretIdPopup, setShowSecretIdPopup] = useState(false);
  const [secretId, setSecretId] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statusChecked, setStatusChecked] = useState(false);

  const showToast = (type: ToastType, message: string) => {
    setToast({ show: true, type, message });
    setTimeout(() => {
      setToast({ show: false, type: 'info', message: '' });
    }, type === 'error' ? 10000 : 5000);
  };

  const handleRefreshStatus = async (silent = false) => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await fetchCompetitionStatus();
    } catch (err) {
      if (!silent) showToast('error', 'Failed to refresh competition status');
    } finally {
      setIsRefreshing(false);
      setStatusChecked(true);
    }
  };

  // Load the live fee, prizes and slots when the modal opens, quietly.
  useEffect(() => {
    if (isOpen) handleRefreshStatus(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const status = competitionStatus;
  const statusReady = Boolean(status) && !isRefreshing;
  const entryFee = Number(status?.entryFee ?? 0);
  const isFreeCompetition = entryFee === 0;
  const slotsLeft = status ? Math.max(0, Number(status.maxSlots) - Number(status.totalRegistrations || 0)) : 0;
  const registrationOpen = Boolean(status?.isRegistrationActive) && slotsLeft > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!statusReady || !registrationOpen) {
      showToast('error', 'Registration is not open right now.');
      return;
    }

    if (!formData.name.trim() || !formData.mobile.trim()) {
      showToast('error', 'Please fill in all fields');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      showToast('error', 'Please enter a valid mobile number');
      return;
    }

    if (!acceptedRules) {
      showToast('error', 'Please confirm that you have read the competition rules.');
      return;
    }

    const name = formData.name.trim();
    const mobile = formData.mobile.trim();

    if (isFreeCompetition) {
      try {
        const result = await registerForCompetition({ name, mobile });

        if (result.success) {
          setSecretId(result.data.secretId);
          setShowSecretIdPopup(true);
          setFormData({ name: '', mobile: '' });
          setAcceptedRules(false);
        } else {
          showToast('error', result.message || 'Registration failed');
        }
      } catch (err: any) {
        showToast('error', err.message || 'Registration failed');
      }
      return;
    }

    setIsProcessingPayment(true);
    try {
      await paymentService.loadRazorpaySDK();

      // The server checks registration is open, a slot is free and this
      // mobile is not already registered BEFORE creating the order, and
      // derives the amount from the entry fee itself.
      const receipt = `competition_${Date.now().toString(36)}`;
      const order = await paymentService.createOrder(receipt, mobile, name);

      const paymentResponse = await paymentService.openCheckout({
        keyId: order.keyId,
        orderId: order.orderId,
        amountInPaise: order.amount,
        currency: order.currency,
        name: 'TypingHub',
        description: 'Competition Registration',
        prefill: { name, contact: mobile },
        notes: { competition: true }
      });

      // The server verifies the checkout signature and the captured payment.
      // If no seat can be given any more, it refunds the payment itself and
      // the message below says so.
      const result = await registerForCompetition({
        name,
        mobile,
        paymentId: paymentResponse.razorpay_payment_id,
        razorpay_order_id: paymentResponse.razorpay_order_id,
        razorpay_signature: paymentResponse.razorpay_signature
      });

      if (result.success) {
        setSecretId(result.data.secretId);
        setShowSecretIdPopup(true);
        setFormData({ name: '', mobile: '' });
        setAcceptedRules(false);
      } else {
        showToast('error', result.message || 'Registration failed');
      }
    } catch (err: any) {
      showToast('error', err.message || 'Payment or registration failed');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  if (!isOpen) return null;

  const prizes = status?.prizes;

  return (
    <>
      <div className="competition-modal-overlay" onClick={onClose}>
        <div className="competition-modal" onClick={(e) => e.stopPropagation()}>
          <div className="competition-modal-header">
            <h2>{status?.title ? `Register: ${status.title}` : 'Register for Weekly Competition'}</h2>
            <div className="header-actions">
              <button
                className="refresh-btn"
                onClick={() => handleRefreshStatus(false)}
                disabled={isRefreshing}
                title="Refresh competition status"
                aria-label="Refresh competition status"
              >
                <FontAwesomeIcon icon={faRefresh} spin={isRefreshing} />
              </button>
              <button className="competition-modal-close" onClick={onClose} aria-label="Close">
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>
          </div>

          <div className="competition-modal-content">
            <div className="competition-info">
              {!statusReady ? (
                <div className="competition-loading">
                  {statusChecked && !isRefreshing && error ? (
                    <span>Competition details are unavailable right now. Please try again shortly.</span>
                  ) : (
                    <>
                      <div className="spinner"></div>
                      <span>Loading competition details...</span>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <div className="competition-prize-info">
                    <div className="prize-item">
                      <FontAwesomeIcon icon={faTrophy} className="prize-icon first" />
                      <span>{`1st: ₹${prizes?.first ?? 0}`}</span>
                    </div>
                    <div className="prize-item">
                      <FontAwesomeIcon icon={faTrophy} className="prize-icon second" />
                      <span>{`2nd: ₹${prizes?.second ?? 0}`}</span>
                    </div>
                    <div className="prize-item">
                      <FontAwesomeIcon icon={faTrophy} className="prize-icon third" />
                      <span>{`3rd: ₹${prizes?.third ?? 0}`}</span>
                    </div>
                  </div>

                  <div className="competition-stats">
                    <div className="stat-item">
                      <FontAwesomeIcon icon={faUsers} />
                      <span>{`Slots: ${status?.totalRegistrations ?? 0}/${status?.maxSlots ?? 0}`}</span>
                    </div>
                    <div className="stat-item">
                      <FontAwesomeIcon icon={faCreditCard} />
                      <span>
                        Entry Fee: {isFreeCompetition ? (
                          <span className="free-badge">FREE</span>
                        ) : (
                          `₹${entryFee}`
                        )}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {statusReady && !registrationOpen ? (
              <div className="competition-terms">
                <p>
                  {status?.isRegistrationActive
                    ? 'All slots for this competition are filled.'
                    : 'Registration is not open right now. Please check back when the next competition is announced.'}
                </p>
              </div>
            ) : statusReady && (
              <>
                <div className="competition-terms competition-rules-summary">
                  <p><strong>Competition rules in brief</strong></p>
                  <ul className="competition-rules-list">
                    <li>One attempt per registration. Your timer starts on the server when you press Start Test and keeps running if you leave or reload.</li>
                    <li>{`Test duration: ${formatMinutes(status?.durationSeconds)}. Backspace and Delete are disabled; copy and paste are blocked.`}</li>
                    <li>Ranked by final score; ties are decided by higher net speed, then higher accuracy, then the earlier submission.</li>
                    <li>{`Prizes go to the top 3 ranks only if at least ${status?.minSlots ?? 0} people register.`}</li>
                    {!isFreeCompetition && (
                      <li>The entry fee is refunded automatically if we cannot give you a seat after payment, and to every paid entrant if TypingHub cancels the competition.</li>
                    )}
                  </ul>
                </div>

                <form onSubmit={handleSubmit} className="competition-form">
                  <div className="form-group">
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      maxLength={50}
                      autoComplete="name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <input
                      type="tel"
                      id="mobile"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleInputChange}
                      placeholder="Enter your mobile number"
                      pattern="[6-9][0-9]{9}"
                      inputMode="numeric"
                      maxLength={10}
                      autoComplete="tel-national"
                      required
                    />
                  </div>

                  <label className="competition-consent">
                    <input
                      type="checkbox"
                      checked={acceptedRules}
                      onChange={(e) => setAcceptedRules(e.target.checked)}
                      required
                    />
                    <span>
                      I have read the{' '}
                      <a href="/terms-of-service#competition" target="_blank" rel="noopener noreferrer">competition rules</a>
                    </span>
                  </label>

                  <button
                    type="submit"
                    className="competition-submit-btn"
                    disabled={isLoading || isProcessingPayment || !acceptedRules}
                  >
                    {isLoading || isProcessingPayment ? (
                      <>
                        <div className="spinner"></div>
                        Processing...
                      </>
                    ) : isFreeCompetition ? (
                      <>
                        <FontAwesomeIcon icon={faCheckCircle} />
                        Register for Free
                      </>
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faCheckCircle} />
                        {`Pay ₹${entryFee} & Register`}
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>

      {toast.show && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast({ show: false, type: 'info', message: '' })}
        />
      )}

      <SecretIdPopup
        isOpen={showSecretIdPopup}
        secretId={secretId}
        onClose={() => setShowSecretIdPopup(false)}
      />
    </>
  );
};

export default CompetitionRegistrationModal;
