import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronUp } from '@fortawesome/free-solid-svg-icons';
import { scrollToTop } from '../utils/scrollUtils';
import './ScrollToTopButton.css';

const ScrollToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 250) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });

    return () => {
      window.removeEventListener('scroll', toggleVisibility);
    };
  }, []);

  const handleClick = () => {
    scrollToTop();
  };

  return (
    <>
      {isVisible && (
        <button
          className="scroll-to-top-button"
          onClick={handleClick}
          aria-label="Scroll to top"
          title="Back to Top"
        >
          <FontAwesomeIcon icon={faChevronUp} className="scroll-arrow-icon" />
          <span className="scroll-tooltip">Top</span>
        </button>
      )}
    </>
  );
};

export default ScrollToTopButton;
