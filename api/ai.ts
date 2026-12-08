import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];

interface UserContextPayload {
  targetLanguage?: string;
  translationLanguage?: string;
  cefrLevel?: string;
  learningGoal?: string;
  learningStyle?: string;
  purposes?: string[];
  tutorName?: string;
  tutorInstruction?: string;
  characterName?: string;
  characterInstruction?: string;
}

function getApiKey(): string {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
}

async function callGeminiText(prompt: string, expectJson = false): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError: unknown;

  for (const modelName of GEMINI_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: expectJson ? { responseMimeType: 'application/json' } : undefined
      });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      if (text) return text;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Falha ao contactar modelo Gemini');
}

async function callGeminiVision(prompt: string, base64DataUrl: string): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada para visão computacional');
  }

  const match = base64DataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) {
    throw new Error('Formato de imagem inválido (esperado base64 data URL).');
  }

  const mimeType = match[1];
  const data = match[2];
  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError: unknown;

  for (const modelName of GEMINI_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: { responseMimeType: 'application/json' }
      });
      const result = await model.generateContent([
        prompt,
        { inlineData: { data, mimeType } }
      ]);
      const text = result.response.text();
      if (text) return text;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Falha ao processar imagem no modelo multimodal');
}

function safeParseJson<T>(raw: string): T | null {
  try {
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

function buildContextHeader(ctx: UserContextPayload = {}): string {
  const targetLang = ctx.targetLanguage || 'Inglês';
  const transLang = ctx.translationLanguage || 'Português';
  const level = ctx.cefrLevel || 'A1';
  const goal = ctx.learningGoal || 'Melhorar a conversação';
  const style = ctx.learningStyle || 'Combinado';
  const purposes = ctx.purposes?.length ? ctx.purposes.join(', ') : 'Comunicação geral';

  return `Perfil do aluno:
- Idioma a aprender: ${targetLang}
- Idioma de tradução/explicações: ${transLang}
- Nível QECR: ${level}
- Objetivo: ${goal}
- Estilo preferido: ${style}
- Finalidades: ${purposes}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    const hasKey = Boolean(getApiKey());
    return res.status(200).json({
      aiConfigured: hasKey,
      visionSupported: hasKey,
      provider: 'Google Gemini'
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      action = 'chat',
      prompt = '',
      context = '',
      userContext = {},
      history = [],
      scenario = '',
      topic = '',
      imageBase64 = ''
    } = req.body || {};

    const ctx = userContext as UserContextPayload;
    const targetLang = ctx.targetLanguage || 'Inglês';
    const transLang = ctx.translationLanguage || 'Português';
    const profileBlock = buildContextHeader(ctx);
    const hasKey = Boolean(getApiKey());

    // 1. PHOTO VISION MODE (never simulate computer vision if API key/service fails)
    if (action === 'photo') {
      if (!hasKey) {
        return res.status(503).json({
          visionAvailable: false,
          error: 'O serviço de visão computacional requer GEMINI_API_KEY configurada no servidor.'
        });
      }
      if (!imageBase64) {
        return res.status(400).json({ error: 'Nenhuma imagem enviada.' });
      }

      const visionPrompt = `${profileBlock}

Analisa a imagem enviada pelo aluno para aprendizagem de ${targetLang} com explicações em ${transLang}.
Responde APENAS em JSON válido com esta estrutura exata:
{
  "sceneDescriptionTarget": "Descrição da cena em ${targetLang} adequada ao nível ${ctx.cefrLevel || 'A1'}",
  "sceneDescriptionTranslation": "Tradução da descrição em ${transLang}",
  "objects": [
    { "word": "termo em ${targetLang}", "translation": "tradução em ${transLang}", "example": "frase curta de exemplo em ${targetLang}" }
  ],
  "practiceQuestions": [
    "Pergunta 1 em ${targetLang} sobre a imagem",
    "Pergunta 2 em ${targetLang} sobre a imagem"
  ],
  "suggestedSentence": "Frase modelo em ${targetLang} para o aluno praticar"
}`;

      try {
        const raw = await callGeminiVision(visionPrompt, String(imageBase64));
        const parsed = safeParseJson<Record<string, unknown>>(raw);
        if (!parsed) {
          return res.status(502).json({
            visionAvailable: false,
            error: 'Não foi possível interpretar a resposta estruturada do serviço de visão.'
          });
        }
        return res.status(200).json({ visionAvailable: true, ...parsed });
      } catch (err) {
        return res.status(502).json({
          visionAvailable: false,
          error: err instanceof Error ? err.message : 'Serviço de visão indisponível no momento.'
        });
      }
    }

    // 2. STRUCTURED AI MODES (with real Gemini call, and graceful honest fallback if Gemini quota/network fails)
    if (hasKey) {
      try {
        if (action === 'chat' || action === 'dialogue_turn' || action === 'simulation_turn' || action === 'character_turn' || action === 'call_turn') {
          const roleContext =
            action === 'character_turn'
              ? `${ctx.characterInstruction || 'Personagem virtual da MuvLern.'}`
              : action === 'dialogue_turn'
              ? `Estás a conduzir um diálogo realista no cenário: ${scenario}. Mantém a conversa natural nesse contexto.`
              : action === 'simulation_turn'
              ? `Estás a conduzir uma simulação interativa de papel: ${scenario}. Responde dentro do papel de forma realista.`
              : `${ctx.tutorInstruction || 'És um tutor de idiomas da MuvLern.'}`;

          const historyText = Array.isArray(history)
            ? history
                .slice(-8)
                .map((m: { sender?: string; text?: string }) => `${m.sender === 'user' ? 'Aluno' : 'Tutor'}: ${m.text || ''}`)
                .join('\n')
            : '';

          const chatPrompt = `${roleContext}
${profileBlock}

Histórico recente:
${historyText || '(Início da conversa)'}

Última mensagem do aluno: "${prompt}"
${context ? `Contexto adicional: ${context}` : ''}

Instruções:
1. Responde no idioma alvo (${targetLang}), adaptado ao nível QECR (${ctx.cefrLevel || 'A1'}), de forma natural e útil (1 a 3 frases).
2. Analisa a última mensagem do aluno (mesmo se ele escreveu noutro idioma ou com erros) e fornece tradução, correção, explicação gramatical em ${transLang}, sugestões de expressões e feedback com 5 pontos.
3. Gera 2 sugestões curtas de próxima resposta para o aluno em ${targetLang}.

Responde APENAS em JSON válido:
{
  "reply": "resposta do tutor em ${targetLang}",
  "translation": "tradução da resposta do tutor em ${transLang}",
  "suggestions": ["sugestão 1 em ${targetLang}", "sugestão 2 em ${targetLang}"],
  "analysis": {
    "originalText": "${String(prompt).replace(/"/g, '\\"')}",
    "isNatural": true,
    "suggestedCorrection": "forma correta e natural em ${targetLang}",
    "translation": "tradução ou significado em ${transLang}",
    "grammarExplanation": "explicação gramatical clara em ${transLang}",
    "feedbackSummary": "resumo curto em ${transLang}",
    "expressionSuggestions": ["expressão alternativa 1", "expressão alternativa 2"],
    "communicationEvaluation": "avaliação qualitativa da clareza e naturalidade em ${transLang}",
    "recommendedExercise": "exercício prático curto recomendado em ${transLang}",
    "whatWentWell": "o que o aluno fez bem",
    "needsImprovement": "o que precisa de melhoria",
    "evaluatedCriteria": {
      "grammar": 4,
      "vocabulary": 4,
      "sentenceConstruction": 4,
      "comprehension": 4,
      "naturalness": 4,
      "clarity": 4
    }
  }
}`;

          const raw = await callGeminiText(chatPrompt, true);
          const parsed = safeParseJson<Record<string, unknown>>(raw);
          if (parsed && typeof parsed.reply === 'string') {
            return res.status(200).json({ source: 'gemini', ...parsed });
          }
        }

        if (action === 'translate') {
          const trPrompt = `Traduz o seguinte texto para ${transLang}. Responde APENAS em JSON: {"translation": "..."}
Texto: "${prompt}"`;
          const raw = await callGeminiText(trPrompt, true);
          const parsed = safeParseJson<{ translation?: string }>(raw);
          if (parsed?.translation) {
            return res.status(200).json({ source: 'gemini', translation: parsed.translation });
          }
        }

        if (action === 'suggest_replies') {
          const sugPrompt = `${profileBlock}
Com base na última fala do tutor: "${prompt}", sugere 3 respostas naturais que o aluno possa enviar em ${targetLang} (nível ${ctx.cefrLevel || 'A1'}).
Responde APENAS em JSON: {"suggestions": ["...", "...", "..."]}`;
          const raw = await callGeminiText(sugPrompt, true);
          const parsed = safeParseJson<{ suggestions?: string[] }>(raw);
          if (parsed?.suggestions) {
            return res.status(200).json({ source: 'gemini', suggestions: parsed.suggestions });
          }
        }

        if (action === 'sentence_exercise') {
          const sentPrompt = `${profileBlock}
Cria 1 exercício de construção de frase em ${targetLang} adequado ao nível ${ctx.cefrLevel || 'A1'}.
Responde APENAS em JSON:
{
  "instructionPt": "Instrução em ${transLang} (ex: Construa a frase: ...)",
  "targetSentence": "frase correta em ${targetLang}",
  "words": ["palavra1", "palavra2", "..."],
  "grammarTip": "dica gramatical em ${transLang}"
}`;
          const raw = await callGeminiText(sentPrompt, true);
          const parsed = safeParseJson<Record<string, unknown>>(raw);
          if (parsed?.targetSentence) {
            return res.status(200).json({ source: 'gemini', exercise: parsed });
          }
        }

        if (action === 'sentence_evaluate') {
          const evalPrompt = `${profileBlock}
Frase esperada ou contexto: "${context}"
Resposta escrita pelo aluno: "${prompt}"
Avalia em ${transLang}. Responde APENAS em JSON:
{
  "isCorrect": true,
  "suggestedCorrection": "frase corrigida em ${targetLang}",
  "whatWentWell": "...",
  "needsImprovement": "...",
  "explanation": "...",
  "recommendedExercise": "..."
}`;
          const raw = await callGeminiText(evalPrompt, true);
          const parsed = safeParseJson<Record<string, unknown>>(raw);
          if (parsed) {
            return res.status(200).json({ source: 'gemini', evaluation: parsed });
          }
        }

        if (action === 'word_deck') {
          const wordPrompt = `${profileBlock}
Gera 4 palavras ou expressões úteis em ${targetLang} sobre o tema "${topic || 'Quotidiano e Comunicação'}" para o nível ${ctx.cefrLevel || 'A1'}.
Responde APENAS em JSON:
{
  "words": [
    {
      "word": "palavra em ${targetLang}",
      "phonetic": "pronúncia aproximada ou IPA",
      "translation": "tradução em ${transLang}",
      "example": "frase de exemplo em ${targetLang}",
      "exampleTranslation": "tradução do exemplo em ${transLang}",
      "synonyms": ["sinónimo 1", "sinónimo 2"]
    }
  ]
}`;
          const raw = await callGeminiText(wordPrompt, true);
          const parsed = safeParseJson<{ words?: unknown[] }>(raw);
          if (parsed?.words) {
            return res.status(200).json({ source: 'gemini', words: parsed.words });
          }
        }

        if (action === 'podcast_generate') {
          const podPrompt = `${profileBlock}
Cria um mini-episódio de podcast educativo em ${targetLang} sobre "${topic || 'Rotinas e produtividade'}" adequado ao nível ${ctx.cefrLevel || 'A1'}.
Responde APENAS em JSON:
{
  "title": "Título do episódio em ${targetLang}",
  "summaryPt": "Resumo curto em ${transLang}",
  "segments": [
    { "speaker": "Apresentadora", "text": "fala em ${targetLang}", "translation": "tradução em ${transLang}" }
  ],
  "vocabulary": [
    { "term": "termo em ${targetLang}", "meaning": "significado em ${transLang}" }
  ],
  "questions": [
    {
      "question": "pergunta de compreensão em ${transLang}",
      "options": ["opção A", "opção B", "opção C"],
      "correctIndex": 0,
      "explanation": "explicação em ${transLang}"
    }
  ]
}`;
          const raw = await callGeminiText(podPrompt, true);
          const parsed = safeParseJson<Record<string, unknown>>(raw);
          if (parsed?.segments) {
            return res.status(200).json({ source: 'gemini', podcast: parsed });
          }
        }

        if (action === 'debate_turn' || action === 'debate_evaluate') {
          const debPrompt = `${profileBlock}
Tema do debate: "${topic}"
Posição do aluno / argumento: "${prompt}"
Histórico: ${JSON.stringify(history).slice(0, 1200)}
Responde em ${targetLang} assumindo um contraponto construtivo e avalia o argumento do aluno em ${transLang}.
Responde APENAS em JSON:
{
  "reply": "contra-argumento da IA em ${targetLang} (2-3 frases)",
  "translation": "tradução em ${transLang}",
  "evaluation": {
    "clarity": 4,
    "vocabulary": 4,
    "argumentStructure": 4,
    "grammar": 4,
    "coherence": 4,
    "whatWentWell": "...",
    "needsImprovement": "...",
    "suggestedCorrection": "...",
    "explanation": "...",
    "recommendedExercise": "..."
  }
}`;
          const raw = await callGeminiText(debPrompt, true);
          const parsed = safeParseJson<Record<string, unknown>>(raw);
          if (parsed?.reply) {
            return res.status(200).json({ source: 'gemini', ...parsed });
          }
        }

        if (action === 'call_feedback') {
          const fbPrompt = `${profileBlock}
Transcrição da chamada do aluno:
${JSON.stringify(history)}
Gera feedback estruturado pós-chamada em ${transLang}.
Responde APENAS em JSON:
{
  "whatWentWell": "...",
  "needsImprovement": "...",
  "suggestedCorrection": "...",
  "explanation": "...",
  "recommendedExercise": "...",
  "criteria": {
    "grammar": 4,
    "vocabulary": 4,
    "sentenceConstruction": 4,
    "comprehension": 4,
    "naturalness": 4,
    "clarity": 4
  }
}`;
          const raw = await callGeminiText(fbPrompt, true);
          const parsed = safeParseJson<Record<string, unknown>>(raw);
          if (parsed?.whatWentWell) {
            return res.status(200).json({ source: 'gemini', feedback: parsed });
          }
        }

        // Legacy compatibility
        if (action === 'explain_rule' || action === 'generate_exercise') {
          const legacyPrompt =
            action === 'generate_exercise'
              ? `Gere 1 exercício JSON sobre Verbo To Be: {"question": "...", "speakerText": "...", "contextPt": "...", "options": [{"text": "..."}, {"text": "..."}, {"text": "..."}], "correctAnswer": "...", "explanation": "..."}`
              : `Responde em ${transLang} como tutor MuvLern: ${prompt || 'Explique o verbo To Be.'}`;
          const textResponse = await callGeminiText(legacyPrompt, action === 'generate_exercise');
          if (action === 'generate_exercise') {
            const parsed = safeParseJson<Record<string, unknown>>(textResponse);
            if (parsed) return res.status(200).json({ exercise: parsed });
          }
          return res.status(200).json({ reply: textResponse });
        }
      } catch (geminiErr) {
        console.warn('Gemini execution error, returning structured notice:', geminiErr);
      }
    }

    // Honest structured fallback when Gemini API key is missing or unreachable
    if (action === 'explain_rule') {
      return res.status(200).json({
        source: 'fallback',
        reply: `O verbo To Be tem 3 formas no presente: AM (I), IS (He/She/It) e ARE (We/You/They). Exemplo: "She is ready today."`
      });
    }

    if (action === 'generate_exercise') {
      return res.status(200).json({
        source: 'fallback',
        exercise: {
          question: 'Escolha a forma correta para "They":',
          speakerText: 'They ___ ready for the meeting.',
          contextPt: 'Eles estão prontos para a reunião.',
          options: [{ text: 'are' }, { text: 'is' }, { text: 'am' }],
          correctAnswer: 'are',
          explanation: 'Com o pronome plural "They", usamos sempre "are".'
        }
      });
    }

    return res.status(200).json({
      source: 'fallback',
      aiConfigured: hasKey,
      reply: `Recebi a tua mensagem ("${prompt}"). Estou em modo de contingência local enquanto o serviço Gemini responde — continua a praticar em ${targetLang} (${ctx.cefrLevel || 'A1'}).`,
      translation: `Tradução em ${transLang} disponível quando a ligação ao modelo Gemini estiver ativa.`,
      suggestions: ['Could you give me an example?', 'How can I say this more naturally?'],
      analysis: {
        originalText: prompt,
        isNatural: true,
        suggestedCorrection: prompt,
        translation: `Modo local ativo (${transLang})`,
        grammarExplanation: 'A análise gramatical detalhada requer ligação ativa ao serviço Gemini.',
        feedbackSummary: 'Interação registada no teu histórico.',
        expressionSuggestions: ['Try building a full sentence with subject + verb + context.'],
        communicationEvaluation: 'Registo guardado sem avaliação automática externa.',
        recommendedExercise: 'Pratique 3 frases no Modo Frase para consolidar a estrutura.',
        whatWentWell: 'Participação ativa e prática consistente.',
        needsImprovement: 'Verifique a ligação à API de IA para análise linguística profunda.',
        evaluatedCriteria: {
          grammar: 0,
          vocabulary: 0,
          sentenceConstruction: 0,
          comprehension: 0,
          naturalness: 0,
          clarity: 0
        }
      }
    });
  } catch (error: unknown) {
    console.error('AI API Error:', error);
    const message = error instanceof Error ? error.message : 'AI Processing error';
    return res.status(500).json({ error: message });
  }
}
