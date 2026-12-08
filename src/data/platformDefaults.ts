import { STARTER_FLASHCARDS } from './platformData';
import { getLanguageLabel } from '../services/platformApi';
import type {
  LearningModeId,
  OnboardingProfile,
  PlatformProgress,
  UserPreferences
} from '../types/platform';

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export const DEFAULT_ONBOARDING: OnboardingProfile = {
  targetLanguage: 'en',
  translationLanguage: 'pt-PT',
  ageRange: '',
  learningGoal: '',
  cefrLevel: '',
  learningStyle: '',
  dailyMinutes: 15,
  purposes: [],
  completed: false,
  currentStep: 1
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  dailyReminders: true,
  emailUpdates: false,
  voiceAutoPlay: true,
  privacyPublicProfile: false,
  allowLearningAnalytics: true
};

export const DEFAULT_PROGRESS: PlatformProgress = {
  xp: 0,
  level: 1,
  streak: 0,
  lastActiveDate: new Date().toISOString(),
  hearts: 5,
  maxHearts: 5,
  completedModules: {},
  unlockedBadges: [],
  currentDailyStreak: 0,
  longestStreak: 0,
  lastPracticeDate: '',
  totalMinutesLearned: 0,
  exercisesCompletedCount: 0,
  wordsLearnedCount: 0,
  dailyActivity: {},
  activityHistory: [],
  feedbackHistory: [],
  competencies: {
    grammar: 0,
    vocabulary: 0,
    sentenceConstruction: 0,
    comprehension: 0,
    naturalness: 0,
    clarity: 0,
    evaluatedSamplesCount: 0
  },
  flashcards: STARTER_FLASHCARDS,
  dailyFreeChatCount: {
    date: todayIsoDate(),
    count: 0
  },
  transactions: []
};

export function generatePersonalizedPlan(onboarding: OnboardingProfile) {
  const recommendedModes: LearningModeId[] = ['chat', 'flashcards'];

  if (onboarding.learningStyle === 'speaking') {
    recommendedModes.push('dialogue', 'call', 'simulations');
  } else if (onboarding.learningStyle === 'listening') {
    recommendedModes.push('podcasts', 'dialogue', 'call');
  } else if (onboarding.learningStyle === 'writing') {
    recommendedModes.push('sentence', 'debates', 'word');
  } else if (onboarding.learningStyle === 'reading') {
    recommendedModes.push('word', 'podcasts', 'sentence');
  } else {
    recommendedModes.push('sentence', 'word', 'dialogue');
  }

  if (onboarding.learningGoal === 'professional' || onboarding.purposes.includes('career')) {
    if (!recommendedModes.includes('simulations')) recommendedModes.push('simulations');
  }
  if (onboarding.learningGoal === 'academic' || onboarding.purposes.includes('university')) {
    if (!recommendedModes.includes('debates')) recommendedModes.push('debates');
  }

  const uniqueModes = Array.from(new Set(recommendedModes)).slice(0, 4);
  const langName = getLanguageLabel(onboarding.targetLanguage);
  const mins = onboarding.dailyMinutes || 15;

  const shortTermGoals = [
    `Completar ${mins} minutos diários de prática em ${langName}.`,
    `Dominar as estruturas essenciais do nível ${onboarding.cefrLevel === 'unknown' || !onboarding.cefrLevel ? 'inicial (A1)' : onboarding.cefrLevel}.`,
    `Registar e rever novos termos no módulo de Flashcards com repetição espaçada.`
  ];

  const initialRoadmap = [
    'Sessão 1: Conversa guiada no Chat com IA para diagnosticar conforto comunicativo.',
    'Sessão 2: Construção de frases e vocabulário base nos modos Frase e Palavra.',
    'Sessão 3: Revisão no painel de Feedback Inteligente e prática de expressão oral.'
  ];

  const summary = `Plano configurado para ${langName}, com explicações em ${getLanguageLabel(onboarding.translationLanguage)}, ritmo de ${mins} min/dia e foco em ${onboarding.learningGoal || 'evolução contínua'}.`;

  return {
    recommendedModes: uniqueModes,
    shortTermGoals,
    initialRoadmap,
    summary
  };
}
