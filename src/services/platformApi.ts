import { LEARNING_LANGUAGES, TRANSLATION_LANGUAGES } from '../data/platformData';
import type {
  BillingCycle,
  BillingConfigStatus,
  OnboardingProfile,
  PlatformProgress,
  UserAccount,
  UserPreferences
} from '../types/platform';

const TOKEN_KEY = 'muvlern_auth_token';

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

function authHeaders(): Record<string, string> {
  const token = getAuthToken();
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
}

export function getLanguageLabel(code: string): string {
  const found = LEARNING_LANGUAGES.find((l) => l.code === code) || TRANSLATION_LANGUAGES.find((l) => l.code === code);
  return found ? found.name : code || 'Inglês';
}

export function getSpeechLangCode(code: string): string {
  const found = LEARNING_LANGUAGES.find((l) => l.code === code) || TRANSLATION_LANGUAGES.find((l) => l.code === code);
  return found ? found.speechLang : 'en-US';
}

export function speakText(text: string, languageCode = 'en', rate = 0.95): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = getSpeechLangCode(languageCode);
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

// --- Auth API ---
export async function fetchAuthConfig(): Promise<{
  googleEnabled: boolean;
  googleClientId: string | null;
  emailServiceConfigured: boolean;
}> {
  try {
    const res = await fetch('/api/auth?action=config');
    if (!res.ok) throw new Error('Config error');
    return await res.json();
  } catch {
    return { googleEnabled: false, googleClientId: null, emailServiceConfigured: false };
  }
}

export async function fetchCurrentUser(): Promise<UserAccount | null> {
  const token = getAuthToken();
  if (!token) return null;
  try {
    const res = await fetch('/api/auth?action=me', { headers: authHeaders() });
    if (!res.ok) {
      if (res.status === 401) setAuthToken(null);
      return null;
    }
    const data = await res.json();
    return data.user || null;
  } catch {
    return null;
  }
}

export async function registerAccount(payload: {
  name: string;
  email: string;
  password: string;
  onboarding: OnboardingProfile;
  referralCodeUsed?: string;
}): Promise<{
  token?: string;
  user?: UserAccount;
  emailServiceConfigured?: boolean;
  devVerificationCode?: string;
  error?: string;
}> {
  const res = await fetch('/api/auth?action=register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'register', ...payload })
  });
  const data = await res.json();
  if (!res.ok) return { error: data.error || 'Erro ao criar conta.' };
  if (data.token) setAuthToken(data.token);
  return data;
}

export async function loginAccount(email: string, password: string): Promise<{
  token?: string;
  user?: UserAccount;
  error?: string;
}> {
  const res = await fetch('/api/auth?action=login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'login', email, password })
  });
  const data = await res.json();
  if (!res.ok) return { error: data.error || 'Erro ao iniciar sessão.' };
  if (data.token) setAuthToken(data.token);
  return data;
}

export async function verifyEmailCode(code: string, email?: string): Promise<{ user?: UserAccount; error?: string }> {
  const res = await fetch('/api/auth?action=verify_email', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'verify_email', code, email })
  });
  const data = await res.json();
  if (!res.ok) return { error: data.error || 'Código inválido.' };
  return data;
}

export async function resendVerificationCode(): Promise<{
  emailServiceConfigured?: boolean;
  devVerificationCode?: string;
  error?: string;
}> {
  const res = await fetch('/api/auth?action=resend_verification', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'resend_verification' })
  });
  return await res.json();
}

export async function requestPasswordReset(email: string): Promise<{
  message?: string;
  devResetCode?: string;
  error?: string;
}> {
  const res = await fetch('/api/auth?action=request_reset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'request_reset', email })
  });
  const data = await res.json();
  if (!res.ok) return { error: data.error || 'Não foi possível iniciar a recuperação.' };
  return data;
}

export async function confirmPasswordReset(email: string, code: string, newPassword: string): Promise<{
  message?: string;
  error?: string;
}> {
  const res = await fetch('/api/auth?action=reset_password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'reset_password', email, code, newPassword })
  });
  const data = await res.json();
  if (!res.ok) return { error: data.error || 'Não foi possível redefinir a palavra-passe.' };
  return data;
}

