import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTrophy,
  faMedal,
  faCrown,
  faUsers,
  faCalendarAlt,
  faCheckCircle
} from '@fortawesome/free-solid-svg-icons';
import { useCompetition } from '../contexts/CompetitionContext';
import { API_CONFIG } from '../config/api';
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

const getRankBadgeClass = (rank: number) => {
  if (rank === 1) return 'r1';
  if (rank === 2) return 'r2';
  if (rank === 3) return 'r3';
  return '';
};

const getRankIcon = (rank: number) => {
  if (rank === 1) return <span>🥇</span>;
  if (rank === 2) return <span>🥈</span>;
  if (rank === 3) return <span>🥉</span>;
  return <span>{rank}</span>;
};

const CompetitionResults: React.FC = () => {
  const { competitionStatus } = useCompetition();
  const [results, setResults] = useState<CompetitionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_CONFIG.BASE_URL}/competition/public-results`);
      const data = await response.json();
      if (data.success) {
        const processed = data.data.results.map((r: any) => ({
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
          wordAccuracy: r.wordAccuracy || r.accuracy || 0,
        }));
        setResults(processed);
      } else {
        setError(data.message || 'Failed to fetch results');
      }
    } catch (err) {
      setError('Error fetching competition results');
    } finally {
      setLoading(false);
    }
  };

  const metadata = (
    <Helmet>
      <title>Typing Competition Results & Rankings — TypingHub</title>
      <meta name="description" content="Check published TypingHub competition rankings, net speed, accuracy and prize details. Learn how to read the results and report a result query." />
      <link rel="canonical" href="https://typinghub.in/competition-results" />
      <meta property="og:title" content="Typing Competition Results & Rankings — TypingHub" />
      <meta property="og:description" content="Published TypingHub competition results and help understanding your ranking." />
      <meta property="og:url" content="https://typinghub.in/competition-results" />
    </Helmet>
  );

  if (loading || error || !competitionStatus?.resultsPublished) {
    return (
      <>
        {metadata}
        <div id="competition-results-page" className="cr-page">
          <div className="cr-header"><div className="cr-header-text">
            <h1>Competition Results</h1>
            <p>Published rankings from TypingHub typing competitions</p>
          </div></div>
          <section className="cr-not-published" aria-live="polite">
            <FontAwesomeIcon icon={faTrophy} className="cr-not-published-icon" />
            <h2>{loading ? 'Checking results' : error ? 'Results currently unavailable' : 'Results not yet published'}</h2>
            <p>{loading ? 'Loading the current publication status.' : error ? 'We could not load the results. Please try again later.' : 'Rankings appear after the competition ends and results are published.'}</p>
          </section>
          <section className="cr-table-section">
            <h2>How to read your competition result</h2>
            <p>The published table shows rank, net typing speed, accuracy, mistakes and the final competition score. Gross WPM measures typing pace; net WPM also reflects errors. Compare both speed and accuracy before deciding what to practise next.</p>
            <p>A personal practice score is separate from a competition ranking. The ranking is available only when the competition results are published; this page does not predict winners or prize eligibility.</p>
            <p>For a result query, use <Link to="/support">TypingHub support</Link> and provide the competition date and the result you want checked. Do not post private account or payment details publicly.</p>
            <p>While waiting, try a <Link to="/typing-test">free typing test</Link> or review the <Link to="/live-typing-test">competition page</Link> for the current event information.</p>
          </section>
        </div>
      </>
    );
  }

  const top3 = results.slice(0, 3);

  return (
    <>
      {metadata}

      <div id="competition-results-page" className="cr-page">

        {/* Header */}
        <div className="cr-header">
          <div className="cr-header-icon">
            <FontAwesomeIcon icon={faTrophy} />
          </div>
          <div className="cr-header-text">
            <h1>Competition Results</h1>
            <p>Final Rankings &amp; Winners</p>
          </div>
          <div className="cr-header-meta">
            <div className="cr-meta-pill">
              <FontAwesomeIcon icon={faUsers} />
              <span>{results.length} Participants</span>
            </div>
            <div className="cr-meta-pill">
              <FontAwesomeIcon icon={faCheckCircle} />
              <span>Results Published</span>
            </div>
            <div className="cr-meta-pill">
              <FontAwesomeIcon icon={faCalendarAlt} />
              <span>{new Date().toLocaleDateString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Top 3 Podium */}
        {top3.length > 0 && (
          <div className="cr-podium">
            {top3.map((result) => (
              <div key={result.rank} className={`cr-podium-card rank-${result.rank}`}>
                <div className="cr-podium-rank">{getRankIcon(result.rank)}</div>
                <h3 className="cr-podium-name">{result.name}</h3>
                <div className="cr-podium-stats">
                  <div className="cr-stat">
                    <span className="cr-stat-label">Net WPM</span>
                    <span className="cr-stat-value">{result.netSpeed?.toFixed(1)}</span>
                  </div>
                  <div className="cr-stat">
                    <span className="cr-stat-label">Accuracy</span>
                    <span className="cr-stat-value">{result.accuracy?.toFixed(1)}%</span>
                  </div>
                  <div className="cr-stat">
                    <span className="cr-stat-label">Mistakes</span>
                    <span className="cr-stat-value">{result.mistakes || 0}</span>
                  </div>
                  <div className="cr-stat">
                    <span className="cr-stat-label">Time</span>
                    <span className="cr-stat-value">{(result.timeTaken / 60).toFixed(1)}m</span>
                  </div>
                  <div className="cr-stat">
                    <span className="cr-stat-label">Spd Score</span>
                    <span className="cr-stat-value">{result.speedScore?.toFixed(1)}</span>
                  </div>
                  <div className="cr-stat">
                    <span className="cr-stat-label">Acc Score</span>
                    <span className="cr-stat-value">{result.accuracyScore?.toFixed(1)}</span>
                  </div>
                </div>
                {result.prize > 0 && (
                  <div className="cr-podium-prize">🏆 Prize: ₹{result.prize}</div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Full Rankings Table */}
        <div className="cr-table-section">
          <div className="cr-table-header">
            <FontAwesomeIcon icon={faTrophy} style={{ color: '#1e3a8a', fontSize: '0.9rem' }} />
            <h3>Complete Rankings</h3>
          </div>
          <div className="cr-table-wrapper">
            <table className="cr-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Name</th>
                  <th>Gross WPM</th>
                  <th>Net WPM</th>
                  <th>Accuracy</th>
                  <th>Word Acc.</th>
                  <th>Mistakes</th>
                  <th>Backspaces</th>
                  <th>Total Words</th>
                  <th>Correct</th>
                  <th>Time (min)</th>
                  <th>Spd Score</th>
                  <th>Acc Score</th>
                  <th>Eff Score</th>
                  <th>Final Score</th>
                  <th>Prize</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, index) => (
                  <tr key={index} className={`cr-rank-${result.rank <= 3 ? result.rank : ''}`}>
                    <td>
                      <span className={`cr-rank-badge ${getRankBadgeClass(result.rank)}`}>
                        {result.rank}
                      </span>
                    </td>
                    <td className="cr-name-cell">{result.name}</td>
                    <td>{result.grossSpeed?.toFixed(1) || '—'}</td>
                    <td><strong>{result.netSpeed?.toFixed(1)}</strong></td>
                    <td>{result.accuracy?.toFixed(1)}%</td>
                    <td>{result.wordAccuracy?.toFixed(1)}%</td>
                    <td>{result.mistakes || 0}</td>
                    <td>{result.backspaces || 0}</td>
                    <td>{result.totalWords || 0}</td>
                    <td>{result.correctWords || 0}</td>
                    <td>{(result.timeTaken / 60).toFixed(1)}</td>
                    <td>{result.speedScore?.toFixed(1) || '—'}</td>
                    <td>{result.accuracyScore?.toFixed(1) || '—'}</td>
                    <td>{result.efficiencyScore?.toFixed(1) || '—'}</td>
                    <td>
                      <span className="cr-score-pill">{result.finalScore?.toFixed(1) || 'N/A'}</span>
                    </td>
                    <td className="cr-prize-cell">
                      {result.prize > 0 ? `₹${result.prize}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </>
  );
};

export default CompetitionResults;
