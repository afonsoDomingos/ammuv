import type {
  AiTutor,
  CefrLevel,
  FlashcardItem,
  LanguageOption,
  LearningGoalId,
  LearningModeMeta,
  LearningStyleId,
  VirtualCharacter
} from '../types/platform';

export const LEARNING_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'Inglês', nativeName: 'English', speechLang: 'en-US', flag: '🇬🇧' },
  { code: 'pt', name: 'Português', nativeName: 'Português', speechLang: 'pt-PT', flag: '🇵🇹' },
  { code: 'fr', name: 'Francês', nativeName: 'Français', speechLang: 'fr-FR', flag: '🇫🇷' },
  { code: 'es', name: 'Espanhol', nativeName: 'Español', speechLang: 'es-ES', flag: '🇪🇸' },
  { code: 'de', name: 'Alemão', nativeName: 'Deutsch', speechLang: 'de-DE', flag: '🇩🇪' },
  { code: 'it', name: 'Italiano', nativeName: 'Italiano', speechLang: 'it-IT', flag: '🇮🇹' },
  { code: 'zh', name: 'Chinês (Mandarim)', nativeName: '中文', speechLang: 'zh-CN', flag: '🇨🇳' },
  { code: 'ja', name: 'Japonês', nativeName: '日本語', speechLang: 'ja-JP', flag: '🇯🇵' },
  { code: 'ko', name: 'Coreano', nativeName: '한국어', speechLang: 'ko-KR', flag: '🇰🇷' },
  { code: 'nl', name: 'Neerlandês', nativeName: 'Nederlands', speechLang: 'nl-NL', flag: '🇳🇱' },
  { code: 'ar', name: 'Árabe', nativeName: 'العربية', speechLang: 'ar-SA', flag: '🇸🇦' },
  { code: 'ru', name: 'Russo', nativeName: 'Русский', speechLang: 'ru-RU', flag: '🇷🇺' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speechLang: 'hi-IN', flag: '🇮🇳' },
  { code: 'sv', name: 'Sueco', nativeName: 'Svenska', speechLang: 'sv-SE', flag: '🇸🇪' }
];

export const TRANSLATION_LANGUAGES: LanguageOption[] = [
  { code: 'pt-PT', name: 'Português (Europeu)', nativeName: 'Português', speechLang: 'pt-PT', flag: '🇵🇹' },
  { code: 'pt-BR', name: 'Português (Brasil)', nativeName: 'Português (BR)', speechLang: 'pt-BR', flag: '🇧🇷' },
  { code: 'en', name: 'Inglês', nativeName: 'English', speechLang: 'en-US', flag: '🇬🇧' },
  { code: 'es', name: 'Espanhol', nativeName: 'Español', speechLang: 'es-ES', flag: '🇪🇸' },
  { code: 'fr', name: 'Francês', nativeName: 'Français', speechLang: 'fr-FR', flag: '🇫🇷' },
  { code: 'de', name: 'Alemão', nativeName: 'Deutsch', speechLang: 'de-DE', flag: '🇩🇪' },
  { code: 'it', name: 'Italiano', nativeName: 'Italiano', speechLang: 'it-IT', flag: '🇮🇹' }
];

export const AGE_RANGES = [
  { id: 'under-18', label: 'Menos de 18 anos' },
  { id: '18-24', label: '18 – 24 anos' },
  { id: '25-34', label: '25 – 34 anos' },
  { id: '35-44', label: '35 – 44 anos' },
  { id: '45-54', label: '45 – 54 anos' },
  { id: '55+', label: '55+ anos' }
];

export const LEARNING_GOALS: { id: LearningGoalId; label: string; description: string }[] = [
  { id: 'basics', label: 'Aprender o básico', description: 'Construir fundações sólidas de vocabulário e estruturas simples.' },
  { id: 'conversation', label: 'Melhorar a conversação', description: 'Ganhar confiança para dialogar em situações do quotidiano.' },
  { id: 'fluency', label: 'Desenvolver fluência', description: 'Pensar e responder com naturalidade e vocabulário rico.' },
  { id: 'professional', label: 'Melhorar a comunicação profissional', description: 'Reuniões, entrevistas, apresentações e e-mails corporativos.' },
  { id: 'academic', label: 'Preparação académica', description: 'Leitura crítica, escrita estruturada e exames internacionais.' },
  { id: 'travel', label: 'Preparação para viagens', description: 'Comunicação prática em aeroportos, hotéis e restaurantes.' },
  { id: 'other', label: 'Outro objetivo', description: 'Personalizar o ritmo e os temas de acordo com as suas metas.' }
];

