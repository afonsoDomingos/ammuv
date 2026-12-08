import React, { useState } from 'react';
import { Award, BookOpen, CheckCircle2, Clock, Flame, MessageSquareHeart, Target, TrendingUp } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { GAME_BADGES } from '../data/verbToBeData';

export const FeedbackPage: React.FC = () => {
  const { progress, openLearningMode } = usePlatform();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'all'>('all');

  const now = Date.now();
  const filteredFeedback = progress.feedbackHistory.filter((fb) => {
    const diffDays = (now - new Date(fb.date).getTime()) / (1000 * 60 * 60 * 24);
    if (period === 'daily') return diffDays <= 1;
    if (period === 'weekly') return diffDays <= 7;
    return true;
  });

  const comp = progress.competencies;
  const hasEvaluatedData = comp.evaluatedSamplesCount > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MessageSquareHeart size={20} color="#3545D9" />
            <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Feedback Inteligente</h1>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Avaliações reais geradas a partir das suas mensagens, exercícios, debates e chamadas.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" className={`mv-btn ${period === 'daily' ? 'mv-btn-primary' : 'mv-btn-secondary'}`} onClick={() => setPeriod('daily')}>
            Diário
          </button>
          <button type="button" className={`mv-btn ${period === 'weekly' ? 'mv-btn-primary' : 'mv-btn-secondary'}`} onClick={() => setPeriod('weekly')}>
            Semanal
          </button>
          <button type="button" className={`mv-btn ${period === 'all' ? 'mv-btn-primary' : 'mv-btn-secondary'}`} onClick={() => setPeriod('all')}>
            Histórico ({progress.feedbackHistory.length})
          </button>
        </div>
      </div>

      {/* Real Competency Overview */}
      <div className="mv-card" style={{ padding: '1.35rem' }}>
        <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.05rem' }}>
          Competências avaliadas ({comp.evaluatedSamplesCount} interações analisadas)
        </h2>
        {!hasEvaluatedData ? (
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Ainda não existem amostras suficientes avaliadas pela IA. Pratique no Chat, Modo Frase ou Debates para calcular os seus indicadores reais.
          </p>
        ) : (
          <div className="mv-grid-3">
            {[
              { label: 'Gramática', val: comp.grammar },
              { label: 'Vocabulário', val: comp.vocabulary },
              { label: 'Construção de frases', val: comp.sentenceConstruction },
              { label: 'Compreensão', val: comp.comprehension },
              { label: 'Naturalidade', val: comp.naturalness },
              { label: 'Clareza', val: comp.clarity }
            ].map((item) => (
              <div key={item.label} className="mv-card-subtle" style={{ padding: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                  <span>{item.label}</span>
                  <span style={{ color: 'var(--color-primary)' }}>{Math.round(item.val)}%</span>
                </div>
                <div className="mv-progress-track">
                  <div className="mv-progress-fill" style={{ width: `${Math.min(100, Math.round(item.val))}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5-Point Feedback Entries */}
      {filteredFeedback.length === 0 ? (
        <div className="mv-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Nenhum registo de feedback neste período.
          </p>
          <button type="button" className="mv-btn mv-btn-primary" onClick={() => openLearningMode('chat')}>
            Iniciar conversa com Tutor de IA
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {filteredFeedback.map((fb) => (
            <div key={fb.id} className="mv-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span className="mv-badge mv-badge-premium">Modo: {fb.mode}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {new Date(fb.date).toLocaleString('pt-PT')}
                </span>
              </div>

              <div className="mv-card-subtle" style={{ padding: '0.7rem 0.9rem', fontSize: '0.86rem' }}>
                <strong>Sua produção:</strong> "{fb.userInput}"
              </div>

              <div className="mv-grid-2" style={{ fontSize: '0.85rem' }}>
                <div>
                  <strong style={{ color: 'var(--color-success)' }}>1. O que foi bem executado:</strong>
                  <p style={{ margin: '2px 0 0', color: 'var(--text-secondary)' }}>{fb.whatWentWell}</p>
                </div>
                <div>
                  <strong style={{ color: 'var(--color-warning)' }}>2. O que precisa de melhoria:</strong>
                  <p style={{ margin: '2px 0 0', color: 'var(--text-secondary)' }}>{fb.needsImprovement}</p>
                </div>
                <div>
                  <strong>3. Correção sugerida:</strong>
                  <p style={{ margin: '2px 0 0', color: 'var(--color-primary)', fontWeight: 600 }}>{fb.suggestedCorrection}</p>
                </div>
                <div>
                  <strong>4. Explicação:</strong>
                  <p style={{ margin: '2px 0 0', color: 'var(--text-secondary)' }}>{fb.explanation}</p>
                </div>
              </div>

              <div style={{ fontSize: '0.85rem', paddingTop: 4, borderTop: '1px solid var(--border-color)' }}>
                <strong>5. Exercício recomendado:</strong>{' '}
                <span style={{ color: 'var(--text-secondary)' }}>{fb.recommendedExercise}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ProgressPage: React.FC = () => {
  const { progress, onboarding } = usePlatform();

  const dailyGoal = onboarding.dailyMinutes || 15;
  const today = new Date().toISOString().slice(0, 10);
  const todayMins = progress.dailyActivity[today]?.minutes || 0;
  const completedModulesCount = Object.keys(progress.completedModules).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.35rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <TrendingUp size={20} color="#3545D9" />
          <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Progresso e Gamificação</h1>
        </div>
        <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          Todos os indicadores abaixo são calculados em tempo real a partir das suas atividades concluídas.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="mv-grid-4">
        <div className="mv-card" style={{ padding: '1.1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
            <Award size={15} color="#3545D9" /> Nível & XP
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, marginTop: 6 }}>Nv. {progress.level}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>{progress.xp} XP acumulado</div>
        </div>

        <div className="mv-card" style={{ padding: '1.1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
            <Flame size={15} color="#D97706" /> Sequência Diária
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, marginTop: 6 }}>{progress.currentDailyStreak} dias</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Recorde: {progress.longestStreak} dias</div>
        </div>

        <div className="mv-card" style={{ padding: '1.1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
            <BookOpen size={15} color="#16A34A" /> Palavras & Exercícios
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, marginTop: 6 }}>{progress.wordsLearnedCount} palavras</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{progress.exercisesCompletedCount} exercícios • {completedModulesCount} módulos</div>
        </div>

        <div className="mv-card" style={{ padding: '1.1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
            <Clock size={15} color="#3545D9" /> Tempo de Aprendizagem
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, marginTop: 6 }}>{progress.totalMinutesLearned} min</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Hoje: {todayMins}/{dailyGoal} min</div>
        </div>
      </div>

      {/* Achievements & Goals */}
      <div className="mv-grid-2">
        <div className="mv-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '0.75rem' }}>
            <Target size={17} color="#3545D9" />
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Conquistas da Plataforma</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {GAME_BADGES.map((badge) => {
              const unlocked = badge.condition(progress);
              return (
                <div
                  key={badge.id}
                  className="mv-card-subtle"
                  style={{
                    padding: '0.75rem 0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: unlocked ? 1 : 0.65
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{badge.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{badge.description}</div>
                  </div>
                  {unlocked ? (
                    <span className="mv-badge mv-badge-free"><CheckCircle2 size={12} /> Desbloqueada</span>
                  ) : (
                    <span className="mv-badge mv-badge-neutral">Por conquistar</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mv-card" style={{ padding: '1.25rem' }}>
          <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.05rem' }}>Histórico de Atividades</h2>
          {progress.activityHistory.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Ainda sem atividades registadas. Conclua um exercício ou envie uma mensagem no chat para começar o seu histórico.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 340, overflowY: 'auto' }}>
              {progress.activityHistory.map((item) => (
                <div key={item.id} className="mv-card-subtle" style={{ padding: '0.65rem 0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{item.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {new Date(item.timestamp).toLocaleString('pt-PT')}
                    </div>
                  </div>
                  <span className="mv-badge mv-badge-premium">+{item.xpEarned} XP</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
