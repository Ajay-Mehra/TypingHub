import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCopy,
  faCheck,
  faKey,
  faShieldAlt,
  faBookmark,
  faClock,
  faUserCheck,
  faExclamationCircle,
  faLightbulb
} from '@fortawesome/free-solid-svg-icons';
import './SecretIdPopup.css';

interface SecretIdPopupProps {
  isOpen: boolean;
  secretId: string;
  onClose: () => void;
}

const SecretIdPopup: React.FC<SecretIdPopupProps> = ({ isOpen, secretId, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);

  useEffect(() => {
    if (isOpen) {
      setTimeLeft(60);
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            onClose();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isOpen, onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(secretId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="sid-overlay" onClick={onClose}>
      <div className="sid-popup" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="sid-header">
          <div className="sid-header-left">
            <div className="sid-header-icon">
              <FontAwesomeIcon icon={faKey} />
            </div>
            <div>
              <h2 className="sid-title">Your Secret ID</h2>
              <p className="sid-subtitle">Save this before the popup closes</p>
            </div>
          </div>
          <div className="sid-timer-badge">
            <FontAwesomeIcon icon={faClock} />
            <span>{timeLeft}s</span>
          </div>
        </div>

        {/* Body */}
        <div className="sid-body">

          {/* Secret ID display — most prominent element */}
          <div className="sid-id-block">
            <div className="sid-id-label">
              <FontAwesomeIcon icon={faShieldAlt} />
              Your Unique Access Key
            </div>
            <div className="sid-id-value">
              <span className="sid-id-text">{secretId}</span>
              <button className="sid-copy-btn" onClick={handleCopy} title="Copy to clipboard">
                <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Instructions */}
          <div className="sid-instructions">
            <div className="sid-instructions-title">What to do next</div>
            <ul className="sid-checklist">
              <li>
                <FontAwesomeIcon icon={faBookmark} className="sid-check-icon" />
                Save this Secret ID in a safe place
              </li>
              <li>
                <FontAwesomeIcon icon={faClock} className="sid-check-icon" />
                You'll need it when the competition goes live
              </li>
              <li>
                <FontAwesomeIcon icon={faUserCheck} className="sid-check-icon" />
                Enter it along with your name to join
              </li>
              <li>
                <FontAwesomeIcon icon={faExclamationCircle} className="sid-check-icon warn" />
                You can only attempt the competition once
              </li>
              <li>
                <FontAwesomeIcon icon={faLightbulb} className="sid-check-icon" />
                Don't share this ID with anyone else
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="sid-footer">
          <button className="sid-close-btn" onClick={onClose}>
            <FontAwesomeIcon icon={faCheck} />
            Got it, I've saved my ID
          </button>
        </div>

      </div>
    </div>
  );
};

export default SecretIdPopup;