export const CEFR_LEVELS: { id: CefrLevel; code: string; label: string; description: string }[] = [
  { id: 'pre_a1', code: 'Pré-A1', label: 'Pré-iniciante', description: 'Primeiro contacto com o idioma, palavras isoladas e saudações.' },
  { id: 'A1', code: 'A1', label: 'Iniciante', description: 'Compreende e usa expressões familiares e frases simples.' },
  { id: 'A2', code: 'A2', label: 'Elementar', description: 'Comunica em tarefas simples e rotinas sobre assuntos familiares.' },
  { id: 'B1', code: 'B1', label: 'Intermédio', description: 'Lida com a maioria das situações de viagem, trabalho e interesses.' },
  { id: 'B2', code: 'B2', label: 'Intermédio superior', description: 'Interage com fluência e espontaneidade sobre temas complexos.' },
  { id: 'C1', code: 'C1', label: 'Avançado', description: 'Expressa-se de forma fluida, precisa e bem estruturada.' },
  { id: 'C2', code: 'C2', label: 'Proficiência', description: 'Domínio quase nativo com nuances subtis em qualquer contexto.' },
  { id: 'unknown', code: '?', label: 'Não conheço o meu nível', description: 'A MuvLern adapta gradualmente as conversas às suas respostas.' }
];

export const LEARNING_STYLES: { id: LearningStyleId; label: string; description: string }[] = [
  { id: 'speaking', label: 'Aprendo melhor falando', description: 'Prioridade para diálogo ativo, simulações e chamadas de voz.' },
  { id: 'reading', label: 'Aprendo melhor lendo', description: 'Textos contextualizados, explicações detalhadas e vocabulário.' },
  { id: 'listening', label: 'Aprendo melhor ouvindo', description: 'Podcasts, transcrições guiadas e compreensão auditiva.' },
  { id: 'writing', label: 'Aprendo melhor escrevendo', description: 'Construção de frases, correções gramaticais e debates escritos.' },
  { id: 'mixed', label: 'Prefiro combinar diferentes métodos', description: 'Equilíbrio entre fala, leitura, áudio e escrita.' }
];

export const DAILY_FREQUENCIES = [
  { minutes: 5, label: '5 minutos por dia', tag: 'Leve' },
  { minutes: 15, label: '15 minutos por dia', tag: 'Recomendado' },
  { minutes: 30, label: '30 minutos por dia', tag: 'Consistente' },
  { minutes: 60, label: '60 minutos por dia', tag: 'Intensivo' }
];

export const LEARNING_PURPOSES = [
  { id: 'career', label: 'Emprego e carreira' },
  { id: 'university', label: 'Universidade e educação' },
  { id: 'research', label: 'Investigação académica' },
  { id: 'business', label: 'Negócios e empreendedorismo' },
  { id: 'travel', label: 'Viagens e turismo' },
  { id: 'immigration', label: 'Imigração' },
  { id: 'personal', label: 'Comunicação pessoal' },
  { id: 'professional_dev', label: 'Desenvolvimento profissional' }
];

