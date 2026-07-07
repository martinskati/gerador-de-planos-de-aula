/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import "dotenv/config";
import fs from "fs";
import { generateLocalFallbackPlan } from "./src/utils/localGenerator.js";

// Setup __dirname and __filename safely for both ESM (tsx) and CJS (production bundle)
const isCJS = typeof __filename !== "undefined" && typeof __dirname !== "undefined";
const currentFilename = isCJS ? __filename : fileURLToPath(import.meta.url);
const currentDirname = isCJS ? __dirname : path.dirname(currentFilename);

const app = express();
const PORT = 3000;

interface Feedback {
  id: string;
  name: string;
  rating: number;
  message: string;
  date: string;
}

const FEEDBACK_FILE = path.join(currentDirname, "feedbacks.json");

// Load initial feedbacks
let feedbacks: Feedback[] = [
  {
    id: "1",
    name: "Prof. Ana Souza",
    rating: 5,
    message: "A ferramenta é sensacional! A agilidade para criar planos de aula estruturados de acordo com o DUA economiza horas de planejamento.",
    date: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "2",
    name: "Coordenador Marcos Lima",
    rating: 5,
    message: "Excelente design e facilidade de uso. As sugestões de adaptações para NEE são extremamente precisas e fundamentadas.",
    date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "3",
    name: "Profª. Cláudia Reis",
    rating: 4,
    message: "Interface limpa, rápida e de extrema sensibilidade pedagógica. Adorei a opção de exportar o plano estruturado. Sugiro adicionarem mais modelos de metodologias no futuro!",
    date: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
  }
];

try {
  if (fs.existsSync(FEEDBACK_FILE)) {
    const fileData = fs.readFileSync(FEEDBACK_FILE, "utf-8");
    feedbacks = JSON.parse(fileData);
  } else {
    fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(feedbacks, null, 2), "utf-8");
  }
} catch (e: any) {
  console.error("Erro ao carregar feedbacks do arquivo:", e.message);
}

app.use(express.json({ limit: "10mb" }));

// Helper function for custom logging
function log(level: "INFO" | "WARN" | "ERROR", message: string, detail?: any) {
  const timestamp = new Date().toISOString();
  const detailStr = detail ? ` | Detail: ${JSON.stringify(detail)}` : "";
  console.log(`[${timestamp}] [${level}] ${message}${detailStr}`);
}

// Timeout helper
async function runWithTimeout<T>(promise: Promise<T>, timeoutMs: number, errorMsg: string): Promise<T> {
  let timeoutId: any;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(errorMsg));
    }, timeoutMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timeoutId);
  });
}

// Exponential backoff retry helper
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries = 3,
  delayMs = 2000,
  factor = 2
): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    const errMsg = typeof err.message === "string" ? err.message : JSON.stringify(err);
    const isOverloadedOrRateLimited =
      errMsg.includes("503") ||
      errMsg.includes("UNAVAILABLE") ||
      errMsg.includes("high demand") ||
      errMsg.includes("RESOURCE_EXHAUSTED") ||
      errMsg.includes("429") ||
      err.status === 503 ||
      err.status === 429 ||
      err.code === 503 ||
      err.code === 429;

    if (isOverloadedOrRateLimited) {
      log("WARN", `Gemini API is overloaded or rate-limited. Fast-tracking to fallback model.`);
      throw err;
    }

    if (retries <= 0) {
      throw err;
    }
    log("WARN", `Gemini API call failed. Retrying in ${delayMs}ms. Retries left: ${retries}. Error: ${err.message}`);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return retryWithBackoff(fn, retries - 1, delayMs * factor, factor);
  }
}

// Instantiate Gemini AI client safely on the server
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      log("ERROR", "GEMINI_API_KEY is not defined in the environment variables!");
      throw new Error("GEMINI_API_KEY environment variable is required to generate lesson plans.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    log("INFO", "GoogleGenAI client initialized successfully.");
  }
  return aiClient;
}

