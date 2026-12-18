import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { PHOTO_CREDITS } from '../data/examArtCredits';
import { examArtSrc } from '../data/examCardArt';
import '../styles/th-system.css';
import './PhotoCredits.css';

// Attribution for the exam card photos. Creative Commons BY / BY-SA licences
// require it; the server serves this route with `noindex, follow`.
const PhotoCredits: React.FC = () => (
  <div id="photo-credits-page" className="photo-credits-page th-scope">
    <Helmet>
      <title>Photo Credits | TypingHub</title>
      <meta name="description" content="Sources for the photographs and illustrations on TypingHub test and course cards." />
      <meta name="robots" content="noindex, follow" />
      <link rel="canonical" href="https://typinghub.in/photo-credits" />
    </Helmet>

    <section className="pc-panel" aria-labelledby="pc-heading">
      <h1 id="pc-heading">Photo Credits</h1>
      <p className="pc-intro">
        TypingHub created the illustrations with OpenAI image generation. People and names in them are fictional.
        Uniform details and settings are illustrative. Each photograph below has a source and licence. We cropped
        and resized the photos for the cards. TypingHub is independent and is not affiliated with any court,
        recruitment board or government department shown. See our <Link to="/declaration">Declaration</Link>.
      </p>

      <ul className="pc-list">
        {PHOTO_CREDITS.map(c => (
          <li key={c.key} className="pc-item">
            <img src={examArtSrc(c.key, 320)} alt="" width={160} height={60} loading="lazy" decoding="async" />
            <div className="pc-text">
              <strong>{c.card}</strong>
              {'illustration' in c ? (
                <span>AI illustration · {c.illustration}</span>
              ) : (
                <span>
                  {'Photo by '}
                  <a href={c.page} target="_blank" rel="noopener noreferrer nofollow">{c.by}</a>
                  {` · ${c.source} · `}
                  <a href={c.licenceUrl} target="_blank" rel="noopener noreferrer nofollow">{c.licence}</a>
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  </div>
);

export default PhotoCredits;