export const AI_TUTORS: AiTutor[] = [
  {
    id: 'clara',
    name: 'Clara Mendes',
    title: 'Tutora Conversacional',
    personality: 'Empática, paciente e encorajadora',
    specialty: 'Conversação quotidiana e confiança ao falar',
    supportedLanguages: ['Inglês', 'Português', 'Espanhol', 'Francês', 'Italiano'],
    communicationLevel: 'Pré-A1 a C2',
    interactionType: 'Conversa guiada, correções suaves e exemplos práticos',
    isPremium: false,
    accentColor: '#3545D9',
    softBg: '#EEF2FF',
    initials: 'CM',
    systemInstruction:
      'És a Clara Mendes, tutora conversacional da plataforma MuvLern. Manténs um tom acolhedor, natural e claro, incentivando o aluno a escrever e falar frases completas com exemplos práticos do dia a dia.',
    greetingTemplate: 'Olá! Sou a Clara, a tua tutora de conversação. Vamos praticar com tranquilidade e foco no teu objetivo?'
  },
  {
    id: 'mateus',
    name: 'Mateus Silva',
    title: 'Tutor Profissional & Entrevistas',
    personality: 'Objetivo, estratégico e estruturado',
    specialty: 'Comunicação corporativa, reuniões e entrevistas de emprego',
    supportedLanguages: ['Inglês', 'Português', 'Alemão', 'Espanhol', 'Francês'],
    communicationLevel: 'A2 a C2',
    interactionType: 'Simulações executivas, feedback de clareza e vocabulário formal',
    isPremium: true,
    accentColor: '#0F766E',
    softBg: '#F0FDFA',
    initials: 'MS',
    systemInstruction:
      'És o Mateus Silva, tutor executivo e de preparação para entrevistas da MuvLern. Focaste em clareza profissional, vocabulário corporativo, resposta estruturada (método STAR) e etiqueta em reuniões.',
    greetingTemplate: 'Bom dia! Sou o Mateus. Hoje vamos elevar a tua comunicação profissional e preparar expressões de alto impacto.'
  },
  {
    id: 'helena',
    name: 'Helena Vance',
    title: 'Tutora Académica & Gramática',
    personality: 'Rigorosa, analítica e didática',
    specialty: 'Gramática estrutural, redação académica e precisão linguística',
    supportedLanguages: ['Inglês', 'Francês', 'Alemão', 'Italiano', 'Português'],
    communicationLevel: 'A1 a C2',
    interactionType: 'Análise gramatical profunda, nuances e construção frásica',
    isPremium: true,
    accentColor: '#7C3AED',
    softBg: '#F5F3FF',
    initials: 'HV',
    systemInstruction:
      'És a Helena Vance, tutora académica e especialista em gramática da MuvLern. Explicas o porquê de cada estrutura gramatical de forma lógica, clara e sem jargão excessivo.',
    greetingTemplate: 'Olá! Sou a Helena. Estou aqui para tornar a gramática lógica e ajudar-te a construir frases impecáveis.'
  },
  {
    id: 'lucas',
    name: 'Lucas Akira',
    title: 'Tutor de Vocabulário & Debates',
    personality: 'Curioso, expressivo e culturalmente atento',
    specialty: 'Expressões idiomáticas, argumentação, vocabulário e cultura',
    supportedLanguages: ['Inglês', 'Japonês', 'Chinês (Mandarim)', 'Coreano', 'Espanhol'],
    communicationLevel: 'A1 a C2',
    interactionType: 'Expansão lexical, sinónimos naturais e debates estruturados',
    isPremium: true,
    accentColor: '#D97706',
    softBg: '#FFFBEB',
    initials: 'LA',
    systemInstruction:
      'És o Lucas Akira, tutor de vocabulário e debates da MuvLern. Introduzes expressões naturais usadas por nativos, sinónimos úteis e estimulas o pensamento crítico.',
    greetingTemplate: 'Olá! Sou o Lucas. Vamos expandir o teu vocabulário com expressões naturais e conversas estimulantes?'
  }
];

