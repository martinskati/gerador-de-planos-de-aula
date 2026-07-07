/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LessonPlan } from "./types";

/**
 * Exporta o plano de aula no formato Office HTML (que abre como .doc formatado nativamente no Word/Google Docs)
 */
export function exportToDocx(plan: LessonPlan) {
  const html = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>${plan.title}</title>
      <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333333; padding: 20px; }
        h1 { color: #15803d; border-bottom: 2px solid #15803d; padding-bottom: 8px; font-size: 22px; margin-top: 0; }
        h2 { color: #166534; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; font-size: 16px; margin-top: 25px; margin-bottom: 10px; }
        h3 { color: #1e3a1e; font-size: 13px; margin-top: 15px; margin-bottom: 5px; }
        p, li { font-size: 11px; margin-bottom: 8px; text-align: justify; }
        ul { margin-top: 5px; margin-bottom: 10px; padding-left: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 15px; }
        th, td { border: 1px solid #cccccc; padding: 8px; text-align: left; font-size: 10.5px; vertical-align: top; }
        th { background-color: #f0fdf4; color: #166534; font-weight: bold; }
        .highlight { background-color: #f4fbf7; padding: 12px; border-left: 4px solid #166534; margin: 12px 0; }
        .highlight-danger { background-color: #fffef2; padding: 12px; border-left: 4px solid #b91c1c; margin: 12px 0; }
        .footer { font-size: 9px; color: #666666; margin-top: 30px; border-top: 1px solid #e5e7eb; padding-top: 10px; }
      </style>
    </head>
    <body>
      <h1>PLANO DE AULA: ${plan.title.toUpperCase()}</h1>
      <p style="font-size: 9.5px; color: #666666;">
        <i>Gerado em: ${new Date(plan.createdAt).toLocaleDateString('pt-BR')} às ${new Date(plan.createdAt).toLocaleTimeString('pt-BR')} | ID do Plano: ${plan.id}</i>
      </p>
      
      <h2>1. IDENTIFICAÇÃO DO PLANO</h2>
      <table>
        <tr>
          <th style="width: 25%">Disciplina / Componente</th>
          <td style="width: 75%">${plan.identificacao.disciplina}</td>
        </tr>
        <tr>
          <th>Conteúdo Programático</th>
          <td>${plan.identificacao.conteudo}</td>
        </tr>
        <tr>
          <th>Habilidade BNCC</th>
          <td><strong>${plan.identificacao.habilidadeBNCC.split(':')[0]}</strong> - ${plan.identificacao.habilidadeBNCC.includes(':') ? plan.identificacao.habilidadeBNCC.split(':').slice(1).join(':') : plan.identificacao.habilidadeBNCC}</td>
        </tr>
        <tr>
          <th>Diretriz / Habilidade SESI</th>
          <td>${plan.identificacao.habilidadeSESI}</td>
        </tr>
        <tr>
          <th>Contexto da Turma</th>
          <td>${plan.identificacao.contexto}</td>
        </tr>
      </table>

      <h2>2. OBJETIVOS DE APRENDIZAGEM</h2>
      <div class="highlight">
        <p><strong>Objetivo Geral:</strong> ${plan.objetivos.geral}</p>
      </div>
      <p><strong>Objetivos Específicos (Alinhados à Taxonomia de Bloom):</strong></p>
      <ul>
        ${plan.objetivos.especificos.map(obj => `<li>${obj}</li>`).join('')}
      </ul>

      <h2>3. METODOLOGIA ATIVA SELECIONADA</h2>
      <p><strong>Metodologia Aplicada:</strong> ${plan.metodologia.nome}</p>
      <p><strong>Fundamentação de Escolha:</strong> ${plan.metodologia.porQueEscolhida}</p>
      <p><strong>Operacionalização Didática:</strong> ${plan.metodologia.comoSeraAplicada}</p>
      <p><strong>Vantagens Pedagógicas Identificadas:</strong> ${plan.metodologia.vantagensPedagogicas}</p>
      <p><strong>Papel do Professor (Mediador):</strong> ${plan.metodologia.papelProfessor}</p>
      <p><strong>Papel do Estudante (Protagonista):</strong> ${plan.metodologia.papelEstudante}</p>

      <h2>4. DESENVOLVIMENTO E CRONOGRAMA</h2>
      <p><strong>O que Ensinar (Conceitos Essenciais):</strong> ${plan.desenvolvimento.oQueEnsinar}</p>
      <p><strong>Como Ensinar (Dinâmica e Condução):</strong> ${plan.desenvolvimento.comoEnsinar}</p>
      <p><strong>Tempo Total Previsto:</strong> ${plan.desenvolvimento.tempoPrevisto}</p>
      <p><strong>Organização do Espaço / Turma:</strong> ${plan.desenvolvimento.organizacaoTurma}</p>
      
      <h3>Etapas da Aula:</h3>
      <table>
        <thead>
          <tr>
            <th style="width: 25%">Fase / Momento</th>
            <th style="width: 55%">Descrição Detalhada das Atividades</th>
            <th style="width: 20%">Tempo</th>
          </tr>
        </thead>
        <tbody>
          ${plan.desenvolvimento.etapas.map(etapa => `
            <tr>
              <td><strong>${etapa.fase}</strong></td>
              <td>${etapa.descricao}</td>
              <td>${etapa.tempo}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      <p><strong>Recursos e Materiais Necessários:</strong> ${plan.desenvolvimento.recursos.join(', ')}</p>

      <h2>5. SISTEMÁTICA DE AVALIAÇÃO</h2>
      <p><strong>Evidências de Aprendizagem Esperadas:</strong> ${plan.avaliacao.evidencias}</p>
      <p><strong>Instrumentos de Avaliação Utilizados:</strong> ${plan.avaliacao.instrumentos.join(', ')}</p>
      <p><strong>Critérios Avaliativos:</strong></p>
      <ul>
        ${plan.avaliacao.criterios.map(crit => `<li>${crit}</li>`).join('')}
      </ul>
      <p><strong>Rubricas de Desempenho Sugeridas:</strong></p>
      <div class="highlight" style="font-size: 10px;">
        ${plan.avaliacao.rubricas.replace(/\n/g, '<br>')}
      </div>
      <p><strong>Estratégia de Feedback Formativo e Imediato:</strong> ${plan.avaliacao.feedbackFormativo}</p>

      <h2>6. INCLUSÃO (DESENHO UNIVERSAL PARA APRENDIZAGEM - DUA)</h2>
      <p><strong>Múltiplos Meios de Representação (Apresentação do Conteúdo):</strong> ${plan.inclusaoDUA.representacao}</p>
      <p><strong>Múltiplos Meios de Ação e Expressão (Demonstração do Saber):</strong> ${plan.inclusaoDUA.acaoExpressao}</p>
      <p><strong>Múltiplos Meios de Engajamento (Foco e Motivação):</strong> ${plan.inclusaoDUA.engajamento}</p>
      <p><strong>Estratégias Gerais de Acessibilidade da Aula:</strong></p>
      <ul>
        ${plan.inclusaoDUA.estrategiasGerais.map(est => `<li>${est}</li>`).join('')}
      </ul>

      <h2>7. ADAPTAÇÃO DA METODOLOGIA PARA NEE (EDUCAÇÃO INCLUSIVA)</h2>
      <div class="highlight-danger">
        <p><strong>Perfis de Inclusão Analisados:</strong> ${plan.adaptacaoNEE.perfisIdentificados.join(', ') || 'Nenhum perfil específico (Inclusão Preventiva / DUA)'}</p>
        <p><strong>Objetivo Principal da Adaptação:</strong> ${plan.adaptacaoNEE.objetivoAdaptacao}</p>
      </div>
      
      <p><strong>Barreiras que podem surgir no andamento padrão:</strong></p>
      <ul>
        ${plan.adaptacaoNEE.barreirasPotenciais.map(barr => `<li>${barr}</li>`).join('')}
      </ul>
      
      <p><strong>Adequações Práticas na Metodologia:</strong> ${plan.adaptacaoNEE.adequacoesMetodologia}</p>
      <p><strong>Adequações nos Recursos e Materiais:</strong> ${plan.adaptacaoNEE.adequacoesRecursos}</p>
      <p><strong>Adequações nos Meios de Comunicação (Pistas, Linguagem):</strong> ${plan.adaptacaoNEE.adequacoesComunicacao}</p>
      <p><strong>Adequações na Avaliação das Habilidades:</strong> ${plan.adaptacaoNEE.adequacoesAvaliacao}</p>
      <p><strong>Apoios Humanos, Técnicos ou Organizacionais:</strong> ${plan.adaptacaoNEE.apoiosNecessarios}</p>
      <p><strong>Estratégias de Mediação Específicas do Professor:</strong> ${plan.adaptacaoNEE.estrategiasMediacao}</p>
      <p><strong>Estratégias de Participação e Integração com Colegas:</strong> ${plan.adaptacaoNEE.estrategiasParticipacaoColegas}</p>
      <p><strong>Diretrizes do DUA Priorizadas:</strong> ${plan.adaptacaoNEE.principiosDUA.join(', ')}</p>
      <p><strong>Indicação de Tecnologias Assistivas:</strong> ${plan.adaptacaoNEE.tecnologiasAssistivas.join(', ')}</p>
      <p><strong>Organização do Espaço Físico e Estímulo Sensorial:</strong> ${plan.adaptacaoNEE.organizacaoEspacoFisico}</p>
      <p><strong>Prevenção de Fadiga Mental / Sobrecarga Cognitiva:</strong> ${plan.adaptacaoNEE.prevencaoSobrecargaCognitiva}</p>
      <p><strong>Estratégias de Estímulo à Participação Ativa do Estudante:</strong> ${plan.adaptacaoNEE.participacaoAtiva}</p>

      <h2>8. DEFESA / JUSTIFICATIVA PEDAGÓGICA</h2>
      <p><strong>Justificativa da Habilidade BNCC Escolhida:</strong> ${plan.justificativaPedagogica.justificativaBNCC}</p>
      <p><strong>Justificativa Pedagógica da Metodologia Ativa:</strong> ${plan.justificativaPedagogica.justificativaMetodologia}</p>
      <p><strong>Justificativa da Concepção de Avaliação Adotada:</strong> ${plan.justificativaPedagogica.justificativaAvaliacao}</p>
      <p><strong>Justificativa da Proposta de Inclusão e Acessibilidade (DUA/NEE):</strong> ${plan.justificativaPedagogica.justificativaInclusao}</p>

      <div class="footer">
        <p>Plano gerado de forma automatizada pelo <strong>Gerador de Planos de Aula Inclusivo com Inteligência Artificial</strong>.</p>
      </div>
    </body>
    </html>
  `;

  // Use application/msword type along with UTF-8 byte order mark to preserve accents perfectly in Word
  const blob = new Blob(['\ufeff' + html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const fileName = plan.title.toLowerCase().replace(/[^a-z0-9]+/g, '_') || "plano_de_aula";
  a.download = `Plano_de_Aula_${fileName}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
