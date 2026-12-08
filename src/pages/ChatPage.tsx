import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  History,
  Languages,
  Lightbulb,
  Mic,
  MicOff,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Volume2
} from 'lucide-react';
import { AI_TUTORS, FREE_DAILY_CHAT_LIMIT } from '../data/platformData';
import { usePlatform } from '../context/PlatformContext';
import { callPlatformAi, getLanguageLabel, getSpeechLangCode, speakText } from '../services/platformApi';
import { TutorAvatar } from '../components/shared/PlatformArtwork';
import type { ChatConversation, ChatMessage, MessageAnalysis } from '../types/platform';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const ChatPage: React.FC = () => {
  const {
    onboarding,
    selectedTutor,
    conversations,
    upsertConversation,
    buildAiUserContext,
    recordActivity,
    addFeedbackRecord,
    isPremium,
    getRemainingFreeChatMessages,
    incrementDailyChatCount,
    setActiveNav
  } = usePlatform();

  const existingTutorConv = conversations.find((c) => c.tutorId === selectedTutor.id && c.mode === 'chat');

  const [activeConvId, setActiveConvId] = useState<string>(() => {
    if (existingTutorConv) return existingTutorConv.id;
    return `conv_${selectedTutor.id}_${Date.now()}`;
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (existingTutorConv && existingTutorConv.messages.length > 0) {
      return existingTutorConv.messages;
    }
    return [
      {
        id: `msg_init_${Date.now()}`,
        sender: 'ai',
        text: selectedTutor.greetingTemplate,
        timestamp: new Date().toISOString(),
        tutorId: selectedTutor.id
      }
    ];
  });

  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([
    'Hello! How can we start practicing today?',
    'Can you help me practice daily conversation?'
  ]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const remainingFree = getRemainingFreeChatMessages();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Persist conversation whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      const conv: ChatConversation = {
        id: activeConvId,
        title: `Conversa com ${selectedTutor.name}`,
        tutorId: selectedTutor.id,
        mode: 'chat',
        language: onboarding.targetLanguage,
        messages,
        updatedAt: new Date().toISOString()
      };
      upsertConversation(conv);
    }
  }, [messages, activeConvId, selectedTutor.id, selectedTutor.name, onboarding.targetLanguage, upsertConversation]);

  const activeTutor = AI_TUTORS.find((t) => t.id === selectedTutor.id) || selectedTutor;

  const selectedAnalysisMessage =
    messages.find((m) => m.id === selectedMessageId && m.sender === 'user') ||
    [...messages].reverse().find((m) => m.sender === 'user' && m.analysis);

  const handleNewConversation = () => {
    const newId = `conv_${activeTutor.id}_${Date.now()}`;
    setActiveConvId(newId);
    setSelectedMessageId(null);
    setMessages([
      {
        id: `msg_init_${Date.now()}`,
        sender: 'ai',
        text: activeTutor.greetingTemplate,
        timestamp: new Date().toISOString(),
        tutorId: activeTutor.id
      }
    ]);
    setShowHistory(false);
  };

  const handleLoadConversation = (conv: ChatConversation) => {
    setActiveConvId(conv.id);
    setMessages(conv.messages);
    setSelectedMessageId(null);
    setShowHistory(false);
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? inputText).trim();
    if (!text || isLoading) return;

    if (!isPremium && remainingFree <= 0) {
      return;
    }

    const userMsgId = `msg_u_${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setSelectedMessageId(userMsgId);
    if (!textOverride) setInputText('');
    setIsLoading(true);
    incrementDailyChatCount();

    try {
      const res = await callPlatformAi<{
        reply?: string;
        translation?: string;
        suggestions?: string[];
        analysis?: MessageAnalysis;
      }>({
        action: 'chat',
        prompt: text,
        history: nextMessages.slice(-8).map((m) => ({ sender: m.sender, text: m.text })),
        userContext: buildAiUserContext()
      });

      const aiMsg: ChatMessage = {
        id: `msg_ai_${Date.now()}`,
        sender: 'ai',
        text: res.reply || 'Continue a praticar! Como posso ajudar na próxima frase?',
        translation: res.translation,
        timestamp: new Date().toISOString(),
        tutorId: activeTutor.id
      };

      setMessages((prev) =>
        prev
          .map((m) => (m.id === userMsgId && res.analysis ? { ...m, analysis: res.analysis } : m))
          .concat(aiMsg)
      );

      if (res.suggestions && res.suggestions.length > 0) {
        setSuggestions(res.suggestions);
      }

      if (res.analysis) {
        addFeedbackRecord({
          mode: 'chat',
          userInput: text,
          whatWentWell: res.analysis.whatWentWell,
          needsImprovement: res.analysis.needsImprovement,
          suggestedCorrection: res.analysis.suggestedCorrection,
          explanation: res.analysis.grammarExplanation,
          recommendedExercise: res.analysis.recommendedExercise,
          criteria: res.analysis.evaluatedCriteria
        });
      }

      recordActivity({
        mode: 'chat',
        title: `Chat com ${activeTutor.name}`,
        xpEarned: 10,
        minutesSpent: 1
      });
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          sender: 'ai',
          text: 'Não foi possível contactar o servidor de IA neste momento. Tente novamente.',
          timestamp: new Date().toISOString(),
          tutorId: activeTutor.id
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTranslateMessage = async (msg: ChatMessage) => {
    if (msg.translation) return;
    try {
      const res = await callPlatformAi<{ translation?: string }>({
        action: 'translate',
        prompt: msg.text,
        userContext: buildAiUserContext()
      });
      if (res.translation) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, translation: res.translation } : m))
        );
      }
    } catch {
      /* ignore */
    }
  };

  const handleRegenerateResponse = async (aiMsgIndex: number) => {
    const previousUserMsg = [...messages.slice(0, aiMsgIndex)].reverse().find((m) => m.sender === 'user');
    if (!previousUserMsg || isLoading) return;
    setIsLoading(true);
    try {
      const res = await callPlatformAi<{ reply?: string; translation?: string }>({
        action: 'chat',
        prompt: previousUserMsg.text,
        context: 'Gere uma resposta alternativa com formulação diferente.',
        history: messages.slice(0, aiMsgIndex).map((m) => ({ sender: m.sender, text: m.text })),
        userContext: buildAiUserContext()
      });
      if (res.reply) {
        setMessages((prev) =>
          prev.map((m, idx) =>
            idx === aiMsgIndex ? { ...m, text: res.reply!, translation: res.translation } : m
          )
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestReplies = async () => {
    const lastAi = [...messages].reverse().find((m) => m.sender === 'ai');
    if (!lastAi) return;
    try {
      const res = await callPlatformAi<{ suggestions?: string[] }>({
        action: 'suggest_replies',
        prompt: lastAi.text,
        userContext: buildAiUserContext()
      });
      if (res.suggestions && res.suggestions.length > 0) {
        setSuggestions(res.suggestions);
      }
    } catch {
      /* ignore */
    }
  };

  const handleCopy = (msg: ChatMessage) => {
    navigator.clipboard.writeText(msg.text);
    setCopiedId(msg.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const toggleVoiceRecording = () => {
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNote('O reconhecimento de voz não é suportado neste navegador. Escreva a sua mensagem abaixo.');
      return;
    }

    setVoiceNote(null);
    const rec = new SpeechRec();
    rec.lang = getSpeechLangCode(onboarding.targetLanguage);
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => {
      setVoiceNote('Não foi possível captar áudio do microfone. Verifique as permissões.');
      setIsRecording(false);
    };
    rec.onend = () => {
      setIsRecording(false);
    };
    recognitionRef.current = rec;
    setIsRecording(true);
    rec.start();
  };

  return (
    <div className="mv-chat-workspace">
      {/* LEFT/CENTER: Main Chat Thread */}
      <div className="mv-chat-panel">
        {/* Header */}
        <div
          style={{
            padding: '0.9rem 1.15rem',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            backgroundColor: '#FFFFFF'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <TutorAvatar
              initials={activeTutor.initials}
              accentColor={activeTutor.accentColor}
              softBg={activeTutor.softBg}
              size={42}
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{activeTutor.name}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                {activeTutor.title} • {getLanguageLabel(onboarding.targetLanguage)}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {!isPremium && (
              <span className="mv-badge mv-badge-neutral">
                {remainingFree}/{FREE_DAILY_CHAT_LIMIT} hoje
              </span>
            )}
            <button
              type="button"
              className="mv-btn mv-btn-secondary"
              style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
              onClick={() => setShowHistory((h) => !h)}
            >
              <History size={14} />
              <span>Histórico</span>
            </button>
            <button
              type="button"
              className="mv-btn mv-btn-secondary"
              style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
              onClick={handleNewConversation}
            >
              <Plus size={14} />
              <span>Nova</span>
            </button>
          </div>
        </div>

        {/* History Drawer inside Chat */}
        {showHistory && (
          <div
            style={{
              padding: '0.85rem 1.15rem',
              background: 'var(--bg-secondary)',
              borderBottom: '1px solid var(--border-color)',
              maxHeight: 190,
              overflowY: 'auto'
            }}
          >
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 }}>
              Conversas guardadas ({conversations.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {conversations.length === 0 ? (
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Sem histórico anterior.</span>
              ) : (
                conversations.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`mv-option-row ${c.id === activeConvId ? 'selected' : ''}`}
                    style={{ padding: '0.5rem 0.75rem', fontSize: '0.82rem' }}
                    onClick={() => handleLoadConversation(c)}
                  >
                    <span>{c.title} ({c.messages.length} msgs)</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.74rem' }}>
                      {new Date(c.updatedAt).toLocaleDateString('pt-PT')}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Messages Feed */}
        <div className="mv-chat-messages">
          {messages.map((msg, idx) => {
            const isUser = msg.sender === 'user';
            const isSelected = selectedMessageId === msg.id;

            return (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isUser ? 'flex-end' : 'flex-start',
                  gap: '0.3rem'
                }}
              >
                <div
                  className={`mv-msg-bubble ${isUser ? 'mv-msg-user' : 'mv-msg-ai'} ${isSelected ? 'selected-msg' : ''}`}
                  onClick={() => {
                    if (isUser) setSelectedMessageId(msg.id);
                  }}
                  style={{ cursor: isUser ? 'pointer' : 'default' }}
                >
                  <div>{msg.text}</div>
                  {msg.translation && (
                    <div
                      style={{
                        marginTop: '0.45rem',
                        paddingTop: '0.45rem',
                        borderTop: isUser ? '1px solid rgba(255,255,255,0.25)' : '1px solid var(--border-color)',
                        fontSize: '0.8rem',
                        opacity: 0.9
                      }}
                    >
                      {msg.translation}
                    </div>
                  )}
                </div>

                {/* Message Action Row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', padding: '0 0.25rem' }}>
                  <button
                    type="button"
                    className="mv-btn-ghost"
                    style={{ padding: '0.2rem 0.45rem', borderRadius: 8, fontSize: '0.72rem', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    onClick={() => speakText(msg.text, onboarding.targetLanguage)}
                    title="Ouvir áudio"
                  >
                    <Volume2 size={13} />
                    <span>Ouvir</span>
                  </button>

                  <button
                    type="button"
                    className="mv-btn-ghost"
                    style={{ padding: '0.2rem 0.45rem', borderRadius: 8, fontSize: '0.72rem', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    onClick={() => handleTranslateMessage(msg)}
                    title="Traduzir"
                  >
                    <Languages size={13} />
                    <span>Traduzir</span>
                  </button>

                  <button
                    type="button"
                    className="mv-btn-ghost"
                    style={{ padding: '0.2rem 0.45rem', borderRadius: 8, fontSize: '0.72rem', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    onClick={() => handleCopy(msg)}
                    title="Copiar mensagem"
                  >
                    {copiedId === msg.id ? <Check size={13} color="#16A34A" /> : <Copy size={13} />}
                    <span>{copiedId === msg.id ? 'Copiado' : 'Copiar'}</span>
                  </button>

                  {!isUser && idx > 0 && (
                    <button
                      type="button"
                      className="mv-btn-ghost"
                      style={{ padding: '0.2rem 0.45rem', borderRadius: 8, fontSize: '0.72rem', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      onClick={() => handleRegenerateResponse(idx)}
                      title="Regenerar resposta"
                    >
                      <RefreshCw size={12} />
                      <span>Regenerar</span>
                    </button>
                  )}

                  {isUser && msg.analysis && (
                    <button
                      type="button"
                      onClick={() => setSelectedMessageId(msg.id)}
                      style={{
                        padding: '0.2rem 0.5rem',
                        borderRadius: 999,
                        fontSize: '0.72rem',
                        border: '1px solid var(--color-primary-border)',
                        background: 'var(--color-primary-soft)',
                        color: 'var(--color-primary)',
                        cursor: 'pointer',
                        fontWeight: 600
                      }}
                    >
                      Ver análise
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="mv-msg-bubble mv-msg-ai" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {activeTutor.name} está a preparar a resposta e análise...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions & Input Footer */}
        <div style={{ padding: '0.85rem 1rem', borderTop: '1px solid var(--border-color)', backgroundColor: '#FFFFFF' }}>
          {!isPremium && remainingFree <= 0 && (
            <div
              style={{
                padding: '0.75rem',
                borderRadius: 12,
                background: 'var(--color-warning-soft)',
                border: '1px solid var(--color-warning-border)',
                marginBottom: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                fontSize: '0.84rem'
              }}
            >
              <span>Atingiu o limite diário de {FREE_DAILY_CHAT_LIMIT} mensagens do plano gratuito.</span>
              <button type="button" className="mv-btn mv-btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }} onClick={() => setActiveNav('plans')}>
                Atualizar para Premium
              </button>
            </div>
          )}

          {voiceNote && (
            <div style={{ fontSize: '0.78rem', color: 'var(--color-warning)', marginBottom: 6 }}>
              {voiceNote}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.65rem' }}>
            <button
              type="button"
              className="mv-btn mv-btn-secondary"
              style={{ padding: '0.35rem 0.7rem', fontSize: '0.76rem' }}
              onClick={() => sendMessage('Could you ask me another question?')}
            >
              Outra pergunta
            </button>
            <button
              type="button"
              className="mv-btn mv-btn-secondary"
              style={{ padding: '0.35rem 0.7rem', fontSize: '0.76rem' }}
              onClick={handleSuggestReplies}
            >
              <Lightbulb size={13} />
              <span>Sugerir resposta</span>
            </button>
            {suggestions.map((sug, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setInputText(sug)}
                style={{
                  padding: '0.35rem 0.75rem',
                  borderRadius: 999,
                  border: '1px solid var(--color-primary-border)',
                  background: 'var(--color-primary-soft)',
                  color: 'var(--color-primary)',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {sug}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
          >
            <input
              type="text"
              className="mv-input"
              placeholder={`Escreva em ${getLanguageLabel(onboarding.targetLanguage)} ou no seu idioma...`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={!isPremium && remainingFree <= 0}
            />
            <button
              type="button"
              className={`mv-btn ${isRecording ? 'mv-btn-danger' : 'mv-btn-secondary'}`}
              onClick={toggleVoiceRecording}
              title={isRecording ? 'Parar gravação' : 'Gravar voz'}
              style={{ padding: '0.7rem' }}
            >
              {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
            <button
              type="submit"
              className="mv-btn mv-btn-primary"
              disabled={!inputText.trim() || isLoading || (!isPremium && remainingFree <= 0)}
              style={{ padding: '0.7rem 1rem' }}
            >
              <Send size={17} />
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT: Contextual Side Panel */}
      <aside className="mv-chat-panel" style={{ padding: '1.15rem', overflowY: 'auto', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
          <Sparkles size={17} color="#3545D9" />
          <h2 style={{ margin: 0, fontSize: '1rem' }}>Painel Contextual</h2>
        </div>

        {selectedAnalysisMessage?.analysis ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div className="mv-card-subtle" style={{ padding: '0.85rem' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                Mensagem selecionada
              </div>
              <div style={{ fontWeight: 600, marginTop: 4 }}>{selectedAnalysisMessage.text}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                Tradução: {selectedAnalysisMessage.analysis.translation}
              </div>
            </div>

            <div className="mv-card-subtle" style={{ padding: '0.85rem', background: 'var(--color-success-soft)', borderColor: 'var(--color-success-border)' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-success)', textTransform: 'uppercase' }}>
                Correção / Forma natural
              </div>
              <div style={{ fontWeight: 600, marginTop: 4, color: 'var(--text-primary)' }}>
                {selectedAnalysisMessage.analysis.suggestedCorrection}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.84rem', marginBottom: 4 }}>
                <BookOpen size={14} color="#3545D9" />
                <span>Explicação gramatical</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {selectedAnalysisMessage.analysis.grammarExplanation}
              </p>
            </div>

            <div>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', marginBottom: 4 }}>Feedback</div>
              <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                {selectedAnalysisMessage.analysis.feedbackSummary}
              </p>
            </div>

            {selectedAnalysisMessage.analysis.expressionSuggestions?.length > 0 && (
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', marginBottom: 6 }}>Sugestões de expressões</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {selectedAnalysisMessage.analysis.expressionSuggestions.map((exp, idx) => (
                    <div key={idx} className="mv-card-subtle" style={{ padding: '0.55rem 0.75rem', fontSize: '0.82rem' }}>
                      {exp}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', marginBottom: 4 }}>Avaliação da comunicação</div>
              <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                {selectedAnalysisMessage.analysis.communicationEvaluation}
              </p>
            </div>
          </div>
        ) : (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            Envie uma mensagem ou clique numa das suas mensagens anteriores para inspecionar tradução, correções, explicações gramaticais, sugestões de expressões e avaliação comunicativa.
          </div>
        )}
      </aside>
    </div>
  );
};