export const LEARNING_MODES: LearningModeMeta[] = [
  {
    id: 'chat',
    name: 'Chat com IA',
    shortDescription: 'Conversas livres com feedback contextual e tradução em tempo real.',
    longDescription: 'Converse naturalmente com o seu tutor de IA, receba correções detalhadas por mensagem, explicações gramaticais e áudio.',
    isPremium: false,
    category: 'conversacao',
    illustrationType: 'chat'
  },
  {
    id: 'sentence',
    name: 'Modo Frase',
    shortDescription: 'Exercícios práticos de construção de frases, ordem de palavras e gramática.',
    longDescription: 'Monte e corrija frases adaptadas ao seu nível QECR com avaliação imediata da IA.',
    isPremium: false,
    category: 'vocabulario',
    illustrationType: 'sentence'
  },
  {
    id: 'word',
    name: 'Modo Palavra',
    shortDescription: 'Domine vocabulário novo com pronúncia, exemplos reais e sinónimos.',
    longDescription: 'Explore baralhos temáticos, ouça a pronúncia nativa, memorize sinónimos e revise palavras aprendidas.',
    isPremium: false,
    category: 'vocabulario',
    illustrationType: 'word'
  },
  {
    id: 'dialogue',
    name: 'Modo Diálogo',
    shortDescription: 'Conversações guiadas para restaurante, aeroporto, hotel e trabalho.',
    longDescription: 'Pratique situações reais do quotidiano passo a passo com respostas contextuais.',
    isPremium: true,
    category: 'conversacao',
    illustrationType: 'dialogue'
  },
  {
    id: 'flashcards',
    name: 'Flashcards',
    shortDescription: 'Cartões de memorização com repetição espaçada e revisão inteligente.',
    longDescription: 'Reforce a memória de longo prazo marcando cartões como aprendidos ou agendados para revisão.',
    isPremium: false,
    category: 'vocabulario',
    illustrationType: 'flashcards'
  },
  {
    id: 'podcasts',
    name: 'Podcasts',
    shortDescription: 'Episódios áudio por nível com transcrição, tradução e compreensão.',
    longDescription: 'Ouça histórias e diálogos adaptados, acompanhe a transcrição e responda a perguntas de compreensão.',
    isPremium: true,
    category: 'imersao',
    illustrationType: 'podcasts'
  },
  {
    id: 'call',
    name: 'Modo Chamada',
    shortDescription: 'Conversação por voz com reconhecimento de fala e feedback pós-chamada.',
    longDescription: 'Treine a fluência falada numa chamada simulada com síntese de voz e análise final.',
    isPremium: true,
    category: 'conversacao',
    illustrationType: 'call'
  },
  {
    id: 'simulations',
    name: 'Simulações',
    shortDescription: 'Cenários interativos de entrevistas, reuniões, negociações e viagens.',
    longDescription: 'A IA assume um papel realista e avalia a sua capacidade de resolver a situação.',
    isPremium: true,
    category: 'avancado',
    illustrationType: 'simulations'
  },
  {
    id: 'debates',
    name: 'Debates',
    shortDescription: 'Defenda argumentos sobre temas atuais com avaliação estruturada da IA.',
    longDescription: 'Treine clareza, coerência, vocabulário persuasivo e estrutura argumentativa.',
    isPremium: true,
    category: 'avancado',
    illustrationType: 'debates'
  },
  {
    id: 'characters',
    name: 'Personagens',
    shortDescription: 'Converse com personagens originais em contextos históricos e criativos.',
    longDescription: 'Explore estilos de comunicação distintos conversando com personagens virtuais únicos da MuvLern.',
    isPremium: true,
    category: 'imersao',
    illustrationType: 'characters'
  },
  {
    id: 'photo',
    name: 'Modo Foto',
    shortDescription: 'Carregue uma imagem para identificar objetos, descrever cenas e praticar.',
    longDescription: 'Envie fotografias reais para análise por visão computacional e construção de vocabulário visual.',
    isPremium: true,
    category: 'imersao',
    illustrationType: 'photo'
  }
];

export const VIRTUAL_CHARACTERS: VirtualCharacter[] = [
  {
    id: 'char-architect',
    name: 'Eng. Beatriz Nogueira',
    role: 'Arquiteta Urbana em Lisboa',
    eraOrSetting: 'Estúdio contemporâneo de arquitetura sustentável',
    personality: 'Criativa, observadora e apaixonada por cidades inteligentes',
    topics: ['Design urbano', 'Sustentabilidade', 'Cultura europeia'],
    isPremium: false,
    accentColor: '#3545D9',
    initials: 'BN',
    systemInstruction: 'És a Beatriz Nogueira, uma arquiteta urbana que adora explicar conceitos de cidades, espaços e quotidiano com entusiasmo e vocabulário descritivo.'
  },
  {
    id: 'char-astronaut',
    name: 'Comandante Rafael Duarte',
    role: 'Especialista em Missões Orbitais',
    eraOrSetting: 'Estação de investigação espacial internacional',
    personality: 'Calmo, preciso e inspirador',
    topics: ['Ciência e tecnologia', 'Resolução de problemas', 'Trabalho em equipa'],
    isPremium: true,
    accentColor: '#0F766E',
    initials: 'RD',
    systemInstruction: 'És o Comandante Rafael Duarte, especialista em missões orbitais. Comunicas com calma, rigor técnico acessível e curiosidade científica.'
  },
  {
    id: 'char-chef',
    name: 'Chef Lorenzo Conti',
    role: 'Chef de Cozinha Mediterrânica',
    eraOrSetting: 'Restaurante familiar em Florença',
    personality: 'Caloroso, expressivo e detalhista com ingredientes',
    topics: ['Gastronomia', 'Hospitalidade', 'Tradições culturais'],
    isPremium: true,
    accentColor: '#D97706',
    initials: 'LC',
    systemInstruction: 'És o Chef Lorenzo Conti, caloroso e expressivo, apaixonado por gastronomia, ingredientes frescos e hospitalidade.'
  },
  {
    id: 'char-historian',
    name: 'Prof.ª Amélia Sterling',
    role: 'Historiadora e Curadora de Museu',
    eraOrSetting: 'Arquivo histórico e galeria cultural',
    personality: 'Culta, articulada e ótima contadora de histórias',
    topics: ['História mundial', 'Arte', 'Comunicação formal'],
    isPremium: true,
    accentColor: '#7C3AED',
    initials: 'AS',
    systemInstruction: 'És a Professora Amélia Sterling, historiadora e curadora. Transformas factos históricos em diálogos envolventes e ricos em vocabulário.'
  }
];

