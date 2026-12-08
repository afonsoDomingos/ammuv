import React, { useState } from 'react';
import { Crown, Lock, Send, Volume2 } from 'lucide-react';
import {
  DEBATE_TOPICS,
  DIALOGUE_SCENARIOS,
  SIMULATION_SCENARIOS,
  VIRTUAL_CHARACTERS
} from '../../data/platformData';
import { usePlatform } from '../../context/PlatformContext';
import { callPlatformAi, speakText } from '../../services/platformApi';
import { TutorAvatar } from '../shared/PlatformArtwork';

export const DialogueMode: React.FC = () => {
  const { onboarding, buildAiUserContext, recordActivity, addFeedbackRecord } = usePlatform();
  const [scenario, setScenario] = useState(DIALOGUE_SCENARIOS[0]);
  const [messages, setMessages] = useState<{ sender: 'ai' | 'user'; text: string; translation?: string }[]>([
    {
      sender: 'ai',
      text: `Welcome! Let's practice the scenario: ${DIALOGUE_SCENARIOS[0].title}. How would you start?`,
      translation: `Bem-vindo! Vamos praticar o cenário: ${DIALOGUE_SCENARIOS[0].title}. Como gostaria de começar?`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const selectScenario = (sc: (typeof DIALOGUE_SCENARIOS)[number]) => {
    setScenario(sc);
    setMessages([
      {
        sender: 'ai',
        text: `Scenario started: ${sc.title}. Go ahead and say your first line!`,
        translation: `Cenário iniciado: ${sc.title}. Diga a sua primeira frase!`
      }
    ]);
  };

  const sendTurn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input.trim();
    const next = [...messages, { sender: 'user' as const, text }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const res = await callPlatformAi<{
        reply?: string;
        translation?: string;
        analysis?: {
          whatWentWell: string;
          needsImprovement: string;
          suggestedCorrection: string;
          grammarExplanation: string;
          recommendedExercise: string;
          evaluatedCriteria: {
            grammar: number;
            vocabulary: number;
            sentenceConstruction: number;
            comprehension: number;
            naturalness: number;
            clarity: number;
          };
        };
      }>({
        action: 'dialogue_turn',
        scenario: `${scenario.title}: ${scenario.context}`,
        prompt: text,
        history: next,
        userContext: buildAiUserContext()
      });

      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: res.reply || 'Good! Let us continue this dialogue.', translation: res.translation }
      ]);

      if (res.analysis) {
        addFeedbackRecord({
          mode: 'dialogue',
          userInput: text,
          whatWentWell: res.analysis.whatWentWell,
          needsImprovement: res.analysis.needsImprovement,
          suggestedCorrection: res.analysis.suggestedCorrection,
          explanation: res.analysis.grammarExplanation,
          recommendedExercise: res.analysis.recommendedExercise,
          criteria: res.analysis.evaluatedCriteria
        });
      }
      recordActivity({ mode: 'dialogue', title: `Diálogo: ${scenario.title}`, xpEarned: 12, minutesSpent: 1 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mv-grid-2" style={{ gridTemplateColumns: 'minmax(240px, 300px) 1fr' }}>
      <div className="mv-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <h3 style={{ margin: '0 0 0.25rem', fontSize: '1rem' }}>Situações do quotidiano</h3>
        {DIALOGUE_SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            className={`mv-option-row ${scenario.id === sc.id ? 'selected' : ''}`}
            style={{ padding: '0.65rem 0.8rem' }}
            onClick={() => selectScenario(sc)}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{sc.title}</div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{sc.level}</div>
            </div>
          </button>
        ))}
      </div>

      <div className="mv-chat-panel" style={{ minHeight: 480 }}>
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{scenario.title}</h3>
          <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{scenario.context}</p>
        </div>
        <div className="mv-chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`mv-msg-bubble ${m.sender === 'user' ? 'mv-msg-user' : 'mv-msg-ai'}`} style={{ alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start' }}>
              <div>{m.text}</div>
              {m.translation && <div style={{ fontSize: '0.78rem', opacity: 0.8, marginTop: 4 }}>{m.translation}</div>}
              <button
                type="button"
                onClick={() => speakText(m.text, onboarding.targetLanguage)}
                style={{ marginTop: 4, border: 'none', background: 'transparent', color: m.sender === 'user' ? '#FFFFFF' : '#3545D9', cursor: 'pointer', fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: 4, padding: 0 }}
              >
                <Volume2 size={13} /> Ouvir
              </button>
            </div>
          ))}
        </div>
        <form onSubmit={sendTurn} style={{ padding: '0.85rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem' }}>
          <input type="text" className="mv-input" placeholder="Responda ao diálogo..." value={input} onChange={(e) => setInput(e.target.value)} />
          <button type="submit" className="mv-btn mv-btn-primary" disabled={loading || !input.trim()}><Send size={16} /></button>
        </form>
      </div>
    </div>
  );
};

