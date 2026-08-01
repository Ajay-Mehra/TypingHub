import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';
import './LiveTypingTest.css';

interface LiveExam {
  _id: string;
  name: string;
  date: string;
  isLive: boolean;
  examLink?: string;
  passage: string;
  timeLimit: number;
}

const LiveExamTest: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [exam, setExam] = useState<LiveExam | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExam = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/live-exams/${id}`);
        if (!res.ok) throw new Error('Exam not found');
        const data = await res.json();
        setExam(data);
        setError(null);
      } catch (err: any) {
        setError('Could not load exam');
      } finally {
        setLoading(false);
      }
    };
    fetchExam();
  }, [id]);

  if (loading) return <div style={{ textAlign: 'center', padding: '40px' }}>Loading exam...</div>;
  if (error || !exam) return <div style={{ color: 'red', textAlign: 'center', padding: '40px' }}>{error || 'Exam not found'}</div>;

  const config = {
    testName: exam.name,
    timeLimit: exam.timeLimit * 60, // convert minutes to seconds
    passageCategory: 'Live Exam',
    qualificationCriteria: { minWpm: 25, minAccuracy: 85 },
    customPassage: exam.passage,
    onTestComplete: async (results: any) => {
      try {
        await fetch(`/api/live-exams/${id}/submit`, {
          method: 'POST',
          headers: { 'Content-Content-Type': 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({
            examId: id,
            netSpeed: results.netSpeed,
            grossSpeed: results.grossSpeed,
            accuracy: results.accuracy,
            mistakes: results.mistakes,
            timeTaken: results.timeTaken
          })
        });
      } catch (e) {
        console.error('Error submitting live exam result:', e);
      }
    }
  };

  return (
    <div className="live-typing-test-page" style={{ padding: '0' }}>
      <Helmet>
        <title>{`Live Exam: ${exam.name} — TypingHub`}</title>
        <meta name="description" content={`Participate in the live typing exam: ${exam.name}. Standardized exam conditions with instant evaluation.`} />
        <link rel="canonical" href={`https://typinghub.in/live-exam/${id}`} />
      </Helmet>
      <TypingEngine
        config={config}
        backButton={
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/live-typing-test')}
          >
            ← Back to Live Exams
          </button>
        }
      />
    </div>
  );
};

export default LiveExamTest; 