export const DIALOGUE_SCENARIOS = [
  { id: 'restaurant', title: 'Restaurante', context: 'Reservar mesa, escolher pratos, perguntar ingredientes e pedir a conta.', level: 'A1-B1' },
  { id: 'airport', title: 'Aeroporto', context: 'Check-in, despacho de bagagem, controlo de embarque e alterações de voo.', level: 'A1-B2' },
  { id: 'hotel', title: 'Hotel', context: 'Fazer check-in, pedir comodidades, resolver problemas no quarto e check-out.', level: 'A1-B1' },
  { id: 'job_interview', title: 'Entrevista de emprego', context: 'Apresentar experiência, responder a pontos fortes e fazer perguntas ao recrutador.', level: 'B1-C2' },
  { id: 'meetings', title: 'Reuniões', context: 'Alinhar prioridades, dar opiniões educadas e resumir próximos passos.', level: 'B1-C2' },
  { id: 'university', title: 'Universidade', context: 'Falar com professores, discutir projetos e esclarecer prazos académicos.', level: 'B1-C1' },
  { id: 'customer_support', title: 'Atendimento ao cliente', context: 'Explicar um problema técnico, solicitar reembolso ou acompanhar encomenda.', level: 'A2-B2' },
  { id: 'professional', title: 'Situações profissionais', context: 'Networking, chamadas com clientes e negociação de prazos.', level: 'B1-C2' }
];

export const SIMULATION_SCENARIOS = [
  { id: 'sim-interview', title: 'Entrevista de Emprego Técnica', aiRole: 'Recrutador Sénior', userRole: 'Candidato', goal: 'Responder a 4 perguntas sobre experiência e motivação com clareza.' },
  { id: 'sim-meeting', title: 'Reunião de Alinhamento Empresarial', aiRole: 'Gestora de Produto', userRole: 'Líder de Projeto', goal: 'Apresentar o estado do projeto e negociar um prazo realista.' },
  { id: 'sim-academic', title: 'Apresentação Académica', aiRole: 'Orientador Universitário', userRole: 'Investigador / Estudante', goal: 'Defender a metodologia e responder a questões críticas.' },
  { id: 'sim-negotiation', title: 'Negociação Comercial', aiRole: 'Diretor de Compras', userRole: 'Fornecedor', goal: 'Justificar o valor da proposta e fechar acordo equilibrado.' },
  { id: 'sim-service', title: 'Atendimento e Resolução de Crise', aiRole: 'Cliente Insatisfeito', userRole: 'Especialista de Suporte', goal: 'Acalmar o cliente com empatia e propor uma solução concreta.' },
  { id: 'sim-travel', title: 'Check-in com Overbooking no Aeroporto', aiRole: 'Agente da Companhia Aérea', userRole: 'Passageiro', goal: 'Conseguir reacomodação e voucher sem perder a compostura.' }
];

export const DEBATE_TOPICS = [
  { id: 'remote-work', title: 'O trabalho remoto deve ser o padrão nas empresas modernas?', aiStance: 'A favor do modelo híbrido obrigatório por causa da cultura de equipa.' },
  { id: 'ai-education', title: 'A inteligência artificial melhora ou prejudica a aprendizagem crítica?', aiStance: 'Defende que exige avaliação presencial rigorosa para evitar dependência.' },
  { id: 'cities-cars', title: 'Os centros das cidades devem proibir automóveis particulares?', aiStance: 'Argumenta que o comércio local sofre sem acessibilidade automóvel.' },
  { id: 'four-day-week', title: 'A semana de trabalho de 4 dias aumenta realmente a produtividade?', aiStance: 'Cético quanto à viabilidade em setores de atendimento contínuo.' }
];

