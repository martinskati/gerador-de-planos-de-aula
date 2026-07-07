/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LessonPlan {
  id: string;
  createdAt: string;
  title: string;
  
  // Tab 1: Identificação
  identificacao: {
    disciplina: string;
    conteudo: string;
    habilidadeBNCC: string;
    habilidadeSESI: string;
    contexto: string;
  };

  // Tab 2: Objetivos
  objetivos: {
    geral: string;
    especificos: string[]; // Alinhados à Taxonomia de Bloom
  };

  // Tab 3: Metodologia
  metodologia: {
    nome: string; // Metodologia ativa escolhida
    porQueEscolhida: string;
    comoSeraAplicada: string;
    vantagensPedagogicas: string;
    papelProfessor: string;
    papelEstudante: string;
  };

  // Tab 4: Desenvolvimento
  desenvolvimento: {
    oQueEnsinar: string;
    comoEnsinar: string;
    recursos: string[];
    tempoPrevisto: string;
    organizacaoTurma: string;
    etapas: Array<{
      fase: string;
      descricao: string;
      tempo: string;
    }>;
  };

  // Tab 5: Avaliação
  avaliacao: {
    evidencias: string;
    instrumentos: string[];
    criterios: string[];
    rubricas: string; // Rubricas resumidas
    feedbackFormativo: string;
  };

  // Tab 6: Inclusão (DUA)
  inclusaoDUA: {
    representacao: string; // Múltiplos meios de representação
    acaoExpressao: string; // Múltiplos meios de ação e expressão
    engajamento: string; // Múltiplos meios de engajamento
    estrategiasGerais: string[];
  };

  // Tab 7: Adaptação da Metodologia para NEE
  adaptacaoNEE: {
    perfisIdentificados: string[]; // TEA, TDAH, etc.
    objetivoAdaptacao: string;
    barreirasPotenciais: string[];
    adequacoesMetodologia: string;
    adequacoesRecursos: string;
    adequacoesComunicacao: string;
    adequacoesAvaliacao: string;
    apoiosNecessarios: string;
    estrategiasMediacao: string;
    estrategiasParticipacaoColegas: string;
    principiosDUA: string[];
    tecnologiasAssistivas: string[];
    organizacaoEspacoFisico: string;
    prevencaoSobrecargaCognitiva: string;
    participacaoAtiva: string;
  };

  // Tab 8: Justificativa Pedagógica
  justificativaPedagogica: {
    justificativaBNCC: string;
    justificativaMetodologia: string;
    justificativaAvaliacao: string;
    justificativaInclusao: string;
  };

  // Metadados fornecidos pelo professor
  metadata: {
    proposta: string;
    conteudoInput: string;
    verboBase: string;
    quantidadeAlunos: number;
    caracteristicasTurma: string;
    perfisInclusao: string[];
  };
}

export interface GeneratePlanRequest {
  proposta: string;
  conteudoInput: string;
  verboBase: string;
  quantidadeAlunos: number;
  caracteristicasTurma: string;
  perfisInclusao: string[];
}
