import React, { useState } from 'react';
import { AlertCircle, Camera, Sparkles, Upload, Volume2 } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { callPlatformAi, speakText } from '../../services/platformApi';

interface VisionAnalysisResult {
  visionAvailable: boolean;
  error?: string;
  sceneDescriptionTarget?: string;
  sceneDescriptionTranslation?: string;
  objects?: { word: string; translation: string; example: string }[];
  practiceQuestions?: string[];
  suggestedSentence?: string;
}

export const PhotoMode: React.FC = () => {
  const { onboarding, buildAiUserContext, recordActivity } = usePlatform();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VisionAnalysisResult | null>(null);
  const [userSentence, setUserSentence] = useState('');
  const [sentenceFeedback, setSentenceFeedback] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(String(reader.result || ''));
      setResult(null);
      setSentenceFeedback(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeImage = async () => {
    if (!imagePreview) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await callPlatformAi<VisionAnalysisResult>({
        action: 'photo',
        imageBase64: imagePreview,
        userContext: buildAiUserContext()
      });
      setResult(res);
      if (res.visionAvailable) {
        recordActivity({
          mode: 'photo',
          title: 'Análise visual no Modo Foto',
          xpEarned: 15,
          minutesSpent: 2
        });
      }
    } catch (err) {
      setResult({
        visionAvailable: false,
        error: err instanceof Error ? err.message : 'Serviço de visão computacional indisponível.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluateUserDescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userSentence.trim() || !result?.sceneDescriptionTarget) return;
    const res = await callPlatformAi<{ evaluation?: { suggestedCorrection: string; explanation: string } }>({
      action: 'sentence_evaluate',
      prompt: userSentence,
      context: result.sceneDescriptionTarget,
      userContext: buildAiUserContext()
    });
    if (res.evaluation) {
      setSentenceFeedback(`Sugestão: "${res.evaluation.suggestedCorrection}" — ${res.evaluation.explanation}`);
    } else {
      setSentenceFeedback('Frase registada para a sua prática visual.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="mv-card" style={{ padding: '1.35rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Camera size={20} color="#3545D9" />
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Modo Foto — Aprendizagem por Visão Computacional</h2>
        </div>
        <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          Carregue uma fotografia para identificar objetos reais, gerar vocabulário contextual e praticar descrição através do modelo multimodal Gemini.
        </p>
      </div>

      <div className="mv-grid-2">
        <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center', justifyContent: 'center' }}>
          {imagePreview ? (
            <img
              src={imagePreview}
              alt="Pré-visualização enviada"
              style={{ maxWidth: '100%', maxHeight: 280, borderRadius: 14, border: '1px solid var(--border-color)', objectFit: 'contain' }}
            />
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <Upload size={32} style={{ marginBottom: 8, color: 'var(--color-primary)' }} />
              <div style={{ fontWeight: 600 }}>Selecione uma imagem (JPG, PNG ou WebP)</div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <label className="mv-btn mv-btn-secondary" style={{ cursor: 'pointer' }}>
              <Upload size={15} />
              <span>Escolher imagem</span>
              <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
            </label>
            <button
              type="button"
              className="mv-btn mv-btn-primary"
              disabled={!imagePreview || loading}
              onClick={handleAnalyzeImage}
            >
              <Sparkles size={15} />
              <span>{loading ? 'A analisar imagem...' : 'Analisar com Visão IA'}</span>
            </button>
          </div>
        </div>

        <div className="mv-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h3 style={{ margin: 0, fontSize: '1rem' }}>Resultado da Análise</h3>

          {!result && (
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0 }}>
              Envie uma fotografia e clique em "Analisar com Visão IA" para extrair vocabulário real e perguntas sobre a cena.
            </p>
          )}

          {result && !result.visionAvailable && (
            <div
              style={{
                padding: '0.9rem',
                borderRadius: 12,
                background: 'var(--color-warning-soft)',
                border: '1px solid var(--color-warning-border)',
                color: 'var(--color-warning)',
                fontSize: '0.85rem',
                display: 'flex',
                gap: 8,
                alignItems: 'flex-start'
              }}
            >
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Serviço de visão indisponível:</strong> {result.error || 'Verifique a configuração de GEMINI_API_KEY com suporte multimodal.'}
              </div>
            </div>
          )}

          {result && result.visionAvailable && (
            <>
              <div className="mv-card-subtle" style={{ padding: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>Descrição da cena</strong>
                  <button
                    type="button"
                    className="mv-btn mv-btn-secondary"
                    style={{ padding: '0.25rem 0.5rem' }}
                    onClick={() => speakText(result.sceneDescriptionTarget || '', onboarding.targetLanguage)}
                  >
                    <Volume2 size={14} />
                  </button>
                </div>
                <div style={{ marginTop: 4, fontWeight: 600 }}>{result.sceneDescriptionTarget}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                  {result.sceneDescriptionTranslation}
                </div>
              </div>

              {result.objects && result.objects.length > 0 && (
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: 6 }}>Objetos identificados:</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {result.objects.map((obj, idx) => (
                      <div key={idx} className="mv-card-subtle" style={{ padding: '0.55rem 0.75rem', fontSize: '0.82rem' }}>
                        <strong>{obj.word}</strong> ({obj.translation}) — <span style={{ color: 'var(--text-secondary)' }}>{obj.example}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.practiceQuestions && result.practiceQuestions.length > 0 && (
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: 4 }}>Perguntas sobre a imagem:</div>
                  <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {result.practiceQuestions.map((q, i) => <li key={i}>{q}</li>)}
                  </ul>
                </div>
              )}

              <form onSubmit={handleEvaluateUserDescription} style={{ display: 'flex', gap: '0.5rem', marginTop: 4 }}>
                <input
                  type="text"
                  className="mv-input"
                  placeholder="Descreva a imagem ou responda a uma pergunta..."
                  value={userSentence}
                  onChange={(e) => setUserSentence(e.target.value)}
                />
                <button type="submit" className="mv-btn mv-btn-primary">Avaliar</button>
              </form>
              {sentenceFeedback && (
                <div style={{ fontSize: '0.82rem', color: 'var(--color-primary)', fontWeight: 600 }}>{sentenceFeedback}</div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
