import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Headphones,
  Mic,
  MicOff,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Send,
  Sparkles,
  Volume2
} from 'lucide-react';
import { PODCAST_TOPICS } from '../../data/platformData';
import { usePlatform } from '../../context/PlatformContext';
import {
  callPlatformAi,
  getLanguageLabel,
  getSpeechLangCode,
  speakText,
  stopSpeaking
} from '../../services/platformApi';
import { TutorAvatar } from '../shared/PlatformArtwork';

interface PodcastData {
  title: string;
  summaryPt: string;
  segments: { speaker: string; text: string; translation: string }[];
  vocabulary: { term: string; meaning: string }[];
  questions: { question: string; options: string[]; correctIndex: number; explanation: string }[];
}

const DEFAULT_PODCAST: PodcastData = {
  title: 'Morning Routines for Better Focus',
  summaryPt: 'Episódio curto sobre hábitos matinais simples para manter a concentração ao longo do dia.',
  segments: [
    {
      speaker: 'Apresentadora',
      text: 'Good morning! Today we are talking about simple habits that help you stay focused.',
      translation: 'Bom dia! Hoje vamos falar sobre hábitos simples que o ajudam a manter o foco.'
    },
    {
      speaker: 'Apresentadora',
      text: 'Starting your day with ten minutes of quiet reading can reduce stress significantly.',
      translation: 'Começar o dia com dez minutos de leitura tranquila pode reduzir significativamente o stress.'
    },
    {
      speaker: 'Apresentadora',
      text: 'Before checking messages, write down your three most important tasks.',
      translation: 'Antes de verificar mensagens, anote as suas três tarefas mais importantes.'
    }
  ],
  vocabulary: [
    { term: 'To stay focused', meaning: 'Manter-se focado / concentrado' },
    { term: 'Significantly', meaning: 'Significativamente' },
    { term: 'Write down', meaning: 'Anotar por escrito' }
  ],
  questions: [
    {
      question: 'O que a apresentadora sugere antes de verificar mensagens?',
      options: ['Anotar as três tarefas mais importantes', 'Fazer uma longa viagem', 'Beber três cafés'],
      correctIndex: 0,
      explanation: 'No terceiro segmento, ela recomenda escrever as três tarefas mais importantes.'
    }
  ]
};