// Definindo o JSON Schema completo para garantir tipagem 100% íntegra na resposta do Gemini
const lessonPlanSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Título criativo, profissional e atrativo do plano de aula" },
    identificacao: {
      type: Type.OBJECT,
      properties: {
        disciplina: { type: Type.STRING, description: "Componente curricular ou disciplina condizente" },
        conteudo: { type: Type.STRING, description: "Conteúdo detalhado a ser ensinado na aula" },
        habilidadeBNCC: { type: Type.STRING, description: "Código e descrição completa e oficial da habilidade da BNCC (ex: EF05LP01)" },
        habilidadeSESI: { type: Type.STRING, description: "Código e descrição de uma habilidade referencial SESI coerente ou inspirada no currículo corporativo de educação básica" },
        contexto: { type: Type.STRING, description: "Breve caracterização pedagógica do contexto dessa aula" },
      },
      required: ["disciplina", "conteudo", "habilidadeBNCC", "habilidadeSESI", "contexto"]
    },
    objetivos: {
      type: Type.OBJECT,
      properties: {
        geral: { type: Type.STRING, description: "Objetivo geral de aprendizagem da aula" },
        especificos: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "De 3 a 5 objetivos específicos de aprendizagem, alinhados à Taxonomia de Bloom e ao verbo base escolhido."
        }
      },
      required: ["geral", "especificos"]
    },
    metodologia: {
      type: Type.OBJECT,
      properties: {
        nome: { type: Type.STRING, description: "Nome da Metodologia Ativa aplicada (ex: Aprendizagem Baseada em Projetos, Sala de Aula Invertida, Gamificação, Rotação por Estações, Ensino Híbrido, Estudo de Caso, Instrução por Pares)" },
        porQueEscolhida: { type: Type.STRING, description: "Fundamentação pedagógica clara do porquê desta metodologia ativa ser ideal para este conteúdo" },
        comoSeraAplicada: { type: Type.STRING, description: "Passo a passo didático de como a metodologia ativa estruturará a dinâmica da aula" },
        vantagensPedagogicas: { type: Type.STRING, description: "Quais as principais vantagens cognitivas e de engajamento que essa escolha traz" },
        papelProfessor: { type: Type.STRING, description: "Qual será a postura ativa do professor como facilitador, mediador e orientador" },
        papelEstudante: { type: Type.STRING, description: "Qual será o papel do estudante (autonomia, colaboração, protagonismo)" }
      },
      required: ["nome", "porQueEscolhida", "comoSeraAplicada", "vantagensPedagogicas", "papelProfessor", "papelEstudante"]
    },
    desenvolvimento: {
      type: Type.OBJECT,
      properties: {
        oQueEnsinar: { type: Type.STRING, description: "O que será feito efetivamente na aula para que os alunos compreendam o conteúdo (ex: se será uma aula expositiva dialogada, uma atividade prática, simulações, rotação, etc.), detalhando a ação didática prática de ensino." },
        comoEnsinar: { type: Type.STRING, description: "O caminho didático para orientar os alunos nas fases de execução" },
        recursos: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Materiais físicos, analógicos ou digitais necessários para a aula" },
        tempoPrevisto: { type: Type.STRING, description: "Duração estimada total (ex: 2 aulas de 50 minutos)" },
        organizacaoTurma: { type: Type.STRING, description: "Como a turma estará organizada em termos de espaço e equipes (ex: quartetos, semicírculo, laboratório)" },
        etapas: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              fase: { type: Type.STRING, description: "Fase do desenvolvimento (ex: Acolhida, Sensibilização, Desafio, Prática Colaborativa, Apresentação, Encerramento)" },
              descricao: { type: Type.STRING, description: "O que professor e alunos fazem de forma extremamente objetiva, resumida e sintética nesta fase (no máximo 2 frases curtas)" },
              tempo: { type: Type.STRING, description: "Duração prevista para esta fase específica (ex: 15 minutos)" }
            },
            required: ["fase", "descricao", "tempo"]
          },
          description: "Etapas cronológicas altamente resumidas, diretas e objetivas da aula"
        }
      },
      required: ["oQueEnsinar", "comoEnsinar", "recursos", "tempoPrevisto", "organizacaoTurma", "etapas"]
    },
    avaliacao: {
      type: Type.OBJECT,
      properties: {
        evidencias: { type: Type.STRING, description: "Quais evidências concretas comprovarão a apropriação do conteúdo" },
        instrumentos: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Os instrumentos práticos de avaliação (ex: portfólio digital, rubricas, ficha de autoavaliação)" },
        criterios: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Os critérios mensuráveis e qualitativos para atribuir o alcance dos objetivos" },
        rubricas: { type: Type.STRING, description: "Descrição textual estruturada da rubrica (ex: Insuficiente, Básico, Proficiente, Avançado) com os respectivos desempenhos esperados" },
        feedbackFormativo: { type: Type.STRING, description: "Como será a devolutiva formativa sistemática ao longo da atividade para que os alunos possam se autorregular" }
      },
      required: ["evidencias", "instrumentos", "criterios", "rubricas", "feedbackFormativo"]
    },
    inclusaoDUA: {
      type: Type.OBJECT,
      properties: {
        representacao: { type: Type.STRING, description: "Múltiplos meios de representação: Alternativas para informação visual/auditiva, esclarecimento de vocabulário, etc." },
        acaoExpressao: { type: Type.STRING, description: "Múltiplos meios de ação e expressão: Alternativas de resposta física, múltiplos canais de comunicação, ferramentas de apoio" },
        engajamento: { type: Type.STRING, description: "Múltiplos meios de engajamento: Como recrutar o interesse individual, sustentar esforço/persistência, opções de autorregulação" },
        estrategiasGerais: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Estratégias gerais de inclusão baseadas em DUA presentes em toda a dinâmica da aula" }
      },
      required: ["representacao", "acaoExpressao", "engajamento", "estrategiasGerais"]
    },
    adaptacaoNEE: {
      type: Type.OBJECT,
      properties: {
        perfisIdentificados: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Quais perfis específicos foram analisados nesta adaptação" },
        objetivoAdaptacao: { type: Type.STRING, description: "Qual o objetivo central de adaptabilidade didática para os estudantes com NEE selecionados" },
        barreirasPotenciais: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Lista de possíveis barreiras que estes estudantes enfrentariam na metodologia ativa padrão" },
        adequacoesMetodologia: { type: Type.STRING, description: "Adequações na execução e andamento prático da metodologia ativa para estes perfis" },
        adequacoesRecursos: { type: Type.STRING, description: "Modificações nos recursos, materiais e mídias pedagógicas especificamente para eles" },
        adequacoesComunicacao: { type: Type.STRING, description: "Ajustes de linguagem, comandos estruturados, pistas visuais ou comunicação alternativa recomendada" },
        adequacoesAvaliacao: { type: Type.STRING, description: "Como avaliar a aprendizagem de forma justa, adaptando o formato, tempo ou critérios" },
        apoiosNecessarios: { type: Type.STRING, description: "Apoios humanos, mediadores ou parcerias necessários (ex: colega tutor, professor do AEE)" },
        estrategiasMediacao: { type: Type.STRING, description: "Estratégias diretas e práticas de mediação e apoio que o professor deve adotar" },
        estrategiasParticipacaoColegas: { type: Type.STRING, description: "Estratégias para garantir a participação ativa e colaborativa dos colegas do grupo" },
        principiosDUA: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Princípios específicos do Desenho Universal para Aprendizagem priorizados nesta adaptação" },
        tecnologiasAssistivas: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Equipamentos, softwares, pranchas ou recursos de tecnologia assistiva indicados" },
        organizacaoEspacoFisico: { type: Type.STRING, description: "Como organizar a sala física, minimizar ruídos ou excesso de estímulo sensorial" },
        prevencaoSobrecargaCognitiva: { type: Type.STRING, description: "Estratégias para evitar a fadiga, frustração ou sobrecarga mental destes estudantes" },
        participacaoAtiva: { type: Type.STRING, description: "Ações de estímulo para que o aluno NEE se sinta protagonista da atividade tanto quanto os outros" }
      },
      required: [
        "perfisIdentificados", "objetivoAdaptacao", "barreirasPotenciais", "adequacoesMetodologia", 
        "adequacoesRecursos", "adequacoesComunicacao", "adequacoesAvaliacao", "apoiosNecessarios", 
        "estrategiasMediacao", "estrategiasParticipacaoColegas", "principiosDUA", "tecnologiasAssistivas", 
        "organizacaoEspacoFisico", "prevencaoSobrecargaCognitiva", "participacaoAtiva"
      ]
    },
    justificativaPedagogica: {
      type: Type.OBJECT,
      properties: {
        justificativaBNCC: { type: Type.STRING, description: "Defesa técnica de por que a habilidade da BNCC escolhida está correta e como o plano a desenvolve" },
        justificativaMetodologia: { type: Type.STRING, description: "Defesa conceitual da metodologia ativa adotada perante as teorias pedagógicas modernas" },
        justificativaAvaliacao: { type: Type.STRING, description: "Fundamentação para as estratégias avaliativas e o caráter formativo delineado" },
        justificativaInclusao: { type: Type.STRING, description: "Justificativa da abordagem do DUA e adaptações para garantir que ninguém fique de fora" }
      },
      required: ["justificativaBNCC", "justificativaMetodologia", "justificativaAvaliacao", "justificativaInclusao"]
    }
  },
  required: [
    "title", "identificacao", "objetivos", "metodologia", "desenvolvimento", 
    "avaliacao", "inclusaoDUA", "adaptacaoNEE", "justificativaPedagogica"
  ]
};

