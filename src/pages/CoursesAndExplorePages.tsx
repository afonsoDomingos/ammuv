import React, { useState } from 'react';
import { Award, BookOpen, Compass, Search, ShieldCheck } from 'lucide-react';
import type { Exercise, LearningModule } from '../types/game';
import { GAME_BADGES } from '../data/verbToBeData';
import { getCombinedModules } from '../services/customQuestionService';
import { ModuleSelector } from '../components/ModuleSelector';
import { ExerciseCard } from '../components/ExerciseCard';
import { ResultScreen } from '../components/ResultScreen';
import { GrammarModal } from '../components/GrammarModal';
import { AchievementsModal } from '../components/AchievementsModal';
import { AdminModal } from '../components/AdminModal';
import { usePlatform } from '../context/PlatformContext';
import { soundFx } from '../utils/soundFx';
import {
  DEBATE_TOPICS,
  DIALOGUE_SCENARIOS,
  PODCAST_TOPICS,
  SIMULATION_SCENARIOS
} from '../data/platformData';

export const CoursesPage: React.FC = () => {
  const { progress, updateProgress, recordActivity } = usePlatform();
  const [allModules, setAllModules] = useState<LearningModule[]>(() => getCombinedModules());
  const [activeModule, setActiveModule] = useState<LearningModule | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [sessionCorrectCount, setSessionCorrectCount] = useState(0);
  const [sessionXpEarned, setSessionXpEarned] = useState(0);
  const [isModuleFinished, setIsModuleFinished] = useState(false);

  const [isGrammarOpen, setIsGrammarOpen] = useState(false);
  const [isBadgesOpen, setIsBadgesOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const handleReloadModules = () => {
    setAllModules(getCombinedModules());
  };

  const handleSelectModule = (module: LearningModule) => {
    setActiveModule(module);
    setCurrentExerciseIndex(0);
    setSessionCorrectCount(0);
    setSessionXpEarned(0);
    setIsModuleFinished(false);
  };

  const handleAnswer = (isCorrect: boolean) => {
    updateProgress((prev) => {
      let newHearts = prev.hearts;
      let newStreak = prev.streak;
      let newXp = prev.xp;

      if (isCorrect) {
        newStreak += 1;
        const xpGain = 15 + Math.min(newStreak * 2, 20);
        newXp += xpGain;
        setSessionCorrectCount((c) => c + 1);
        setSessionXpEarned((x) => x + xpGain);
      } else {
        newStreak = 0;
        newHearts = Math.max(0, prev.hearts - 1);
      }

      return {
        ...prev,
        xp: newXp,
        level: Math.floor(newXp / 100) + 1,
        streak: newStreak,
        hearts: newHearts
      };
    });
  };

  const handleNextExercise = () => {
    if (!activeModule) return;

    if (currentExerciseIndex + 1 < activeModule.exercises.length) {
      setCurrentExerciseIndex((prev) => prev + 1);
    } else {
      const accuracy = Math.round((sessionCorrectCount / activeModule.exercises.length) * 100);
      let stars = 1;
      if (accuracy >= 90) stars = 3;
      else if (accuracy >= 60) stars = 2;

      updateProgress((prev) => {
        const updatedCompleted = {
          ...prev.completedModules,
          [activeModule.id]: {
            stars: Math.max(stars, prev.completedModules[activeModule.id]?.stars || 0),
            highScore: Math.max(sessionXpEarned, prev.completedModules[activeModule.id]?.highScore || 0)
          }
        };
        const tempStats = { ...prev, completedModules: updatedCompleted };
        const newlyUnlocked = GAME_BADGES.filter((b) => b.condition(tempStats)).map((b) => b.id);
        return {
          ...tempStats,
          unlockedBadges: Array.from(new Set([...prev.unlockedBadges, ...newlyUnlocked]))
        };
      });

      recordActivity({
        mode: 'courses',
        title: `Curso concluído: ${activeModule.title}`,
        xpEarned: 0, // XP already added per question
        exercisesDelta: activeModule.exercises.length,
        minutesSpent: 2
      });

      setIsModuleFinished(true);
    }
  };

  const handleGoHome = () => {
    setActiveModule(null);
    setIsModuleFinished(false);
  };

  const handleRefillHearts = () => {
    soundFx.playClick();
    updateProgress((prev) => ({ ...prev, hearts: prev.maxHearts }));
  };

  const currentExercise: Exercise | undefined = activeModule?.exercises[currentExerciseIndex];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Course Utility Toolbar */}
      <div className="mv-card" style={{ padding: '1rem 1.25rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.25rem' }}>Cursos Estruturados & Exercícios</h1>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Módulos temáticos interativos com áudio, gramática e gestão de perguntas.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className="mv-btn mv-btn-secondary" onClick={() => setIsGrammarOpen(true)}>
            <BookOpen size={15} />
            <span>Guia Gramatical</span>
          </button>
          <button type="button" className="mv-btn mv-btn-secondary" onClick={() => setIsBadgesOpen(true)}>
            <Award size={15} />
            <span>Conquistas</span>
          </button>
          <button type="button" className="mv-btn mv-btn-secondary" onClick={() => setIsAdminOpen(true)}>
            <ShieldCheck size={15} />
            <span>Gerir Questões</span>
          </button>
        </div>
      </div>

      {progress.hearts === 0 && !isModuleFinished && (
        <div className="out-of-hearts-card">
          <div className="heart-icon-bounce">💔</div>
          <h2 style={{ margin: '0 0 0.5rem' }}>Suas vidas acabaram!</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem', maxWidth: 420 }}>
            Recarregue as suas vidas gratuitamente para continuar a praticar os módulos estruturados.
          </p>
          <button type="button" onClick={handleRefillHearts} className="mv-btn mv-btn-primary">
            Recarregar vidas gratuitamente
          </button>
        </div>
      )}

      {!activeModule && progress.hearts > 0 && (
        <ModuleSelector modules={allModules} stats={progress} onSelectModule={handleSelectModule} />
      )}

      {activeModule && !isModuleFinished && progress.hearts > 0 && currentExercise && (
        <ExerciseCard
          exercise={currentExercise}
          currentIndex={currentExerciseIndex}
          totalExercises={activeModule.exercises.length}
          heartsRemaining={progress.hearts}
          currentStreak={progress.streak}
          onAnswer={handleAnswer}
          onNext={handleNextExercise}
          onClose={handleGoHome}
        />
      )}

      {activeModule && isModuleFinished && (
        <ResultScreen
          moduleTitle={activeModule.title}
          correctAnswers={sessionCorrectCount}
          totalQuestions={activeModule.exercises.length}
          xpEarned={sessionXpEarned}
          heartsRemaining={progress.hearts}
          onNextModule={() => {
            const idx = allModules.findIndex((m) => m.id === activeModule.id);
            if (idx + 1 < allModules.length) handleSelectModule(allModules[idx + 1]);
            else handleGoHome();
          }}
          onRetryModule={() => handleSelectModule(activeModule)}
        />
      )}

      <GrammarModal isOpen={isGrammarOpen} onClose={() => setIsGrammarOpen(false)} />
      <AchievementsModal isOpen={isBadgesOpen} onClose={() => setIsBadgesOpen(false)} stats={progress} />
      <AdminModal isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} onQuestionsUpdated={handleReloadModules} />
    </div>
  );
};

