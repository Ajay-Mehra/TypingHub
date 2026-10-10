import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faTrophy,
  faUsers,
  faCheckCircle,
  faClock,
  faChartBar,
  faBullseye,
  faKeyboard,
  faStopwatch,
  faBalanceScale,
  faQuestionCircle,
  faArrowRight,
  faShieldAlt,
  faAward,
  faListOl
} from '@fortawesome/free-solid-svg-icons';
import { API_CONFIG } from '../config/api';
import '../styles/th-system.css';
import './CompetitionResults.css';

interface CompetitionResult {
  rank: number;
  name: string;
  mobile: string;
  grossSpeed: number;
  netSpeed: number;
  accuracy: number;
  finalScore: number;
  timeTaken: number;
  prize: number;
  submittedAt: Date;
  speedScore?: number;
  accuracyScore?: number;
  efficiencyScore?: number;
  completionScore?: number;
  mistakes?: number;
  backspaces?: number;
  totalWords?: number;
  correctWords?: number;
  incorrectWords?: number;
  wordAccuracy?: number;
}

type Tone = 'blue' | 'green' | 'orange' | 'purple';

const MEDALS = ['🥇', '🥈', '🥉'];

// What each published column means. Mirrors the result fields the server
// recomputes from the typed text (backend/utils/competitionRules.js, scoring v2).
const READ_GUIDE: Array<{ icon: IconDefinition; tone: Tone; tag: string; title: string; desc: string }> = [
  { icon: faListOl, tone: 'blue', tag: 'Rank', title: 'Rank', desc: 'Your position by final score. Rank 1 is the highest final score in that competition.' },
  { icon: faKeyboard, tone: 'green', tag: 'Gross WPM', title: 'Gross speed', desc: 'Every character you typed, divided by five, per minute of the full competition time (or of the time you took, if you typed the whole passage). It shows pace before mistakes are counted.' },
  { icon: faStopwatch, tone: 'orange', tag: 'Net WPM', title: 'Net speed', desc: 'Gross speed minus the mistakes made per minute, over the same time. This is the speed that reflects usable typing.' },
  { icon: faBullseye, tone: 'purple', tag: 'Accuracy', title: 'Accuracy', desc: 'Correct characters as a share of everything you typed. Word accuracy is listed separately.' },
  { icon: faChartBar, tone: 'blue', tag: 'Final score', title: 'Final score', desc: 'The weighted score used for ranking. It combines speed, accuracy, mistake rate and completion.' },
  { icon: faAward, tone: 'green', tag: 'Prize', title: 'Prize', desc: 'Shown only for the top three ranks, as announced before the competition, and only when the minimum number of registrations was reached.' }
];

// Weights used by the server when it calculates the final score.
const SCORE_WEIGHTS: Array<{ tone: Tone; weight: string; title: string; desc: string }> = [
  { tone: 'blue', weight: '50%', title: 'Speed score', desc: 'Your net speed over the full competition time, or over the time you took if you typed the whole passage. Stopping early does not raise it.' },
  { tone: 'green', weight: '20%', title: 'Accuracy score', desc: 'Your character accuracy. It counts in full once you have averaged 30 WPM over that time; a shorter attempt earns a matching share.' },
  { tone: 'orange', weight: '20%', title: 'Efficiency score', desc: 'Mistakes per 100 words typed, not the total, so typing more never costs points. Each mistake per 100 words takes off 10 points.' },
  { tone: 'purple', weight: '10%', title: 'Completion score', desc: 'Given only when the whole passage was typed: half for finishing, plus up to half for the time left on the clock.' }
];

