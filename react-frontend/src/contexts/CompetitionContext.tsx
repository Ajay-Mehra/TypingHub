import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import axios from 'axios';
import { API_CONFIG } from '../config/api';
import { getAccessToken } from '../utils/authToken';

export interface CompetitionStatus {
  /** False when no competition has been created yet (closed defaults). */
  exists?: boolean;
  title?: string;
  durationSeconds?: number;
  startDate?: string | null;
  endDate?: string | null;
  /** Admin only: whether a real passage has been set. */
  hasUsablePassage?: boolean;
  isRegistrationActive: boolean;
  isCompetitionActive: boolean;
  entryFee: number;
  maxSlots: number;
  minSlots: number;
  prizes: {
    first: number;
    second: number;
    third: number;
  };
  // Only returned to administrators. Entrants receive the passage from
  // /competition/start once their attempt's server clock is running.
  passage?: string;
  totalRegistrations: number;
  totalParticipants: number;
  status: string;
  forceActivate?: boolean;
  resultsPublished?: boolean;
}

interface CompetitionRegistration {
  name: string;
  mobile: string;
  secretId: string;
  paymentId?: string; // Optional for free competitions
  paymentAmount?: number; // Optional for free competitions
  paymentStatus: string;
  hasAttempted: boolean;
  testResult: {
    // Raw Metrics
    grossSpeed: number;
    netSpeed: number;
    accuracy: number;
    wordAccuracy: number;
    mistakes: number;
    backspaces: number;
    totalWords: number;
    correctWords: number;
    incorrectWords: number;
    timeTaken: number;
    // Calculated Scores
    speedScore: number;
    accuracyScore: number;
    efficiencyScore: number;
    completionScore: number;
    finalScore: number;
    // Scoring version 2 (absent on older results)
    scoringVersion?: number;
    passageFinished?: boolean;
    rankingSeconds?: number;
    mistakesPer100?: number;
    actualGrossSpeed?: number;
    actualNetSpeed?: number;
    flags?: string[];
    // Legacy field
    speed: number;
    submittedAt?: Date;
  };
  rank?: number;
  prize: number;
  registeredAt: Date;
  attemptedAt?: Date;
}

interface CompetitionResult {
  secretId: string;
  name: string;
  mobile: string;
  // Raw Metrics
  grossSpeed: number;
  netSpeed: number;
  accuracy: number;
  wordAccuracy: number;
  mistakes: number;
  backspaces: number;
  totalWords: number;
  correctWords: number;
  incorrectWords: number;
  timeTaken: number;
  // Calculated Scores
  speedScore: number;
  accuracyScore: number;
  efficiencyScore: number;
  completionScore: number;
  finalScore: number;
  // Scoring version 2 (absent on older results)
  scoringVersion?: number;
  passageFinished?: boolean;
  rankingSeconds?: number;
  mistakesPer100?: number;
  actualGrossSpeed?: number;
  actualNetSpeed?: number;
  flags?: string[];
  // Legacy field
  speed: number;
  rank: number;
  prize: number;
  submittedAt: Date;
}

interface RegistrationPayload {
  name: string;
  mobile: string;
  paymentId?: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

interface CompetitionContextType {
  competitionStatus: CompetitionStatus | null;
  isLoading: boolean;
  error: string | null;
  fetchCompetitionStatus: () => Promise<void>;
  registerForCompetition: (data: RegistrationPayload) => Promise<{ success: boolean; data?: any; message?: string }>;
  joinCompetition: (data: { name: string; secretId: string }) => Promise<{ success: boolean; data?: any; message?: string; status?: number }>;
  startCompetitionAttempt: (data: { name: string; secretId: string }) => Promise<{ success: boolean; data?: any; message?: string; status?: number }>;
  submitCompetitionResult: (data: {
    secretId: string;
    name: string;
    /** Raw text the participant typed — the server re-scores from this. */
    typedText: string;
    backspaces: number;
    /** Token from /competition/start; ties the result to this attempt. */
    attemptToken?: string;
  }) => Promise<{ success: boolean; data?: any; message?: string }>;
  getAllRegistrations: () => Promise<{ success: boolean; data?: any; message?: string }>;
  getCompetitionResults: () => Promise<{ success: boolean; data?: any; message?: string }>;
  updateCompetitionSettings: (settings: any) => Promise<{ success: boolean; data?: any; message?: string }>;
  deleteAllRegistrations: () => Promise<{ success: boolean; data?: any; message?: string }>;
  deleteAllResults: () => Promise<{ success: boolean; data?: string; message?: string }>;
  publishResults: () => Promise<{ success: boolean; data?: any; message?: string }>;
  unpublishResults: () => Promise<{ success: boolean; data?: any; message?: string }>;
  downloadResultsPDF: () => Promise<{ success: boolean; data?: any; message?: string }>;
}

const CompetitionContext = createContext<CompetitionContextType | undefined>(undefined);

export const useCompetition = () => {
  const context = useContext(CompetitionContext);
  if (context === undefined) {
    throw new Error('useCompetition must be used within a CompetitionProvider');
  }
  return context;
};

interface CompetitionProviderProps {
  children: ReactNode;
}

export const CompetitionProvider: React.FC<CompetitionProviderProps> = ({ children }) => {
  const [competitionStatus, setCompetitionStatus] = useState<CompetitionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCompetitionStatus = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Send the token when there is one: the endpoint is public, but it only
      // includes the competition passage for an authenticated administrator
      // (who needs it to edit the competition).
      const token = getAccessToken();
      const response = await axios.get(`${API_CONFIG.BASE_URL}/competition/status`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });
      