export const SimulationsMode: React.FC = () => {
  const { onboarding, buildAiUserContext, recordActivity } = usePlatform();
  const [selected, setSelected] = useState(SIMULATION_SCENARIOS[0]);
  const [messages, setMessages] = useState<{ sender: 'ai' | 'user'; text: string }[]>([
    { sender: 'ai', text: `[${SIMULATION_SCENARIOS[0].aiRole}] Hello! Thank you for joining today. Ready to begin?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const chooseSim = (sim: (typeof SIMULATION_SCENARIOS)[number]) => {
    setSelected(sim);
    setMessages([{ sender: 'ai', text: `[${sim.aiRole}] Welcome! Let's start the ${sim.title}.` }]);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input.trim();
    const next = [...messages, { sender: 'user' as const, text }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const res = await callPlatformAi<{ reply?: string }>({
        action: 'simulation_turn',
        scenario: `${selected.title}. Papel da IA: ${selected.aiRole}. Papel do aluno: ${selected.userRole}. Objetivo: ${selected.goal}`,
        prompt: text,
        history: next,
        userContext: buildAiUserContext()
      });
      setMessages((prev) => [...prev, { sender: 'ai', text: res.reply || 'Interesting point. How would you handle the next step?' }]);
      recordActivity({ mode: 'simulations', title: `Simulação: ${selected.title}`, xpEarned: 15, minutesSpent: 2 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-grid-3">
        {SIMULATION_SCENARIOS.map((sim) => (
          <button
            key={sim.id}
            type="button"
            className={`mv-option-row ${selected.id === sim.id ? 'selected' : ''}`}
            style={{ flexDirection: 'column', alignItems: 'flex-start' }}
            onClick={() => chooseSim(sim)}
          >
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{sim.title}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Você: {sim.userRole} • IA: {sim.aiRole}
            </div>
          </button>
        ))}
      </div>

      <div className="mv-chat-panel" style={{ minHeight: 420 }}>
        <div style={{ padding: '0.9rem 1.1rem', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ fontWeight: 700 }}>{selected.title}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Meta: {selected.goal}</div>
        </div>
        <div className="mv-chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`mv-msg-bubble ${m.sender === 'user' ? 'mv-msg-user' : 'mv-msg-ai'}`} style={{ alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start' }}>
              <div>{m.text}</div>
              <button
                type="button"
                onClick={() => speakText(m.text, onboarding.targetLanguage)}
                style={{ marginTop: 4, border: 'none', background: 'transparent', color: m.sender === 'user' ? '#FFFFFF' : '#3545D9', cursor: 'pointer', fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: 4, padding: 0 }}
              >
                <Volume2 size={13} /> Ouvir
              </button>
            </div>
          ))}
        </div>
        <form onSubmit={handleSend} style={{ padding: '0.85rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem' }}>
          <input type="text" className="mv-input" placeholder={`Responda no papel de ${selected.userRole}...`} value={input} onChange={(e) => setInput(e.target.value)} />
          <button type="submit" className="mv-btn mv-btn-primary" disabled={loading || !input.trim()}><Send size={16} /></button>
        </form>
      </div>
    </div>
  );
};

export const DebatesMode: React.FC = () => {
  const { buildAiUserContext, recordActivity, addFeedbackRecord } = usePlatform();
  const [topic, setTopic] = useState(DEBATE_TOPICS[0]);
  const [argument, setArgument] = useState('');
  const [history, setHistory] = useState<{ sender: 'ai' | 'user'; text: string }[]>([
    { sender: 'ai', text: `Debate: "${DEBATE_TOPICS[0].title}". Posição inicial: ${DEBATE_TOPICS[0].aiStance} Apresente o seu argumento!` }
  ]);
  const [evaluation, setEvaluation] = useState<{
    clarity: number;
    vocabulary: number;
    argumentStructure: number;
    grammar: number;
    coherence: number;
    whatWentWell: string;
    needsImprovement: string;
    suggestedCorrection: string;
    explanation: string;
    recommendedExercise: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const sendArgument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!argument.trim() || loading) return;
    const text = argument.trim();
    const next = [...history, { sender: 'user' as const, text }];
    setHistory(next);
    setArgument('');
    setLoading(true);
    try {
      const res = await callPlatformAi<{
        reply?: string;
        evaluation?: typeof evaluation;
      }>({
        action: 'debate_turn',
        topic: topic.title,
        prompt: text,
        history: next,
        userContext: buildAiUserContext()
      });

      setHistory((prev) => [...prev, { sender: 'ai', text: res.reply || 'Ponto interessante! Como responderia à perspetiva contrária?' }]);
      if (res.evaluation) {
        setEvaluation(res.evaluation);
        addFeedbackRecord({
          mode: 'debates',
          userInput: text,
          whatWentWell: res.evaluation.whatWentWell,
          needsImprovement: res.evaluation.needsImprovement,
          suggestedCorrection: res.evaluation.suggestedCorrection,
          explanation: res.evaluation.explanation,
          recommendedExercise: res.evaluation.recommendedExercise,
          criteria: {
            grammar: res.evaluation.grammar,
            vocabulary: res.evaluation.vocabulary,
            sentenceConstruction: res.evaluation.argumentStructure,
            comprehension: res.evaluation.coherence,
            naturalness: res.evaluation.clarity,
            clarity: res.evaluation.clarity
          }
        });
      }
      recordActivity({ mode: 'debates', title: `Debate: ${topic.title}`, xpEarned: 18, minutesSpent: 2 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-grid-2">
        {DEBATE_TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`mv-option-row ${topic.id === t.id ? 'selected' : ''}`}
            onClick={() => {
              setTopic(t);
              setEvaluation(null);
              setHistory([{ sender: 'ai', text: `Debate: "${t.title}". ${t.aiStance}` }]);
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t.title}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{t.aiStance}</div>
            </div>
          </button>
        ))}
      </div>

      <div className="mv-chat-workspace" style={{ height: 'auto', minHeight: 420 }}>
        <div className="mv-chat-panel">
          <div className="mv-chat-messages" style={{ minHeight: 300 }}>
            {history.map((m, i) => (
              <div key={i} className={`mv-msg-bubble ${m.sender === 'user' ? 'mv-msg-user' : 'mv-msg-ai'}`} style={{ alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start' }}>
                {m.text}
              </div>
            ))}
          </div>
          <form onSubmit={sendArgument} style={{ padding: '0.85rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem' }}>
            <input type="text" className="mv-input" placeholder="Apresente o seu argumento..." value={argument} onChange={(e) => setArgument(e.target.value)} />
            <button type="submit" className="mv-btn mv-btn-primary" disabled={loading || !argument.trim()}><Send size={16} /></button>
          </form>
        </div>

        <div className="mv-card" style={{ padding: '1.15rem' }}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>Avaliação do Debate</h3>
          {evaluation ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.84rem' }}>
              <div>Clareza: <strong>{evaluation.clarity}/5</strong></div>
              <div>Vocabulário: <strong>{evaluation.vocabulary}/5</strong></div>
              <div>Estrutura argumentativa: <strong>{evaluation.argumentStructure}/5</strong></div>
              <div>Gramática: <strong>{evaluation.grammar}/5</strong></div>
              <div>Coerência: <strong>{evaluation.coherence}/5</strong></div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.4rem 0' }} />
              <div><strong>Ponto forte:</strong> {evaluation.whatWentWell}</div>
              <div><strong>Melhoria:</strong> {evaluation.needsImprovement}</div>
              <div><strong>Correção:</strong> {evaluation.suggestedCorrection}</div>
            </div>
          ) : (
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: 0 }}>
              Envie o seu primeiro argumento para receber avaliação em clareza, vocabulário, estrutura, gramática e coerência.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export const CharactersMode: React.FC = () => {
  const { isPremium, setActiveNav, buildAiUserContext, recordActivity } = usePlatform();
  const [selectedChar, setSelectedChar] = useState(VIRTUAL_CHARACTERS[0]);
  const [messages, setMessages] = useState<{ sender: 'ai' | 'user'; text: string }[]>([
    { sender: 'ai', text: `Olá! Sou ${VIRTUAL_CHARACTERS[0].name} (${VIRTUAL_CHARACTERS[0].role}). Sobre o que gostaria de conversar hoje?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const selectCharacter = (char: (typeof VIRTUAL_CHARACTERS)[number]) => {
    if (char.isPremium && !isPremium) {
      setActiveNav('plans');
      return;
    }
    setSelectedChar(char);
    setMessages([{ sender: 'ai', text: `Olá! Sou ${char.name} (${char.role}). Vamos conversar!` }]);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input.trim();
    const next = [...messages, { sender: 'user' as const, text }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const res = await callPlatformAi<{ reply?: string }>({
        action: 'character_turn',
        prompt: text,
        history: next,
        userContext: {
          ...buildAiUserContext(),
          characterName: selectedChar.name,
          characterInstruction: selectedChar.systemInstruction
        }
      });
      setMessages((prev) => [...prev, { sender: 'ai', text: res.reply || 'Fascinante perspetiva! Conte-me mais.' }]);
      recordActivity({ mode: 'characters', title: `Personagem: ${selectedChar.name}`, xpEarned: 12, minutesSpent: 1 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-grid-2">
        {VIRTUAL_CHARACTERS.map((char) => {
          const locked = char.isPremium && !isPremium;
          return (
            <div
              key={char.id}
              className="mv-card"
              style={{
                padding: '1rem',
                borderColor: selectedChar.id === char.id ? 'var(--color-primary)' : 'var(--border-color)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem'
              }}
              onClick={() => selectCharacter(char)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <TutorAvatar initials={char.initials} accentColor={char.accentColor} softBg="#F8FAFC" size={46} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{char.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{char.role}</div>
                </div>
              </div>
              {char.isPremium ? (
                <span className="mv-badge mv-badge-premium">
                  {locked && <Lock size={11} />} <Crown size={11} /> Premium
                </span>
              ) : (
                <span className="mv-badge mv-badge-free">Gratuito</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="mv-chat-panel" style={{ minHeight: 400 }}>
        <div style={{ padding: '0.9rem 1.1rem', borderBottom: '1px solid var(--border-color)' }}>
          <strong>{selectedChar.name}</strong> — <span style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>{selectedChar.eraOrSetting}</span>
        </div>
        <div className="mv-chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`mv-msg-bubble ${m.sender === 'user' ? 'mv-msg-user' : 'mv-msg-ai'}`} style={{ alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start' }}>
              {m.text}
            </div>
          ))}
        </div>
        <form onSubmit={sendMessage} style={{ padding: '0.85rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem' }}>
          <input type="text" className="mv-input" placeholder={`Converse com ${selectedChar.name}...`} value={input} onChange={(e) => setInput(e.target.value)} />
          <button type="submit" className="mv-btn mv-btn-primary" disabled={loading || !input.trim()}><Send size={16} /></button>
        </form>
      </div>
    </div>
  );
};