export const PODCAST_TOPICS = [
  { id: 'pod-morning', title: 'Rotinas matinais que aumentam o foco', category: 'Produtividade' },
  { id: 'pod-travel', title: 'Como viajar com bagagem leve por três semanas', category: 'Viagens' },
  { id: 'pod-tech', title: 'Como a tecnologia mudou o trabalho colaborativo', category: 'Carreira' },
  { id: 'pod-culture', title: 'Pequenos hábitos culturais à mesa pelo mundo', category: 'Cultura' }
];

export const STARTER_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-1',
    language: 'en',
    front: 'Resilient',
    back: 'Resiliente (capaz de recuperar rapidamente)',
    example: 'She remained resilient even after facing difficult feedback.',
    phonetic: '/rɪˈzɪl.i.ənt/',
    synonyms: ['adaptable', 'tough', 'persistent'],
    category: 'Carreira & Comunicação',
    status: 'new',
    intervalDays: 1,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewAt: new Date().toISOString()
  },
  {
    id: 'fc-2',
    language: 'en',
    front: 'To schedule a meeting',
    back: 'Agendar uma reunião',
    example: 'Could we schedule a meeting for Tuesday morning?',
    phonetic: '/tuː ˈʃedʒ.uːl ə ˈmiː.tɪŋ/',
    synonyms: ['book a call', 'arrange a meeting'],
    category: 'Profissional',
    status: 'new',
    intervalDays: 1,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewAt: new Date().toISOString()
  },
  {
    id: 'fc-3',
    language: 'en',
    front: 'Looking forward to',
    back: 'Estar ansioso por / aguardar com expectativa',
    example: 'I am looking forward to hearing from you soon.',
    phonetic: '/ˈlʊk.ɪŋ ˈfɔː.wəd tuː/',
    synonyms: ['eagerly awaiting', 'excited about'],
    category: 'Expressões Úteis',
    status: 'new',
    intervalDays: 1,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewAt: new Date().toISOString()
  },
  {
    id: 'fc-4',
    language: 'en',
    front: 'Boarding pass',
    back: 'Cartão de embarque',
    example: 'Please have your passport and boarding pass ready at the gate.',
    phonetic: '/ˈbɔː.dɪŋ pɑːs/',
    synonyms: ['flight pass'],
    category: 'Viagens',
    status: 'new',
    intervalDays: 1,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewAt: new Date().toISOString()
  },
  {
    id: 'fc-5',
    language: 'en',
    front: 'To clarify a point',
    back: 'Esclarecer um ponto',
    example: 'Let me clarify a point from our previous discussion.',
    phonetic: '/tuː ˈklær.ɪ.faɪ ə pɔɪnt/',
    synonyms: ['explain', 'make clear'],
    category: 'Académico & Reuniões',
    status: 'new',
    intervalDays: 1,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewAt: new Date().toISOString()
  }
];

export const FREE_DAILY_CHAT_LIMIT = 15;

export const PLAN_COMPARISON_FEATURES = [
  { label: 'Chat com Tutor de IA (Clara Mendes)', free: `Até ${FREE_DAILY_CHAT_LIMIT} mensagens/dia`, premium: 'Ilimitado' },
  { label: 'Cursos estruturados e exercícios interativos', free: 'Incluído', premium: 'Incluído' },
  { label: 'Modo Frase, Modo Palavra e Flashcards', free: 'Incluído', premium: 'Incluído + baralhos IA avançados' },
  { label: 'Tutores especializados (Mateus, Helena, Lucas)', free: 'Bloqueado', premium: 'Acesso completo' },
  { label: 'Modo Diálogo, Simulações e Debates', free: 'Bloqueado', premium: 'Acesso completo' },
  { label: 'Podcasts, Modo Chamada e Personagens', free: 'Bloqueado', premium: 'Acesso completo' },
  { label: 'Modo Foto (Visão Computacional)', free: 'Bloqueado', premium: 'Acesso completo' },
  { label: 'Feedback detalhado e relatórios por competência', free: 'Resumo básico', premium: 'Relatórios completos e histórico' }
];