export const PodcastsMode: React.FC = () => {
  const { onboarding, buildAiUserContext, recordActivity } = usePlatform();
  const [selectedTopic, setSelectedTopic] = useState(PODCAST_TOPICS[0].title);
  const [podcast, setPodcast] = useState<PodcastData>(DEFAULT_PODCAST);
  const [rate, setRate] = useState(0.95);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSegIndex, setActiveSegIndex] = useState<number | null>(null);
  const [showTranslation, setShowTranslation] = useState(true);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);

  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleGenerate = async () => {
    stopSpeaking();
    setIsPlaying(false);
    setActiveSegIndex(null);
    setAnswers({});
    setLoading(true);
    try {
      const res = await callPlatformAi<{ podcast?: PodcastData }>({
        action: 'podcast_generate',
        topic: selectedTopic,
        userContext: buildAiUserContext()
      });
      if (res.podcast?.segments) {
        setPodcast(res.podcast);
      }
    } finally {
      setLoading(false);
    }
  };

  const playEpisode = () => {
    if (!ttsSupported) return;
    stopSpeaking();
    setIsPlaying(true);

    let index = 0;
    const speakNext = () => {
      if (index >= podcast.segments.length) {
        setIsPlaying(false);
        setActiveSegIndex(null);
        recordActivity({
          mode: 'podcasts',
          title: `Podcast ouvido: ${podcast.title}`,
          xpEarned: 15,
          minutesSpent: 2
        });
        return;
      }
      setActiveSegIndex(index);
      const u = new SpeechSynthesisUtterance(podcast.segments[index].text);
      u.lang = getSpeechLangCode(onboarding.targetLanguage);
      u.rate = rate;
      u.onend = () => {
        index += 1;
        speakNext();
      };
      window.speechSynthesis.speak(u);
    };

    speakNext();
  };

  const pauseEpisode = () => {
    stopSpeaking();
    setIsPlaying(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Podcasts Educativos</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Síntese de voz Web Speech nativa ({getLanguageLabel(onboarding.targetLanguage)}) • Nível {onboarding.cefrLevel || 'A1'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <select
            className="mv-select"
            style={{ width: 250 }}
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
          >
            {PODCAST_TOPICS.map((t) => (
              <option key={t.id} value={t.title}>{t.title}</option>
            ))}
          </select>
          <button type="button" className="mv-btn mv-btn-primary" onClick={handleGenerate} disabled={loading}>
            <Sparkles size={15} />
            <span>{loading ? 'A gerar episódio...' : 'Gerar episódio'}</span>
          </button>
        </div>
      </div>

      {/* Player Card */}
      <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Headphones size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{podcast.title}</h3>
              <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{podcast.summaryPt}</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <select
              className="mv-select"
              style={{ width: 95 }}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
            >
              <option value={0.8}>0.8x</option>
              <option value={0.95}>1.0x</option>
              <option value={1.2}>1.2x</option>
            </select>
            {isPlaying ? (
              <button type="button" className="mv-btn mv-btn-secondary" onClick={pauseEpisode}>
                <Pause size={16} />
                <span>Parar</span>
              </button>
            ) : (
              <button type="button" className="mv-btn mv-btn-primary" onClick={playEpisode} disabled={!ttsSupported}>
                <Play size={16} />
                <span>Reproduzir</span>
              </button>
            )}
            <button type="button" className="mv-btn mv-btn-secondary" onClick={() => setShowTranslation((s) => !s)}>
              {showTranslation ? 'Ocultar tradução' : 'Mostrar tradução'}
            </button>
          </div>
        </div>

        {/* Transcript */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {podcast.segments.map((seg, i) => (
            <div
              key={i}
              className="mv-card-subtle"
              style={{
                padding: '0.85rem 1rem',
                borderColor: activeSegIndex === i ? 'var(--color-primary)' : 'var(--border-color)',
                background: activeSegIndex === i ? 'var(--color-primary-soft)' : 'var(--bg-secondary)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '0.75rem'
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-primary)' }}>{seg.speaker}</div>
                <div style={{ fontWeight: 600, marginTop: 2 }}>{seg.text}</div>
                {showTranslation && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>{seg.translation}</div>
                )}
              </div>
              <button
                type="button"
                className="mv-btn mv-btn-secondary"
                style={{ padding: '0.35rem 0.55rem' }}
                onClick={() => speakText(seg.text, onboarding.targetLanguage, rate)}
              >
                <Volume2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Vocabulary & Comprehension */}
      <div className="mv-grid-2">
        <div className="mv-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>Vocabulário importante</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {podcast.vocabulary.map((v, idx) => (
              <div key={idx} className="mv-card-subtle" style={{ padding: '0.65rem 0.85rem', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <strong>{v.term}</strong>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{v.meaning}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mv-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>Perguntas de compreensão</h3>
          {podcast.questions.map((q, qIdx) => {
            const chosen = answers[qIdx];
            return (
              <div key={qIdx} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{q.question}</div>
                {q.options.map((opt, oIdx) => (
                  <button
                    key={oIdx}
                    type="button"
                    className={`mv-option-row ${chosen === oIdx ? 'selected' : ''}`}
                    style={{ padding: '0.55rem 0.8rem', fontSize: '0.84rem' }}
                    onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                  >
                    <span>{opt}</span>
                    {chosen === oIdx && chosen === q.correctIndex && <CheckCircle2 size={15} color="#16A34A" />}
                  </button>
                ))}
                {chosen !== undefined && (
                  <div style={{ fontSize: '0.8rem', color: chosen === q.correctIndex ? 'var(--color-success)' : 'var(--color-warning)' }}>
                    {chosen === q.correctIndex ? 'Correto! ' : 'Rever: '}
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface SpeechRecInstance {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const CallMode: React.FC = () => {
  const { onboarding, selectedTutor, buildAiUserContext, recordActivity, addFeedbackRecord } = usePlatform();
  const [inCall, setInCall] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState<{ sender: 'user' | 'ai'; text: string }[]>([]);
  const [fallbackInput, setFallbackInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [postCallFeedback, setPostCallFeedback] = useState<{
    whatWentWell: string;
    needsImprovement: string;
    suggestedCorrection: string;
    explanation: string;
    recommendedExercise: string;
  } | null>(null);
  const recRef = useRef<SpeechRecInstance | null>(null);

  const win = typeof window !== 'undefined' ? (window as unknown as { SpeechRecognition?: new () => SpeechRecInstance; webkitSpeechRecognition?: new () => SpeechRecInstance }) : {};
  const speechRecSupported = Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);

  useEffect(() => {
    if (!inCall) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [inCall]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const startCall = () => {
    setInCall(true);
    setSeconds(0);
    setPostCallFeedback(null);
    const greeting = `Hello! This is ${selectedTutor.name}. How are you doing today?`;
    setTranscript([{ sender: 'ai', text: greeting }]);
    speakText(greeting, onboarding.targetLanguage);
  };

  const sendSpokenTurn = async (text: string) => {
    if (!text.trim() || loading) return;
    const next = [...transcript, { sender: 'user' as const, text: text.trim() }];
    setTranscript(next);
    setFallbackInput('');
    setLoading(true);
    try {
      const res = await callPlatformAi<{ reply?: string }>({
        action: 'call_turn',
        prompt: text.trim(),
        history: next,
        userContext: buildAiUserContext()
      });
      const reply = res.reply || 'I heard you clearly! Could you tell me more about that?';
      setTranscript((prev) => [...prev, { sender: 'ai', text: reply }]);
      speakText(reply, onboarding.targetLanguage);
    } finally {
      setLoading(false);
    }
  };

  const toggleListening = () => {
    if (isListening && recRef.current) {
      recRef.current.stop();
      setIsListening(false);
      return;
    }
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    const rec = new SpeechRec();
    rec.lang = getSpeechLangCode(onboarding.targetLanguage);
    rec.interimResults = false;
    rec.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript || '';
      if (text) sendSpokenTurn(text);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const endCall = async () => {
    stopSpeaking();
    if (recRef.current && isListening) {
      recRef.current.stop();
    }
    setIsListening(false);
    setInCall(false);

    const mins = Math.max(1, Math.round(seconds / 60));
    recordActivity({
      mode: 'call',
      title: `Chamada de voz com ${selectedTutor.name}`,
      xpEarned: 20,
      minutesSpent: mins
    });

    const userTurns = transcript.filter((t) => t.sender === 'user');
    if (userTurns.length > 0) {
      try {
        const res = await callPlatformAi<{
          feedback?: {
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
            };
          };
        }>({
          action: 'call_feedback',
          history: transcript,
          userContext: buildAiUserContext()
        });
        if (res.feedback) {
          setPostCallFeedback(res.feedback);
          addFeedbackRecord({
            mode: 'call',
            userInput: userTurns.map((u) => u.text).join(' | '),
            whatWentWell: res.feedback.whatWentWell,
            needsImprovement: res.feedback.needsImprovement,
            suggestedCorrection: res.feedback.suggestedCorrection,
            explanation: res.feedback.explanation,
            recommendedExercise: res.feedback.recommendedExercise,
            criteria: res.feedback.criteria
          });
        }
      } catch {
        /* ignore */
      }
    }
  };

  const formattedTime = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.75rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
        <TutorAvatar
          initials={selectedTutor.initials}
          accentColor={selectedTutor.accentColor}
          softBg={selectedTutor.softBg}
          size={84}
        />
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem' }}>{selectedTutor.name}</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            {inCall ? `Em chamada • ${formattedTime}` : 'Chamada de voz com reconhecimento de fala e respostas faladas'}
          </p>
        </div>

        {!speechRecSupported && (
          <div className="mv-badge mv-badge-warning" style={{ padding: '0.45rem 0.85rem' }}>
            Reconhecimento de voz não suportado neste navegador — utilize a entrada escrita em paralelo.
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          {!inCall ? (
            <button type="button" className="mv-btn mv-btn-primary" onClick={startCall}>
              <Phone size={17} />
              <span>Iniciar chamada</span>
            </button>
          ) : (
            <>
              {speechRecSupported && (
                <button
                  type="button"
                  className={`mv-btn ${isListening ? 'mv-btn-danger' : 'mv-btn-primary'}`}
                  onClick={toggleListening}
                >
                  {isListening ? <MicOff size={17} /> : <Mic size={17} />}
                  <span>{isListening ? 'A ouvir... (clique para parar)' : 'Falar agora'}</span>
                </button>
              )}
              <button type="button" className="mv-btn mv-btn-danger" onClick={endCall}>
                <PhoneOff size={17} />
                <span>Terminar chamada</span>
              </button>
            </>
          )}
        </div>

        {inCall && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendSpokenTurn(fallbackInput);
            }}
            style={{ width: '100%', maxWidth: 520, display: 'flex', gap: '0.5rem', marginTop: 4 }}
          >
            <input
              type="text"
              className="mv-input"
              placeholder="Ou escreva o que gostaria de dizer na chamada..."
              value={fallbackInput}
              onChange={(e) => setFallbackInput(e.target.value)}
            />
            <button type="submit" className="mv-btn mv-btn-secondary" disabled={loading || !fallbackInput.trim()}>
              <Send size={15} />
            </button>
          </form>
        )}
      </div>

      {transcript.length > 0 && (
        <div className="mv-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Transcrição da chamada</h3>
          {transcript.map((item, idx) => (
            <div key={idx} className="mv-card-subtle" style={{ padding: '0.65rem 0.85rem', fontSize: '0.86rem' }}>
              <strong style={{ color: item.sender === 'ai' ? 'var(--color-primary)' : 'var(--text-primary)' }}>
                {item.sender === 'ai' ? selectedTutor.name : 'Você'}:
              </strong>{' '}
              {item.text}
            </div>
          ))}
        </div>
      )}

      {postCallFeedback && (
        <div className="mv-card" style={{ padding: '1.25rem', background: 'var(--color-success-soft)', borderColor: 'var(--color-success-border)' }}>
          <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>Feedback pós-chamada</h3>
          <div style={{ fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div><strong>O que foi bem executado:</strong> {postCallFeedback.whatWentWell}</div>
            <div><strong>O que precisa de melhoria:</strong> {postCallFeedback.needsImprovement}</div>
            <div><strong>Correção sugerida:</strong> {postCallFeedback.suggestedCorrection}</div>
            <div><strong>Explicação:</strong> {postCallFeedback.explanation}</div>
            <div><strong>Exercício recomendado:</strong> {postCallFeedback.recommendedExercise}</div>
          </div>
        </div>
      )}
    </div>
  );
};
