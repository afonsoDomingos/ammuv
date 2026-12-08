import React from 'react';
import { Check, Crown, Lock, MessageSquare, Sparkles } from 'lucide-react';
import { AI_TUTORS } from '../data/platformData';
import { usePlatform } from '../context/PlatformContext';
import { TutorAvatar } from '../components/shared/PlatformArtwork';

export const TutorsPage: React.FC = () => {
  const { selectedTutor, selectTutor, canAccessTutor, openLearningMode, setActiveNav } = usePlatform();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="mv-card" style={{ padding: '1.5rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', margin: 0 }}>Tutores de Inteligência Artificial</h1>
          <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Selecione o perfil pedagógico que melhor se adapta ao seu objetivo. O tutor escolhido orienta o comportamento da IA no Chat, Chamada e Debates.
          </p>
        </div>
        <button
          type="button"
          className="mv-btn mv-btn-primary"
          onClick={() => openLearningMode('chat')}
        >
          <MessageSquare size={16} />
          <span>Conversar com {selectedTutor.name.split(' ')[0]}</span>
        </button>
      </div>

      <div className="mv-grid-2">
        {AI_TUTORS.map((tutor) => {
          const isSelected = selectedTutor.id === tutor.id;
          const unlocked = canAccessTutor(tutor.id);

          return (
            <div
              key={tutor.id}
              className="mv-card"
              style={{
                padding: '1.35rem',
                borderColor: isSelected ? 'var(--color-primary)' : 'var(--border-color)',
                boxShadow: isSelected ? '0 0 0 1px var(--color-primary), var(--shadow-sm)' : 'var(--shadow-xs)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                  <TutorAvatar
                    initials={tutor.initials}
                    accentColor={tutor.accentColor}
                    softBg={tutor.softBg}
                    size={58}
                  />
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.1rem' }}>{tutor.name}</h2>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600, color: tutor.accentColor }}>
                      {tutor.title}
                    </div>
                  </div>
                </div>

                {tutor.isPremium ? (
                  <span className="mv-badge mv-badge-premium">
                    {!unlocked && <Lock size={11} />}
                    <Crown size={11} />
                    Premium
                  </span>
                ) : (
                  <span className="mv-badge mv-badge-free">Gratuito</span>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.85rem' }}>
                <div>
                  <strong style={{ color: 'var(--text-primary)' }}>Personalidade:</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>{tutor.personality}</span>
                </div>
                <div>
                  <strong style={{ color: 'var(--text-primary)' }}>Especialidade:</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>{tutor.specialty}</span>
                </div>
                <div>
                  <strong style={{ color: 'var(--text-primary)' }}>Nível de comunicação:</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>{tutor.communicationLevel}</span>
                </div>
                <div>
                  <strong style={{ color: 'var(--text-primary)' }}>Tipo de interação:</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>{tutor.interactionType}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {tutor.supportedLanguages.map((lang) => (
                  <span key={lang} className="mv-badge mv-badge-neutral">
                    {lang}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', marginTop: 'auto', paddingTop: '0.5rem' }}>
                {unlocked ? (
                  <>
                    <button
                      type="button"
                      className={`mv-btn ${isSelected ? 'mv-btn-secondary' : 'mv-btn-primary'}`}
                      style={{ flex: 1 }}
                      onClick={() => selectTutor(tutor.id)}
                    >
                      {isSelected ? (
                        <>
                          <Check size={16} />
                          <span>Tutor selecionado</span>
                        </>
                      ) : (
                        <span>Selecionar tutor</span>
                      )}
                    </button>
                    <button
                      type="button"
                      className="mv-btn mv-btn-primary"
                      onClick={() => {
                        selectTutor(tutor.id);
                        openLearningMode('chat');
                      }}
                    >
                      <Sparkles size={15} />
                      <span>Iniciar</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="mv-btn mv-btn-secondary"
                    style={{ width: '100%' }}
                    onClick={() => setActiveNav('plans')}
                  >
                    <Lock size={15} />
                    <span>Desbloquear com Premium</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
