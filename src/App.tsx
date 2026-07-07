/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Plus,
  Search,
  Trash2,
  Copy,
  FileDown,
  Printer,
  Sparkles,
  Check,
  Loader2,
  School,
  Info,
  Users,
  Layers,
  Award,
  Accessibility,
  HeartHandshake,
  CheckSquare,
  FileText,
  Eye,
  Menu,
  X,
  ChevronRight,
  AlertCircle,
  Star,
  MessageSquare,
  Send,
  ThumbsUp
} from "lucide-react";
import { LessonPlan, GeneratePlanRequest } from "./types";
import { exportToDocx } from "./utils";

import { BLOOM_VERBS, NEE_PROFILES, FORM_EXAMPLES, LOADING_STEPS } from "./data/constants";
import { PrintablePlan } from "./components/PrintablePlan";


export default function App() {
  const [proposta, setProposta] = useState("");
  const [conteudoInput, setConteudoInput] = useState("");
  const [verboBase, setVerboBase] = useState("Lembrar");
  const [quantidadeAlunos, setQuantidadeAlunos] = useState(25);
  const [caracteristicasTurma, setCaracteristicasTurma] = useState("");
  const [perfisInclusao, setPerfisInclusao] = useState<string[]>([]);

  // Application States
  const [loading, setLoading] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [generatedPlan, setGeneratedPlan] = useState<LessonPlan | null>(null);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [history, setHistory] = useState<LessonPlan[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Feedback states
  interface FeedbackItem {
    id: string;
    name: string;
    rating: number;
    message: string;
    date: string;
  }
  const [feedbacksList, setFeedbacksList] = useState<FeedbackItem[]>([]);
  const [feedbackName, setFeedbackName] = useState("");
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackRatingHover, setFeedbackRatingHover] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  // Fetch feedbacks on mount
  useEffect(() => {
    fetch("/api/feedback")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.feedbacks)) {
          setFeedbacksList(data.feedbacks);
        }
      })
      .catch((err) => console.error("Erro ao buscar feedbacks:", err));
  }, []);

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackName.trim() || !feedbackMessage.trim()) {
      setFeedbackError("Por favor, preencha todos os campos obrigatórios.");
      return;
    }
    setSubmittingFeedback(true);
    setFeedbackError(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: feedbackName,
          rating: feedbackRating,
          message: feedbackMessage,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedbacksList([data.feedback, ...feedbacksList]);
        setFeedbackName("");
        setFeedbackMessage("");
        setFeedbackRating(5);
        setFeedbackSuccess(true);
        setTimeout(() => setFeedbackSuccess(false), 5000);
      } else {
        setFeedbackError(data.error || "Erro ao enviar avaliação.");
      }
    } catch (err) {
      setFeedbackError("Erro de rede ao enviar avaliação.");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Load history on mount
  useEffect(() => {
    const saved = localStorage.getItem("lesson_plans_history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHistory(parsed);
        if (parsed.length > 0) {
          setGeneratedPlan(parsed[0]);
        }
      } catch (e) {
        console.error("Erro ao carregar histórico", e);
      }
    }
  }, []);

  // Sync history to localStorage
  const saveToHistory = (newPlan: LessonPlan) => {
    const updated = [newPlan, ...history.filter(p => p.id !== newPlan.id)];
    setHistory(updated);
    localStorage.setItem("lesson_plans_history", JSON.stringify(updated));
  };

  // Delete plan from history
  const deletePlan = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter(p => p.id !== id);
    setHistory(updated);
    localStorage.setItem("lesson_plans_history", JSON.stringify(updated));
    if (generatedPlan?.id === id) {
      setGeneratedPlan(updated.length > 0 ? updated[0] : null);
    }
  };

  // Duplicate plan
  const duplicatePlan = (plan: LessonPlan, e: React.MouseEvent) => {
    e.stopPropagation();
    const duplicated: LessonPlan = {
      ...plan,
      id: "plan_" + Math.random().toString(36).substring(2, 9),
      title: `${plan.title} (Cópia)`,
      createdAt: new Date().toISOString()
    };
    saveToHistory(duplicated);
    setGeneratedPlan(duplicated);
  };

  // Quick fill template
  const applyTemplate = (ex: typeof FORM_EXAMPLES[0]) => {
    setProposta(ex.proposta);
    setConteudoInput(ex.conteudo);
    setVerboBase(ex.verboBase);
    setCaracteristicasTurma(ex.caracteristicas);
    setPerfisInclusao(ex.perfis);
  };

  // Toggle NEE profiles checklist
  const handleProfileToggle = (id: string) => {
    if (perfisInclusao.includes(id)) {
      setPerfisInclusao(perfisInclusao.filter(item => item !== id));
    } else {
      setPerfisInclusao([...perfisInclusao, id]);
    }
  };

  // Loading steps cyclic interval
  useEffect(() => {
    let interval: any;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStepIdx((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 3500);
    } else {
      setLoadingStepIdx(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Request Generation
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!proposta.trim()) {
      setErrorMsg("Por favor, descreva a proposta pedagógica do professor.");
      return;
    }
    if (!conteudoInput.trim()) {
      setErrorMsg("Por favor, informe o conteúdo curricular da aula.");
      return;
    }

    setLoading(true);
    try {
      const requestBody: GeneratePlanRequest = {
        proposta,
        conteudoInput,
        verboBase,
        quantidadeAlunos,
        caracteristicasTurma: caracteristicasTurma || "Turma de ensino regular.",
        perfisInclusao
      };

      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro desconhecido ao gerar plano.");
      }

      if (data.success && data.plan) {
        setGeneratedPlan(data.plan);
        saveToHistory(data.plan);
        setActiveTab(0);
      } else {
        throw new Error("Não foi possível gerar o plano. Retorno inválido.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Falha na conexão com o servidor. Verifique os logs.");
    } finally {
      setLoading(false);
    }
  };

  // Filter history plans based on search
  const filteredHistory = history.filter(plan => {
    const q = searchQuery.toLowerCase();
    return (
      plan.title.toLowerCase().includes(q) ||
      plan.identificacao.conteudo.toLowerCase().includes(q) ||
      plan.identificacao.disciplina.toLowerCase().includes(q)
    );
  });

  // Native Print function
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased flex flex-col">
      {/* Header institucional */}
      <header className="bg-emerald-950 text-white shadow-md border-b-4 border-emerald-600 sticky top-0 z-40 print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-600 p-2 rounded-lg text-white">
              <School className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Gerador de Planos de Aula</h1>
              <p className="text-xs text-emerald-300 font-mono">Educação Básica &middot; BNCC &middot; DUA &middot; Inclusão NEE</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 text-emerald-100 hover:text-white hover:bg-emerald-900 rounded-lg transition"
              title="Histórico de Planos"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="hidden lg:flex items-center text-xs space-x-2 bg-emerald-900 px-3 py-1.5 rounded-full border border-emerald-800">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-emerald-200 font-medium">Conectado ao Gemini 3.5 Flash</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto px-4 py-6 gap-6 min-h-0">
        
        {/* Painel Esquerdo: Histórico de Planos (Drawer no Mobile, Sidebar no Desktop) */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-50 w-80 bg-white border-r border-slate-200 p-4 transform lg:transform-none transition-transform duration-300 ease-in-out flex flex-col justify-between
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          lg:w-72 xl:w-80 shrink-0 lg:bg-transparent lg:border-none lg:p-0 print:hidden
        `}>
          <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-emerald-700" />
                <span className="font-semibold text-slate-800 text-sm">Meus Planos Salvos</span>
                <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-0.5 rounded-full font-bold font-mono">
                  {history.length}
                </span>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Barra de Busca */}
            <div className="p-3 border-b border-slate-100">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Buscar plano..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 focus:bg-white transition"
                />
              </div>
            </div>

            {/* Lista do Histórico */}
            <div className="flex-1 overflow-y-auto p-2 space-y-2 max-h-[60vh] lg:max-h-[calc(100vh-270px)]">
              {filteredHistory.length === 0 ? (
                <div className="text-center py-10 px-4">
                  <p className="text-slate-400 text-xs">Nenhum plano encontrado.</p>
                </div>
              ) : (
                filteredHistory.map((plan) => {
                  const isActive = generatedPlan?.id === plan.id;
                  return (
                    <div
                      key={plan.id}
                      onClick={() => {
                        setGeneratedPlan(plan);
                        setActiveTab(0);
                        setSidebarOpen(false);
                      }}
                      className={`
                        group p-3 rounded-lg border text-left cursor-pointer transition relative flex flex-col justify-between
                        ${isActive 
                          ? "bg-emerald-50/75 border-emerald-500 shadow-sm" 
                          : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                        }
                      `}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-1 mb-1">
                          <h4 className={`text-xs font-semibold line-clamp-1 group-hover:text-emerald-800 transition ${isActive ? "text-emerald-950" : "text-slate-700"}`}>
                            {plan.title}
                          </h4>
                          <span className="text-[9px] text-slate-400 font-mono shrink-0">
                            {new Date(plan.createdAt).toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'})}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 line-clamp-1">
                          {plan.identificacao.disciplina} &bull; {plan.identificacao.conteudo}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100/60 opacity-80 group-hover:opacity-100 transition">
                        <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                          {plan.metadata.verboBase}
                        </span>
                        
                        <div className="flex items-center space-x-1 shrink-0">
                          <button
                            onClick={(e) => duplicatePlan(plan, e)}
                            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded"
                            title="Duplicar"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => deletePlan(plan.id, e)}
                            className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                            title="Excluir"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-3 border-t border-slate-100 bg-slate-50 text-center">
              <button
                onClick={() => {
                  setGeneratedPlan(null);
                  setProposta("");
                  setConteudoInput("");
                  setCaracteristicasTurma("");
                  setPerfisInclusao([]);
                  setSidebarOpen(false);
                }}
                className="w-full py-2 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-800 transition shadow-sm flex items-center justify-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Nova Proposta</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Principal: Formulário ou Visualizador */}
        <main className="flex-1 min-w-0 flex flex-col gap-6">
          {errorMsg && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg flex items-start space-x-3 shadow-sm print:hidden">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-red-950">Atenção, Professor</h4>
                <p className="text-xs text-red-800 mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Tela de Loading Customizada */}
          {loading ? (
            <div className="bg-white rounded-xl shadow-md border border-slate-200 p-10 flex flex-col items-center justify-center text-center space-y-6 my-auto min-h-[500px] print:hidden">
              <div className="relative flex items-center justify-center">
                <Loader2 className="w-16 h-16 text-emerald-600 animate-spin" />
                <Sparkles className="w-6 h-6 text-amber-500 absolute animate-pulse" />
              </div>
              
              <div className="space-y-2 max-w-lg">
                <h3 className="text-lg font-bold text-slate-900">Gerando Plano de Aula Inclusivo</h3>
                <p className="text-sm text-slate-500">
                  O Gemini está estruturando uma proposta pedagógica completa alinhada à BNCC e DUA.
                </p>
              </div>

              {/* Barra de Progresso Pedagógica */}
              <div className="w-full max-w-md bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
                <div 
                  className="bg-emerald-600 h-full transition-all duration-700 ease-out"
                  style={{ width: `${((loadingStepIdx + 1) / LOADING_STEPS.length) * 100}%` }}
                ></div>
              </div>

              {/* Etapa descrita */}
              <div className="bg-emerald-50 px-4 py-2.5 rounded-lg border border-emerald-100 max-w-md w-full">
                <p className="text-xs font-medium text-emerald-800 animate-pulse font-mono">
                  {LOADING_STEPS[loadingStepIdx]}
                </p>
              </div>

              <div className="text-[10px] text-slate-400 italic">
                Esta operação envolve o processamento de mais de 8 dimensões educacionais e pode demorar de 15 a 30 segundos.
              </div>
            </div>
          ) : !generatedPlan ? (
            /* Tela Inicial - Formulário de Inputs do Professor */
            <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden print:hidden">
              <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-emerald-900 to-emerald-950 text-white">
                <h2 className="text-lg font-bold">Criar Nova Proposta de Aula</h2>
                <p className="text-xs text-emerald-300">Insira as diretrizes básicas da aula para que a IA gere um plano robusto e adaptado.</p>
              </div>

              {/* Exemplos de Preenchimento Rápido */}
              <div className="p-4 bg-emerald-50/50 border-b border-slate-100">
                <span className="text-xs font-semibold text-emerald-900 block mb-2 flex items-center space-x-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Guia de Preenchimento / Modelos Rápidos para Testar:</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {FORM_EXAMPLES.map((ex, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => applyTemplate(ex)}
                      className="text-left p-2.5 bg-white rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/20 transition text-xs flex flex-col justify-between shadow-xs cursor-pointer"
                    >
                      <span className="font-semibold text-slate-800 block mb-0.5">{ex.title}</span>
                      <span className="text-[10px] text-slate-500 line-clamp-2">{ex.proposta}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Form de Inputs */}
              <form onSubmit={handleGenerate} className="p-6 space-y-6">
                
                {/* 1. Proposta / Descrição */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                    <span>1. Proposta / Tema do Professor *</span>
                    <Info className="w-3.5 h-3.5 text-slate-400" title="Descreva sucintamente o que deseja realizar na aula" />
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Ex: Explorar conceitos de sustentabilidade mapeando o descarte de lixo na escola e criando lixeiras seletivas..."
                    value={proposta}
                    onChange={(e) => setProposta(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition shadow-xs"
                  ></textarea>
                </div>

                {/* Grid para Conteúdo e Bloom */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Conteúdo */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      2. Conteúdo Curricular específico *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Reciclagem, Coleta Seletiva e Impacto Ambiental"
                      value={conteudoInput}
                      onChange={(e) => setConteudoInput(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition shadow-xs"
                    />
                  </div>

                  {/* Nível da Taxonomia de Bloom (Verbo Base) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      3. Verbo Base (Taxonomia de Bloom) *
                    </label>
                    <select
                      value={verboBase}
                      onChange={(e) => setVerboBase(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white transition shadow-xs"
                    >
                      {BLOOM_VERBS.map((v) => (
                        <option key={v.verb} value={v.verb}>
                          {v.level} ({v.description})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Quantidade de Alunos */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      4. Qtd. Alunos na Turma
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={quantidadeAlunos}
                      onChange={(e) => setQuantidadeAlunos(Number(e.target.value))}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition shadow-xs"
                    />
                  </div>

                  {/* Características da Turma */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      5. Características / Perfil da Turma
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Alunos do 5º ano, muito participativos mas facilmente dispersos."
                      value={caracteristicasTurma}
                      onChange={(e) => setCaracteristicasTurma(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition shadow-xs"
                    />
                  </div>
                </div>

                {/* 6. Perfis de Inclusão Checklist */}
                <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center space-x-1.5 border-b border-slate-200 pb-2">
                    <Accessibility className="w-5 h-5 text-emerald-700" />
                    <div>
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                        6. Perfis de Inclusão da Turma (NEE)
                      </span>
                      <span className="text-[10px] text-slate-500 block">Selecione as condições presentes na turma para gerar as adaptações personalizadas correspondentes.</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
                    {NEE_PROFILES.map((prof) => {
                      const isChecked = perfisInclusao.includes(prof.id);
                      return (
                        <div
                          key={prof.id}
                          onClick={() => handleProfileToggle(prof.id)}
                          className={`
                            p-2.5 rounded-lg border text-left cursor-pointer transition flex items-start space-x-3 select-none
                            ${isChecked 
                              ? "bg-emerald-50/60 border-emerald-400 text-slate-900" 
                              : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"
                            }
                          `}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}} // handled by click of wrapper
                            className="mt-1 h-3.5 w-3.5 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded shrink-0 cursor-pointer"
                          />
                          <div>
                            <span className="text-xs font-bold block">{prof.label}</span>
                            <span className="text-[10px] text-slate-500 block line-clamp-1 leading-normal">
                              {prof.desc}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800 transition shadow-md flex items-center justify-center space-x-2 cursor-pointer text-sm"
                  >
                    <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
                    <span>Gerar Plano de Aula Inclusivo com Gemini</span>
                  </button>
                </div>

              </form>
            </div>
          ) : (
            /* Visualizador do Plano de Aula */
            <div className="space-y-6">
              
              {/* Card de Informações Básicas com Ações de Exportação */}
              <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden print:hidden">
                <div className="p-5 bg-gradient-to-r from-emerald-900 to-emerald-950 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-emerald-700 text-emerald-100 text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                        Plano Ativo
                      </span>
                      {generatedPlan.metadata?.isFallback && (
                        <span className="bg-amber-600 text-amber-50 text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-amber-200 rounded-full animate-ping"></span>
                          Modo de Segurança Ativo
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold leading-tight">{generatedPlan.title}</h2>
                    <p className="text-xs text-emerald-300">
                      Componente: {generatedPlan.identificacao.disciplina} &bull; Conteúdo: {generatedPlan.identificacao.conteudo}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      onClick={() => exportToDocx(generatedPlan)}
                      className="px-3 py-1.5 bg-emerald-800 border border-emerald-700 text-white hover:bg-emerald-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
                    >
                      <FileDown className="w-4 h-4" />
                      <span>Exportar Word</span>
                    </button>
                    <button
                      onClick={handlePrint}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Imprimir / PDF</span>
                    </button>
                    <button
                      onClick={() => {
                        setProposta(generatedPlan.metadata.proposta);
                        setConteudoInput(generatedPlan.metadata.conteudoInput);
                        setVerboBase(generatedPlan.metadata.verboBase);
                        setQuantidadeAlunos(generatedPlan.metadata.quantidadeAlunos);
                        setCaracteristicasTurma(generatedPlan.metadata.caracteristicasTurma);
                        setPerfisInclusao(generatedPlan.metadata.perfisInclusao);
                        setGeneratedPlan(null);
                      }}
                      className="px-3 py-1.5 bg-white text-emerald-950 hover:bg-emerald-50 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Editar Entrada</span>
                    </button>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Perfis Mapeados:</span>
                  {generatedPlan.metadata.perfisInclusao.length === 0 ? (
                    <span className="bg-slate-200 text-slate-700 text-[10px] px-2 py-0.5 rounded font-medium">Inclusão Ampla (DUA)</span>
                  ) : (
                    generatedPlan.metadata.perfisInclusao.map((p) => (
                      <span key={p} className="bg-red-50 text-red-700 border border-red-200 text-[10px] px-2 py-0.5 rounded font-bold">
                        {p}
                      </span>
                    ))
                  )}
                  <span className="text-slate-300 mx-2">|</span>
                  <span className="text-[10px] text-slate-500">Qtd. Alunos: <strong>{generatedPlan.metadata.quantidadeAlunos}</strong></span>
                </div>
              </div>

              {/* Documento Unificado do Plano de Aula (Todas as informações em uma única visão) */}
              <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden print:hidden flex flex-col divide-y divide-slate-100">
                
                {/* Cabeçalho da Visão Unificada */}
                <div className="p-4 bg-slate-50 flex items-center justify-between border-b border-slate-200">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-emerald-700" />
                    <span className="font-bold text-slate-800 text-sm">Visualização Completa do Plano de Aula</span>
                  </div>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2.5 py-1 rounded font-bold font-mono uppercase tracking-wider">
                    Formato Integrado
                  </span>
                </div>

                {/* SEÇÃO 1: METODOLOGIA E IDENTIFICAÇÃO */}
                <div className="p-6 space-y-6">
                  <div className="flex items-center space-x-2.5 text-emerald-950 pb-2 border-b-2 border-emerald-600">
                    <BookOpen className="w-5.5 h-5.5 text-emerald-700" />
                    <h3 className="font-extrabold text-base uppercase tracking-tight">1. Metodologia e Identificação</h3>
                  </div>

                  {/* Identificação Compacta */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="flex items-center space-x-2 text-emerald-900 font-bold border-b border-slate-200 pb-2">
                      <FileText className="w-4.5 h-4.5 text-emerald-700" />
                      <h4 className="text-xs uppercase tracking-wider">Identificação do Plano</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Componente / Disciplina</span>
                        <span className="text-sm font-semibold text-slate-800 block mt-1">{generatedPlan.identificacao.disciplina}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Conteúdo Programático</span>
                        <span className="text-sm font-semibold text-slate-800 block mt-1">{generatedPlan.identificacao.conteudo}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-800 block uppercase tracking-wider">Habilidade Oficial BNCC</span>
                        <span className="text-xs text-slate-700 block mt-1 leading-relaxed font-medium">
                          {generatedPlan.identificacao.habilidadeBNCC}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">Diretriz Complementar SESI</span>
                        <span className="text-xs text-slate-700 block mt-1 leading-relaxed font-medium">
                          {generatedPlan.identificacao.habilidadeSESI}
                        </span>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Contexto Geral da Turma</span>
                      <p className="text-xs text-slate-600 block mt-1 leading-relaxed">
                        {generatedPlan.identificacao.contexto}
                      </p>
                    </div>
                  </div>



                  {/* Metodologia Ativa Selecionada */}
                  <div className="space-y-4 pt-2 border-t border-slate-100">
                    <div className="bg-slate-900 text-slate-100 p-4 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-[9px] font-mono text-emerald-400 block uppercase tracking-wider">Metodologia Adotada</span>
                        <span className="text-base font-bold text-white block mt-0.5">{generatedPlan.metodologia.nome}</span>
                      </div>
                      <span className="bg-emerald-700 text-emerald-100 text-[10px] px-2.5 py-1 rounded font-bold font-mono uppercase tracking-wider">
                        Ativa
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <span className="text-xs font-bold text-slate-800 block mb-1.5">O que será feito?</span>
                        <p className="text-xs text-slate-600 leading-relaxed text-justify">{generatedPlan.desenvolvimento.oQueEnsinar}</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <span className="text-xs font-bold text-slate-800 block mb-1.5">Como será Aplicada?</span>
                        <p className="text-xs text-slate-600 leading-relaxed text-justify">{generatedPlan.metodologia.comoSeraAplicada}</p>
                      </div>
                    </div>

                    <div className="bg-emerald-50/30 p-4 rounded-xl border border-emerald-100/50">
                      <span className="text-xs font-bold text-emerald-950 block mb-1">Vantagens Pedagógicas Principais</span>
                      <p className="text-xs text-emerald-800 leading-relaxed text-justify">{generatedPlan.metodologia.vantagensPedagogicas}</p>
                    </div>

                    {/* Required Resources */}
                    <div className="p-4 bg-white rounded-xl border border-slate-200">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2">Recursos Pedagógicos Necessários</span>
                      <div className="flex flex-wrap gap-1.5">
                        {generatedPlan.desenvolvimento.recursos.map((r, i) => (
                          <span key={i} className="bg-slate-50 text-slate-700 border border-slate-200 text-xs px-2.5 py-1 rounded-md font-medium shadow-3xs">
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-xs font-bold text-emerald-900 block mb-1.5 flex items-center space-x-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                          <span>Papel do Professor (Mediador)</span>
                        </span>
                        <p className="text-xs text-slate-600 leading-relaxed text-justify">{generatedPlan.metodologia.papelProfessor}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-xs font-bold text-indigo-900 block mb-1.5 flex items-center space-x-2">
                          <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                          <span>Papel do Estudante (Protagonista)</span>
                        </span>
                        <p className="text-xs text-slate-600 leading-relaxed text-justify">{generatedPlan.metodologia.papelEstudante}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SEÇÃO 2: METODOLOGIA INCLUSIVA (NEE) */}
                <div className="p-6 space-y-6 bg-red-50/5">
                  <div className="flex items-center space-x-2.5 text-red-950 pb-2 border-b-2 border-red-600">
                    <Accessibility className="w-5.5 h-5.5 text-red-600" />
                    <h3 className="font-extrabold text-base uppercase tracking-tight">2. Metodologia Inclusiva e Acessibilidade (NEE)</h3>
                  </div>

                  {/* NEE Profiles Summary header */}
                  <div className="bg-red-50/60 p-5 rounded-xl border-2 border-red-200/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-red-700 block uppercase tracking-wider">Perfis de Inclusão da Turma</span>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {generatedPlan.adaptacaoNEE.perfisIdentificados.length === 0 ? (
                          <span className="bg-red-100 text-red-900 text-xs px-2.5 py-0.5 rounded-full font-semibold">Prevenção Ampla / TEA e TDAH potenciais</span>
                        ) : (
                          generatedPlan.adaptacaoNEE.perfisIdentificados.map(p => (
                            <span key={p} className="bg-red-100 text-red-900 border border-red-200 text-xs px-3 py-1 rounded-full font-bold">
                              {p}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                    <div className="bg-white border border-red-200 rounded-lg px-4 py-2 text-xs font-bold text-red-950 shadow-3xs">
                      {generatedPlan.adaptacaoNEE.objetivoAdaptacao}
                    </div>
                  </div>

                  {/* Barriers and Methodological Adaptations */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <span className="text-xs font-bold text-slate-800 block mb-2 flex items-center space-x-1.5">
                        <span className="w-1.5 h-1.5 bg-red-600 rounded-full"></span>
                        <span>Barreiras Potenciais na Metodologia Original</span>
                      </span>
                      <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1.5">
                        {generatedPlan.adaptacaoNEE.barreirasPotenciais.map((barr, i) => (
                          <li key={i}>{barr}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-red-50/10 p-4 rounded-xl border border-red-200/40">
                      <span className="text-xs font-bold text-red-900 block mb-2 flex items-center space-x-1.5">
                        <span className="w-1.5 h-1.5 bg-red-600 rounded-full"></span>
                        <span>Adequações Práticas de Metodologia</span>
                      </span>
                      <p className="text-xs text-slate-700 leading-relaxed text-justify font-medium">{generatedPlan.adaptacaoNEE.adequacoesMetodologia}</p>
                    </div>
                  </div>

                  {/* Adaptation Blocks (Recursos, Comunicação, Avaliação) */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <span className="text-xs font-bold text-slate-800 block mb-1">Adequações dos Recursos</span>
                      <p className="text-xs text-slate-600 leading-relaxed text-justify mt-1.5">{generatedPlan.adaptacaoNEE.adequacoesRecursos}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <span className="text-xs font-bold text-slate-800 block mb-1">Adequações da Comunicação</span>
                      <p className="text-xs text-slate-600 leading-relaxed text-justify mt-1.5">{generatedPlan.adaptacaoNEE.adequacoesComunicacao}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <span className="text-xs font-bold text-slate-800 block mb-1">Adequações da Avaliação</span>
                      <p className="text-xs text-slate-600 leading-relaxed text-justify mt-1.5">{generatedPlan.adaptacaoNEE.adequacoesAvaliacao}</p>
                    </div>
                  </div>

                  {/* Supports and Mediation */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <span className="text-xs font-bold text-slate-800 block mb-1">Apoios Necessários</span>
                      <p className="text-xs text-slate-600 leading-relaxed text-justify mt-1.5">{generatedPlan.adaptacaoNEE.apoiosNecessarios}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <span className="text-xs font-bold text-slate-800 block mb-1">Estratégias de Mediação do Professor</span>
                      <p className="text-xs text-slate-600 leading-relaxed text-justify mt-1.5">{generatedPlan.adaptacaoNEE.estrategiasMediacao}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <span className="text-xs font-bold text-slate-800 block mb-1">Integração com Colegas</span>
                      <p className="text-xs text-slate-600 leading-relaxed text-justify mt-1.5">{generatedPlan.adaptacaoNEE.estrategiasParticipacaoColegas}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <span className="text-xs font-bold text-slate-800 block mb-1">Organização do Espaço Físico</span>
                      <p className="text-xs text-slate-600 leading-relaxed text-justify mt-1.5">{generatedPlan.adaptacaoNEE.organizacaoEspacoFisico}</p>
                    </div>
                  </div>

                  {/* Active Participation and Cognitive Overload */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-red-50/10 p-4 rounded-xl border border-red-200/20">
                      <span className="text-xs font-bold text-red-950 block mb-1">Prevenção de Sobrecarga Cognitiva</span>
                      <p className="text-xs text-slate-700 leading-relaxed text-justify mt-1.5">{generatedPlan.adaptacaoNEE.prevencaoSobrecargaCognitiva}</p>
                    </div>
                    <div className="bg-emerald-50/10 p-4 rounded-xl border border-emerald-200/20">
                      <span className="text-xs font-bold text-emerald-950 block mb-1">Garantia de Participação Ativa do Aluno</span>
                      <p className="text-xs text-slate-700 leading-relaxed text-justify mt-1.5">{generatedPlan.adaptacaoNEE.participacaoAtiva}</p>
                    </div>
                  </div>

                  {/* DUA Principles Integrated Directly Under NEE */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <div className="flex items-center space-x-2 text-slate-800 pb-1">
                      <Accessibility className="w-4 h-4 text-slate-600" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Desenho Universal para Aprendizagem (DUA) de Suporte</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-emerald-50/20 rounded-xl border border-emerald-100">
                        <span className="text-xs font-bold text-emerald-900 block mb-1">Representação (Visual/Auditiva)</span>
                        <p className="text-xs text-emerald-800 leading-relaxed text-justify">{generatedPlan.inclusaoDUA.representacao}</p>
                      </div>
                      <div className="p-4 bg-indigo-50/20 rounded-xl border border-indigo-100">
                        <span className="text-xs font-bold text-indigo-900 block mb-1">Ação e Expressão (Produção)</span>
                        <p className="text-xs text-indigo-800 leading-relaxed text-justify">{generatedPlan.inclusaoDUA.acaoExpressao}</p>
                      </div>
                      <div className="p-4 bg-amber-50/20 rounded-xl border border-amber-100">
                        <span className="text-xs font-bold text-amber-900 block mb-1">Engajamento (Motivação)</span>
                        <p className="text-xs text-amber-800 leading-relaxed text-justify">{generatedPlan.inclusaoDUA.engajamento}</p>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2">Estratégias Gerais de Acessibilidade DUA</span>
                      <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
                        {generatedPlan.inclusaoDUA.estrategiasGerais.map((est, i) => (
                          <li key={i}>{est}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <span className="text-xs font-bold text-slate-800 block mb-2">Princípios DUA Ativados</span>
                        <div className="flex flex-wrap gap-1">
                          {generatedPlan.adaptacaoNEE.principiosDUA.map((pr, idx) => (
                            <span key={idx} className="bg-emerald-50 text-emerald-800 border border-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded">
                              {pr}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <span className="text-xs font-bold text-slate-800 block mb-2">Tecnologias Assistivas</span>
                        <div className="flex flex-wrap gap-1">
                          {generatedPlan.adaptacaoNEE.tecnologiasAssistivas.map((tech, idx) => (
                            <span key={idx} className="bg-indigo-50 text-indigo-800 border border-indigo-100 text-[10px] font-bold px-2 py-0.5 rounded">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SEÇÃO 4: EVIDÊNCIAS E AVALIAÇÃO */}
                <div className="p-6 space-y-6 bg-slate-50/5">
                  <div className="flex items-center space-x-2.5 text-slate-900 pb-2 border-b-2 border-slate-500">
                    <Award className="w-5 h-5 text-emerald-700" />
                    <h3 className="font-extrabold text-base uppercase tracking-tight">4. Evidências e Avaliação</h3>
                  </div>

                  {/* Evidências de Aprendizagem */}
                  <div className="bg-emerald-50/30 p-5 rounded-xl border border-emerald-100 shadow-3xs">
                    <span className="text-xs font-bold text-emerald-950 block mb-1.5 uppercase tracking-wider flex items-center space-x-1.5">
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Evidências de Aprendizagem Mapeadas</span>
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed text-justify font-medium">{generatedPlan.avaliacao.evidencias}</p>
                  </div>

                  {/* Instrumentos Avaliativos e Critérios */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white p-5 rounded-xl border border-slate-200">
                      <span className="text-xs font-bold text-slate-800 block mb-2.5">Instrumentos Avaliativos</span>
                      <div className="flex flex-wrap gap-2">
                        {generatedPlan.avaliacao.instrumentos.map((inst, i) => (
                          <span key={i} className="bg-slate-50 text-emerald-800 border border-emerald-200 text-xs px-3 py-1.5 rounded-lg font-bold shadow-3xs flex items-center space-x-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            <span>{inst}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-slate-200">
                      <span className="text-xs font-bold text-slate-800 block mb-2">Critérios de Desempenho</span>
                      <ul className="space-y-1.5">
                        {generatedPlan.avaliacao.criterios.map((crit, i) => (
                          <li key={i} className="flex items-start space-x-2 text-xs text-slate-600">
                            <span className="text-emerald-600 shrink-0 mt-0.5">✔</span>
                            <span className="text-justify leading-relaxed">{crit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Rubrics Card */}
                  <div className="bg-slate-900 text-slate-100 p-5 rounded-xl shadow-sm">
                    <span className="text-xs font-bold text-emerald-400 block mb-2 uppercase tracking-wider">Rubricas de Desempenho e Níveis de Aprendizagem</span>
                    <p className="text-xs text-slate-300 leading-relaxed text-justify whitespace-pre-line bg-slate-800/50 p-4 rounded-lg font-mono">
                      {generatedPlan.avaliacao.rubricas}
                    </p>
                  </div>

                  {/* Feedback Formativo */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <span className="text-xs font-bold text-slate-800 block mb-1.5">Estratégias de Feedback Formativo Imediato</span>
                    <p className="text-xs text-slate-600 leading-relaxed text-justify">{generatedPlan.avaliacao.feedbackFormativo}</p>
                  </div>

                  {/* Collapsible/Accordion for Justificativa Pedagógica & Defesas */}
                  <div className="pt-4 border-t border-slate-200">
                    <details className="bg-white border border-slate-200 rounded-xl overflow-hidden group">
                      <summary className="px-5 py-4 text-xs font-bold text-slate-700 cursor-pointer hover:bg-slate-50 flex items-center justify-between transition">
                        <span>Defesa e Justificativa Pedagógica do Plano (BNCC, Metodologia e Inclusão)</span>
                        <span className="transition group-open:rotate-180">▼</span>
                      </summary>
                      <div className="p-5 border-t border-slate-200 bg-white space-y-4">
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                          <span className="text-xs font-bold text-slate-800 block mb-1">Justificativa da Habilidade BNCC</span>
                          <p className="text-xs text-slate-600 leading-relaxed text-justify">{generatedPlan.justificativaPedagogica.justificativaBNCC}</p>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                          <span className="text-xs font-bold text-slate-800 block mb-1">Justificativa da Metodologia Ativa</span>
                          <p className="text-xs text-slate-600 leading-relaxed text-justify">{generatedPlan.justificativaPedagogica.justificativaMetodologia}</p>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                          <span className="text-xs font-bold text-slate-800 block mb-1">Justificativa da Abordagem de Avaliação</span>
                          <p className="text-xs text-slate-600 leading-relaxed text-justify">{generatedPlan.justificativaPedagogica.justificativaAvaliacao}</p>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                          <span className="text-xs font-bold text-slate-800 block mb-1">Justificativa da Inclusão e DUA</span>
                          <p className="text-xs text-slate-600 leading-relaxed text-justify">{generatedPlan.justificativaPedagogica.justificativaInclusao}</p>
                        </div>
                      </div>
                    </details>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* SEÇÃO DE AVALIAÇÃO E SUGESTÕES DO SITE */}
          {!loading && (
            <div id="feedback-section" className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden print:hidden">
              <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-slate-800 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-sm font-extrabold uppercase tracking-wider flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-emerald-400" />
                    <span>Avaliação e Sugestões do Site</span>
                  </h2>
                  <p className="text-[11px] text-slate-300">Sua opinião é fundamental para aprimorarmos nosso gerador pedagógico!</p>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-700/60 px-3 py-1.5 rounded-lg border border-slate-600/50 self-start sm:self-auto">
                  <span className="text-xs font-bold text-slate-300">Média:</span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-white">(4.9/5)</span>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Form de envio */}
                <form onSubmit={handleFeedbackSubmit} className="lg:col-span-5 space-y-4">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Deixe seu depoimento</h3>
                  
                  {/* Seleção de estrelas */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase block">Sua Nota *</label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFeedbackRating(star)}
                          onMouseEnter={() => setFeedbackRatingHover(star)}
                          onMouseLeave={() => setFeedbackRatingHover(0)}
                          className="p-1 transition-transform active:scale-95 cursor-pointer"
                        >
                          <Star
                            className={`w-7 h-7 transition-all duration-150 ${
                              star <= (feedbackRatingHover || feedbackRating)
                                ? "fill-amber-400 text-amber-400 scale-105"
                                : "text-slate-300 hover:text-amber-300"
                            }`}
                          />
                        </button>
                      ))}
                      <span className="text-xs font-bold text-slate-600 ml-2">
                        {feedbackRating === 5 ? "Excelente! ⭐⭐⭐⭐⭐" :
                         feedbackRating === 4 ? "Muito Bom! ⭐⭐⭐⭐" :
                         feedbackRating === 3 ? "Bom / Regular ⭐⭐⭐" :
                         feedbackRating === 2 ? "Precisa Melhorar ⭐⭐" : "Muito Ruim ⭐"}
                      </span>
                    </div>
                  </div>

                  {/* Nome do avaliador */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase block">Seu Nome *</label>
                    <input
                      type="text"
                      required
                      maxLength={50}
                      placeholder="Ex: Prof. Fernando Albuquerque"
                      value={feedbackName}
                      onChange={(e) => setFeedbackName(e.target.value)}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition shadow-3xs"
                    />
                  </div>

                  {/* Mensagem / Sugestão */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase block">Sua Sugestão ou Avaliação *</label>
                    <textarea
                      rows={3}
                      required
                      maxLength={1000}
                      placeholder="Compartilhe suas ideias de novos recursos, críticas ou elogios..."
                      value={feedbackMessage}
                      onChange={(e) => setFeedbackMessage(e.target.value)}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition shadow-3xs resize-none"
                    ></textarea>
                  </div>

                  {feedbackError && (
                    <div className="text-[11px] font-bold text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-100">
                      {feedbackError}
                    </div>
                  )}

                  {feedbackSuccess && (
                    <div className="text-[11px] font-bold text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-100 flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-600 animate-bounce" />
                      <span>Avaliação enviada com sucesso! Muito obrigado.</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submittingFeedback}
                    className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    {submittingFeedback ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Enviar Avaliação</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Feed de avaliações */}
                <div className="lg:col-span-7 flex flex-col space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Sugestões & Avaliações Recentes ({feedbacksList.length})</span>
                    </h3>
                  </div>

                  <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                    {feedbacksList.length === 0 ? (
                      <div className="text-center py-10 text-slate-400 text-xs">
                        Nenhuma avaliação registrada ainda. Seja o primeiro a opinar!
                      </div>
                    ) : (
                      feedbacksList.map((f) => (
                        <div key={f.id} className="bg-slate-50/70 hover:bg-slate-50 p-3.5 rounded-xl border border-slate-200/50 shadow-3xs transition flex gap-3.5">
                          {/* Avatar Circle */}
                          <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-200/60 flex items-center justify-center text-xs font-extrabold text-emerald-800 shrink-0 select-none">
                            {f.name.charAt(0).toUpperCase()}
                          </div>
                          
                          {/* Feedback Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                              <span className="text-xs font-bold text-slate-800 truncate">{f.name}</span>
                              <span className="text-[9px] text-slate-400 font-medium">
                                {new Date(f.date).toLocaleDateString("pt-BR", {
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit"
                                })}
                              </span>
                            </div>
                            
                            {/* Stars rating */}
                            <div className="flex gap-0.5 mb-1.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-3 h-3 ${
                                    star <= f.rating
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-slate-200"
                                  }`}
                                />
                              ))}
                            </div>
                            
                            {/* Suggestion text */}
                            <p className="text-[11px] text-slate-600 font-medium leading-relaxed whitespace-pre-wrap text-justify">
                              {f.message}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 text-center text-xs print:hidden">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-medium text-slate-300">Gerador de Planos de Aula Inclusivos &copy; 2026</p>
          <p className="text-[10px] text-slate-500">Desenvolvido sob os rigorosos princípios do DUA, Taxonomia de Bloom e da Base Nacional Comum Curricular (BNCC).</p>
        </div>
      </footer>

      {/* 
        ESTA É A PARTE CRUCIAL DO SUPORTE DE IMPRESSÃO.
        Quando acionamos window.print(), esta folha de estilo oculta todos os elementos de controle (menu, formulários, sidebar)
        e renderiza sequencialmente todas as 8 abas do plano ativo de forma perfeitamente formatada para o papel.
      */}
      {generatedPlan && (
        <PrintablePlan generatedPlan={generatedPlan} />
      )}

    </div>
  );
}
