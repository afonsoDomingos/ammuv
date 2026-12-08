import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Lock,
  MessageSquareHeart,
  Sparkles,
  Trophy
} from 'lucide-react';
import { LEARNING_MODES } from '../data/platformData';
import { usePlatform } from '../context/PlatformContext';
import { generatePersonalizedPlan } from '../data/platformDefaults';
import { ModeIllustration, TutorAvatar } from '../components/shared/PlatformArtwork';
import { getLanguageLabel } from '../services/platformApi';

export const DashboardPage: React.FC = () => {
  const {
    user,
    onboarding,
    progress,
    selectedTutor,
    isPremium,
    canAccessMode,
    openLearningMode,
    setActiveNav,
    setShowOnboarding
  } = usePlatform();

  const today = new Date().toISOString().slice(0, 10);
  const todayStats = progress.dailyActivity[today] || { minutes: 0, xp: 0, interactions: 0, modesUsed: [] };
  const dailyGoalMins = onboarding.dailyMinutes || 15;
  const dailyProgressPct = Math.min(100, Math.round((todayStats.minutes / dailyGoalMins) * 100));
  const xpInLevel = progress.xp % 100;
  const plan = onboarding.generatedPlan || generatePersonalizedPlan(onboarding);
  const latestFeedback = progress.feedbackHistory[0];

  return (
    <div className="mv-dashboard-layout">
      {/* CENTER AREA: Header + Learning Modes Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Personalized Welcome Card */}
        <div className="mv-card" style={{ padding: '1.35rem 1.5rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <TutorAvatar
              initials={selectedTutor.initials}
              accentColor={selectedTutor.accentColor}
              softBg={selectedTutor.softBg}
              size={52}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.35rem', margin: 0 }}>
                  Olá, {user?.name ? user.name.split(' ')[0] : 'Estudante'}
                </h1>
                <span className="mv-badge mv-badge-premium">
                  {getLanguageLabel(onboarding.targetLanguage)} • {onboarding.cefrLevel && onboarding.cefrLevel !== 'unknown' ? onboarding.cefrLevel : 'A1'}
                </span>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Tutor ativo: <strong>{selectedTutor.name}</strong> ({selectedTutor.title}). Pronto para a sessão de hoje?
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="mv-btn mv-btn-secondary"
              onClick={() => setShowOnboarding(true)}
            >
              Ajustar plano
            </button>
            <button
              type="button"
              className="mv-btn mv-btn-primary"
              onClick={() => openLearningMode('chat')}
            >
              <Sparkles size={16} />
              <span>Iniciar conversa</span>
            </button>
          </div>
        </div>

        {/* Section Title */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', margin: 0 }}>Modos de aprendizagem</h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Escolha como deseja praticar hoje. Cada atividade atualiza o seu progresso e feedback real.
            </p>
          </div>
          <button
            type="button"
            className="mv-btn mv-btn-ghost"
            onClick={() => setActiveNav('courses')}
          >
            Ver cursos estruturados <ArrowRight size={15} />
          </button>
        </div>

        {/* Responsive Grid of Learning Mode Cards */}
        <div className="mv-modes-grid">
          {LEARNING_MODES.map((mode) => {
            const unlocked = canAccessMode(mode.id);
            const isRecommended = plan.recommendedModes.includes(mode.id);

            return (
              <div
                key={mode.id}
                className="mv-mode-card"
                onClick={() => openLearningMode(mode.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') openLearningMode(mode.id);
                }}
              >
                <div className="mv-mode-illustration">
                  <ModeIllustration mode={mode.id} />
                  <div style={{ position: 'absolute', top: 10, right: 10, display: 'flex', gap: 6 }}>
                    {isRecommended && (
                      <span className="mv-badge mv-badge-neutral" style={{ background: '#FFFFFF' }}>
                        Recomendado
                      </span>
                    )}
                    {mode.isPremium ? (
                      <span className="mv-badge mv-badge-premium">
                        {!unlocked && <Lock size={11} />}
                        Premium
                      </span>
                    ) : (
                      <span className="mv-badge mv-badge-free">Gratuito</span>
                    )}
                  </div>
                </div>

                <div className="mv-mode-body">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{mode.name}</h3>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', flex: 1 }}>
                    {mode.shortDescription}
                  </p>
                  <div style={{ paddingTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: unlocked ? 'var(--color-primary)' : 'var(--text-secondary)' }}>
                      {unlocked ? 'Aceder ao módulo' : 'Disponível no Premium'}
                    </span>
                    <ArrowRight size={15} color={unlocked ? '#3545D9' : '#64748B'} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT PANEL: Real User Stats, Streaks, Daily Activity, Feedback & Recommendations */}
      <aside style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Plan Card */}
        <div className="mv-card" style={{ padding: '1.15rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
              Plano atual
            </span>
            <span className={`mv-badge ${isPremium ? 'mv-badge-premium' : 'mv-badge-free'}`}>
              <Crown size={12} />
              {isPremium ? 'MuvLern Premium' : 'Plano Gratuito'}
            </span>
          </div>
          <p style={{ margin: '0 0 0.85rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            {isPremium
              ? 'Tem acesso completo a todos os tutores especializados, modos de voz, simulações e visão computacional.'
              : 'Acesso aos modos base e tutor conversacional. Atualize para desbloquear todos os 11 modos.'}
          </p>
          <button
            type="button"
            className={isPremium ? 'mv-btn mv-btn-secondary' : 'mv-btn mv-btn-primary'}
            style={{ width: '100%' }}
            onClick={() => setActiveNav('plans')}
          >
            {isPremium ? 'Gerir subscrição' : 'Comparar planos'}
          </button>
        </div>

        {/* Learning Level & Overall Progress */}
        <div className="mv-card" style={{ padding: '1.15rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={18} color="#3545D9" />
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Nível {progress.level}</span>
            </div>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-primary)' }}>
              {progress.xp} XP
            </span>
          </div>

          <div className="mv-progress-track" style={{ marginBottom: '0.5rem' }}>
            <div className="mv-progress-fill" style={{ width: `${xpInLevel}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
            <span>{xpInLevel}/100 XP para Nível {progress.level + 1}</span>
            <span>{progress.exercisesCompletedCount} exercícios</span>
          </div>
        </div>

        {/* Streaks */}
        <div className="mv-card" style={{ padding: '1.15rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="mv-card-subtle" style={{ padding: '0.75rem', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, color: 'var(--color-warning)', fontWeight: 700, fontSize: '1.2rem' }}>
              <Flame size={18} />
              <span>{progress.currentDailyStreak}</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>Sequência atual</div>
          </div>

          <div className="mv-card-subtle" style={{ padding: '0.75rem', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, color: 'var(--color-primary)', fontWeight: 700, fontSize: '1.2rem' }}>
              <Trophy size={17} />
              <span>{progress.longestStreak}</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>Maior sequência</div>
          </div>
        </div>

        {/* Daily Activity */}
        <div className="mv-card" style={{ padding: '1.15rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.92rem' }}>
              <Clock size={16} color="#3545D9" />
              <span>Atividade diária</span>
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {todayStats.minutes} / {dailyGoalMins} min
            </span>
          </div>
          <div className="mv-progress-track" style={{ marginBottom: '0.5rem' }}>
            <div
              className="mv-progress-fill"
              style={{ width: `${dailyProgressPct}%`, backgroundColor: dailyProgressPct >= 100 ? '#16A34A' : '#3545D9' }}
            />
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
            <span>{todayStats.interactions} interações hoje</span>
            <span>+{todayStats.xp} XP hoje</span>
          </div>
        </div>

        {/* Recent Feedback */}
        <div className="mv-card" style={{ padding: '1.15rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.92rem' }}>
              <MessageSquareHeart size={16} color="#3545D9" />
              <span>Feedback recente</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('feedback')}
              style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}
            >
              Ver tudo
            </button>
          </div>

          {latestFeedback ? (
            <div className="mv-card-subtle" style={{ padding: '0.75rem', fontSize: '0.82rem' }}>
              <div style={{ fontWeight: 600, color: 'var(--color-success)', marginBottom: 4 }}>
                Ponto forte: {latestFeedback.whatWentWell}
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>
                Melhoria: {latestFeedback.needsImprovement}
              </div>
            </div>
          ) : (
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Ainda sem registos de feedback. Envie a sua primeira mensagem no Chat ou pratique no Modo Frase para gerar feedback real.
            </p>
          )}
        </div>

        {/* Recommendations */}
        <div className="mv-card" style={{ padding: '1.15rem' }}>
          <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.6rem' }}>
            Recomendações para si
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {plan.recommendedModes.slice(0, 3).map((mId) => {
              const mode = LEARNING_MODES.find((m) => m.id === mId);
              if (!mode) return null;
              return (
                <button
                  key={mId}
                  type="button"
                  className="mv-option-row"
                  style={{ padding: '0.65rem 0.8rem' }}
                  onClick={() => openLearningMode(mId)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CheckCircle2 size={15} color="#3545D9" />
                    <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{mode.name}</span>
                  </div>
                  <ArrowRight size={14} color="#64748B" />
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
};