export async function updateServerProfile(updates: {
  name?: string;
  onboarding?: OnboardingProfile;
  preferences?: UserPreferences;
  selectedTutorId?: string;
}): Promise<{ user?: UserAccount; error?: string }> {
  if (!getAuthToken()) return {};
  try {
    const res = await fetch('/api/auth?action=profile', {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ action: 'profile', ...updates })
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error };
    return data;
  } catch {
    return { error: 'Falha ao sincronizar perfil com o servidor.' };
  }
}

export async function deleteServerAccount(): Promise<{ deleted?: boolean; error?: string }> {
  const res = await fetch('/api/auth?action=delete', {
    method: 'DELETE',
    headers: authHeaders()
  });
  const data = await res.json();
  if (!res.ok) return { error: data.error || 'Erro ao eliminar conta.' };
  setAuthToken(null);
  return data;
}

// --- Stats / Progress Sync ---
export async function syncProgressToServer(progress: PlatformProgress): Promise<void> {
  const userId = localStorage.getItem('muvlern_user_id') || 'default_user';
  try {
    await fetch('/api/stats', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        userId,
        xp: progress.xp,
        level: progress.level,
        streak: progress.streak,
        hearts: progress.hearts,
        maxHearts: progress.maxHearts,
        completedModules: progress.completedModules,
        unlockedBadges: progress.unlockedBadges,
        platformData: {
          currentDailyStreak: progress.currentDailyStreak,
          longestStreak: progress.longestStreak,
          lastPracticeDate: progress.lastPracticeDate,
          totalMinutesLearned: progress.totalMinutesLearned,
          exercisesCompletedCount: progress.exercisesCompletedCount,
          wordsLearnedCount: progress.wordsLearnedCount,
          dailyActivity: progress.dailyActivity,
          activityHistory: progress.activityHistory.slice(0, 60),
          feedbackHistory: progress.feedbackHistory.slice(0, 50),
          competencies: progress.competencies,
          flashcards: progress.flashcards,
          dailyFreeChatCount: progress.dailyFreeChatCount,
          transactions: progress.transactions
        }
      })
    });
  } catch (err) {
    console.warn('Progress sync skipped (offline or unavailable):', err);
  }
}

export async function loadProgressFromServer(): Promise<Partial<PlatformProgress> | null> {
  const userId = localStorage.getItem('muvlern_user_id') || 'default_user';
  try {
    const res = await fetch(`/api/stats?userId=${encodeURIComponent(userId)}`, {
      headers: authHeaders()
    });
    if (!res.ok) return null;
    const data = await res.json();
    const pd = (data.platformData || {}) as Partial<PlatformProgress>;
    return {
      xp: data.xp ?? 0,
      level: data.level ?? 1,
      streak: data.streak ?? 0,
      hearts: data.hearts ?? 5,
      maxHearts: data.maxHearts ?? 5,
      completedModules: data.completedModules || {},
      unlockedBadges: data.unlockedBadges || [],
      ...pd
    };
  } catch {
    return null;
  }
}

// --- AI API ---
export async function callPlatformAi<T = Record<string, unknown>>(payload: Record<string, unknown>): Promise<T> {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok && !data.visionAvailable === false) {
    throw new Error(data.error || 'Erro ao comunicar com o serviço de IA.');
  }
  return data as T;
}

// --- Billing API ---
export async function fetchBillingStatus(): Promise<BillingConfigStatus> {
  try {
    const res = await fetch('/api/billing?action=status');
    if (!res.ok) throw new Error('Billing status error');
    return await res.json();
  } catch {
    return {
      configured: false,
      provider: 'unconfigured',
      currency: 'EUR',
      taxRatePercent: 0,
      monthlyPrice: null,
      annualPrice: null,
      missingEnvVars: ['STRIPE_SECRET_KEY', 'STRIPE_PRICE_MONTHLY', 'STRIPE_PRICE_ANNUAL', 'STRIPE_WEBHOOK_SECRET'],
      message: 'Não foi possível verificar a configuração de pagamentos.'
    };
  }
}

export async function startStripeCheckout(billingCycle: BillingCycle): Promise<{
  checkoutUrl?: string;
  error?: string;
  missingEnvVars?: string[];
}> {
  const res = await fetch('/api/billing?action=checkout', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'checkout', billingCycle })
  });
  return await res.json();
}

export async function cancelStripeSubscription(): Promise<{
  canceled?: boolean;
  error?: string;
}> {
  const res = await fetch('/api/billing?action=cancel', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'cancel' })
  });
  return await res.json();
}
