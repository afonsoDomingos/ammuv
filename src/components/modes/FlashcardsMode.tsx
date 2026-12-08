import React, { useState } from 'react';
import { Check, Clock, Plus, RotateCw, Volume2 } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { speakText } from '../../services/platformApi';

export const FlashcardsMode: React.FC = () => {
  const { onboarding, progress, updateProgress, recordActivity } = usePlatform();
  const [filter, setFilter] = useState<'all' | 'review' | 'learned'>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newExample, setNewExample] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const cards = progress.flashcards.filter((c) => {
    if (filter === 'review') return c.status === 'review' || c.status === 'new';
    if (filter === 'learned') return c.status === 'learned';
    return true;
  });

  const safeIndex = cards.length > 0 ? currentIndex % cards.length : 0;
  const activeCard = cards[safeIndex];

  const learnedCount = progress.flashcards.filter((c) => c.status === 'learned').length;
  const reviewCount = progress.flashcards.filter((c) => c.status !== 'learned').length;

  const handleReviewAction = (quality: 'learned' | 'review') => {
    if (!activeCard) return;

    updateProgress((prev) => {
      const updated = prev.flashcards.map((card) => {
        if (card.id !== activeCard.id) return card;

        if (quality === 'learned') {
          const reps = card.repetitions + 1;
          const nextInterval = reps === 1 ? 1 : reps === 2 ? 4 : Math.round(card.intervalDays * card.easeFactor);
          const nextDate = new Date();
          nextDate.setDate(nextDate.getDate() + nextInterval);
          return {
            ...card,
            status: 'learned' as const,
            repetitions: reps,
            intervalDays: nextInterval,
            easeFactor: Math.min(3.0, card.easeFactor + 0.1),
            nextReviewAt: nextDate.toISOString()
          };
        }

        const nextDate = new Date();
        nextDate.setHours(nextDate.getHours() + 4);
        return {
          ...card,
          status: 'review' as const,
          repetitions: 0,
          intervalDays: 1,
          easeFactor: Math.max(1.3, card.easeFactor - 0.15),
          nextReviewAt: nextDate.toISOString()
        };
      });

      const masteredTotal = updated.filter((c) => c.status === 'learned').length;

      return {
        ...prev,
        wordsLearnedCount: Math.max(prev.wordsLearnedCount, masteredTotal),
        flashcards: updated
      };
    });

    recordActivity({
      mode: 'flashcards',
      title: `Flashcard revisto: ${activeCard.front}`,
      xpEarned: quality === 'learned' ? 10 : 5,
      minutesSpent: 1
    });

    setFlipped(false);
    setCurrentIndex((i) => i + 1);
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    updateProgress((prev) => ({
      ...prev,
      flashcards: [
        {
          id: `fc_${Date.now()}`,
          language: onboarding.targetLanguage,
          front: newFront.trim(),
          back: newBack.trim(),
          example: newExample.trim() || newFront.trim(),
          category: 'Personalizado',
          status: 'new',
          intervalDays: 1,
          easeFactor: 2.5,
          repetitions: 0,
          nextReviewAt: new Date().toISOString()
        },
        ...prev.flashcards
      ]
    }));
    setNewFront('');
    setNewBack('');
    setNewExample('');
    setShowAddForm(false);
    setCurrentIndex(0);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Flashcards — Repetição Espaçada</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            {learnedCount} aprendidos • {reviewCount} para rever • Total {progress.flashcards.length} cartões
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`mv-btn ${filter === 'all' ? 'mv-btn-primary' : 'mv-btn-secondary'}`}
            onClick={() => { setFilter('all'); setCurrentIndex(0); setFlipped(false); }}
          >
            Todos ({progress.flashcards.length})
          </button>
          <button
            type="button"
            className={`mv-btn ${filter === 'review' ? 'mv-btn-primary' : 'mv-btn-secondary'}`}
            onClick={() => { setFilter('review'); setCurrentIndex(0); setFlipped(false); }}
          >
            Para rever ({reviewCount})
          </button>
          <button
            type="button"
            className={`mv-btn ${filter === 'learned' ? 'mv-btn-primary' : 'mv-btn-secondary'}`}
            onClick={() => { setFilter('learned'); setCurrentIndex(0); setFlipped(false); }}
          >
            Aprendidos ({learnedCount})
          </button>
          <button type="button" className="mv-btn mv-btn-secondary" onClick={() => setShowAddForm((s) => !s)}>
            <Plus size={15} />
            <span>Novo cartão</span>
          </button>
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddCard} className="mv-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '1rem' }}>Criar novo flashcard</h3>
          <div className="mv-grid-2">
            <input
              type="text"
              required
              className="mv-input"
              placeholder="Frente (palavra ou pergunta)"
              value={newFront}
              onChange={(e) => setNewFront(e.target.value)}
            />
            <input
              type="text"
              required
              className="mv-input"
              placeholder="Verso (tradução ou resposta)"
              value={newBack}
              onChange={(e) => setNewBack(e.target.value)}
            />
          </div>
          <input
            type="text"
            className="mv-input"
            placeholder="Frase de exemplo (opcional)"
            value={newExample}
            onChange={(e) => setNewExample(e.target.value)}
          />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="mv-btn mv-btn-primary">Guardar cartão</button>
            <button type="button" className="mv-btn mv-btn-ghost" onClick={() => setShowAddForm(false)}>Cancelar</button>
          </div>
        </form>
      )}

      {activeCard ? (
        <div style={{ maxWidth: 620, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="mv-flashcard" onClick={() => setFlipped((f) => !f)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: '1rem' }}>
              <span className="mv-badge mv-badge-neutral">{activeCard.category}</span>
              <span className={`mv-badge ${activeCard.status === 'learned' ? 'mv-badge-free' : 'mv-badge-warning'}`}>
                {activeCard.status === 'learned' ? `Aprendido (intervalo ${activeCard.intervalDays}d)` : 'Para revisão'}
              </span>
            </div>

            {!flipped ? (
              <>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {activeCard.front}
                </div>
                {activeCard.phonetic && (
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                    {activeCard.phonetic}
                  </div>
                )}
                <div style={{ marginTop: '1.25rem', fontSize: '0.8rem', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <RotateCw size={14} />
                  <span>Clique no cartão para ver tradução e exemplo</span>
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                  {activeCard.back}
                </div>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginTop: 10 }}>
                  "{activeCard.example}"
                </p>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                  Próxima revisão agendada: {new Date(activeCard.nextReviewAt).toLocaleDateString('pt-PT')}
                </div>
              </>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="mv-btn mv-btn-secondary"
              onClick={() => speakText(activeCard.front, onboarding.targetLanguage)}
            >
              <Volume2 size={16} />
              <span>Ouvir pronúncia</span>
            </button>
            <button
              type="button"
              className="mv-btn mv-btn-secondary"
              onClick={() => handleReviewAction('review')}
            >
              <Clock size={16} />
              <span>Marcar para revisão</span>
            </button>
            <button
              type="button"
              className="mv-btn mv-btn-primary"
              onClick={() => handleReviewAction('learned')}
            >
              <Check size={16} />
              <span>Marcar como aprendido</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mv-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          Nenhum cartão encontrado neste filtro. Adicione um novo cartão ou mude o filtro acima.
        </div>
      )}
    </div>
  );
};