export const ExplorePage: React.FC = () => {
  const { openLearningMode, setActiveNav } = usePlatform();
  const [query, setQuery] = useState('');

  const catalogItems = [
    ...DIALOGUE_SCENARIOS.map((d) => ({
      id: `exp_dlg_${d.id}`,
      category: 'Diálogos',
      title: d.title,
      description: d.context,
      mode: 'dialogue' as const
    })),
    ...SIMULATION_SCENARIOS.map((s) => ({
      id: `exp_sim_${s.id}`,
      category: 'Simulações',
      title: s.title,
      description: s.goal,
      mode: 'simulations' as const
    })),
    ...DEBATE_TOPICS.map((db) => ({
      id: `exp_deb_${db.id}`,
      category: 'Debates',
      title: db.title,
      description: db.aiStance,
      mode: 'debates' as const
    })),
    ...PODCAST_TOPICS.map((p) => ({
      id: `exp_pod_${p.id}`,
      category: 'Podcasts',
      title: p.title,
      description: `Categoria: ${p.category}`,
      mode: 'podcasts' as const
    }))
  ].filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Compass size={20} color="#3545D9" />
            <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Explorar Conteúdos</h1>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Descubra cenários reais, debates, podcasts e simulações disponíveis na plataforma.
          </p>
        </div>

        <div style={{ position: 'relative', width: 280, maxWidth: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-secondary)' }} />
          <input
            type="text"
            className="mv-input"
            style={{ paddingLeft: 36 }}
            placeholder="Pesquisar temas ou cenários..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="mv-grid-3">
        {catalogItems.map((item) => (
          <div key={item.id} className="mv-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            <span className="mv-badge mv-badge-neutral" style={{ alignSelf: 'flex-start' }}>{item.category}</span>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>{item.title}</h3>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', flex: 1 }}>{item.description}</p>
            <button
              type="button"
              className="mv-btn mv-btn-secondary"
              style={{ marginTop: 6 }}
              onClick={() => openLearningMode(item.mode)}
            >
              Praticar agora
            </button>
          </div>
        ))}
      </div>

      <div className="mv-card-subtle" style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Procura exercícios estruturados por lições?
        </span>
        <button type="button" className="mv-btn mv-btn-primary" onClick={() => setActiveNav('courses')}>
          Ir para Cursos
        </button>
      </div>
    </div>
  );
};
