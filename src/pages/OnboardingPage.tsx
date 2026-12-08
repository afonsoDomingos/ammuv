import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Search, Sparkles, UserPlus } from 'lucide-react';
import {
  AGE_RANGES,
  CEFR_LEVELS,
  DAILY_FREQUENCIES,
  LEARNING_GOALS,
  LEARNING_LANGUAGES,
  LEARNING_MODES,
  LEARNING_PURPOSES,
  LEARNING_STYLES,
  TRANSLATION_LANGUAGES
} from '../data/platformData';
import { usePlatform } from '../context/PlatformContext';
import { generatePersonalizedPlan } from '../data/platformDefaults';
import { getLanguageLabel } from '../services/platformApi';

export const OnboardingPage: React.FC = () => {
  const { onboarding, updateOnboarding, completeOnboarding, setAuthModalMode, isAuthenticated } = usePlatform();
  const [step, setStep] = useState<number>(onboarding.currentStep || 1);
  const [langSearch, setLangSearch] = useState('');
  const [transSearch, setTransSearch] = useState('');
  const [customMinutes, setCustomMinutes] = useState<string>(
    [5, 15, 30, 60].includes(onboarding.dailyMinutes) ? '20' : String(onboarding.dailyMinutes || 20)
  );
  const [isCustomFreq, setIsCustomFreq] = useState<boolean>(
    ![5, 15, 30, 60].includes(onboarding.dailyMinutes)
  );

  const totalSteps = 10;
  const progressPct = Math.round((step / totalSteps) * 100);

  const filteredLearningLangs = LEARNING_LANGUAGES.filter(
    (l) =>
      l.name.toLowerCase().includes(langSearch.toLowerCase()) ||
      l.nativeName.toLowerCase().includes(langSearch.toLowerCase())
  );

  const filteredTransLangs = TRANSLATION_LANGUAGES.filter(
    (l) =>
      l.name.toLowerCase().includes(transSearch.toLowerCase()) ||
      l.nativeName.toLowerCase().includes(transSearch.toLowerCase())
  );

  const goToStep = (nextStep: number) => {
    const clamped = Math.max(1, Math.min(totalSteps, nextStep));
    setStep(clamped);
    updateOnboarding({ currentStep: clamped });
  };

  const canProceed = () => {
    if (step === 1) return Boolean(onboarding.targetLanguage);
    if (step === 2) return Boolean(onboarding.translationLanguage);
    if (step === 3) return Boolean(onboarding.ageRange);
    if (step === 4) return Boolean(onboarding.learningGoal);
    if (step === 5) return Boolean(onboarding.cefrLevel);
    if (step === 6) return Boolean(onboarding.learningStyle);
    if (step === 7) return onboarding.dailyMinutes > 0;
    if (step === 8) return onboarding.purposes.length > 0;
    return true;
  };

  const togglePurpose = (id: string) => {
    const exists = onboarding.purposes.includes(id);
    const updated = exists
      ? onboarding.purposes.filter((p) => p !== id)
      : [...onboarding.purposes, id];
    updateOnboarding({ purposes: updated });
  };

  const generatedPlan = generatePersonalizedPlan(onboarding);
  const goalObj = LEARNING_GOALS.find((g) => g.id === onboarding.learningGoal);
  const levelObj = CEFR_LEVELS.find((c) => c.id === onboarding.cefrLevel);

  return (
    <div className="mv-onboarding-screen">
      {/* Top Bar */}
      <div
        style={{
          width: '100%',
          maxWidth: 640,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.25rem'
        }}
      >
        <div className="mv-brand">
          <img src="/Mascote%20Coruja%20Verde%20Feliz.png" alt="MuvLern" className="mv-brand-logo" />
          <span className="mv-brand-name">
            Muv<span>Lern</span>
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Etapa {step} de {totalSteps}
          </span>
          {!isAuthenticated && (
            <button
              type="button"
              className="mv-btn mv-btn-secondary"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
              onClick={() => setAuthModalMode('login')}
            >
              Já tenho conta
            </button>
          )}
        </div>
      </div>

      <div className="mv-onboarding-card">
        {/* Progress Bar */}
        <div className="mv-progress-track">
          <div className="mv-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {/* STEP 1: Target Language */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: '1.45rem', margin: 0 }}>Qual idioma pretende aprender?</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                Pesquise e selecione o idioma principal do seu plano de estudos.
              </p>
            </div>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-secondary)' }} />
              <input
                type="text"
                className="mv-input"
                style={{ paddingLeft: 36 }}
                placeholder="Pesquisar idioma (ex.: Inglês, Francês, Japonês...)"
                value={langSearch}
                onChange={(e) => setLangSearch(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 320, overflowY: 'auto' }}>
              {filteredLearningLangs.map((lang) => {
                const selected = onboarding.targetLanguage === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    className={`mv-option-row ${selected ? 'selected' : ''}`}
                    onClick={() => updateOnboarding({ targetLanguage: lang.code })}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '1.35rem' }}>{lang.flag}</span>
                      <div>
                        <div style={{ fontWeight: 600 }}>{lang.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{lang.nativeName}</div>
                      </div>
                    </div>
                    {selected && <Check size={18} color="#3545D9" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: Translation Language */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: '1.45rem', margin: 0 }}>Escolha o idioma de tradução</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                Todas as explicações gramaticais, correções e traduções serão apresentadas neste idioma.
              </p>
            </div>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-secondary)' }} />
              <input
                type="text"
                className="mv-input"
                style={{ paddingLeft: 36 }}
                placeholder="Pesquisar idioma de tradução..."
                value={transSearch}
                onChange={(e) => setTransSearch(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 320, overflowY: 'auto' }}>
              {filteredTransLangs.map((lang) => {
                const selected = onboarding.translationLanguage === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    className={`mv-option-row ${selected ? 'selected' : ''}`}
                    onClick={() => updateOnboarding({ translationLanguage: lang.code })}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '1.35rem' }}>{lang.flag}</span>
                      <span style={{ fontWeight: 600 }}>{lang.name}</span>
                    </div>
                    {selected && <Check size={18} color="#3545D9" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Age Range */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <h1 style={{ fontSize: '1.45rem', margin: 0 }}>Qual é a sua faixa etária?</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                Ajuda os tutores de IA a ajustar exemplos e contextos adequados à sua realidade.
              </p>
            </div>
            {AGE_RANGES.map((age) => {
              const selected = onboarding.ageRange === age.id;
              return (
                <button
                  key={age.id}
                  type="button"
                  className={`mv-option-row ${selected ? 'selected' : ''}`}
                  onClick={() => updateOnboarding({ ageRange: age.id })}
                >
                  <span style={{ fontWeight: 600 }}>{age.label}</span>
                  {selected && <Check size={18} color="#3545D9" />}
                </button>
              );
            })}
          </div>
        )}

        {/* STEP 4: Learning Goal */}
        {step === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <h1 style={{ fontSize: '1.45rem', margin: 0 }}>Qual é o seu principal objetivo?</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                A IA irá priorizar exercícios alinhados com esta meta.
              </p>
            </div>
            {LEARNING_GOALS.map((goal) => {
              const selected = onboarding.learningGoal === goal.id;
              return (
                <button
                  key={goal.id}
                  type="button"
                  className={`mv-option-row ${selected ? 'selected' : ''}`}
                  onClick={() => updateOnboarding({ learningGoal: goal.id })}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{goal.label}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{goal.description}</div>
                  </div>
                  {selected && <Check size={18} color="#3545D9" />}
                </button>
              );
            })}
          </div>
        )}

        {/* STEP 5: CEFR Level */}
        {step === 5 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div>
              <h1 style={{ fontSize: '1.45rem', margin: 0 }}>
                Qual é o seu nível atual em {getLanguageLabel(onboarding.targetLanguage)}?
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                Baseado no Quadro Europeu Comum de Referência para as Línguas (QECR).
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', maxHeight: 360, overflowY: 'auto' }}>
              {CEFR_LEVELS.map((lvl) => {
                const selected = onboarding.cefrLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    className={`mv-option-row ${selected ? 'selected' : ''}`}
                    onClick={() => updateOnboarding({ cefrLevel: lvl.id })}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span className="mv-badge mv-badge-premium" style={{ minWidth: 56, justifyContent: 'center' }}>
                        {lvl.code}
                      </span>
                      <div>
                        <div style={{ fontWeight: 600 }}>{lvl.label}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{lvl.description}</div>
                      </div>
                    </div>
                    {selected && <Check size={18} color="#3545D9" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 6: Learning Style */}
        {step === 6 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <h1 style={{ fontSize: '1.45rem', margin: 0 }}>Como prefere aprender?</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                Personalizamos os modos recomendados no seu painel principal.
              </p>
            </div>
            {LEARNING_STYLES.map((style) => {
              const selected = onboarding.learningStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  className={`mv-option-row ${selected ? 'selected' : ''}`}
                  onClick={() => updateOnboarding({ learningStyle: style.id })}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{style.label}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{style.description}</div>
                  </div>
                  {selected && <Check size={18} color="#3545D9" />}
                </button>
              );
            })}
          </div>
        )}

        {/* STEP 7: Frequency */}
        {step === 7 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <h1 style={{ fontSize: '1.45rem', margin: 0 }}>Com que frequência pretende praticar?</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                A sua meta diária alimenta o acompanhamento de atividade e sequência.
              </p>
            </div>
            {DAILY_FREQUENCIES.map((freq) => {
              const selected = !isCustomFreq && onboarding.dailyMinutes === freq.minutes;
              return (
                <button
                  key={freq.minutes}
                  type="button"
                  className={`mv-option-row ${selected ? 'selected' : ''}`}
                  onClick={() => {
                    setIsCustomFreq(false);
                    updateOnboarding({ dailyMinutes: freq.minutes });
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{freq.label}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="mv-badge mv-badge-neutral">{freq.tag}</span>
                    {selected && <Check size={18} color="#3545D9" />}
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              className={`mv-option-row ${isCustomFreq ? 'selected' : ''}`}
              onClick={() => {
                setIsCustomFreq(true);
                const mins = Math.max(5, Math.min(180, Number(customMinutes) || 20));
                updateOnboarding({ dailyMinutes: mins });
              }}
            >
              <span style={{ fontWeight: 600 }}>Personalizado</span>
              {isCustomFreq && <Check size={18} color="#3545D9" />}
            </button>

            {isCustomFreq && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: 4 }}>
                <input
                  type="number"
                  min={5}
                  max={180}
                  className="mv-input"
                  style={{ maxWidth: 120 }}
                  value={customMinutes}
                  onChange={(e) => {
                    setCustomMinutes(e.target.value);
                    const n = Math.max(5, Math.min(180, Number(e.target.value) || 5));
                    updateOnboarding({ dailyMinutes: n });
                  }}
                />
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>minutos por dia</span>
              </div>
            )}
          </div>
        )}

        {/* STEP 8: Purposes (multi-select) */}
        {step === 8 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <h1 style={{ fontSize: '1.45rem', margin: 0 }}>Em que contextos vai utilizar o idioma?</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                Pode selecionar várias finalidades. Os diálogos e simulações serão adaptados a estes cenários.
              </p>
            </div>
            <div className="mv-grid-2">
              {LEARNING_PURPOSES.map((p) => {
                const selected = onboarding.purposes.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`mv-option-row ${selected ? 'selected' : ''}`}
                    onClick={() => togglePurpose(p.id)}
                  >
                    <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{p.label}</span>
                    {selected && <Check size={16} color="#3545D9" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 9: Personalized Plan (NO fake numbers!) */}
        {step === 9 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span className="mv-badge mv-badge-premium">
                <Sparkles size={13} /> Plano Personalizado
              </span>
            </div>
            <h1 style={{ fontSize: '1.45rem', margin: 0 }}>O seu plano de aprendizagem está pronto</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              {generatedPlan.summary}
            </p>

            <div className="mv-grid-2">
              <div className="mv-card-subtle" style={{ padding: '0.85rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Idioma & Tradução</div>
                <div style={{ fontWeight: 700, marginTop: 2 }}>
                  {getLanguageLabel(onboarding.targetLanguage)} → {getLanguageLabel(onboarding.translationLanguage)}
                </div>
              </div>
              <div className="mv-card-subtle" style={{ padding: '0.85rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Nível QECR & Ritmo</div>
                <div style={{ fontWeight: 700, marginTop: 2 }}>
                  {levelObj ? `${levelObj.code} (${levelObj.label})` : 'A1'} • {onboarding.dailyMinutes} min/dia
                </div>
              </div>
              <div className="mv-card-subtle" style={{ padding: '0.85rem', gridColumn: '1 / -1' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Objetivo Principal</div>
                <div style={{ fontWeight: 700, marginTop: 2 }}>{goalObj?.label || 'Comunicação geral'}</div>
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.5rem' }}>
                Modos recomendados na plataforma:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {generatedPlan.recommendedModes.map((modeId) => {
                  const meta = LEARNING_MODES.find((m) => m.id === modeId);
                  if (!meta) return null;
                  return (
                    <span key={modeId} className="mv-badge mv-badge-premium" style={{ padding: '0.35rem 0.75rem' }}>
                      {meta.name}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="mv-card-subtle" style={{ padding: '0.95rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.45rem' }}>
                Metas de curto prazo e plano inicial:
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {generatedPlan.shortTermGoals.map((g, idx) => (
                  <li key={idx}>{g}</li>
                ))}
                {generatedPlan.initialRoadmap.map((r, idx) => (
                  <li key={`r_${idx}`}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* STEP 10: Conclusion */}
        {step === 10 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'center', padding: '0.5rem 0' }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'var(--color-primary-soft)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto'
              }}
            >
              <Sparkles size={26} />
            </div>
            <h1 style={{ fontSize: '1.55rem', margin: 0 }}>Bem-vindo à MuvLern!</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 460, margin: '0 auto' }}>
              As suas preferências foram guardadas e já configuram os tutores de IA, os modos recomendados e o seu painel de progresso.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.5rem' }}>
              {!isAuthenticated && (
                <button
                  type="button"
                  className="mv-btn mv-btn-primary"
                  style={{ width: '100%', padding: '0.8rem' }}
                  onClick={() => {
                    completeOnboarding();
                    setAuthModalMode('register');
                  }}
                >
                  <UserPlus size={18} />
                  <span>Criar conta para guardar progresso na nuvem</span>
                </button>
              )}

              {!isAuthenticated && (
                <button
                  type="button"
                  className="mv-btn mv-btn-secondary"
                  style={{ width: '100%', padding: '0.75rem' }}
                  onClick={() => {
                    completeOnboarding();
                    setAuthModalMode('login');
                  }}
                >
                  Já tenho uma conta — Iniciar sessão
                </button>
              )}

              <button
                type="button"
                className={isAuthenticated ? 'mv-btn mv-btn-primary' : 'mv-btn mv-btn-ghost'}
                style={{ width: '100%', padding: '0.75rem' }}
                onClick={completeOnboarding}
              >
                {isAuthenticated ? 'Ir para o meu Dashboard' : 'Explorar primeiro como visitante'}
              </button>
            </div>
          </div>
        )}

        {/* Footer Navigation */}
        {step < 10 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--border-color)'
            }}
          >
            <button
              type="button"
              className="mv-btn mv-btn-secondary"
              disabled={step === 1}
              onClick={() => goToStep(step - 1)}
            >
              <ArrowLeft size={16} />
              <span>Anterior</span>
            </button>

            <button
              type="button"
              className="mv-btn mv-btn-primary"
              disabled={!canProceed()}
              onClick={() => goToStep(step + 1)}
            >
              <span>{step === 9 ? 'Concluir plano' : 'Seguinte'}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