const FAQS: Array<{ topic: string; q: string; a: React.ReactNode }> = [
  {
    topic: 'Publication',
    q: 'When are competition results published?',
    a: 'Rankings appear on this page after the competition has ended and TypingHub has published the results. Until then this page shows that results are not yet published.'
  },
  {
    topic: 'Ties',
    q: 'What happens if two participants have the same final score?',
    a: 'The participant with the higher net speed is ranked first. If net speed is also equal, the higher accuracy is ranked first, then the one with fewer mistakes per 100 words, and if that is equal too, the earlier submission is ranked first. Every participant gets a separate rank, so prize places are never shared.'
  },
  {
    topic: 'Fairness',
    q: 'Can a participant send their own score?',
    a: 'No. The server times each attempt from the moment the participant starts it, accepts a result only for the attempt it started, and recalculates speed, accuracy, word counts and mistakes from the text that was actually typed, checked against the competition passage. More text than 150 WPM allows in the measured time is refused.'
  },
  {
    topic: 'Privacy',
    q: 'Which personal details are shown in the table?',
    a: 'Only the participant name is shown with the result. Mobile numbers are masked and are not displayed in the public table.'
  },
  {
    topic: 'Queries',
    q: 'How do I ask about my result?',
    a: <>Write to <Link to="/contact-us">TypingHub support</Link> with the competition date and the row you want checked. Do not post account or payment details publicly.</>
  },
  {
    topic: 'Practice',
    q: 'Is a competition rank the same as a practice score?',
    a: <>No. A practice score from the <Link to="/typing-test">free typing test</Link> is personal. A competition rank compares everyone who typed the same passage in the same time.</>
  }
];

