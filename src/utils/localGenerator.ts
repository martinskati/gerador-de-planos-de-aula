/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Local high-fidelity dynamic pedagogical lesson plan generator for fallback/offline resilience
export function generateLocalFallbackPlan(
  proposta: string,
  conteudoInput: string,
  verboBase: string,
  quantidadeAlunos: number,
  caracteristicasTurma: string,
  perfisInclusao: string[]
): any {
  const numAlunos = Number(quantidadeAlunos) || 25;
  const caracTurma = caracteristicasTurma || "Turma heterogênea de ensino regular.";
  const perfis = Array.isArray(perfisInclusao) ? perfisInclusao : [];

  // 1. Detect Subject / Componente Curricular from input keywords
  const textToAnalyze = `${proposta} ${conteudoInput}`.toLowerCase();
  let disciplina = "Interdisciplinar / Área Integrada";
  let habilidadeBNCC = "EF05CO01 (Explorar conceitos-chave do conteúdo de forma colaborativa e integrada, valorizando a resolução de problemas reais)";
  let habilidadeSESI = "SESI.CO05.01 (Desenvolver projetos práticos de intervenção social de maneira autônoma, promovendo a cidadania e a cooperação)";

  if (textToAnalyze.match(/(matemática|número|geometria|álgebra|cálculo|fração|equação|soma|subtração|multiplicação|divisão|gráfico|estatística)/)) {
    disciplina = "Matemática";
    habilidadeBNCC = "EF05MA01 (Ler, escrever e ordenar números naturais até a ordem das centenas de milhar com compreensão das principais características do sistema de numeração decimal)";
    habilidadeSESI = "SESI.MA05.01 (Resolver e elaborar problemas que envolvam grandezas e medidas em contextos cotidianos com autonomia e raciocínio lógico)";
  } else if (textToAnalyze.match(/(português|leitura|gramática|redação|gênero|jornal|fake news|texto|escrita|literatura|sintaxe|ortografia)/)) {
    disciplina = "Língua Portuguesa";
    habilidadeBNCC = "EF05LP01 (Identificar a função social de textos de diferentes gêneros jornalísticos, instrucionais e informativos, compreendendo suas especificidades)";
    habilidadeSESI = "SESI.LP05.01 (Produzir e analisar de forma reflexiva textos multimodais com clareza, expressividade e atenção crítica às mídias digitais)";
  } else if (textToAnalyze.match(/(história|século|revolução|império|brasil|colonial|guerra|antiguidade|feudalismo|patrimônio)/)) {
    disciplina = "História";
    habilidadeBNCC = "EF05HI01 (Identificar os processos de formação das culturas e dos povos, relacionando-os com o espaço geográfico e a ocupação do território)";
    habilidadeSESI = "SESI.HI05.01 (Analisar a evolução histórica das sociedades sob o prisma do trabalho, inovação técnica e impacto no desenvolvimento sustentável)";
  } else if (textToAnalyze.match(/(geografia|clima|mapa|relevo|país|globalização|urbanização|território|bioma|população)/)) {
    disciplina = "Geografia";
    habilidadeBNCC = "EF05GE01 (Descrever e analisar a dinâmica populacional, comparando fluxos migratórios e seus impactos nas regiões brasileiras)";
    habilidadeSESI = "SESI.GE05.01 (Interpretar mapas temáticos e representações espaciais aplicados ao planejamento urbano e preservação ecológica regional)";
  } else if (textToAnalyze.match(/(ciências|corpo|célula|ecossistema|biologia|química|física|átomo|plantas|animais|planeta|terra)/)) {
    disciplina = "Ciências";
    habilidadeBNCC = "EF05CI01 (Identificar as propriedades físicas dos materiais, associando-as ao uso que se faz deles na vida cotidiana ou em processos industriais)";
    habilidadeSESI = "SESI.CI05.01 (Formular hipóteses baseadas em experimentos práticos, compreendendo a interdependência dos ecossistemas locais)";
  } else if (textToAnalyze.match(/(artes|pintura|desenho|música|dança|teatro|escultura|visual|estética)/)) {
    disciplina = "Artes";
    habilidadeBNCC = "EF05AR01 (Identificar e apreciar formas distintas das artes visuais tradicionais e contemporâneas em âmbito local, regional e nacional)";
    habilidadeSESI = "SESI.AR05.01 (Expressar-se criativamente por meio da integração de mídias analógicas e digitais em projetos de intervenção cultural)";
  } else if (textToAnalyze.match(/(educação física|esporte|corpo|movimento|ginástica|dança|jogo|brincadeira)/)) {
    disciplina = "Educação Física";
    habilidadeBNCC = "EF35EF01 (Experimentar e fruir jogos e brincadeiras populares do Brasil e de matriz indígena e africana, valorizando a cooperação)";
    habilidadeSESI = "SESI.EF05.01 (Promover a conscientização corporal e a colaboração grupal por meio da resolução de desafios motores integrados)";
  }

  // 2. Select Active Methodology
  let metodologiaNome = "Aprendizagem Baseada em Problemas (ABP)";
  let porQueEscolhida = `Esta metodologia foi escolhida porque coloca o estudante como protagonista na resolução de um desafio real derivado da proposta do professor ("${proposta}"), promovendo o raciocínio crítico, colaboração mútua e autonomia intelectual.`;
  let comoSeraAplicada = `Os alunos serão divididos em grupos heterogêneos para analisar uma situação-problema concreta focada em "${conteudoInput}". Cada equipe investigará as variáveis envolvidas, debaterá possíveis rotas de solução e construirá coletivamente um plano de ação para mitigar ou resolver a questão posta.`;
  let vantagensPedagogicas = "Fomenta o desenvolvimento do pensamento científico, estimula a escuta ativa, fortalece a competência socioemocional de trabalho cooperativo e consolida a apropriação dos conteúdos curriculares por meio de sua aplicação funcional imediata.";
  let papelProfessor = "O professor atuará estritamente como um mediador e facilitador da aprendizagem. Seu papel consiste em formular perguntas norteadoras, incentivar a reflexão autônoma das equipes, orientar pesquisas bibliográficas ou experimentais e garantir um ambiente respeitoso e intelectualmente estimulante.";
  let papelEstudante = "O estudante assume o papel de pesquisador e tomador de decisões ativo. Ele deve cooperar ativamente com seus pares de grupo, gerenciar as tarefas do cronograma, registrar descobertas, dialogar criticamente sobre as hipóteses e apresentar as soluções propostas.";

  if (textToAnalyze.match(/(projeto|maquete|construir|criar|confeccionar|desenvolver)/)) {
    metodologiaNome = "Aprendizagem Baseada em Projetos (ABP)";
    porQueEscolhida = `A Aprendizagem Baseada em Projetos é ideal porque a proposta consiste em criar e materializar um produto ou intervenção concreta relacionada a "${conteudoInput}", permitindo a convergência entre teoria e prática ao longo de etapas investigativas sistemáticas.`;
    comoSeraAplicada = `O projeto se estruturará em: (1) Pergunta motriz disparadora; (2) Pesquisa aprofundada sobre as bases de "${conteudoInput}"; (3) Prototipagem da solução baseada na proposta: "${proposta}"; (4) Iteração com feedbacks mútuos; (5) Apresentação do produto final em uma mostra escolar aberta.`;
    vantagensPedagogicas = "Promove habilidades de gestão de tempo, design pedagógico, criatividade, flexibilidade cognitiva e habilidades de apresentação oral e representação estética de ideias científicas e sociais.";
  } else if (textToAnalyze.match(/(estação|estações|rodízio|circuito)/)) {
    metodologiaNome = "Rotação por Estações (Ensino Híbrido)";
    porQueEscolhida = `Esta metodologia de ensino híbrido organiza a sala de aula em circuitos independentes de aprendizagem sobre "${conteudoInput}". Ela favorece a diferenciação pedagógica, permitindo que os estudantes abordem o conteúdo sob múltiplas linguagens e mídias.`;
    comoSeraAplicada = `A sala terá 3 estações rotativas obrigatórias de 25 minutos cada: Estação 1 (Digital: Simulação interativa do conteúdo); Estação 2 (Colaborativa: Desafio prático focado na proposta); Estação 3 (Atendimento Dirigido: Discussão conceitual próxima ao professor mediador).`;
    vantagensPedagogicas = "Garante dinamismo, otimização de tempo pedagógico, autonomia grupal nas estações independentes e permite ao professor dar atenção personalizada a pequenos grupos com necessidades específicas de aprendizagem.";
  } else if (textToAnalyze.match(/(jogo|pontos|desafio|competição|gamificação)/)) {
    metodologiaNome = "Gamificação Pedagógica";
    porQueEscolhida = "A gamificação utiliza mecânicas de jogos de forma intencional para aumentar o engajamento afetivo e cognitivo dos alunos, tornando a absorção dos saberes uma dinâmica interativa, desafiadora e recompensadora.";
    comoSeraAplicada = `A aula será estruturada como uma jornada em busca de soluções para o desafio de "${conteudoInput}". Os grupos passarão por fases pedagógicas estruturadas: Fase 1 (Quests de Conhecimento); Fase 2 (Resolução Colaborativa do Mistério da Proposta); Fase 3 (Apresentação Final para Conquista de Insígnias Pedagógicas).`;
    vantagensPedagogicas = "Eleva a motivação intrínseca, estabelece uma dinâmica saudável de cooperação intragrupo, desconstrói o medo do erro por meio de loops de feedback instantâneos e mantém o foco cognitivo em metas estruturadas.";
  }

  // 3. Build Bloom's Taxonomy based Objectives
  const objetivosEspecificos: string[] = [];
  const lowercaseBloom = verboBase.toLowerCase();

  if (lowercaseBloom.includes("lembrar")) {
    objetivosEspecificos.push(
      `Identificar os conceitos e terminologias essenciais que norteiam "${conteudoInput}" a partir de cartões conceituais ilustrados.`,
      `Listar os recursos materiais, etapas ou componentes chaves que estruturam a proposta de aula: "${proposta}".`,
      `Reconhecer a utilidade prática de "${conteudoInput}" em episódios do cotidiano social e escolar.`
    );
  } else if (lowercaseBloom.includes("entender")) {
    objetivosEspecificos.push(
      `Explicar com clareza a correlação entre as bases de "${conteudoInput}" e o desafio prático proposto para a turma.`,
      `Descrever as etapas e o funcionamento didático das ferramentas associadas ao tema de estudo.`,
      `Classificar os elementos abordados de acordo com suas características conceituais debatidas nas equipes.`
    );
  } else if (lowercaseBloom.includes("aplicar")) {
    objetivosEspecificos.push(
      `Utilizar de maneira sistemática as diretrizes de "${conteudoInput}" para solucionar problemas lúdicos estruturados em grupo.`,
      `Demonstrar o domínio prático do conteúdo ao conduzir e registrar os passos indicados na proposta pedagógica.`,
      `Praticar papéis ativos e cooperativos de liderança ou escrita didática ao longo do roteiro de atividades.`
    );
  } else if (lowercaseBloom.includes("analisar")) {
    objetivosEspecificos.push(
      `Analisar criticamente as interdependências entre "${conteudoInput}" e os desdobramentos éticos ou práticos da proposta.`,
      `Diferenciar abordagens corretas de equívocos comuns no manuseio dos conceitos propostos para a aula.`,
      `Esquematizar um mapa mental integrativo que relacione a teoria do conteúdo à realidade empírica investigada.`
    );
  } else if (lowercaseBloom.includes("avaliar")) {
    objetivosEspecificos.push(
      `Julgar a viabilidade e a sustentabilidade técnica das propostas desenvolvidas pelos diferentes grupos na classe.`,
      `Criticar de forma construtiva e fundamentada em evidências científicas as soluções apresentadas para "${conteudoInput}".`,
      `Justificar a relevância pedagógica e social do tema estudado à luz das habilidades oficiais da BNCC.`
    );
  } else { // Criar (default)
    objetivosEspecificos.push(
      `Projetar um protótipo ou plano criativo que resolva a situação-problema de "${conteudoInput}" usando materiais acessíveis.`,
      `Desenvolver um plano de ação integrado baseado na proposta pedagógica ("${proposta}"), promovendo a inclusão escolar.`,
      `Elaborar uma síntese conceitual autoral sob forma de cartaz, mídia digital ou maquete física para compartilhar com a classe.`
    );
  }

  // 4. Generate NEE adaptations based on requested profiles
  const profilesMap: Record<string, string> = {
    TEA: "Estudantes com Transtorno do Espectro Autista (TEA)",
    TDAH: "Estudantes com Transtorno de Déficit de Atenção e Hiperatividade (TDAH)",
    Dislexia: "Estudantes com Dislexia e Transtornos de Leitura/Escrita",
    "Baixa Visão": "Estudantes com Baixa Visão",
    Cegueira: "Estudantes com Cegueira Total",
    "Deficiência Intelectual": "Estudantes com Deficiência Intelectual (DI)",
    "Deficiência Física": "Estudantes com Deficiência Física ou Limitações Motoras",
    Surdez: "Estudantes com Surdez ou Deficiência Auditiva",
    "Altas Habilidades": "Estudantes com Altas Habilidades / Superdotação",
    "Síndrome de Down": "Estudantes com Síndrome de Down (Trissomia do 21)",
    "Transtorno de Linguagem": "Estudantes com Transtorno de Linguagem ou Comunicação",
    Mudo: "Estudantes com Mutismo / Comunicação Não-Verbal",
    "Deficiência Múltipla": "Estudantes com Deficiências Múltiplas Associadas"
  };

  const selectedNames = perfis.map(p => profilesMap[p] || p);
  const perfisParaAdaptacao = selectedNames.length > 0 ? selectedNames : ["Adaptação Preventiva Ampla (Foco em TEA, TDAH e Dificuldades Globais)"];

  // Generate specific dynamic adaptation texts based on selected keys
  let adequacoesMetodologia = "Estruturação de pequenos passos interativos na metodologia ativa, intercalados por pausas reflexivas de 3 minutos. O professor fornece feedbacks claros e roteiros textuais simples no início da dinâmica.";
  let adequacoesRecursos = "Uso combinado de mídias de alta fidelidade: materiais de apoio concretos, áudios com audiodescrição curta, esquemas visuais coloridos e tablets com ferramentas de acessibilidade nativas ativas.";
  let adequacoesComunicacao = "Linguagem concreta, comandos de instrução fracionados em no máximo duas ações consecutivas, apoio sistemático de pistas visuais de roteiro e disponibilização de glossários simplificados das palavras chaves.";
  let adequacoesAvaliacao = "Avaliação flexibilizada com múltiplas opções de entrega (oral, desenho, gravação de áudio curto, mapa conceitual físico ou resposta em mídias digitais). Concessão de tempo adicional de 50%.";
  let apoiosNecessarios = "Parceria colaborativa com colega tutor de apoio afetivo no grupo de trabalho e suporte pedagógico próximo do professor regente e do profissional de Atendimento Educacional Especializado (AEE).";
  let estrategiasMediacao = "O professor fará rodadas de monitoramento direcionado nas equipes, estabelecendo perguntas estruturadas de checagem do progresso e parabenizando publicamente as pequenas conquistas organizacionais do grupo.";
  let estrategiasParticipacaoColegas = "Implementação de metodologias de ajuda mútua, onde as equipes compartilham funções claras de responsabilidade (ex: organizador de tempo, escriba, orador e revisor), acolhendo as aptidões individuais.";
  let principiosDUA = ["Proporcionar múltiplas formas de representação (visual, auditiva e tátil)", "Proporcionar múltiplas formas de ação e expressão (registros alternativos)", "Proporcionar múltiplos meios de engajamento (metas claras, cooperação, autonomia)"];
  let tecnologiasAssistivas = ["Softwares leitores de tela com sintetizador de voz", "Textos com contraste ampliado e fontes adaptadas", "Adaptadores de escrita táteis e mouses alternativos"];
  let barreirasPotenciais = [
    "Barreiras comunicacionais na interpretação rápida de comandos verbais abstratos.",
    "Sobrecarga sensorial decorrente de ruídos em debates intensos de metodologia ativa.",
    "Barreiras físicas e motoras no manuseio de materiais pequenos e registros manuais rápidos."
  ];

  // Tailoring adaptations based on selected profiles
  if (perfis.includes("TEA")) {
    barreirasPotenciais.push("Ansiedade gerada por imprevistos ou quebra repentina da rotina planejada na aula.");
    adequacoesMetodologia = "Uso de cronogramas visuais e aviso prévio detalhado antes de cada mudança de fase na aula. Ambientes acolhedores com possibilidade de pausas descompressivas em local silencioso.";
    adequacoesComunicacao = "Instruções literais e objetivas, evitando metáforas, sarcasmo ou comandos extensos. Apoio de cartões visuais (pictogramas) contendo o roteiro de tarefas.";
  }
  if (perfis.includes("TDAH")) {
    barreirasPotenciais.push("Dificuldade em manter o foco em exposições teóricas longas ou em debates sem metas claras.");
    adequacoesMetodologia = "Fracionar a aula em ciclos de trabalho curtos (15-20 minutos) intercalados por pausas ativas. Uso de cronômetros visuais na lousa para facilitar a autorregulação temporal.";
    adequacoesRecursos = "Permitir e incentivar o uso de estimuladores sensoriais silenciosos (fidgets) para manter a concentração corporal sob mediação.";
  }
  if (perfis.includes("Dislexia")) {
    barreirasPotenciais.push("Fadiga extrema ao ler textos longos com fontes de baixo contraste ou espaçamento apertado.");
    adequacoesRecursos = "Textos impressos utilizando fontes acessíveis (OpenDyslexic, Arial ou Verdana ampliada), espaçamento duplo e marcações coloridas de parágrafos.";
    adequacoesAvaliacao = "Substituição completa de registros puramente escritos por apresentações visuais, mapas mentais estruturados ou gravação de áudio explicativo em grupo.";
  }
  if (perfis.includes("Surdez")) {
    barreirasPotenciais.push("Exclusão de conteúdos passados exclusivamente por meio de explicações orais.");
    adequacoesComunicacao = "Presença contínua de intérprete de Libras posicionado favoravelmente na linha de visão do aluno. Uso massivo de vídeos com legendas e infográficos ilustrados.";
  }
  if (perfis.includes("Mudo")) {
    barreirasPotenciais.push("Barreiras de expressão verbal rápida em discussões de grupo, debates ou apresentações orais da aula.");
    adequacoesComunicacao = "Uso de comunicação alternativa e aumentativa (CAA), pranchas de comunicação física ou digital com pictogramas, aplicativos de escrita ou síntese de voz (conversão texto em fala), e valorização de gestos, expressões e sinalização.";
    adequacoesAvaliacao = "Substituição completa de apresentações puramente orais por registros em formato de slides, cartazes ilustrados, vídeos com legendas, textos estruturados ou gravação de voz gerada por tecnologia assistiva.";
    tecnologiasAssistivas.push("Pranchas e cartões de comunicação alternativa (CAA)", "Sistemas ou aplicativos de síntese de voz / conversão texto para fala");
  }

  return {
    title: `Plano Inclusivo de Aula: ${conteudoInput}`,
    identificacao: {
      disciplina,
      conteudo: conteudoInput,
      habilidadeBNCC,
      habilidadeSESI,
      contexto: `Este plano foi estruturado para atender a uma turma de ${numAlunos} alunos de Educação Básica (${caracTurma}), focando em uma mediação diferenciada que contemple os perfis de inclusão mapeados e promova equidade didática.`
    },
    objetivos: {
      geral: `Compreender e aplicar os saberes conceituais de "${conteudoInput}" na resolução de desafios práticos, desenvolvendo habilidades colaborativas sob as bases da BNCC e dos pilares do DUA.`,
      especificos: objetivosEspecificos
    },
    metodologia: {
      nome: metodologiaNome,
      porQueEscolhida,
      comoSeraAplicada,
      vantagensPedagogicas,
      papelProfessor,
      papelEstudante
    },
    desenvolvimento: {
      oQueEnsinar: `A aula será iniciada com uma exposição dialogada interativa com recursos visuais sobre os conceitos principais de "${conteudoInput}". Em seguida, os alunos realizarão uma atividade prática em equipes baseada na proposta: "${proposta}", aplicando os conceitos para investigar cenários reais e solidificar sua compreensão.`,
      comoEnsinar: `Orientar as equipes por meio de uma trilha investigativa estruturada: (1) Apresentação de um caso-problema estimulante; (2) Pesquisa direcionada em fontes selecionadas; (3) Construção colaborativa do produto final; (4) Socialização e síntese didática formativa conduzida pelo docente.`,
      recursos: [
        "Cartões pedagógicos conceituais contendo infográficos sobre o conteúdo.",
        "Projetor multimídia ou mídias eletrônicas de apoio visual com legendas.",
        "Kit de materiais práticos (papéis coloridos, canetas, cartolina, notebook/tablet).",
        "Roteiros simplificados contendo microetapas impressos com fontes de alto contraste."
      ],
      tempoPrevisto: "100 minutos (2 aulas geminadas de 50 minutos)",
      organizacaoTurma: "Organização em quartetos heterogêneos distribuídos pela sala, garantindo que estudantes com NEE estejam integrados de maneira afetiva e acessível em termos de layout físico.",
      etapas: [
        {
          fase: "Acolhida e Sensibilização",
          descricao: "Apresentação da rotina visual e do desafio disparador. Levantamento de conhecimentos prévios com painel de ideias interativo.",
          tempo: "15 minutos"
        },
        {
          fase: "Desafio Prático e Investigação",
          descricao: "Trabalho cooperativo em equipes heterogêneas utilizando o roteiro prático, com mediação e apoio direto do professor.",
          tempo: "50 minutos"
        },
        {
          fase: "Socialização e Feedback",
          descricao: "Apresentação breve das soluções dos grupos utilizando múltiplos canais de expressão, seguido de feedback formativo.",
          tempo: "20 minutos"
        },
        {
          fase: "Síntese e Autoavaliação",
          descricao: "Sistematização dos conceitos chave pelo docente e autoavaliação simplificada dos estudantes usando escala de cores.",
          tempo: "15 minutos"
        }
      ]
    },
    avaliacao: {
      evidencias: "Comprovação do engajamento afetivo e cognitivo no grupo; clareza conceitual na apresentação final; elaboração do roteiro de atividades com coerência metodológica.",
      instrumentos: [
        "Ficha de observação processual do professor regente.",
        "Ficha de autoavaliação formativa simplificada por cores/emojis.",
        "Análise conjunta do produto/registro produzido pelo grupo na dinâmica."
      ],
      criterios: [
        "Apropriação ativa dos conceitos norteadores discutidos em sala.",
        "Nível de cooperação respeitosa e escuta ativa no trabalho coletivo.",
        "Originalidade e coerência da solução criada para resolver o problema proposto."
      ],
      rubricas: `- INSIGNIFICANTE / EM DESENVOLVIMENTO INICIAL: O estudante demonstra dificuldades em cooperar ou compreender o conceito básico de ${conteudoInput}.\n- BÁSICO: Compreende as definições primárias, porém necessita de apoio direto constante para executar as atividades.\n- PROFICIENTE: Trabalha de maneira colaborativa, entende as regras e aplica os conceitos de forma assertiva.\n- AVANÇADO: Exibe autonomia intelectual de excelência, lidera positivamente os debates e sugere alternativas inovadoras e inclusivas.`,
      feedbackFormativo: "O feedback será contínuo ao longo de toda a atividade, de maneira verbal e individualizada para cada equipe. O foco estará em orientar o processo, elogiar o esforço estratégico do grupo e apontar melhorias de rota pedagógica imediata antes da entrega final."
    },
    inclusaoDUA: {
      representacao: "Disponibilização do conteúdo de forma multissensorial: explanação verbal pausada do professor regente, acompanhada de ilustrações, diagramas conceituais coloridos, vídeos com legendas em tempo real e materiais concretos táteis nas mesas.",
      acaoExpressao: "Permissão para que os grupos e estudantes gravem explicações em áudio, desenhem diagramas de rota, usem softwares interativos ou apresentem oralmente para evidenciar o aprendizado sem focar unicamente na caligrafia ou redação formal extensa.",
      engajamento: "Fomento de escolhas individuais dentro dos grupos (atribuição de cargos flexíveis), cooperação em parcerias afetivas, redução de pressões temporais severas e uso de feedbacks imediatos que promovem a resiliência acadêmica.",
      estrategiasGerais: [
        "Apresentação antecipada do roteiro sequencial visível de trabalho na lousa.",
        "Pausas reflexivas ativas planejadas para diminuir o cansaço cognitivo.",
        "Garantia de recursos analógicos e digitais complementares de suporte didático."
      ]
    },
    adaptacaoNEE: {
      perfisIdentificados: perfisParaAdaptacao,
      objetivoAdaptacao: `Garantir acessibilidade plena e equiparação de oportunidades de aprendizagem para os perfis mapeados na turma, com foco em eliminar barreiras de comunicação, reduzir sobrecarga cognitiva e promover protagonismo social e afetivo.`,
      barreirasPotenciais,
      adequacoesMetodologia,
      adequacoesRecursos,
      adequacoesComunicacao,
      adequacoesAvaliacao,
      apoiosNecessarios,
      estrategiasMediacao,
      estrategiasParticipacaoColegas,
      principiosDUA,
      tecnologiasAssistivas,
      organizacaoEspacoFisico: "Sala organizada de modo que todos os estudantes com limitações tenham excelente visualização da lousa e do intérprete/mediador. Mesas amplas e corredores desobstruídos. Iluminação homogênea e diminuição planejada de ruídos concorrentes.",
      prevencaoSobrecargaCognitiva: "Roteiro sequencial de atividades fracionado, instruções passadas de maneira encadeada (um comando por vez) e permissão de pausas de 2 minutos para beber água ou movimentação corporal livre.",
      participacaoAtiva: "O aluno regido pela NEE receberá responsabilidade específica valorizada no grupo de trabalho (ex: guardião dos materiais ou relator visual), assegurando que seu papel seja tão digno e atuante quanto o de seus pares."
    },
    justificativaPedagogica: {
      justificativaBNCC: `A escolha do código ${habilidadeBNCC} sustenta-se na necessidade de desenvolver as competências gerais da Educação Básica ligadas ao pensamento científico, crítico e criativo, bem como a comunicação em múltiplas linguagens.`,
      justificativaMetodologia: `A aplicação do ${metodologiaNome} encontra ressonância nas correntes de Vygotsky e Dewey, as quais defendem que a aprendizagem ocorre por meio da mediação social, da interação entre pares e da solução colaborativa de problemas reais.`,
      justificativaAvaliacao: `A avaliação formativa alinha-se aos preceitos modernos de Philippe Perrenoud e Jussara Hoffmann, operando como elemento propulsor de autorregulação e autoconfiança, ao invés de instrumento punitivo de medição de notas.`,
      justificativaInclusao: `As adaptações integradas ao DUA sustentam-se no Decreto nº 7.611/2011 de educação especial e na Lei Brasileira de Inclusão, onde as barreiras escolares devem ser removidas estruturalmente no desenho original do plano de aula.`
    },
    metadata: {
      proposta,
      conteudoInput,
      verboBase,
      quantidadeAlunos: numAlunos,
      caracteristicasTurma: caracTurma,
      perfisInclusao: perfis,
      isFallback: true
    }
  };
}