// API Endpoint for lesson plan generation
app.post("/api/generate-plan", async (req, res) => {
  log("INFO", "Recebida requisição de geração de plano de aula", req.body);
  
  const { proposta, conteudoInput, verboBase, quantidadeAlunos, caracteristicasTurma, perfisInclusao } = req.body;

  // 1. Validation of required inputs
  if (!proposta || !conteudoInput || !verboBase) {
    log("WARN", "Campos obrigatórios ausentes na requisição");
    return res.status(400).json({
      error: "Os campos 'Proposta', 'Conteúdo' e 'Verbo Base' são obrigatórios.",
    });
  }

  const numAlunos = Number(quantidadeAlunos) || 25;
  const caracTurma = caracteristicasTurma || "Turma heterogênea de ensino regular.";
  const perfis = Array.isArray(perfisInclusao) ? perfisInclusao : [];

  let rawPlan: any = null;
  let usedFallback = false;

  try {
    const ai = getAiClient();

    // 2. Build a high-fidelity pedagogical system prompt
    const prompt = `Você é um Engenheiro Pedagógico e Professor Sênior especialista em Educação Básica, Metodologias Ativas, Desenho Universal para Aprendizagem (DUA), Taxonomia de Bloom e Educação Especial/Inclusiva no Brasil.
    
Gere um Plano de Aula impecável, completo e extremamente rico do ponto de vista pedagógico, sem nenhuma economia de palavras, utilizando como insumos os seguintes dados preenchidos pelo professor:

- PROPOSTA/TEMA DO PROFESSOR: ${proposta}
- CONTEÚDO PROGRAMÁTICO: ${conteudoInput}
- VERBO BASE DA TAXONOMIA DE BLOOM: "${verboBase}" (Use este nível cognitivo e verbos correspondentes para os objetivos específicos)
- QUANTIDADE DE ALUNOS: ${numAlunos}
- CARACTERÍSTICAS DA TURMA: ${caracTurma}
- PERFIS DE INCLUSÃO IDENTIFICADOS (NEE): ${perfis.length > 0 ? perfis.join(", ") : "Nenhum perfil específico informado (focar em inclusão ampla por DUA)"}

DIRETRIZES E REQUISITOS DE CONTEÚDO PARA CADA SEÇÃO DO JSON:
1. Identificação: Escolha a disciplina/componente curricular adequado. Crie um código e descrição oficial da habilidade BNCC realistas para o conteúdo. Faça o mesmo para uma habilidade SESI inspiradora. Descreva o contexto de forma humana e realista.
2. Objetivos: O objetivo geral deve ser abrangente. Crie de 3 a 5 objetivos específicos bem formulados usando verbos da Taxonomia de Bloom compatíveis com o verbo base "${verboBase}".
3. Metodologia: Proponha uma metodologia ativa de alta relevância (ex: Rotação por Estações, ABP, Flipped Classroom, etc.). Forneça detalhes de implementação profundos. Descreva o papel mediador do professor e o papel protagonista e colaborativo do estudante.
4. Desenvolvimento: Organize uma trilha de aprendizagem estruturada com o que ensinar (descrevendo exatamente "o que será feito" na aula, como se será uma aula expositiva, dinâmica prática, etc., para que os alunos compreendam o conteúdo), como ensinar ("como será feito"), lista de recursos materiais e didáticos ricos, tempo previsto total e organização espacial da turma. Crie etapas cronológicas (etapas) com descrições EXTREMAMENTE sintéticas, objetivas e curtas (máximo 1 ou 2 frases curtas por etapa, descrevendo apenas o roteiro prático e direto do que será feito).
5. Avaliação: Foque em avaliação formativa processual. Desenvolva evidências, instrumentos e critérios transparentes. Apresente rubricas completas e estruturadas por níveis de aprendizado e detalhe a estratégia de feedback formativo contínuo.
6. Inclusão (DUA): Elabore como a aula ativará de maneira exemplar os três pilares do DUA (Múltiplos Meios de Representação, Ação/Expressão e Engajamento).
7. Adaptação da Metodologia para NEE (MUITO DETALHADO E CRUCIAL): Esta é a seção mais relevante. Se os perfis (${perfis.join(", ")}) forem informados, gere adaptações combinadas de metodologia, recursos, comunicação, avaliação, tecnologias assistivas, apoio de colegas e mediação do professor, além de recomendações físicas, cognitivas e para evitar sobrecarga. SE nenhum perfil foi explicitamente informado, assuma a presença de TEA/TDAH potenciais no ensino básico regular e elabore as estratégias preventivas de alto detalhe e eficácia pedagógica de maneira robusta. Não economize detalhes, seja específico e evite recomendações genéricas!
8. Justificativa Pedagógica: Faça uma defesa robusta de cada escolha tomada no plano de aula sob as bases teóricas da pedagogia moderna e diretrizes nacionais de educação.

Forneça a saída rigorosamente estruturada conforme o JSON Schema fornecido.`;

    const makeGeminiCall = (modelName: string) => {
      return ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          systemInstruction: "Você é um gerador profissional de planos de aula inclusivos e estruturados que produz respostas estritamente no formato JSON solicitado.",
          responseMimeType: "application/json",
          responseSchema: lessonPlanSchema,
          temperature: 0.7,
        },
      });
    };

    // Try primary model (gemini-3.5-flash) with dynamic retries (instantiating new promises each time)
    log("INFO", "Iniciando tentativa com gemini-3.5-flash...");
    let response;
    try {
      response = await runWithTimeout(
        retryWithBackoff(() => makeGeminiCall("gemini-3.5-flash"), 2, 2000, 2),
        55000,
        "Timeout excedido no modelo primário."
      );
    } catch (primaryErr: any) {
      log("WARN", "Falha ou timeout no modelo gemini-3.5-flash. Tentando modelo secundário gemini-3.1-flash-lite...", primaryErr.message);
      
      // Secondary fallback model
      response = await runWithTimeout(
        retryWithBackoff(() => makeGeminiCall("gemini-3.1-flash-lite"), 2, 2000, 2),
        55000,
        "Timeout excedido no modelo secundário."
      );
    }

    const responseText = response.text;
    if (!responseText) {
      throw new Error("O Gemini retornou uma resposta em branco.");
    }

    log("INFO", "Resposta do Gemini recebida. Sanitizando e validando...");
    rawPlan = JSON.parse(responseText.trim());

  } catch (error: any) {
    log("WARN", "Todas as chamadas à API do Gemini falharam ou retornaram erro. Utilizando gerador pedagógico local de segurança como fallback...", error.message);
    rawPlan = generateLocalFallbackPlan(proposta, conteudoInput, verboBase, numAlunos, caracTurma, perfis);
    usedFallback = true;
  }

  // Sanitize and construct final plan structure
  try {
    const finalPlan = {
      id: rawPlan.id || "plan_" + Math.random().toString(36).substring(2, 9),
      createdAt: rawPlan.createdAt || new Date().toISOString(),
      title: rawPlan.title || `Plano de Aula: ${conteudoInput}`,
      identificacao: {
        disciplina: rawPlan.identificacao?.disciplina || "Não especificada",
        conteudo: rawPlan.identificacao?.conteudo || conteudoInput,
        habilidadeBNCC: rawPlan.identificacao?.habilidadeBNCC || "Não especificada",
        habilidadeSESI: rawPlan.identificacao?.habilidadeSESI || "Não especificada",
        contexto: rawPlan.identificacao?.contexto || "Não especificado",
      },
      objetivos: {
        geral: rawPlan.objetivos?.geral || "Desenvolver competências associadas ao tema.",
        especificos: Array.isArray(rawPlan.objetivos?.especificos) ? rawPlan.objetivos.especificos : ["Compreender conceitos associados."],
      },
      metodologia: {
        nome: rawPlan.metodologia?.nome || "Metodologia Ativa",
        porQueEscolhida: rawPlan.metodologia?.porQueEscolhida || "Não especificado",
        comoSeraAplicada: rawPlan.metodologia?.comoSeraAplicada || "Não especificado",
        vantagensPedagogicas: rawPlan.metodologia?.vantagensPedagogicas || "Não especificado",
        papelProfessor: rawPlan.metodologia?.papelProfessor || "Não especificado",
        papelEstudante: rawPlan.metodologia?.papelEstudante || "Não especificado",
      },
      desenvolvimento: {
        oQueEnsinar: rawPlan.desenvolvimento?.oQueEnsinar || "Não especificado",
        comoEnsinar: rawPlan.desenvolvimento?.comoEnsinar || "Não especificado",
        recursos: Array.isArray(rawPlan.desenvolvimento?.recursos) ? rawPlan.desenvolvimento.recursos : [],
        tempoPrevisto: rawPlan.desenvolvimento?.tempoPrevisto || "100 minutos",
        organizacaoTurma: rawPlan.desenvolvimento?.organizacaoTurma || "Em grupos",
        etapas: Array.isArray(rawPlan.desenvolvimento?.etapas) ? rawPlan.desenvolvimento.etapas : [],
      },
      avaliacao: {
        evidencias: rawPlan.avaliacao?.evidencias || "Não especificado",
        instrumentos: Array.isArray(rawPlan.avaliacao?.instrumentos) ? rawPlan.avaliacao.instrumentos : [],
        criterios: Array.isArray(rawPlan.avaliacao?.criterios) ? rawPlan.avaliacao.criterios : [],
        rubricas: rawPlan.avaliacao?.rubricas || "Não especificado",
        feedbackFormativo: rawPlan.avaliacao?.feedbackFormativo || "Não especificado",
      },
      inclusaoDUA: {
        representacao: rawPlan.inclusaoDUA?.representacao || "Não especificado",
        acaoExpressao: rawPlan.inclusaoDUA?.acaoExpressao || "Não especificado",
        engajamento: rawPlan.inclusaoDUA?.engajamento || "Não especificado",
        estrategiasGerais: Array.isArray(rawPlan.inclusaoDUA?.estrategiasGerais) ? rawPlan.inclusaoDUA.estrategiasGerais : [],
      },
      adaptacaoNEE: {
        perfisIdentificados: rawPlan.adaptacaoNEE?.perfisIdentificados || perfis,
        objetivoAdaptacao: rawPlan.adaptacaoNEE?.objetivoAdaptacao || "Promover acessibilidade didática plena.",
        barreirasPotenciais: Array.isArray(rawPlan.adaptacaoNEE?.barreirasPotenciais) ? rawPlan.adaptacaoNEE.barreirasPotenciais : [],
        adequacoesMetodologia: rawPlan.adaptacaoNEE?.adequacoesMetodologia || "Não especificado",
        adequacoesRecursos: rawPlan.adaptacaoNEE?.adequacoesRecursos || "Não especificado",
        adequacoesComunicacao: rawPlan.adaptacaoNEE?.adequacoesComunicacao || "Não especificado",
        adequacoesAvaliacao: rawPlan.adaptacaoNEE?.adequacoesAvaliacao || "Não especificado",
        apoiosNecessarios: rawPlan.adaptacaoNEE?.apoiosNecessarios || "Não especificado",
        estrategiasMediacao: rawPlan.adaptacaoNEE?.estrategiasMediacao || "Não especificado",
        estrategiasParticipacaoColegas: rawPlan.adaptacaoNEE?.estrategiasParticipacaoColegas || "Não especificado",
        principiosDUA: Array.isArray(rawPlan.adaptacaoNEE?.principiosDUA) ? rawPlan.adaptacaoNEE.principiosDUA : [],
        tecnologiasAssistivas: Array.isArray(rawPlan.adaptacaoNEE?.tecnologiasAssistivas) ? rawPlan.adaptacaoNEE.tecnologiasAssistivas : [],
        organizacaoEspacoFisico: rawPlan.adaptacaoNEE?.organizacaoEspacoFisico || "Não especificado",
        prevencaoSobrecargaCognitiva: rawPlan.adaptacaoNEE?.prevencaoSobrecargaCognitiva || "Não especificado",
        participacaoAtiva: rawPlan.adaptacaoNEE?.participacaoAtiva || "Não especificado",
      },
      justificativaPedagogica: {
        justificativaBNCC: rawPlan.justificativaPedagogica?.justificativaBNCC || "Não especificado",
        justificativaMetodologia: rawPlan.justificativaPedagogica?.justificativaMetodologia || "Não especificado",
        justificativaAvaliacao: rawPlan.justificativaPedagogica?.justificativaAvaliacao || "Não especificado",
        justificativaInclusao: rawPlan.justificativaPedagogica?.justificativaInclusao || "Não especificado",
      },
      metadata: {
        proposta,
        conteudoInput,
        verboBase,
        quantidadeAlunos: numAlunos,
        caracteristicasTurma: caracTurma,
        perfisInclusao: perfis,
        isFallback: usedFallback
      },
    };

    log("INFO", `Plano de aula finalizado com sucesso! Fallback usado: ${usedFallback}`);
    return res.json({ success: true, plan: finalPlan, isFallback: usedFallback });

  } catch (sanitizeError: any) {
    log("ERROR", "Erro de sanitização ou estruturação do plano", sanitizeError.message);
    return res.status(500).json({
      error: "Erro ao processar estrutura do plano de aula gerado: " + sanitizeError.message,
    });
  }
});

