import React, { useState } from 'react';
import { BookPlus, CheckCircle2, RefreshCw, Sparkles, Volume2 } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { callPlatformAi, getLanguageLabel, speakText } from '../../services/platformApi';

interface SentenceExerciseData {
  instructionPt: string;
  targetSentence: string;
  words: string[];
  grammarTip: string;
}

export const SentenceMode: React.FC = () => {
  const { onboarding, buildAiUserContext, recordActivity, addFeedbackRecord } = usePlatform();
  const [exercise, setExercise] = useState<SentenceExerciseData>({
    instructionPt: 'Organize as palavras para formar a frase correta: "Ela está pronta para a reunião."',
    targetSentence: 'She is ready for the meeting',
    words: ['meeting', 'She', 'for', 'ready', 'is', 'the'],
    grammarTip: 'Estrutura afirmativa: Sujeito (She) + Verbo (is) + Adjetivo + Complemento.'
  });
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [typedSentence, setTypedSentence] = useState('');
  const [loading, setLoading] = useState(false);
  const [evalResult, setEvalResult] = useState<{
    isCorrect: boolean;
    suggestedCorrection: string;
    whatWentWell: string;
    needsImprovement: string;
    explanation: string;
    recommendedExercise: string;
  } | null>(null);

  const availableWords = exercise.words.filter((w) => {
    const totalCount = exercise.words.filter((x) => x === w).length;
    const usedCount = selectedWords.filter((x) => x === w).length;
    return usedCount < totalCount;
  });

  const handleGenerateNew = async () => {
    setLoading(true);
    setEvalResult(null);
    setSelectedWords([]);
    setTypedSentence('');
    try {
      const res = await callPlatformAi<{ exercise?: SentenceExerciseData }>({
        action: 'sentence_exercise',
        userContext: buildAiUserContext()
      });
      if (res.exercise?.targetSentence) {
        const shuffled = [...res.exercise.words].sort(() => Math.random() - 0.5);
        setExercise({ ...res.exercise, words: shuffled });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async () => {
    const answer = (typedSentence.trim() || selectedWords.join(' ')).trim();
    if (!answer) return;
    setLoading(true);
    try {
      const res = await callPlatformAi<{
        evaluation?: {
          isCorrect: boolean;
          suggestedCorrection: string;
          whatWentWell: string;
          needsImprovement: string;
          explanation: string;
          recommendedExercise: string;
        };
      }>({
        action: 'sentence_evaluate',
        prompt: answer,
        context: exercise.targetSentence,
        userContext: buildAiUserContext()
      });

      const normalizedAnswer = answer.toLowerCase().replace(/[.!?]/g, '').trim();
      const normalizedTarget = exercise.targetSentence.toLowerCase().replace(/[.!?]/g, '').trim();
      const localMatch = normalizedAnswer === normalizedTarget;

      const finalEval = res.evaluation || {
        isCorrect: localMatch,
        suggestedCorrection: exercise.targetSentence,
        whatWentWell: localMatch ? 'Ordem frásica e vocabulário corretos.' : 'Tentativa registada.',
        needsImprovement: localMatch ? 'Nenhum erro estrutural detetado.' : 'Compare a ordem das palavras com a frase modelo.',
        explanation: exercise.grammarTip,
        recommendedExercise: 'Gere uma nova frase para praticar variações.'
      };

      setEvalResult(finalEval);
      recordActivity({
        mode: 'sentence',
        title: 'Exercício no Modo Frase',
        xpEarned: finalEval.isCorrect ? 15 : 5,
        exercisesDelta: 1,
        minutesSpent: 1
      });
      addFeedbackRecord({
        mode: 'sentence',
        userInput: answer,
        whatWentWell: finalEval.whatWentWell,
        needsImprovement: finalEval.needsImprovement,
        suggestedCorrection: finalEval.suggestedCorrection,
        explanation: finalEval.explanation,
        recommendedExercise: finalEval.recommendedExercise,
        criteria: {
          grammar: finalEval.isCorrect ? 5 : 3,
          vocabulary: finalEval.isCorrect ? 5 : 3,
          sentenceConstruction: finalEval.isCorrect ? 5 : 3,
          comprehension: 4,
          naturalness: finalEval.isCorrect ? 5 : 3,
          clarity: finalEval.isCorrect ? 5 : 3
        }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Modo Frase — Construção e Gramática</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Idioma: {getLanguageLabel(onboarding.targetLanguage)} • Nível {onboarding.cefrLevel || 'A1'}
          </p>
        </div>
        <button type="button" className="mv-btn mv-btn-secondary" onClick={handleGenerateNew} disabled={loading}>
          <RefreshCw size={15} />
          <span>Novo exercício com IA</span>
        </button>
      </div>

      <div className="mv-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ fontWeight: 600, fontSize: '1rem' }}>{exercise.instructionPt}</div>

        {/* Selected word chips */}
        <div
          className="mv-card-subtle"
          style={{ minHeight: 68, padding: '0.85rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}
        >
          {selectedWords.length === 0 ? (
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Clique nas palavras abaixo para montar a frase ou escreva no campo de texto...
            </span>
          ) : (
            selectedWords.map((w, idx) => (
              <button
                key={`${w}_${idx}`}
                type="button"
                className="mv-btn mv-btn-primary"
                style={{ padding: '0.4rem 0.8rem' }}
                onClick={() => setSelectedWords((prev) => prev.filter((_, i) => i !== idx))}
              >
                {w}
              </button>
            ))
          )}
        </div>

        {/* Available pool */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {availableWords.map((w, idx) => (
            <button
              key={`${w}_avail_${idx}`}
              type="button"
              className="mv-btn mv-btn-secondary"
              style={{ padding: '0.45rem 0.85rem' }}
              onClick={() => setSelectedWords((prev) => [...prev, w])}
            >
              {w}
            </button>
          ))}
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, color: 'var(--text-secondary)' }}>
            Ou escreva a frase completa manualmente:
          </label>
          <input
            type="text"
            className="mv-input"
            placeholder="Escreva a frase completa..."
            value={typedSentence}
            onChange={(e) => setTypedSentence(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="mv-btn mv-btn-primary"
            disabled={loading || (!typedSentence.trim() && selectedWords.length === 0)}
            onClick={handleEvaluate}
          >
            <Sparkles size={16} />
            <span>{loading ? 'A avaliar...' : 'Avaliar resposta'}</span>
          </button>
          <button
            type="button"
            className="mv-btn mv-btn-secondary"
            onClick={() => speakText(exercise.targetSentence, onboarding.targetLanguage)}
          >
            <Volume2 size={16} />
            <span>Ouvir frase modelo</span>
          </button>
        </div>

        {evalResult && (
          <div
            className="mv-card-subtle"
            style={{
              padding: '1rem',
              background: evalResult.isCorrect ? 'var(--color-success-soft)' : 'var(--color-warning-soft)',
              borderColor: evalResult.isCorrect ? 'var(--color-success-border)' : 'var(--color-warning-border)'
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 6 }}>
              {evalResult.isCorrect ? 'Excelente construção!' : 'Sugestão de melhoria'}
            </div>
            <div style={{ fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div><strong>Correção sugerida:</strong> {evalResult.suggestedCorrection}</div>
              <div><strong>O que foi bem executado:</strong> {evalResult.whatWentWell}</div>
              <div><strong>Precisa de melhoria:</strong> {evalResult.needsImprovement}</div>
              <div><strong>Explicação:</strong> {evalResult.explanation}</div>
              <div><strong>Exercício recomendado:</strong> {evalResult.recommendedExercise}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface WordCardItem {
  word: string;
  phonetic: string;
  translation: string;
  example: string;
  exampleTranslation: string;
  synonyms: string[];
}

const DEFAULT_WORDS: WordCardItem[] = [
  {
    word: 'Achievement',
    phonetic: '/əˈtʃiːv.mənt/',
    translation: 'Conquista / realização',
    example: 'Finishing the language course was a major achievement.',
    exampleTranslation: 'Concluir o curso de idiomas foi uma grande conquista.',
    synonyms: ['accomplishment', 'success', 'milestone']
  },
  {
    word: 'Reliable',
    phonetic: '/rɪˈlaɪ.ə.bəl/',
    translation: 'Fiável / de confiança',
    example: 'We need a reliable partner for the international project.',
    exampleTranslation: 'Precisamos de um parceiro fiável para o projeto internacional.',
    synonyms: ['dependable', 'trustworthy']
  },
  {
    word: 'To postpone',
    phonetic: '/tuː pəʊstˈpəʊn/',
    translation: 'Adiar',
    example: 'They decided to postpone the meeting until Friday.',
    exampleTranslation: 'Eles decidiram adiar a reunião para sexta-feira.',
    synonyms: ['delay', 'reschedule', 'put off']
  }
];

export const WordMode: React.FC = () => {
  const { onboarding, buildAiUserContext, recordActivity, updateProgress } = usePlatform();
  const [topic, setTopic] = useState('Comunicação e Quotidiano');
  const [words, setWords] = useState<WordCardItem[]>(DEFAULT_WORDS);
  const [quizAnswer, setQuizAnswer] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleGenerateDeck = async () => {
    setLoading(true);
    setQuizAnswer({});
    try {
      const res = await callPlatformAi<{ words?: WordCardItem[] }>({
        action: 'word_deck',
        topic,
        userContext: buildAiUserContext()
      });
      if (res.words && res.words.length > 0) {
        setWords(res.words);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToFlashcards = (w: WordCardItem) => {
    updateProgress((prev) => {
      const exists = prev.flashcards.some((fc) => fc.front.toLowerCase() === w.word.toLowerCase());
      if (exists) return prev;
      return {
        ...prev,
        wordsLearnedCount: prev.wordsLearnedCount + 1,
        flashcards: [
          {
            id: `fc_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            language: onboarding.targetLanguage,
            front: w.word,
            back: w.translation,
            example: w.example,
            phonetic: w.phonetic,
            synonyms: w.synonyms,
            category: topic,
            status: 'new',
            intervalDays: 1,
            easeFactor: 2.5,
            repetitions: 0,
            nextReviewAt: new Date().toISOString()
          },
          ...prev.flashcards
        ]
      };
    });
    recordActivity({
      mode: 'word',
      title: `Nova palavra adicionada: ${w.word}`,
      xpEarned: 10,
      wordsDelta: 1,
      minutesSpent: 1
    });
    setSavedNotice(`"${w.word}" adicionada aos seus Flashcards!`);
    setTimeout(() => setSavedNotice(null), 2500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Modo Palavra — Vocabulário Inteligente</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Aprenda palavras novas com pronúncia, exemplos, sinónimos e revisão imediata.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="mv-input"
            style={{ width: 220 }}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Tema (ex.: Viagens, Negócios)"
          />
          <button type="button" className="mv-btn mv-btn-primary" onClick={handleGenerateDeck} disabled={loading}>
            <Sparkles size={15} />
            <span>{loading ? 'A gerar...' : 'Gerar palavras'}</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="mv-badge mv-badge-free" style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}>
          <CheckCircle2 size={16} />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="mv-grid-2">
        {words.map((item) => (
          <div key={item.word} className="mv-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.15rem' }}>{item.word}</h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.phonetic}</div>
              </div>
              <button
                type="button"
                className="mv-btn mv-btn-secondary"
                style={{ padding: '0.4rem 0.65rem' }}
                onClick={() => speakText(item.word, onboarding.targetLanguage)}
                title="Ouvir pronúncia"
              >
                <Volume2 size={15} />
              </button>
            </div>

            <div style={{ fontWeight: 600, color: 'var(--color-primary)', fontSize: '0.95rem' }}>
              {item.translation}
            </div>

            <div className="mv-card-subtle" style={{ padding: '0.75rem', fontSize: '0.84rem' }}>
              <div style={{ fontWeight: 600 }}>"{item.example}"</div>
              <div style={{ color: 'var(--text-secondary)', marginTop: 3 }}>{item.exampleTranslation}</div>
            </div>

            {item.synonyms?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Sinónimos:</span>
                {item.synonyms.map((syn) => (
                  <span key={syn} className="mv-badge mv-badge-neutral">{syn}</span>
                ))}
              </div>
            )}

            {/* Quick recall exercise */}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
              <input
                type="text"
                className="mv-input"
                placeholder={`Escreva "${item.word}" de memória...`}
                value={quizAnswer[item.word] || ''}
                onChange={(e) => setQuizAnswer((prev) => ({ ...prev, [item.word]: e.target.value }))}
              />
              <button
                type="button"
                className="mv-btn mv-btn-secondary"
                onClick={() => handleSaveToFlashcards(item)}
                title="Guardar nos Flashcards"
              >
                <BookPlus size={16} />
              </button>
            </div>
            {quizAnswer[item.word] && (
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: quizAnswer[item.word].trim().toLowerCase() === item.word.toLowerCase() ? 'var(--color-success)' : 'var(--text-secondary)' }}>
                {quizAnswer[item.word].trim().toLowerCase() === item.word.toLowerCase()
                  ? 'Correto! Excelente memorização.'
                  : 'Continue a escrever até corresponder exatamente.'}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