const CompetitionResults: React.FC = () => {
  const [results, setResults] = useState<CompetitionResult[]>([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    const fetchResults = async () => {
      try {
        const response = await fetch(`${API_CONFIG.BASE_URL}/competition/public-results`);
        const data = await response.json().catch(() => null);
        const list = data && data.success && data.data && Array.isArray(data.data.results) ? data.data.results : null;
        if (!alive) return;
        if (list) {
          setResults(list.map((r: any) => ({
            ...r,
            speedScore: r.speedScore || 0,
            accuracyScore: r.accuracyScore || 0,
            efficiencyScore: r.efficiencyScore || 0,
            completionScore: r.completionScore || 0,
            mistakes: r.mistakes || 0,
            backspaces: r.backspaces || 0,
            totalWords: r.totalWords || 0,
            correctWords: r.correctWords || 0,
            incorrectWords: r.incorrectWords || 0,
            wordAccuracy: r.wordAccuracy || r.accuracy || 0
          })));
          setTitle(String((data.data.competition && data.data.competition.title) || ''));
        } else if (!response.ok && response.status >= 500) {
          setError(true);
        }
      } catch (err) {
        if (alive) setError(true);
      } finally {
        if (alive) setLoading(false);
      }
    };
    fetchResults();
    return () => { alive = false; };
  }, []);

  const published = !loading && results.length > 0;
  const top3 = results.slice(0, 3);
  const num = (value: number | undefined, digits = 1) => (
    typeof value === 'number' && Number.isFinite(value) ? value.toFixed(digits) : '—'
  );

  return (
    <div id="competition-results-page" className="th-scope cr-page">
      <Helmet>
        <title>Typing Competition Results & Rankings — TypingHub</title>
        <meta name="description" content="Check published TypingHub competition rankings, net speed, accuracy and prize details. Learn how to read the results and report a result query." />
        {/* Weekly results are short-lived data, so this page is never indexed. */}
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href="https://typinghub.in/competition-results" />
        <meta property="og:title" content="Typing Competition Results & Rankings — TypingHub" />
        <meta property="og:description" content="Published TypingHub competition results and help understanding your ranking." />
        <meta property="og:url" content="https://typinghub.in/competition-results" />
      </Helmet>

      {/* 1. Page header */}
      <section className="cr-head" aria-labelledby="cr-title">
        <div className="cr-head-main">
          <span className="cr-badge">
            <span className={`cr-badge-dot${published ? ' is-live' : ''}`} aria-hidden="true" />
            {published ? 'Results published' : 'TypingHub live competitions'}
          </span>
          <h1 id="cr-title">Competition Results</h1>
          <p className="cr-lead">
            Published rankings from TypingHub typing competitions, with net speed, accuracy and the
            final score for every participant.
          </p>
        </div>
        <div className="cr-head-chips">
          {published && (
            <span className="cr-chip">
              <FontAwesomeIcon icon={faUsers} aria-hidden="true" />{` ${results.length} participants`}
            </span>
          )}
          <span className="cr-chip">
            <FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /> Scores recalculated on the server
          </span>
          <span className="cr-chip">
            <FontAwesomeIcon icon={faBalanceScale} aria-hidden="true" /> Same passage for everyone
          </span>
        </div>
      </section>

      {/* 2. Results — always the first thing after the header */}
      <section className="cr-results" aria-labelledby="cr-results-heading" aria-live="polite">
        <h2 className="home-section-heading" id="cr-results-heading">
          <FontAwesomeIcon icon={faTrophy} className="home-section-icon" aria-hidden="true" />
          {published ? (title || 'Final Rankings & Winners') : 'Latest Result'}
        </h2>

        {published ? (
          <>
            <p className="home-section-subtext">Top three first, then the complete ranking table.</p>

            <div className="th-grid cr-podium">
              {top3.map((result, index) => (
                <div key={result.rank} className={`th-card cr-podium-card rank-${index + 1}`}>
                  <div className="cr-podium-medal" aria-hidden="true">{MEDALS[index]}</div>
                  <span className="th-pill">{`Rank ${result.rank}`}</span>
                  <h3>{result.name}</h3>
                  <dl className="cr-podium-stats">
                    <div><dt>Net WPM</dt><dd>{num(result.netSpeed)}</dd></div>
                    <div><dt>Accuracy</dt><dd>{`${num(result.accuracy)}%`}</dd></div>
                    <div><dt>Mistakes</dt><dd>{result.mistakes || 0}</dd></div>
                    <div><dt>Final score</dt><dd>{num(result.finalScore)}</dd></div>
                  </dl>
                  {result.prize > 0 && <div className="cr-podium-prize">{`Prize: ₹${result.prize}`}</div>}
                </div>
              ))}
            </div>

            <div className="cr-table-card">
              <div className="cr-table-head">
                <h3>Complete Rankings</h3>
                <span className="th-pill">{`${results.length} rows`}</span>
              </div>
              <div className="cr-table-wrapper" role="region" aria-label="Complete rankings table" tabIndex={0}>
                <table className="cr-table">
                  <thead>
                    <tr>
                      <th scope="col">Rank</th>
                      <th scope="col">Name</th>
                      <th scope="col">Net WPM</th>
                      <th scope="col">Gross WPM</th>
                      <th scope="col">Accuracy</th>
                      <th scope="col">Word Acc.</th>
                      <th scope="col">Mistakes</th>
                      <th scope="col">Backspaces</th>
                      <th scope="col">Words</th>
                      <th scope="col">Correct</th>
                      <th scope="col">Time (min)</th>
                      <th scope="col">Speed</th>
                      <th scope="col">Acc.</th>
                      <th scope="col">Effic.</th>
                      <th scope="col">Final Score</th>
                      <th scope="col">Prize</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result, index) => (
                      <tr key={`${result.rank}-${index}`} className={result.rank <= 3 ? `is-top rank-${result.rank}` : undefined}>
                        <td><span className={`cr-rank-badge${result.rank <= 3 ? ` r${result.rank}` : ''}`}>{result.rank}</span></td>
                        <th scope="row" className="cr-name-cell">{result.name}</th>
                        <td><strong>{num(result.netSpeed)}</strong></td>
                        <td>{num(result.grossSpeed)}</td>
                        <td>{`${num(result.accuracy)}%`}</td>
                        <td>{`${num(result.wordAccuracy)}%`}</td>
                        <td>{result.mistakes || 0}</td>
                        <td>{result.backspaces || 0}</td>
                        <td>{result.totalWords || 0}</td>
                        <td>{result.correctWords || 0}</td>
                        <td>{num((result.timeTaken || 0) / 60)}</td>
                        <td>{num(result.speedScore)}</td>
                        <td>{num(result.accuracyScore)}</td>
                        <td>{num(result.efficiencyScore)}</td>
                        <td><span className="cr-score-pill">{num(result.finalScore)}</span></td>
                        <td className="cr-prize-cell">{result.prize > 0 ? `₹${result.prize}` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="cr-status">
            <div className="th-icon orange">
              <FontAwesomeIcon icon={loading ? faClock : faTrophy} aria-hidden="true" />
            </div>
            <div className="cr-status-copy">
              <h3>{loading ? 'Checking results' : error ? 'Results currently unavailable' : 'Results not yet published'}</h3>
              <p>
                {loading
                  ? 'Loading the current publication status.'
                  : error
                    ? 'We could not load the results just now. Please try again in a little while.'
                    : 'Rankings appear here after the competition ends and the results are published.'}
              </p>
            </div>
            <div className="cr-status-actions">
              <Link to="/live-typing-test" className="th-btn th-btn--primary">
                Live Typing Test <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
              </Link>
              <Link to="/typing-test" className="th-btn th-btn--secondary">Free Typing Test</Link>
            </div>
          </div>
        )}
      </section>

      {/* 3. How to read the table */}
      <section aria-labelledby="cr-read-heading">
        <h2 className="home-section-heading" id="cr-read-heading">
          <FontAwesomeIcon icon={faChartBar} className="home-section-icon" aria-hidden="true" />
          How to read your competition result
        </h2>
        <p className="home-section-subtext">
          The published table shows rank, speed, accuracy, mistakes and the final competition score.
          Compare both speed and accuracy before deciding what to practise next.
        </p>
        <div className="th-grid cr-cols-3">
          {READ_GUIDE.map(item => (
            <div key={item.title} className={`th-card cr-guide-card ${item.tone}`}>
              <div className="cr-guide-top">
                <div className="th-icon"><FontAwesomeIcon icon={item.icon} aria-hidden="true" /></div>
                <span className="th-pill">{item.tag}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. How the ranking is decided */}
      <section aria-labelledby="cr-score-heading">
        <h2 className="home-section-heading" id="cr-score-heading">
          <FontAwesomeIcon icon={faBalanceScale} className="home-section-icon" aria-hidden="true" />
          How the ranking is decided
        </h2>
        <p className="home-section-subtext">
          The final score is one weighted number. The same formula is applied to every participant.
        </p>
        <div className="th-grid cr-cols-4">
          {SCORE_WEIGHTS.map(item => (
            <div key={item.title} className={`th-card cr-weight-card ${item.tone}`}>
              <div className="cr-weight">{item.weight}</div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
        <p className="cr-note">
          <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
          <span>
            Final score = 50% speed + 20% accuracy + 20% efficiency + 10% completion. Equal scores are
            separated by net speed, then by accuracy, then by fewer mistakes per 100 words, then by the earlier submission.
            Competitions held before October 2026 keep the scores they were ranked with. A competition rank is not a government result and
            does not predict any recruitment outcome.
          </span>
        </p>
      </section>

      {/* 5. Questions */}
      <section aria-labelledby="cr-faq-heading">
        <h2 className="home-section-heading" id="cr-faq-heading">
          <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" aria-hidden="true" />
          Competition Result Questions
        </h2>
        <p className="home-section-subtext">Short answers about publication, ties, fairness and result queries.</p>
        <div className="th-grid cr-cols-2">
          {FAQS.map(item => (
            <div key={item.q} className="cr-faq-item">
              <span className="cr-faq-topic">{item.topic}</span>
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Next steps */}
      <section className="cr-next" aria-labelledby="cr-next-heading">
        <div className="cr-next-copy">
          <h2 id="cr-next-heading">Prepare for the next competition</h2>
          <p>Practise on timed passages, then join the next scheduled live test.</p>
        </div>
        <div className="cr-next-actions">
          <Link to="/live-typing-test" className="th-btn th-btn--primary">
            Live Typing Test <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
          </Link>
          <Link to="/exam-wise-test" className="th-btn th-btn--secondary">Exam Wise Test</Link>
          <Link to="/typing-certificate-test" className="th-btn th-btn--secondary">Certificate Test</Link>
        </div>
      </section>
    </div>
  );
};

export default CompetitionResults;
