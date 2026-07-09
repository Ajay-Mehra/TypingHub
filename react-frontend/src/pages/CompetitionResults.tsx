import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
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

  if (loading) {
    return (
      <div className="cr-loading">
        <div className="cr-spinner"></div>
        <p>Loading competition results...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cr-error">
        <FontAwesomeIcon icon={faTrophy} className="cr-error-icon" />
        <h2>Results Not Available</h2>
        <p>{error}</p>
        <p>Results will be available after the competition ends and admin publishes them.</p>
      </div>
    );
  }

  if (!competitionStatus?.resultsPublished) {
    return (
      <div className="cr-not-published">
        <FontAwesomeIcon icon={faTrophy} className="cr-not-published-icon" />
        <h2>Results Not Yet Published</h2>
        <p>The competition results have not been published yet. Please check back later.</p>
      </div>
    );
  }

  const top3 = results.slice(0, 3);

  return (
    <>
      <Helmet>
        <title>Typing Competition Results & Rankings — TypingHub</title>
        <meta name="description" content="View the latest weekly typing competition results, final rankings, winner list and prize details on TypingHub. Check your rank, speed score and accuracy in the competition." />
        <meta name="keywords" content="typing competition results, TypingHub competition winners, typing speed competition ranking, weekly typing contest results" />
        <link rel="canonical" href="https://typinghub.in/competition-results" />
        <meta property="og:title" content="Typing Competition Results & Rankings — TypingHub" />
        <meta property="og:description" content="Latest weekly typing competition results, rankings, and prize winners on TypingHub." />
        <meta property="og:url" content="https://typinghub.in/competition-results" />
      </Helmet>

      <div className="cr-page">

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
