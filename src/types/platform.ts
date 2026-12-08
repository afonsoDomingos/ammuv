import type { UserStats } from './game';

export type NavSectionId =
  | 'dashboard'
  | 'courses'
  | 'explore'
  | 'modes'
  | 'tutors'
  | 'progress'
  | 'feedback'
  | 'plans'
  | 'invites'
  | 'account';

export type LearningModeId =
  | 'chat'
  | 'sentence'
  | 'word'
  | 'dialogue'
  | 'flashcards'
  | 'podcasts'
  | 'call'
  | 'simulations'
  | 'debates'
  | 'characters'
  | 'photo';

export type CefrLevel =
  | 'pre_a1'
  | 'A1'
  | 'A2'
  | 'B1'
  | 'B2'
  | 'C1'
  | 'C2'
  | 'unknown';

export type LearningGoalId =
  | 'basics'
  | 'conversation'
  | 'fluency'
  | 'professional'
  | 'academic'
  | 'travel'
  | 'other';

export type LearningStyleId =
  | 'speaking'
  | 'reading'
  | 'listening'
  | 'writing'
  | 'mixed';

export type PlanTier = 'free' | 'premium';
export type BillingCycle = 'monthly' | 'annual';

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  speechLang: string;
  flag: string;
}

export interface OnboardingProfile {
  targetLanguage: string;
  translationLanguage: string;
  ageRange: string;
  learningGoal: LearningGoalId | '';
  cefrLevel: CefrLevel | '';
  learningStyle: LearningStyleId | '';
  dailyMinutes: number;
  purposes: string[];
  completed: boolean;
  currentStep: number;
  generatedPlan?: {
    recommendedModes: LearningModeId[];
    shortTermGoals: string[];
    initialRoadmap: string[];
    summary: string;
  };
}

export interface UserPreferences {
  dailyReminders: boolean;
  emailUpdates: boolean;
  voiceAutoPlay: boolean;
  privacyPublicProfile: boolean;
  allowLearningAnalytics: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  authProvider: 'email' | 'google';
  plan: PlanTier;
  subscriptionStatus: 'none' | 'active' | 'canceled' | 'past_due';
  billingCycle: BillingCycle | null;
  selectedTutorId: string;
  onboarding: OnboardingProfile;
  preferences: UserPreferences;
  referralCode: string;
  invitedCount: number;
  createdAt: string;
}

export interface AiTutor {
  id: string;
  name: string;
  title: string;
  personality: string;
  specialty: string;
  supportedLanguages: string[];
  communicationLevel: string;
  interactionType: string;
  isPremium: boolean;
  accentColor: string;
  softBg: string;
  initials: string;
  systemInstruction: string;
  greetingTemplate: string;
}

export interface VirtualCharacter {
  id: string;
  name: string;
  role: string;
  eraOrSetting: string;
  personality: string;
  topics: string[];
  isPremium: boolean;
  accentColor: string;
  initials: string;
  systemInstruction: string;
}

export interface MessageAnalysis {
  originalText: string;
  isNatural: boolean;
  suggestedCorrection: string;
  translation: string;
  grammarExplanation: string;
  feedbackSummary: string;
  expressionSuggestions: string[];
  communicationEvaluation: string;
  recommendedExercise: string;
  whatWentWell: string;
  needsImprovement: string;
  evaluatedCriteria: {
    grammar: number;
    vocabulary: number;
    sentenceConstruction: number;
    comprehension: number;
    naturalness: number;
    clarity: number;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  translation?: string;
  timestamp: string;
  tutorId?: string;
  analysis?: MessageAnalysis;
}

export interface ChatConversation {
  id: string;
  title: string;
  tutorId: string;
  mode: LearningModeId;
  language: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface FeedbackRecord {
  id: string;
  date: string;
  mode: LearningModeId;
  userInput: string;
  whatWentWell: string;
  needsImprovement: string;
  suggestedCorrection: string;
  explanation: string;
  recommendedExercise: string;
  criteria: {
    grammar: number;
    vocabulary: number;
    sentenceConstruction: number;
    comprehension: number;
    naturalness: number;
    clarity: number;
    pronunciation?: number;
  };
}

export interface FlashcardItem {
  id: string;
  language: string;
  front: string;
  back: string;
  example: string;
  phonetic?: string;
  synonyms?: string[];
  category: string;
  status: 'new' | 'review' | 'learned';
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewAt: string;
}

export interface DailyActivityLog {
  date: string; // YYYY-MM-DD
  minutes: number;
  xp: number;
  interactions: number;
  modesUsed: string[];
}

export interface ActivityHistoryEntry {
  id: string;
  timestamp: string;
  mode: string;
  title: string;
  xpEarned: number;
  minutesSpent: number;
}

export interface CompetencyScores {
  grammar: number;
  vocabulary: number;
  sentenceConstruction: number;
  comprehension: number;
  naturalness: number;
  clarity: number;
  evaluatedSamplesCount: number;
}

export interface TransactionRecord {
  id: string;
  date: string;
  planName: string;
  billingCycle: BillingCycle;
  amount: number;
  currency: string;
  status: 'paid' | 'failed' | 'refunded' | 'pending';
  reference?: string;
}

export interface PlatformProgress extends UserStats {
  currentDailyStreak: number;
  longestStreak: number;
  lastPracticeDate: string; // YYYY-MM-DD
  totalMinutesLearned: number;
  exercisesCompletedCount: number;
  wordsLearnedCount: number;
  dailyActivity: Record<string, DailyActivityLog>;
  activityHistory: ActivityHistoryEntry[];
  feedbackHistory: FeedbackRecord[];
  competencies: CompetencyScores;
  flashcards: FlashcardItem[];
  dailyFreeChatCount: {
    date: string;
    count: number;
  };
  transactions: TransactionRecord[];
}

export interface LearningModeMeta {
  id: LearningModeId;
  name: string;
  shortDescription: string;
  longDescription: string;
  isPremium: boolean;
  category: 'conversacao' | 'vocabulario' | 'imersao' | 'avancado';
  illustrationType: LearningModeId;
}

export interface BillingConfigStatus {
  configured: boolean;
  provider: 'stripe' | 'unconfigured';
  currency: string;
  taxRatePercent: number;
  monthlyPrice: number | null;
  annualPrice: number | null;
  missingEnvVars: string[];
  message: string;
}
