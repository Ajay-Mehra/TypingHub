import React from 'react';
import { ExamArtScene, examArtSrc } from '../../data/examCardArt';
import './ExamCardArt.css';

interface ExamCardArtProps {
  scene: ExamArtScene;
}

/**
 * Cover artwork across the top of a test or course card. The card needs the
 * `has-exam-art` class and its own `padding-top: calc(var(--exam-art-h) + …)`.
 * Decorative only (empty alt). Rendered identically on the server and client,
 * because Home hydrates its prerendered snapshot.
 */
const ExamCardArt: React.FC<ExamCardArtProps> = ({ scene }) => (
  <span className={scene === 'ssc-cgl' ? 'exam-card-art exam-card-art--cgl' : 'exam-card-art'} aria-hidden="true">
    <img
      src={examArtSrc(scene, 320)}
      srcSet={`${examArtSrc(scene, 320)} 320w, ${examArtSrc(scene, 640)} 640w`}
      sizes="(max-width: 576px) 50vw, 320px"
      alt=""
      width={320}
      height={120}
      loading="lazy"
      decoding="async"
    />
    {scene === 'ssc-cgl' && (
      <img className="exam-art-logo" src="/images/Main_LOGO.webp" alt="" width={26} height={26} draggable={false} decoding="async" />
    )}
  </span>
);

export default ExamCardArt;