// GET all feedbacks
app.get("/api/feedback", (req, res) => {
  return res.json({ success: true, feedbacks });
});

// POST new feedback
app.post("/api/feedback", (req, res) => {
  const { name, rating, message } = req.body;
  if (!name || !rating || !message) {
    return res.status(400).json({ error: "Nome, nota e mensagem são obrigatórios." });
  }

  const score = Number(rating);
  if (isNaN(score) || score < 1 || score > 5) {
    return res.status(400).json({ error: "A nota deve estar entre 1 e 5." });
  }

  const newFeedback: Feedback = {
    id: Math.random().toString(36).substring(2, 9),
    name: String(name).trim().substring(0, 50),
    rating: score,
    message: String(message).trim().substring(0, 1000),
    date: new Date().toISOString()
  };

  feedbacks.unshift(newFeedback);

  try {
    fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(feedbacks, null, 2), "utf-8");
  } catch (e: any) {
    console.error("Erro ao persistir feedback no arquivo:", e.message);
  }

  return res.json({ success: true, feedback: newFeedback });
});

// Setup Vite Dev Server / Static files handler
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    log("INFO", "Iniciando servidor em modo de DESENVOLVIMENTO (Vite middleware)");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    log("INFO", "Iniciando servidor em modo de PRODUÇÃO (Static serving)");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    log("INFO", `Servidor rodando no endereço: http://0.0.0.0:${PORT}`);
  });
}

startServer();
