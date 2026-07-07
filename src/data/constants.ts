export const BLOOM_VERBS = [
  { level: "Lembrar / Conhecer", description: "Identificar, listar, descrever, nomear", verb: "Lembrar" },
  { level: "Entender / Compreender", description: "Explicar, resumir, classificar, discutir", verb: "Entender" },
  { level: "Aplicar", description: "Utilizar, executar, calcular, demonstrar", verb: "Aplicar" },
  { level: "Analisar", description: "Comparar, contrastar, diferenciar, esquematizar", verb: "Analisar" },
  { level: "Avaliar", description: "Criticar, julgar, defender, avaliar", verb: "Avaliar" },
  { level: "Criar", description: "Projetar, elaborar, desenvolver, formular", verb: "Criar" }
];

export const NEE_PROFILES = [
  { id: "TEA", label: "TEA (Transtorno do Espectro Autista)", desc: "Suportes visuais, rotina previsível, redução de estímulos sensoriais." },
  { id: "TDAH", label: "TDAH (Transtorno de Déficit de Atenção)", desc: "Pausas ativas, instruções divididas em etapas, feedback imediato." },
  { id: "Dislexia", label: "Dislexia", desc: "Leitura simplificada, fontes acessíveis, respostas em áudio/orais." },
  { id: "Baixa Visão", label: "Baixa Visão", desc: "Fontes ampliadas, alto contraste, áudio complementar." },
  { id: "Cegueira", label: "Cegueira", desc: "Leitores de tela, braille, recursos táteis, audiodescrição." },
  { id: "Deficiência Intelectual", label: "Deficiência Intelectual", desc: "Instruções concretas, repetição estruturada, objetivos simplificados." },
  { id: "Deficiência Física", label: "Deficiência Física", desc: "Acessibilidade física, adaptadores de escrita, tempo flexível." },
  { id: "Surdez", label: "Surdez", desc: "Libras, legendagem, suportes puramente visuais, diagramas." },
  { id: "Altas Habilidades", label: "Altas Habilidades / Superdotação", desc: "Desafios complexos, enriquecimento curricular, pesquisa autônoma." },
  { id: "Síndrome de Down", label: "Síndrome de Down", desc: "Atividades lúdicas, apoio multissensorial, socialização mediada." },
  { id: "Transtorno de Linguagem", label: "Transtorno de Linguagem", desc: "Pistas visuais, vocabulário simplificado, tempo para formulação de respostas." },
  { id: "Mudo", label: "Mudo / Comunicação Não-Verbal", desc: "Uso de comunicação alternativa e aumentativa (CAA), pranchas de comunicação, recursos digitais de escrita ou síntese de voz, e valorização de gestos e expressões." },
  { id: "Deficiência Múltipla", label: "Deficiência Múltipla", desc: "Abordagem transdisciplinar, adaptabilidade ampla, comunicação alternativa." }
];

export const FORM_EXAMPLES = [
  {
    title: "Ciências Biológicas (Cadeia Alimentar)",
    proposta: "Simular o impacto da extinção de um predador em uma cadeia alimentar local através de um jogo interativo com cartões de seres vivos e cordas para representar as teias alimentares.",
    conteudo: "Ciências Biológicas: Cadeias e Teias Alimentares e Equilíbrio Ecológico",
    verboBase: "Analisar",
    caracteristicas: "Alunos do 6º ano do Ensino Fundamental. Grupo muito cooperativo e dinâmico, mas com ritmos de aprendizagem bastante variados e necessidade de mediação por imagem.",
    perfis: ["Baixa Visão", "Deficiência Intelectual"]
  },
  {
    title: "Ciências Humanas (Cidadania e Grécia Antiga)",
    proposta: "Debater os conceitos de cidadania e democracia na Grécia Antiga comparados à atualidade, criando coletivamente um estatuto de direitos e deveres para a própria comunidade escolar.",
    conteudo: "Ciências Humanas: Democracia, Cidadania, Direitos Humanos e Diversidade",
    verboBase: "Analisar",
    caracteristicas: "Alunos do 8º ano do Ensino Fundamental. Bastante politizados e interessados por debates de atualidades, mas com certa pressa na escrita e dificuldades em turnos de fala.",
    perfis: ["TDAH", "Altas Habilidades"]
  },
  {
    title: "Linguagens e Tecnologias (Mídias Sociais)",
    proposta: "Ensinar os estudantes a checar fontes de informação, identificar títulos sensacionalistas e cruzar dados de boatos virais nas redes através de uma oficina prática de fact-checking.",
    conteudo: "Linguagens e suas Tecnologias: Gêneros Jornalísticos, Leitura Crítica e Checagem de Fatos",
    verboBase: "Avaliar",
    caracteristicas: "Turma do 9º ano. Bastante engajados e hiperconectados via celulares, porém com pouca prática na leitura profunda e análise crítica de textos e narrativas longas.",
    perfis: ["Dislexia", "TDAH"]
  },
  {
    title: "Matemática (Sólidos Geométricos)",
    proposta: "Identificar e explorar as formas espaciais tridimensionais na arquitetura e design urbano local, criando protótipos de prédios sustentáveis com planificações recicláveis.",
    conteudo: "Matemática e suas Tecnologias: Geometria Espacial, Sólidos Geométricos e suas Planificações",
    verboBase: "Criar",
    caracteristicas: "Estudantes do 5º ano do Ensino Fundamental. Muito curiosos, adoram atividades de montagem e artes visuais, mas mostram dispersão com explicações teóricas abstratas.",
    perfis: ["TEA", "TDAH"]
  }
];

export const LOADING_STEPS = [
  "Analisando proposta pedagógica do professor...",
  "Definindo habilidades estruturantes da BNCC...",
  "Associando objetivos específicos ao nível cognitivo da Taxonomia de Bloom...",
  "Selecionando Metodologia Ativa ideal para o engajamento...",
  "Desenhando o cronograma detalhado de desenvolvimento...",
  "Estruturando os critérios de avaliação formativa e rubricas...",
  "Aplicando os pilares do Desenho Universal para Aprendizagem (DUA)...",
  "Cruzando adaptações personalizadas e estratégias de inclusão NEE...",
  "Sistematizando justificativas teóricas e pedagógicas finais..."
];
