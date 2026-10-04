import React, { useState } from 'react';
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

// Stays open until the entrant closes it: the secret ID is shown only once
// and is the only way to join the competition, so it must never vanish on a
// timer or on a stray click outside the dialog.
const SecretIdPopup: React.FC<SecretIdPopupProps> = ({ isOpen, secretId, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(secretId);
      setCopied(true);
      setCopyFailed(false);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      setCopyFailed(true);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="sid-overlay">
      <div className="sid-popup" role="dialog" aria-modal="true" aria-labelledby="sid-title">

        {/* Header */}
        <div className="sid-header">
          <div className="sid-header-left">
            <div className="sid-header-icon">
              <FontAwesomeIcon icon={faKey} />
            </div>
            <div>
              <h2 className="sid-title" id="sid-title">Your Secret ID</h2>
              <p className="sid-subtitle">Save it now — it is shown only once</p>
            </div>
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
            {copyFailed && (
              <p className="sid-copy-note" role="status">Copy did not work on this device. Please write the ID down.</p>
            )}
          </div>

          <div className="sid-warning" role="note">
            <FontAwesomeIcon icon={faExclamationCircle} />
            <span>
              Save this ID before closing. You need it with your registered name to join the
              test, and it will not be shown again on this screen.
            </span>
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
