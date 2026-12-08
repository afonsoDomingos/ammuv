import React from 'react';
import { ArrowLeft, Crown, Lock } from 'lucide-react';
import { LEARNING_MODES } from '../data/platformData';
import { usePlatform } from '../context/PlatformContext';
import { ModeIllustration } from '../components/shared/PlatformArtwork';
import { ChatPage } from './ChatPage';
import { SentenceMode, WordMode } from '../components/modes/SentenceAndWordModes';
import { FlashcardsMode } from '../components/modes/FlashcardsMode';
import { CallMode, PodcastsMode } from '../components/modes/PodcastsAndCallModes';
import {
  CharactersMode,
  DebatesMode,
  DialogueMode,
  SimulationsMode
} from '../components/modes/InteractiveRoleModes';
import { PhotoMode } from '../components/modes/PhotoMode';

export const LearningModesPage: React.FC = () => {
  const { activeMode, setActiveMode, canAccessMode, setActiveNav } = usePlatform();

  if (activeMode) {
    const meta = LEARNING_MODES.find((m) => m.id === activeMode);
    const unlocked = canAccessMode(activeMode);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <button type="button" className="mv-btn mv-btn-secondary" onClick={() => setActiveMode(null)}>
            <ArrowLeft size={16} />
            <span>Todos os modos</span>
          </button>
          {meta && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{meta.name}</span>
              <span className={`mv-badge ${meta.isPremium ? 'mv-badge-premium' : 'mv-badge-free'}`}>
                {meta.isPremium ? 'Premium' : 'Gratuito'}
              </span>
            </div>
          )}
        </div>

        {!unlocked ? (
          <div className="mv-card" style={{ padding: '2.5rem 1.5rem', textAlign: 'center', maxWidth: 520, margin: '2rem auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Lock size={24} />
            </div>
            <h2 style={{ margin: 0 }}>{meta?.name} é exclusivo do Plano Premium</h2>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {meta?.longDescription} Atualize o seu plano para aceder a este modo e aos tutores avançados.
            </p>
            <button type="button" className="mv-btn mv-btn-primary" onClick={() => setActiveNav('plans')}>
              <Crown size={16} />
              <span>Ver planos Premium</span>
            </button>
          </div>
        ) : (
          <>
            {activeMode === 'chat' && <ChatPage />}
            {activeMode === 'sentence' && <SentenceMode />}
            {activeMode === 'word' && <WordMode />}
            {activeMode === 'dialogue' && <DialogueMode />}
            {activeMode === 'flashcards' && <FlashcardsMode />}
            {activeMode === 'podcasts' && <PodcastsMode />}
            {activeMode === 'call' && <CallMode />}
            {activeMode === 'simulations' && <SimulationsMode />}
            {activeMode === 'debates' && <DebatesMode />}
            {activeMode === 'characters' && <CharactersMode />}
            {activeMode === 'photo' && <PhotoMode />}
          </>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.35rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.4rem' }}>Modos de Aprendizagem</h1>
        <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          11 experiências dedicadas de aprendizagem personalizadas com o seu perfil e histórico real.
        </p>
      </div>

      <div className="mv-modes-grid">
        {LEARNING_MODES.map((mode) => {
          const unlocked = canAccessMode(mode.id);
          return (
            <div
              key={mode.id}
              className="mv-mode-card"
              onClick={() => setActiveMode(mode.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setActiveMode(mode.id);
              }}
            >
              <div className="mv-mode-illustration">
                <ModeIllustration mode={mode.id} />
                <div style={{ position: 'absolute', top: 10, right: 10 }}>
                  {mode.isPremium ? (
                    <span className="mv-badge mv-badge-premium">
                      {!unlocked && <Lock size={11} />} Premium
                    </span>
                  ) : (
                    <span className="mv-badge mv-badge-free">Gratuito</span>
                  )}
                </div>
              </div>
              <div className="mv-mode-body">
                <h3 style={{ margin: 0, fontSize: '1rem' }}>{mode.name}</h3>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', flex: 1 }}>
                  {mode.longDescription}
                </p>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: unlocked ? 'var(--color-primary)' : 'var(--text-secondary)', marginTop: 4 }}>
                  {unlocked ? 'Abrir modo →' : 'Ver no plano Premium →'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