      // console.log('CompetitionContext: API response:', response.data);
      
      if (response.data.success) {
        // console.log('CompetitionContext: Setting competition status:', response.data.data);
        // console.log('CompetitionContext: Previous status:', competitionStatus);
        setCompetitionStatus(response.data.data);
        // console.log('CompetitionContext: Status updated, new value will be:', response.data.data);
      } else {
        setError(response.data.message || 'Failed to fetch competition status');
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error fetching competition status');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const registerForCompetition = async (data: RegistrationPayload) => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Deliberately not logging `data`: it carries the entrant's name and
      // mobile number, and the response carries their secretId — the single
      // credential that lets someone enter the competition as them.
      
      const response = await axios.post(`${API_CONFIG.BASE_URL}/competition/register`, data);
      
      
      if (response.data.success) {
        // Refresh competition status after registration
        await fetchCompetitionStatus();
        return { success: true, data: response.data.data };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error registering for competition';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const postEntrant = async (path: 'join' | 'start', data: { name: string; secretId: string }, fallback: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await axios.post(`${API_CONFIG.BASE_URL}/competition/${path}`, data);

      if (response.data.success) {
        return { success: true, data: response.data.data, status: response.status };
      }
      return { success: false, message: response.data.message, status: response.status };
    } catch (error: any) {
      const message = error.response?.data?.message || fallback;
      setError(message);
      return { success: false, message, status: error.response?.status as number | undefined };
    } finally {
      setIsLoading(false);
    }
  };

  const joinCompetition = (data: { name: string; secretId: string }) =>
    postEntrant('join', data, 'Error joining competition');

  // Starts (or resumes) the attempt. The server records the start time on the
  // first call and returns the passage plus the seconds remaining.
  const startCompetitionAttempt = (data: { name: string; secretId: string }) =>
    postEntrant('start', data, 'Error starting competition');

  // The server recomputes every metric from `typedText` against its own copy
  // of the passage and measures the time taken with its own clock.
  const submitCompetitionResult = async (data: {
    secretId: string;
    name: string;
    typedText: string;
    backspaces: number;
    attemptToken?: string;
  }) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await axios.post(`${API_CONFIG.BASE_URL}/competition/submit-result`, data);
      
      if (response.data.success) {
        // Refresh competition status after submission
        await fetchCompetitionStatus();
        return { success: true, data: response.data.data };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error submitting result';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const getAllRegistrations = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const token = getAccessToken();
      const response = await axios.get(`${API_CONFIG.BASE_URL}/competition/admin/registrations`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        return { success: true, data: response.data.data };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error fetching registrations';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const getCompetitionResults = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const token = getAccessToken();
      const response = await axios.get(`${API_CONFIG.BASE_URL}/competition/admin/results`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        return { success: true, data: response.data.data };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error fetching results';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const updateCompetitionSettings = async (settings: any) => {
    try {
      setIsLoading(true);
      setError(null);
      
      
      const token = getAccessToken();
      const response = await axios.put(`${API_CONFIG.BASE_URL}/competition/admin/settings`, settings, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      
      if (response.data.success) {
        // Refresh competition status after settings update
        await fetchCompetitionStatus();
        return { success: true, data: response.data.data };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error updating settings';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAllRegistrations = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const token = getAccessToken();
      const response = await axios.delete(`${API_CONFIG.BASE_URL}/competition/admin/registrations`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        await fetchCompetitionStatus();
        return { success: true, data: response.data.data };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error deleting registrations';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAllResults = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const token = getAccessToken();
      const response = await axios.delete(`${API_CONFIG.BASE_URL}/competition/admin/results`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        await fetchCompetitionStatus();
        return { success: true, data: response.data.data };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error deleting results';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const publishResults = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const token = getAccessToken();
      const response = await axios.post(`${API_CONFIG.BASE_URL}/competition/admin/publish-results`, {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        await fetchCompetitionStatus();
        return { success: true, data: response.data.data };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error publishing results';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const unpublishResults = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      
      const token = getAccessToken();
      const response = await axios.post(`${API_CONFIG.BASE_URL}/competition/admin/unpublish-results`, {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      
      if (response.data.success) {
        await fetchCompetitionStatus();
        return { success: true, data: response.data.data };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error unpublishing results';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const downloadResultsPDF = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const token = getAccessToken();
      const response = await axios.get(`${API_CONFIG.BASE_URL}/competition/admin/download-results`, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        responseType: 'blob'
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'competition-results.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return { success: true, data: response.data };
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error downloading PDF';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch competition status on mount
  useEffect(() => {
    fetchCompetitionStatus();
  }, []);

  // Debug logging when competitionStatus changes - REMOVED to prevent noise
  // useEffect(() => {
  //   console.log('CompetitionContext: competitionStatus state changed to:', competitionStatus);
  // }, [competitionStatus]);

  const value: CompetitionContextType = {
    competitionStatus,
    isLoading,
    error,
    fetchCompetitionStatus,
    registerForCompetition,
    joinCompetition,
    startCompetitionAttempt,
    submitCompetitionResult,
    getAllRegistrations,
    getCompetitionResults,
    updateCompetitionSettings,
    deleteAllRegistrations,
    deleteAllResults,
    publishResults,
    unpublishResults,
    downloadResultsPDF
  };

  return (
    <CompetitionContext.Provider value={value}>
      {children}
    </CompetitionContext.Provider>
  );
};

