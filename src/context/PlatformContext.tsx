import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AI_TUTORS,
  FREE_DAILY_CHAT_LIMIT,
  LEARNING_MODES
} from '../data/platformData';
import {
  DEFAULT_ONBOARDING,
  DEFAULT_PREFERENCES,
  DEFAULT_PROGRESS,
  generatePersonalizedPlan
} from '../data/platformDefaults';
import type {
  ActivityHistoryEntry,
  AiTutor,
  ChatConversation,
  FeedbackRecord,
  FlashcardItem,
  LearningModeId,
  NavSectionId,
  OnboardingProfile,
  PlatformProgress,
  UserAccount,
  UserPreferences
} from '../types/platform';
import {
  fetchCurrentUser,
  getLanguageLabel,
  loadProgressFromServer,
  setAuthToken,
  syncProgressToServer,
  updateServerProfile
} from '../services/platformApi';

const ONBOARDING_STORAGE_KEY = 'muvlern_onboarding_v2';
const PROGRESS_STORAGE_KEY = 'muvlern_platform_progress_v2';
const CONVERSATIONS_STORAGE_KEY = 'muvlern_conversations_v2';
const LOCAL_USER_STORAGE_KEY = 'muvlern_local_user_v2';

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

interface PlatformContextValue {
  user: UserAccount | null;
  onboarding: OnboardingProfile;
  progress: PlatformProgress;
  conversations: ChatConversation[];
  activeNav: NavSectionId;
  activeMode: LearningModeId | null;
  selectedTutor: AiTutor;
  showOnboarding: boolean;
  authModalMode: 'none' | 'login' | 'register' | 'verify' | 'reset';
  isAuthenticated: boolean;
  isPremium: boolean;
  setActiveNav: (nav: NavSectionId) => void;
  setActiveMode: (mode: LearningModeId | null) => void;
  openLearningMode: (mode: LearningModeId) => void;
  setShowOnboarding: (show: boolean) => void;
  setAuthModalMode: (mode: 'none' | 'login' | 'register' | 'verify' | 'reset') => void;
  updateOnboarding: (partial: Partial<OnboardingProfile>) => void;
  completeOnboarding: () => void;
  setUserAccount: (account: UserAccount | null) => void;
  logout: () => void;
  selectTutor: (tutorId: string) => void;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  updateUserName: (name: string) => void;
  recordActivity: (entry: {
    mode: string;
    title: string;
    xpEarned: number;
    minutesSpent?: number;
    exercisesDelta?: number;
    wordsDelta?: number;
  }) => void;
  addFeedbackRecord: (record: Omit<FeedbackRecord, 'id' | 'date'>) => void;
  updateProgress: (updater: (prev: PlatformProgress) => PlatformProgress) => void;
  upsertConversation: (conv: ChatConversation) => void;
  canAccessMode: (modeId: LearningModeId) => boolean;
  canAccessTutor: (tutorId: string) => boolean;
  getRemainingFreeChatMessages: () => number;
  incrementDailyChatCount: () => void;
  buildAiUserContext: () => Record<string, unknown>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [onboarding, setOnboarding] = useState<OnboardingProfile>(() => {
    try {
      const saved = localStorage.getItem(ONBOARDING_STORAGE_KEY);
      if (saved) return { ...DEFAULT_ONBOARDING, ...JSON.parse(saved) };
    } catch { /* ignore */ }
    return DEFAULT_ONBOARDING;
  });

  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_USER_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return null;
  });

  const [progress, setProgress] = useState<PlatformProgress>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_PROGRESS, ...parsed };
      }
    } catch { /* ignore */ }
    return DEFAULT_PROGRESS;
  });

  const [conversations, setConversations] = useState<ChatConversation[]>(() => {
    try {
      const saved = localStorage.getItem(CONVERSATIONS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return [];
  });

  const [activeNav, setActiveNav] = useState<NavSectionId>('dashboard');
  const [activeMode, setActiveMode] = useState<LearningModeId | null>(null);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => !onboarding.completed && !user?.onboarding?.completed);
  const [authModalMode, setAuthModalMode] = useState<'none' | 'login' | 'register' | 'verify' | 'reset'>('none');

  // Load authenticated user + progress from backend on mount
  useEffect(() => {
    fetchCurrentUser().then((remoteUser) => {
      if (remoteUser) {
        setUser(remoteUser);
        if (remoteUser.onboarding && Object.keys(remoteUser.onboarding).length > 0) {
          setOnboarding((prev) => ({ ...prev, ...remoteUser.onboarding }));
          if (remoteUser.onboarding.completed) {
            setShowOnboarding(false);
          }
        }
      }
    });

    loadProgressFromServer().then((remoteProgress) => {
      if (remoteProgress) {
        setProgress((prev) => ({
          ...prev,
          ...remoteProgress,
          xp: Math.max(prev.xp, remoteProgress.xp || 0),
          totalMinutesLearned: Math.max(prev.totalMinutesLearned, remoteProgress.totalMinutesLearned || 0)
        }));
      }
    });
  }, []);

  // Persist locally & sync
  useEffect(() => {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(onboarding));
  }, [onboarding]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(LOCAL_USER_STORAGE_KEY);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    syncProgressToServer(progress);
  }, [progress]);

  useEffect(() => {
    localStorage.setItem(CONVERSATIONS_STORAGE_KEY, JSON.stringify(conversations));
  }, [conversations]);

  // Real active-session timer: tracks actual minutes spent while app is visible
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        const today = todayIsoDate();
        setProgress((prev) => {
          const dayLog = prev.dailyActivity[today] || {
            date: today,
            minutes: 0,
            xp: 0,
            interactions: 0,
            modesUsed: []
          };
          return {
            ...prev,
            totalMinutesLearned: prev.totalMinutesLearned + 1,
            dailyActivity: {
              ...prev.dailyActivity,
              [today]: {
                ...dayLog,
                minutes: dayLog.minutes + 1
              }
            }
          };
        });
      }
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const isAuthenticated = Boolean(user);
  const isPremium = user?.plan === 'premium' && user?.subscriptionStatus === 'active';
  const selectedTutorId = user?.selectedTutorId || 'clara';
  const selectedTutor = AI_TUTORS.find((t) => t.id === selectedTutorId) || AI_TUTORS[0];

  const updateOnboarding = useCallback(
    (partial: Partial<OnboardingProfile>) => {
      setOnboarding((prev) => {
        const next = { ...prev, ...partial };
        if (user) {
          setUser((u) => (u ? { ...u, onboarding: next } : u));
          updateServerProfile({ onboarding: next });
        }
        return next;
      });
    },
    [user]
  );

  const completeOnboarding = useCallback(() => {
    setOnboarding((prev) => {
      const generatedPlan = generatePersonalizedPlan(prev);
      const next: OnboardingProfile = {
        ...prev,
        completed: true,
        currentStep: 10,
        generatedPlan
      };
      if (user) {
        setUser((u) => (u ? { ...u, onboarding: next } : u));
        updateServerProfile({ onboarding: next });
      }
      return next;
    });
    setShowOnboarding(false);
  }, [user]);

  const setUserAccount = useCallback((account: UserAccount | null) => {
    setUser(account);
    if (account?.onboarding && Object.keys(account.onboarding).length > 0) {
      setOnboarding((prev) => ({ ...prev, ...account.onboarding }));
    }
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    setActiveNav('dashboard');
    setActiveMode(null);
  }, []);

  const selectTutor = useCallback(
    (tutorId: string) => {
      const tutor = AI_TUTORS.find((t) => t.id === tutorId);
      if (!tutor) return;
      if (tutor.isPremium && !isPremium) {
        setActiveNav('plans');
        return;
      }
      if (user) {
        setUser((u) => (u ? { ...u, selectedTutorId: tutorId } : u));
        updateServerProfile({ selectedTutorId: tutorId });
      }
    },
    [isPremium, user]
  );

  const updatePreferences = useCallback(
    (prefs: Partial<UserPreferences>) => {
      if (!user) return;
      const merged = { ...DEFAULT_PREFERENCES, ...user.preferences, ...prefs };
      setUser((u) => (u ? { ...u, preferences: merged } : u));
      updateServerProfile({ preferences: merged });
    },
    [user]
  );

  const updateUserName = useCallback(
    (name: string) => {
      if (!user) return;
      setUser((u) => (u ? { ...u, name } : u));
      updateServerProfile({ name });
    },
    [user]
  );

  const recordActivity = useCallback(
    (entry: {
      mode: string;
      title: string;
      xpEarned: number;
      minutesSpent?: number;
      exercisesDelta?: number;
      wordsDelta?: number;
    }) => {
      const today = todayIsoDate();
      const yesterday = yesterdayIsoDate();

      setProgress((prev) => {
        const newXp = prev.xp + entry.xpEarned;
        const newLevel = Math.floor(newXp / 100) + 1;

        let newDailyStreak = prev.currentDailyStreak;
        if (prev.lastPracticeDate === today) {
          newDailyStreak = Math.max(1, prev.currentDailyStreak);
        } else if (prev.lastPracticeDate === yesterday) {
          newDailyStreak = prev.currentDailyStreak + 1;
        } else {
          newDailyStreak = 1;
        }

        const longest = Math.max(prev.longestStreak, newDailyStreak);
        const dayLog = prev.dailyActivity[today] || {
          date: today,
          minutes: 0,
          xp: 0,
          interactions: 0,
          modesUsed: []
        };

        const modesUsed = dayLog.modesUsed.includes(entry.mode)
          ? dayLog.modesUsed
          : [...dayLog.modesUsed, entry.mode];

        const historyItem: ActivityHistoryEntry = {
          id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toISOString(),
          mode: entry.mode,
          title: entry.title,
          xpEarned: entry.xpEarned,
          minutesSpent: entry.minutesSpent || 1
        };

        return {
          ...prev,
          xp: newXp,
          level: newLevel,
          lastActiveDate: new Date().toISOString(),
          currentDailyStreak: newDailyStreak,
          longestStreak: longest,
          lastPracticeDate: today,
          exercisesCompletedCount: prev.exercisesCompletedCount + (entry.exercisesDelta || 0),
          wordsLearnedCount: prev.wordsLearnedCount + (entry.wordsDelta || 0),
          dailyActivity: {
            ...prev.dailyActivity,
            [today]: {
              ...dayLog,
              minutes: dayLog.minutes + (entry.minutesSpent || 0),
              xp: dayLog.xp + entry.xpEarned,
              interactions: dayLog.interactions + 1,
              modesUsed
            }
          },
          activityHistory: [historyItem, ...prev.activityHistory].slice(0, 100)
        };
      });
    },
    []
  );

  const addFeedbackRecord = useCallback((record: Omit<FeedbackRecord, 'id' | 'date'>) => {
    setProgress((prev) => {
      const fullRecord: FeedbackRecord = {
        ...record,
        id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        date: new Date().toISOString()
      };

      const c = record.criteria;
      const hasValidScores = c.grammar > 0 || c.vocabulary > 0 || c.clarity > 0;
      let nextCompetencies = prev.competencies;

      if (hasValidScores) {
        const n = prev.competencies.evaluatedSamplesCount;
        const avg = (oldVal: number, newVal: number) =>
          Math.round(((oldVal * n + newVal * 20) / (n + 1)) * 10) / 10;

        nextCompetencies = {
          grammar: avg(prev.competencies.grammar, c.grammar),
          vocabulary: avg(prev.competencies.vocabulary, c.vocabulary),
          sentenceConstruction: avg(prev.competencies.sentenceConstruction, c.sentenceConstruction),
          comprehension: avg(prev.competencies.comprehension, c.comprehension),
          naturalness: avg(prev.competencies.naturalness, c.naturalness),
          clarity: avg(prev.competencies.clarity, c.clarity),
          evaluatedSamplesCount: n + 1
        };
      }

      return {
        ...prev,
        competencies: nextCompetencies,
        feedbackHistory: [fullRecord, ...prev.feedbackHistory].slice(0, 100)
      };
    });
  }, []);

  const updateProgress = useCallback((updater: (prev: PlatformProgress) => PlatformProgress) => {
    setProgress((prev) => updater(prev));
  }, []);

  const upsertConversation = useCallback((conv: ChatConversation) => {
    setConversations((prev) => {
      const idx = prev.findIndex((c) => c.id === conv.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = conv;
        return copy;
      }
      return [conv, ...prev];
    });
  }, []);

  const canAccessMode = useCallback(
    (modeId: LearningModeId): boolean => {
      const meta = LEARNING_MODES.find((m) => m.id === modeId);
      if (!meta) return false;
      if (!meta.isPremium) return true;
      return isPremium;
    },
    [isPremium]
  );

  const canAccessTutor = useCallback(
    (tutorId: string): boolean => {
      const tutor = AI_TUTORS.find((t) => t.id === tutorId);
      if (!tutor) return false;
      if (!tutor.isPremium) return true;
      return isPremium;
    },
    [isPremium]
  );

  const getRemainingFreeChatMessages = useCallback((): number => {
    if (isPremium) return 9999;
    const today = todayIsoDate();
    if (progress.dailyFreeChatCount.date !== today) return FREE_DAILY_CHAT_LIMIT;
    return Math.max(0, FREE_DAILY_CHAT_LIMIT - progress.dailyFreeChatCount.count);
  }, [isPremium, progress.dailyFreeChatCount]);

  const incrementDailyChatCount = useCallback(() => {
    if (isPremium) return;
    const today = todayIsoDate();
    setProgress((prev) => {
      const count = prev.dailyFreeChatCount.date === today ? prev.dailyFreeChatCount.count + 1 : 1;
      return {
        ...prev,
        dailyFreeChatCount: { date: today, count }
      };
    });
  }, [isPremium]);

  const openLearningMode = useCallback((mode: LearningModeId) => {
    setActiveNav('modes');
    setActiveMode(mode);
  }, []);

  const buildAiUserContext = useCallback(() => {
    return {
      targetLanguage: getLanguageLabel(onboarding.targetLanguage),
      translationLanguage: getLanguageLabel(onboarding.translationLanguage),
      cefrLevel: onboarding.cefrLevel || 'A1',
      learningGoal: onboarding.learningGoal || 'conversation',
      learningStyle: onboarding.learningStyle || 'mixed',
      purposes: onboarding.purposes,
      tutorName: selectedTutor.name,
      tutorInstruction: selectedTutor.systemInstruction
    };
  }, [onboarding, selectedTutor]);

  return (
    <PlatformContext.Provider
      value={{
        user,
        onboarding,
        progress,
        conversations,
        activeNav,
        activeMode,
        selectedTutor,
        showOnboarding,
        authModalMode,
        isAuthenticated,
        isPremium,
        setActiveNav,
        setActiveMode,
        openLearningMode,
        setShowOnboarding,
        setAuthModalMode,
        updateOnboarding,
        completeOnboarding,
        setUserAccount,
        logout,
        selectTutor,
        updatePreferences,
        updateUserName,
        recordActivity,
        addFeedbackRecord,
        updateProgress,
        upsertConversation,
        canAccessMode,
        canAccessTutor,
        getRemainingFreeChatMessages,
        incrementDailyChatCount,
        buildAiUserContext
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}

export type { FlashcardItem };
