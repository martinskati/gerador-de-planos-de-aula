import React from "react";
import { LessonPlan } from "../types";

interface PrintablePlanProps {
  generatedPlan: LessonPlan;
}

export const PrintablePlan: React.FC<PrintablePlanProps> = ({ generatedPlan }) => {
  return (
    <div className="hidden print:block w-full text-slate-900 bg-white p-6 font-sans">
      
      {/* CABEÇALHO PRINCIPAL */}
      <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
        <h1 className="text-2xl font-black uppercase tracking-tight">PLANO DE AULA INCLUSIVO</h1>
        <p className="text-xs text-slate-500 font-mono mt-1">
          Gerado em: {new Date(generatedPlan.createdAt).toLocaleDateString('pt-BR')} &bull; ID: {generatedPlan.id}
        </p>
      </div>

      {/* SEÇÃO 1: METODOLOGIA */}
      <section className="mb-8 avoid-break">
        <h2 className="text-base font-extrabold text-emerald-950 border-b-2 border-emerald-800 pb-1.5 mb-4 uppercase">
          1. Metodologia
        </h2>
        
        {/* Identificação */}
        <div className="mb-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Identificação do Plano</h3>
          <table className="w-full text-xs border-collapse border border-slate-300 mb-4">
            <tbody>
              <tr>
                <th className="border border-slate-300 p-2 text-left bg-slate-50 font-bold w-1/4">Disciplina</th>
                <td className="border border-slate-300 p-2 w-3/4 font-semibold">{generatedPlan.identificacao.disciplina}</td>
              </tr>
              <tr>
                <th className="border border-slate-300 p-2 text-left bg-slate-50 font-bold">Conteúdo</th>
                <td className="border border-slate-300 p-2">{generatedPlan.identificacao.conteudo}</td>
              </tr>
              <tr>
                <th className="border border-slate-300 p-2 text-left bg-slate-50 font-bold">Habilidade BNCC</th>
                <td className="border border-slate-300 p-2 font-medium">{generatedPlan.identificacao.habilidadeBNCC}</td>
              </tr>
              <tr>
                <th className="border border-slate-300 p-2 text-left bg-slate-50 font-bold">Diretriz SESI</th>
                <td className="border border-slate-300 p-2 font-medium">{generatedPlan.identificacao.habilidadeSESI}</td>
              </tr>
              <tr>
                <th className="border border-slate-300 p-2 text-left bg-slate-50 font-bold">Contexto Geral</th>
                <td className="border border-slate-300 p-2 text-justify text-slate-700 leading-relaxed">{generatedPlan.identificacao.contexto}</td>
              </tr>
            </tbody>
          </table>
        </div>



        {/* Metodologia Ativa */}
        <div className="border border-slate-200 p-4 rounded-lg">
          <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">Metodologia Adotada: <span className="text-slate-900 font-extrabold">{generatedPlan.metodologia.nome}</span></h4>
          <p className="text-xs text-slate-700 text-justify leading-relaxed mb-2"><strong>O que será feito:</strong> {generatedPlan.desenvolvimento.oQueEnsinar}</p>
          <p className="text-xs text-slate-700 text-justify leading-relaxed mb-2"><strong>Como será aplicada:</strong> {generatedPlan.metodologia.comoSeraAplicada}</p>
          <p className="text-xs text-slate-700 text-justify leading-relaxed mb-2"><strong>Vantagens Pedagógicas:</strong> {generatedPlan.metodologia.vantagensPedagogicas}</p>
          <p className="text-xs text-slate-700 text-justify leading-relaxed mb-3"><strong>Recursos Pedagógicos Necessários:</strong> {generatedPlan.desenvolvimento.recursos.join(', ')}</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <span className="text-xs font-bold text-slate-800 block mb-1">Papel do Professor (Mediador)</span>
              <p className="text-xs text-slate-600 leading-relaxed text-justify">{generatedPlan.metodologia.papelProfessor}</p>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-800 block mb-1">Papel do Estudante (Protagonista)</span>
              <p className="text-xs text-slate-600 leading-relaxed text-justify">{generatedPlan.metodologia.papelEstudante}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO 2: METODOLOGIA INCLUSIVA (NEE) */}
      <section className="mb-8 page-break">
        <h2 className="text-base font-extrabold text-red-950 border-b-2 border-red-800 pb-1.5 mb-4 uppercase">
          2. Metodologia Inclusiva (NEE)
        </h2>

        {/* Perfis Mapeados */}
        <div className="bg-red-50/40 border border-red-300 p-4 rounded-lg mb-4 text-xs">
          <p className="mb-2"><strong>Perfis de Inclusão Mapeados:</strong> {generatedPlan.adaptacaoNEE.perfisIdentificados.join(', ') || 'Inclusão Preventiva Geral'}</p>
          <p><strong>Objetivo de Aprendizagem Adaptado:</strong> {generatedPlan.adaptacaoNEE.objetivoAdaptacao}</p>
        </div>

        {/* Barreiras e Adequações */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="border border-slate-300 p-4 rounded-lg bg-slate-50">
            <span className="text-xs font-bold text-slate-800 block mb-1">Barreiras Potenciais na Metodologia Original</span>
            <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1">
              {generatedPlan.adaptacaoNEE.barreirasPotenciais.map((barr, i) => (
                <li key={i}>{barr}</li>
              ))}
            </ul>
          </div>
          <div className="border border-red-200 p-4 rounded-lg bg-red-50/20">
            <span className="text-xs font-bold text-red-900 block mb-1">Adequações Práticas de Metodologia</span>
            <p className="text-xs text-slate-700 leading-relaxed text-justify">{generatedPlan.adaptacaoNEE.adequacoesMetodologia}</p>
          </div>
        </div>

        {/* Adequações de Recursos, Comunicação e Avaliação */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-xs">
          <div className="border border-slate-200 p-3 rounded bg-slate-50">
            <strong>Adequações dos Recursos:</strong>
            <p className="mt-1 text-slate-600 leading-relaxed">{generatedPlan.adaptacaoNEE.adequacoesRecursos}</p>
          </div>
          <div className="border border-slate-200 p-3 rounded bg-slate-50">
            <strong>Adequações da Comunicação:</strong>
            <p className="mt-1 text-slate-600 leading-relaxed">{generatedPlan.adaptacaoNEE.adequacoesComunicacao}</p>
          </div>
          <div className="border border-slate-200 p-3 rounded bg-slate-50">
            <strong>Adequações da Avaliação:</strong>
            <p className="mt-1 text-slate-600 leading-relaxed">{generatedPlan.adaptacaoNEE.adequacoesAvaliacao}</p>
          </div>
        </div>

        {/* Apoios e Mediação */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-xs">
          <div className="border border-slate-200 p-3 rounded">
            <strong>Apoios Necessários:</strong>
            <p className="mt-1 text-slate-600 leading-relaxed">{generatedPlan.adaptacaoNEE.apoiosNecessarios}</p>
          </div>
          <div className="border border-slate-200 p-3 rounded">
            <strong>Estratégias de Mediação do Professor:</strong>
            <p className="mt-1 text-slate-600 leading-relaxed">{generatedPlan.adaptacaoNEE.estrategiasMediacao}</p>
          </div>
          <div className="border border-slate-200 p-3 rounded">
            <strong>Integração com Colegas:</strong>
            <p className="mt-1 text-slate-600 leading-relaxed">{generatedPlan.adaptacaoNEE.estrategiasParticipacaoColegas}</p>
          </div>
          <div className="border border-slate-200 p-3 rounded">
            <strong>Organização do Espaço Físico:</strong>
            <p className="mt-1 text-slate-600 leading-relaxed">{generatedPlan.adaptacaoNEE.organizacaoEspacoFisico}</p>
          </div>
        </div>

        {/* DUA (Desenho Universal para Aprendizagem) */}
        <div className="border border-slate-200 p-4 rounded-lg bg-slate-50/50">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Suporte de Desenho Universal para Aprendizagem (DUA)</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs mb-3">
            <div>
              <strong>Representação:</strong>
              <p className="mt-0.5 text-slate-600 text-justify">{generatedPlan.inclusaoDUA.representacao}</p>
            </div>
            <div>
              <strong>Ação e Expressão:</strong>
              <p className="mt-0.5 text-slate-600 text-justify">{generatedPlan.inclusaoDUA.acaoExpressao}</p>
            </div>
            <div>
              <strong>Engajamento:</strong>
              <p className="mt-0.5 text-slate-600 text-justify">{generatedPlan.inclusaoDUA.engajamento}</p>
            </div>
          </div>
          <p className="text-xs text-slate-700"><strong>Estratégias Gerais:</strong> {generatedPlan.inclusaoDUA.estrategiasGerais.join('; ')}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 pt-2 border-t border-slate-200 text-xs">
            <div><strong>Princípios Ativados:</strong> {generatedPlan.adaptacaoNEE.principiosDUA.join(', ')}</div>
            <div><strong>Tecnologias Assistivas:</strong> {generatedPlan.adaptacaoNEE.tecnologiasAssistivas.join(', ')}</div>
          </div>
        </div>
      </section>

      {/* SEÇÃO 4: EVIDÊNCIAS E AVALIAÇÃO */}
      <section className="mb-8 page-break">
        <h2 className="text-base font-extrabold text-emerald-950 border-b-2 border-emerald-800 pb-1.5 mb-4 uppercase">
          4. Evidências e Avaliação
        </h2>

        {/* Evidências */}
        <div className="border border-emerald-200 p-4 rounded-lg bg-emerald-50/10 mb-4 text-xs">
          <strong>Evidências de Aprendizagem Esperadas:</strong>
          <p className="mt-1 text-slate-700 text-justify leading-relaxed">{generatedPlan.avaliacao.evidencias}</p>
        </div>

        {/* Instrumentos e Critérios */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-xs">
          <div className="border border-slate-200 p-4 rounded-lg bg-slate-50">
            <strong>Instrumentos Avaliativos:</strong>
            <p className="mt-1 text-slate-700 font-semibold">{generatedPlan.avaliacao.instrumentos.join(', ')}</p>
          </div>
          <div className="border border-slate-200 p-4 rounded-lg bg-slate-50">
            <strong>Critérios de Desempenho:</strong>
            <ul className="list-disc pl-4 mt-1 text-slate-600 space-y-1">
              {generatedPlan.avaliacao.criterios.map((crit, i) => (
                <li key={i}>{crit}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Rubricas */}
        <div className="border border-slate-300 p-4 rounded-lg mb-4 text-xs">
          <strong>Rubricas de Desempenho e Níveis de Aprendizagem:</strong>
          <pre className="mt-2 text-[10px] font-mono whitespace-pre-line text-slate-700 leading-relaxed bg-slate-50 p-3 rounded border border-slate-200">
            {generatedPlan.avaliacao.rubricas}
          </pre>
        </div>

        {/* Feedback Formativo */}
        <div className="border border-slate-200 p-4 rounded-lg text-xs mb-6">
          <strong>Feedback Formativo Imediato:</strong>
          <p className="mt-1 text-slate-600 text-justify leading-relaxed">{generatedPlan.avaliacao.feedbackFormativo}</p>
        </div>

        {/* Defesas Pedagógicas */}
        <div className="border-t-2 border-slate-300 pt-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Defesa e Justificativa Pedagógica do Plano</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded">
              <strong>Justificativa BNCC:</strong>
              <p className="mt-1 text-slate-600 text-justify leading-relaxed">{generatedPlan.justificativaPedagogica.justificativaBNCC}</p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded">
              <strong>Justificativa Metodologia:</strong>
              <p className="mt-1 text-slate-600 text-justify leading-relaxed">{generatedPlan.justificativaPedagogica.justificativaMetodologia}</p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded">
              <strong>Justificativa Avaliativa:</strong>
              <p className="mt-1 text-slate-600 text-justify leading-relaxed">{generatedPlan.justificativaPedagogica.justificativaAvaliacao}</p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded">
              <strong>Justificativa de Acessibilidade (DUA):</strong>
              <p className="mt-1 text-slate-600 text-justify leading-relaxed">{generatedPlan.justificativaPedagogica.justificativaInclusao}</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
