"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { useSession } from "next-auth/react"
import {
  LayoutDashboard, GitBranch, CircleDot,
  FileText, BookOpen, MessageSquare, CreditCard, Settings,
  LogOut, Zap, Menu, X, Printer, ClipboardCheck, BookMarked,
  Crown, Wrench, Info, Map, Atom, Library, GraduationCap,
  Lightbulb, ShieldCheck, UserCircle, ChevronDown,
  Microscope,
  Pencil,
  Gamepad2,
  Pin, PinOff,
  Layers,
} from "lucide-react"
import { cn } from "@/lib/utils/helpers"
import { isSuperAdmin } from "@/lib/auth/admin-shared"
import { ThemeToggle } from "@/components/ui/ThemeToggle"
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher"
import { useUIMode } from "@/lib/user/use-ui-mode"
import { t as translateTerm } from "@/lib/user/ui-mode"
import { UIModeToggle } from "@/components/layout/UIModeToggle"

export function BiaLogoIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none"
      xmlns="http://www.w3.org/2000/svg" aria-label="BIA Logo">
      <path d="M60 8 A52 52 0 1 1 59.99 8" stroke="white" strokeWidth="9"
        strokeLinecap="round" fill="none" opacity="0.95" />
      <rect x="53" y="4" width="14" height="11" fill="#2d0a6e" />
      <rect x="53" y="105" width="14" height="11" fill="#2d0a6e" />
      <rect x="57" y="28" width="6" height="64" rx="3" fill="white" />
      <rect x="26" y="28" width="6" height="64" rx="3" fill="white" />
      <path d="M32 28 Q52 28 52 42 Q52 56 32 56" stroke="white" strokeWidth="6"
        strokeLinecap="round" fill="none" />
      <path d="M32 56 Q54 56 54 70 Q54 84 32 84" stroke="white" strokeWidth="6"
        strokeLinecap="round" fill="none" />
      <path d="M63 84 L75 28 L87 84" stroke="white" strokeWidth="6"
        strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <line x1="67" y1="66" x2="83" y2="66" stroke="white" strokeWidth="5.5"
        strokeLinecap="round" />
    </svg>
  )
}

/* ──────────────────────────────────────────────────────────────────────────
 * R14.1 · NAV_ITEMS mantido para backward compat (grep: muitos arquivos
 * importam de outros lugares). A NOVA estrutura é NAV_GROUPS abaixo.
 * ────────────────────────────────────────────────────────────────────────── */
export const NAV_ITEMS = [
  { href: "/dashboard",                    label: "Visão Geral",          icon: LayoutDashboard, exact: true,
    info: "Painel inicial da BIA: resumo dos seus projetos, créditos e atalhos rápidos para os módulos principais. Comece sempre por aqui." },
  { href: "/dashboard/roadmap",            label: "Roteiro Profissional", icon: Map,             exact: false,
    info: "Guia passo-a-passo: do problema clínico ao tecido funcional impresso. Use este roteiro se for sua primeira vez ou se quiser seguir o caminho recomendado pela equipe Quantis." },
  { href: "/dashboard/pipeline",           label: "Pipeline",             icon: GitBranch,       exact: false,
    info: "Pipeline de Engenharia de Tecidos em 12 etapas — da definição do problema clínico até pré-clínico/clínico. Use para guiar o seu projeto do zero ao protocolo validado. Custo: 5 créditos/etapa." },
  { href: "/dashboard/bioprint/bioink?mode=pro", label: "Formulador Pro",  icon: Atom,            exact: false,
    info: "Versão profissional: monte formulações multi-componente livremente (até 8 biomateriais — catálogo OU customizados), defina objetivo clínico (cicatrização, osso, gengiva, implante mamário…), especificações viscoelásticas e a IA gera análise científica completa: score, incompatibilidades, protocolo, ISO/ANVISA. Custo: 10 créditos." },
  { href: "/dashboard/bioprint",           label: "Bioimpressão",         icon: Printer,         exact: false,
    info: "Processo de bioimpressão em 6 fases: (1) Modelo de tecido — o que você vai imprimir, sem STL; (2) Biotinta — receita validada + células; (3) Fatiamento — o único lugar de modelos 3D (anatômico, primitiva, upload, desenho) → G-code; (4) Bioimpressão — BIA Host USB com viabilidade live; (5) Análise — nota + relato fecham o laço e ajustam o próximo G-code; (6) Maturação & caracterizações. Custo: 6 créditos por G-code." },
  { href: "/dashboard/organoids",          label: "Organoid Builder",     icon: CircleDot,       exact: false,
    info: "Desenhe esferoides e organoides (intestinal, hepático, neural, cardíaco, renal, pancreático, pulmonar) com protocolo QMicroNiche™ integrado e moldes não-adesivos QMatrix™." },
  { href: "/dashboard/protocols",          label: "Protocolos GLP/GMP",   icon: FileText,        exact: false,
    info: "Geração de POPs em formato ABNT NBR ISO/IEC 17025 e ANVISA RDC: cultura celular, esterilização, criopreservação, controle de qualidade. Exporta PDF assinável. Custo: 8 créditos." },
  { href: "/dashboard/protocol-total",     label: "Protocolo Total",      icon: ClipboardCheck,  exact: false,
    info: "Síntese executiva: a BIA consolida TODAS as 12 etapas do seu pipeline em UM dossiê unificado pronto para publicação ou submissão regulatória." },
  { href: "/dashboard/manual",             label: "Manual do Usuário",    icon: Library,         exact: false,
    info: "Tutoriais passo-a-passo com racional científico fácil para cada módulo: Formulador Pro, Formulador Bio, Gerador STL, Bioimpressão. Comece aqui se for sua primeira vez!" },
  { href: "/dashboard/knowledge",          label: "Motor de Conhecimento", icon: BookOpen,        exact: false,
    info: "Motor científico curado: 30+ artigos com DOI, 20+ patentes (WIPO/USPTO), 15+ metodologias com links reais para PubMed/Nature/JoVE. Busque por nome, filtre por tipo (Artigos/Patentes/Metodologias) e categoria. Faça upload dos seus próprios documentos — a BIA os usa para responder com mais contexto." },
  { href: "/dashboard/chat",               label: "Chat IA",              icon: MessageSquare,   exact: false,
    info: "Converse com a BIA em linguagem natural. Tire dúvidas técnicas, valide hipóteses, peça revisão de protocolos. Treinada em biofabricação avançada. Custo: 2 créditos/mensagem." },
  { href: "/dashboard/notebook",           label: "Notebook",             icon: BookMarked,      exact: false,
    info: "Caderno digital do pesquisador: anote experimentos, gere papers e métodos científicos com IA, mantenha rastreabilidade GLP de cada decisão." },
  { href: "/academy/dashboard",            label: "Academy",              icon: GraduationCap,   exact: false,
    info: "BIA Academy — sua plataforma de formação em biofabricação e bioimpressão 3D. 12 módulos, biblioteca com 65+ artigos, 3 encontros ao vivo e certificados. Clique para entrar direto no seu painel do aluno.",
    badge: "novo" },
  { href: "/dashboard/tools",              label: "Ferramentas",          icon: Wrench,          exact: false,
    info: "Caixa de ferramentas: comparador de até 4 biomateriais lado-a-lado, calculadora de custos do projeto e exportação PDF profissional." },
]

/* ──────────────────────────────────────────────────────────────────────────
 * R14.1 · Nova estrutura por VERBO (5 grupos funcionais colapsáveis)
 * Reduz a sidebar de 15 itens visíveis → 1 destaque (Visão Geral) + 5 grupos
 * que o usuário expande sob demanda. Mantém TODOS os links atuais —
 * nenhuma rota removida, só reorganizada.
 *
 * Chaves `labelKey` são lidas via t(key, uiMode) para traduzir p/ modo clínico.
 * ────────────────────────────────────────────────────────────────────────── */

export type NavItem = {
  href: string
  label: string
  labelKey?: string           // chave em UI_TERMS (modo clínico substitui o label)
  icon: typeof LayoutDashboard
  exact?: boolean
  info?: string
  badge?: string
}

export type NavGroup = {
  id: string
  label: string
  icon: typeof LayoutDashboard
  /** Cor temática do grupo (classe tailwind) */
  accent: string
  /** Seção exibida acima do primeiro grupo que a declara (ex.: "Ferramentas"). */
  section?: string
  /** Destino do ícone do grupo no trilho recolhido (padrão: primeiro item). */
  entry?: string
  items: NavItem[]
}

/** Item corresponde à rota atual? Respeita `exact` (ex.: o hub /dashboard/bioprint não "acende" nas subrotas de outros ambientes). */
function navItemMatches(pathname: string, it: NavItem): boolean {
  return it.exact ? pathname === it.href : pathname.startsWith(it.href)
}

export const NAV_HOME: NavItem = {
  href: "/dashboard",
  label: "Visão Geral",
  icon: LayoutDashboard,
  exact: true,
  info: "Painel inicial personalizado conforme seu perfil (ortopedista, dermatologista, dentista, pós-grad, graduação, pesquisador, biomédico, biólogo, farmacêutico ou esteta).",
}

/* R45 · BIA OS — mesmo conjunto de rotas, agrupado pelos ambientes do Biofabrication OS.
 * Meus projetos · Ferramentas (Design, Materials, Print, Biology, Lab, Regulatory, Copilot) ·
 * Biblioteca científica · Academy · Conta. Nenhuma rota criada ou removida. */
export const NAV_GROUPS: NavGroup[] = [
  {
    id: "project",
    label: "Meus projetos",
    icon: Lightbulb,
    accent: "text-sky-400",
    items: [
      { href: "/dashboard/pipeline", label: "Pipeline", labelKey: "nav_pipeline", icon: GitBranch,
        info: "Fluxo guiado em 12 etapas: do problema clínico ao protocolo validado." },
      { href: "/dashboard/roadmap", label: "Roteiro Profissional", labelKey: "nav_roadmap", icon: Map,
        info: "Caminho sugerido pela equipe Quantis — do problema clínico ao tecido impresso." },
    ],
  },
  {
    id: "design",
    label: "BIA Design",
    icon: Pencil,
    accent: "text-cyan-400",
    section: "Ferramentas",
    items: [
      { href: "/dashboard/bioprint/model", label: "Modelo de tecido", icon: CircleDot,
        info: "Definição do construto: tecido-alvo, aplicação pretendida, dimensão e população celular. Sem geometria — a BIA recomenda modelo, perfil e biotinta para as fases seguintes." },
      { href: "/dashboard/bioprint/draw", label: "Desenhar & Imprimir", icon: Pencil,
        info: "Via alternativa da Fase 3: trace linhas, círculos e retângulos com toque ou mouse — cada traço torna-se uma trajetória de extrusão; defina camadas para gerar volume." },
    ],
  },
  {
    id: "materials",
    label: "BIA Materials",
    icon: Atom,
    accent: "text-teal-400",
    section: "Ferramentas",
    items: [
      { href: "/dashboard/bioprint/bioink", label: "Biotintas", icon: Atom,
        info: "Único local de formulação: formulações validadas (18), laboratório guiado, formulação livre (807 biomateriais, reologia, multimaterial) e Formulador Pro (IA)." },
      { href: "/dashboard/tools", label: "Comparador e custos", icon: Wrench,
        info: "Comparador de biomateriais, calculadora de custos, exportação PDF." },
    ],
  },
  {
    id: "bioprint",
    label: "BIA Print",
    icon: Printer,
    accent: "text-violet-400",
    section: "Ferramentas",
    entry: "/dashboard/bioprint",
    items: [
      { href: "/dashboard/print-basic", label: "Caminho básico", icon: Zap,
        info: "Caminho básico (Impressão Básica) — rápido, para quem já domina os parâmetros essenciais da bioimpressão. Módulo básico (racional MIA): escolha a superfície (mesa, Petri, lâmina ou placa multiwell), monte objetos simples (disco, quadrado, anel, malha, linhas), configure até 3 cabeçotes com extrusão pneumática, mecânica/volumétrica ou filamento e gere o G-code Marlin. 6 créditos por G-code." },
      { href: "/dashboard/bioprint", label: "Caminho avançado", icon: Printer, exact: true,
        info: "Caminho avançado — fluxo completo em 6 fases: 1 Modelo de tecido → 2 Biotinta → 3 Fatiamento (único local de geometria) → 4 Bioimpressão → 5 Análise → 6 Maturação & caracterizações." },
      { href: "/dashboard/bioprint/slice", label: "BioSlicer · G-code", icon: Layers,
        info: "Caminho avançado · Fase 3. BioSlicer — único local de geometria 3D: modelo anatômico, primitiva, upload, desenho ou teste de imprimibilidade → G-code (ponto zero na agulha, substrato Petri/placa, 1–4 cabeçotes, preenchimentos básicos e avançados)." },
      { href: "/dashboard/bioprint/execute", label: "Imprimir (USB)", icon: Gamepad2,
        info: "Caminho avançado · Fase 4. Execução na bioimpressora: validação e pré-visualização 3D do G-code, conexão USB (Web Serial / Marlin), movimentação manual, transmissão com handshake, pausa segura e M112. O BIA Host (modo avançado) está acessível a partir desta fase." },
      { href: "/dashboard/bioprint/review", label: "Análise da impressão", icon: ClipboardCheck,
        info: "Caminho avançado · Fase 5. Ciclo de retroalimentação: nota de 1 a 5 e relato técnico → a BIA ajusta o próximo G-code. Histórico de impressões." },
    ],
  },
  {
    id: "organoids",
    label: "BIA Biology",
    icon: CircleDot,
    accent: "text-amber-400",
    section: "Ferramentas",
    items: [
      { href: "/dashboard/organoids", label: "Organoid Builder", labelKey: "nav_organoids", icon: CircleDot,
        info: "Biofabricação scaffold-free (sem bioimpressão): esferoides e organoides (intestinal, hepático, neural, cardíaco, renal, pancreático, pulmonar) com protocolo QMicroNiche™ e moldes não-adesivos QMatrix™." },
      { href: "/dashboard/bioprint/post", label: "Maturação e ensaios", icon: Microscope,
        info: "Pós-impressão: cultivo, maturação e caracterizações do construto (viabilidade, histologia, ensaios mecânicos)." },
    ],
  },
  {
    id: "lab",
    label: "BIA Lab",
    icon: BookMarked,
    accent: "text-rose-400",
    section: "Ferramentas",
    items: [
      { href: "/dashboard/notebook", label: "Notebook", labelKey: "nav_notebook", icon: BookMarked,
        info: "Caderno digital versionado com rastreabilidade GLP." },
      { href: "/dashboard/analyses", label: "Análises e dossiês", icon: Microscope,
        info: "Análises moleculares, celulares e dossiês regulatórios." },
    ],
  },
  {
    id: "validate",
    label: "BIA Regulatory",
    icon: ShieldCheck,
    accent: "text-emerald-400",
    section: "Ferramentas",
    items: [
      { href: "/dashboard/protocols", label: "Protocolos GLP/GMP", labelKey: "nav_protocols", icon: FileText,
        info: "POPs em formato ABNT ISO/IEC 17025 e ANVISA RDC. Exporta PDF assinável." },
      { href: "/dashboard/protocol-total", label: "Protocolo Total", icon: ClipboardCheck,
        info: "Dossiê executivo consolidando todas as etapas do seu pipeline." },
    ],
  },
  {
    id: "copilot",
    label: "BIA Copilot",
    icon: MessageSquare,
    accent: "text-indigo-400",
    section: "Ferramentas",
    items: [
      { href: "/dashboard/chat", label: "Chat IA", icon: MessageSquare,
        info: "Converse com a BIA em linguagem natural. 2 créditos/mensagem." },
    ],
  },
  {
    id: "library",
    label: "Biblioteca científica",
    icon: BookOpen,
    accent: "text-blue-400",
    items: [
      { href: "/dashboard/knowledge", label: "Motor de Conhecimento", labelKey: "nav_knowledge", icon: BookOpen,
        info: "65+ artigos curados com DOI, 20+ patentes, 15+ metodologias." },
    ],
  },
  {
    id: "learn",
    label: "BIA Academy",
    icon: GraduationCap,
    accent: "text-fuchsia-400",
    items: [
      { href: "/academy/dashboard", label: "BIA Academy", icon: GraduationCap,
        info: "12 módulos de formação em biofabricação, biblioteca com 65+ artigos, e-books clínicos, encontros ao vivo.", badge: "destaque" },
    ],
  },
  {
    id: "account",
    label: "Conta",
    icon: UserCircle,
    accent: "text-amber-400",
    items: [
      { href: "/dashboard/billing", label: "Assinatura e créditos", icon: CreditCard,
        info: "Saldo, histórico e recarga de créditos." },
      { href: "/dashboard/settings", label: "Configurações", icon: Settings,
        info: "Perfil, segurança, preferências." },
      { href: "/dashboard/manual", label: "Ajuda · Manual", icon: Library,
        info: "Tutoriais passo-a-passo. Comece por aqui se for sua primeira vez." },
    ],
  },
]

/* R14.1 · BOTTOM_ITEMS removido — Créditos e Configurações agora vivem
 * dentro do grupo "Minha Conta". Mantido como stub vazio só para não
 * quebrar referências legadas que possam ter sido feitas. */
const BOTTOM_ITEMS: Array<{ href: string; label: string; icon: typeof CreditCard; exact?: boolean }> = []

const PLAN_CREDITS: Record<string, number> = {
  FREE: 30, ORGANOID_LAB: 300, DISCOVERY: 500, ADVANCED: 1500, ENTERPRISE: 5000, ACADEMY: 20000,
}

const PLAN_COLORS: Record<string, string> = {
  FREE:         "bg-gray-500/10 border-gray-500/20 text-gray-400",
  // R14.1 · Novo tier CLINICO (primeiro pago, R$ 507/mês)
  CLINICO:      "bg-sky-500/10 border-sky-500/30 text-sky-300",
  // R14.1 · LAB_PRO (anual R$ 2.375 — equivalente ao antigo GUIDE para labs)
  LAB_PRO:      "bg-violet-500/10 border-violet-500/30 text-violet-300",
  // R13.11 · Plano legado (continua ativo pros atuais assinantes)
  GUIDE:        "bg-violet-500/10 border-violet-500/30 text-violet-300",
  // Planos legados
  ORGANOID_LAB: "bg-teal-500/10 border-teal-500/20 text-teal-400",
  DISCOVERY:    "bg-violet-500/10 border-violet-500/20 text-violet-400",
  ADVANCED:     "bg-blue-500/10 border-blue-500/20 text-blue-400",
  ENTERPRISE:   "bg-purple-500/10 border-purple-500/20 text-purple-400",
  ACADEMY:      "bg-amber-500/10 border-amber-500/20 text-amber-400",
}

// R14.1 · Nome curto exibido no badge
const PLAN_LABEL: Record<string, string> = {
  FREE:         "Grátis",
  CLINICO:      "Clínico",
  LAB_PRO:      "Lab Pro",
  GUIDE:        "Guia Inteligente",
  ORGANOID_LAB: "Organoid Lab",
  DISCOVERY:    "Discovery",
  ADVANCED:     "Advanced",
  ENTERPRISE:   "Enterprise",
  ACADEMY:      "Academy",
}

/* ──────────────────────────────────────────────────────────────────────────
   InfoTooltip — ícone (ⓘ) que mostra a descrição da ferramenta.
   Desktop: hover. Mobile: clique abre/fecha.
────────────────────────────────────────────────────────────────────────── */
function InfoTooltip({ label, text }: { label: string; text: string }) {
  const [open, setOpen] = useState(false)

  // Fecha ao clicar fora
  useEffect(() => {
    if (!open) return
    const handler = () => setOpen(false)
    // pequeno delay pra não fechar imediatamente após o clique de abrir
    const t = setTimeout(() => document.addEventListener("click", handler), 50)
    return () => {
      clearTimeout(t)
      document.removeEventListener("click", handler)
    }
  }, [open])

  return (
    <div className="relative shrink-0 group/info">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setOpen(o => !o)
        }}
        aria-label={`O que é ${label}?`}
        className={cn(
          "w-6 h-6 rounded-lg flex items-center justify-center transition-all",
          "text-gray-600 hover:text-violet-300 hover:bg-violet-500/10",
          open && "text-violet-300 bg-violet-500/15"
        )}
      >
        <Info className="w-3.5 h-3.5" />
      </button>

      {/* Tooltip — hover (desktop) OU click (mobile) */}
      <div
        className={cn(
          "absolute right-0 top-full mt-1.5 z-[60]",
          "w-64 rounded-xl border border-violet-500/25 bg-[#0c0820] backdrop-blur-xl",
          "p-3 shadow-2xl shadow-violet-900/50",
          "transition-all duration-150 origin-top-right pointer-events-none",
          // desktop hover OR mobile open
          "group-hover/info:opacity-100 group-hover/info:scale-100 group-hover/info:pointer-events-auto",
          open
            ? "opacity-100 scale-100 pointer-events-auto"
            : "opacity-0 scale-95"
        )}
      >
        <div className="flex items-start gap-2 mb-1.5">
          <div className="w-5 h-5 rounded-md bg-violet-500/20 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Info className="w-3 h-3 text-violet-300" />
          </div>
          <span className="text-xs font-bold text-violet-200 leading-tight">{label}</span>
        </div>
        <p className="text-[11px] text-gray-300 leading-relaxed">{text}</p>
      </div>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────────────────
   R14.1 · SidebarGroupedNav — 5 grupos funcionais colapsáveis
   ────────────────────────────────────────────────────────────────────────
   Estado por grupo (aberto/fechado) salvo em localStorage para persistir
   entre páginas. Grupo cujo item está ativo abre automaticamente.
────────────────────────────────────────────────────────────────────────── */

const SIDEBAR_GROUP_STATE_KEY = "bia:sidebar-groups-v14"

function readGroupState(): Record<string, boolean> {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(SIDEBAR_GROUP_STATE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Record<string, boolean>
  } catch {
    return {}
  }
}

function writeGroupState(state: Record<string, boolean>) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(SIDEBAR_GROUP_STATE_KEY, JSON.stringify(state))
  } catch {
    /* localStorage pode falhar em modo privado */
  }
}

/** Grupos que começam abertos por padrão (primeiro acesso). */
const DEFAULT_OPEN_GROUPS = new Set(["project", "bioprint"])

function SidebarGroupedNav({
  onNavigate,
  pathname,
}: {
  onNavigate?: () => void
  pathname: string
}) {
  const { mode, hydrated: modeHydrated } = useUIMode()
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})
  const [hydrated, setHydrated] = useState(false)

  // Hidrata estado dos grupos a partir do localStorage
  useEffect(() => {
    const stored = readGroupState()
    const initial: Record<string, boolean> = {}
    for (const g of NAV_GROUPS) {
      // Grupo com item ativo abre automaticamente (sobrepõe o localStorage)
      const hasActive = g.items.some((it) => navItemMatches(pathname, it))
      if (hasActive) {
        initial[g.id] = true
      } else if (g.id in stored) {
        initial[g.id] = stored[g.id]
      } else {
        initial[g.id] = DEFAULT_OPEN_GROUPS.has(g.id)
      }
    }
    setOpenGroups(initial)
    setHydrated(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Quando pathname muda, re-abre o grupo que contém o item ativo
  useEffect(() => {
    if (!hydrated) return
    setOpenGroups((prev) => {
      let changed = false
      const next = { ...prev }
      for (const g of NAV_GROUPS) {
        const hasActive = g.items.some((it) => navItemMatches(pathname, it))
        if (hasActive && !next[g.id]) {
          next[g.id] = true
          changed = true
        }
      }
      return changed ? next : prev
    })
  }, [pathname, hydrated])

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      writeGroupState(next)
      return next
    })
  }

  const resolveLabel = (item: NavItem): string => {
    if (!modeHydrated || !item.labelKey) return item.label
    // t() do helper puro para não precisar re-renderizar via hook em cada item
    return translateTerm(item.labelKey, mode)
  }

  const isItemActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href
    if (href === "/dashboard") return false
    return pathname.startsWith(href)
  }

  return (
    <nav className="flex-1 px-2 pb-2 space-y-1 overflow-y-auto">
      {/* Home — sempre fora de grupo, destaque visual */}
      <Link
        href={NAV_HOME.href}
        onClick={onNavigate}
        data-testid="sidebar-home-link"
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mb-2 border",
          isItemActive(NAV_HOME.href, NAV_HOME.exact)
            ? "bg-violet-500/15 text-violet-200 border-violet-500/30 shadow-sm shadow-violet-900/30"
            : "text-gray-300 bg-white/[0.02] border-white/[0.04] hover:bg-white/[0.06] hover:text-white",
        )}
      >
        <NAV_HOME.icon className="w-4 h-4 shrink-0" />
        <span className="flex-1 truncate font-semibold">{NAV_HOME.label}</span>
      </Link>

      {/* 5 grupos colapsáveis */}
      {NAV_GROUPS.map((group, gi) => {
        const isOpen = openGroups[group.id] ?? DEFAULT_OPEN_GROUPS.has(group.id)
        const activeInGroup = group.items.some((it) =>
          isItemActive(it.href, it.exact),
        )
        return (
          <div key={group.id} data-testid={`sidebar-group-${group.id}`}>
            {group.section && group.section !== NAV_GROUPS[gi - 1]?.section && (
              <p data-testid="sidebar-section" className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-gray-600">
                {group.section}
              </p>
            )}
            {!group.section && NAV_GROUPS[gi - 1]?.section && <div className="mx-3 my-2 h-px bg-white/[0.06]" />}
            <button
              type="button"
              onClick={() => toggleGroup(group.id)}
              aria-expanded={isOpen}
              className={cn(
                "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[11px] font-bold uppercase tracking-widest transition-colors",
                activeInGroup ? "text-white" : "text-gray-500 hover:text-gray-300",
              )}
            >
              <group.icon className={cn("w-3.5 h-3.5 shrink-0", group.accent)} />
              <span className="flex-1 text-left">{group.label}</span>
              <ChevronDown
                className={cn(
                  "w-3 h-3 shrink-0 transition-transform duration-200",
                  isOpen ? "rotate-0" : "-rotate-90",
                )}
              />
            </button>

            {isOpen && (
              <div className="mt-0.5 mb-1.5 space-y-0.5 pl-1">
                {group.items.map((item) => {
                  const active = isItemActive(item.href, item.exact)
                  const isAcademy = item.href === "/academy/dashboard"
                  const label = resolveLabel(item)
                  return (
                    <div key={item.href} className="flex items-center gap-1">
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        data-testid={isAcademy ? "sidebar-academy-link" : `sidebar-item-${item.href.replace(/\//g, "-")}`}
                        className={cn(
                          "flex-1 flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all group min-w-0",
                          active
                            ? isAcademy
                              ? "bg-gradient-to-r from-violet-500/15 to-fuchsia-500/15 text-fuchsia-200 border border-fuchsia-500/25"
                              : "bg-violet-500/12 text-violet-300 border border-violet-500/20"
                            : isAcademy
                              ? "text-fuchsia-300 hover:bg-gradient-to-r hover:from-violet-500/10 hover:to-fuchsia-500/10"
                              : "text-gray-400 hover:bg-white/[0.05] hover:text-gray-200",
                        )}
                      >
                        <item.icon
                          className={cn(
                            "w-4 h-4 shrink-0 transition-colors",
                            active
                              ? isAcademy
                                ? "text-fuchsia-300"
                                : "text-violet-400"
                              : isAcademy
                                ? "text-fuchsia-400"
                                : "text-gray-500 group-hover:text-gray-300",
                          )}
                        />
                        <span className="flex-1 truncate">{label}</span>
                        {item.badge && (
                          <span
                            data-testid={isAcademy ? "sidebar-academy-badge" : undefined}
                            className={cn(
                              "text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full shrink-0",
                              item.badge === "destaque" || item.badge === "novo"
                                ? "bg-gradient-to-r from-violet-500/30 to-fuchsia-500/30 text-fuchsia-200 border border-fuchsia-500/30"
                                : item.badge === "principal"
                                  ? "bg-violet-500/30 text-violet-200 border border-violet-500/30"
                                  : "bg-amber-500/20 text-amber-300 border border-amber-500/30",
                            )}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                      {item.info && <InfoTooltip label={label} text={item.info} />}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </nav>
  )
}

/* ──────────────────────────────────────────────────────────────────────────
   Sidebar Content (shared desktop + drawer)
────────────────────────────────────────────────────────────────────────── */
function SidebarContent({ onNavigate, pinned, onTogglePin }: { onNavigate?: () => void; pinned?: boolean; onTogglePin?: () => void }) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const user     = session?.user
  const plan     = (user?.plan as string) ?? "FREE"
  const credits  = (user?.credits as number) ?? 0
  const maxCr    = PLAN_CREDITS[plan] ?? 500
  const pct      = Math.min((credits / maxCr) * 100, 100)
  const initials = user?.name
    ? user.name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase()
    : "U"

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href
    if (href === "/dashboard") return false
    return pathname.startsWith(href)
  }

  const isLowCredits = credits < maxCr * 0.15

  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* ── Logo ── */}
      <div className="relative px-4 py-4 border-b border-white/[0.06] flex items-center gap-2">
        <Link href="/dashboard" onClick={onNavigate}
          className="flex items-center gap-3 group flex-1 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-900/50 shrink-0">
            <BiaLogoIcon size={22} />
          </div>
          <div className="min-w-0">
            <span className="font-bold text-white tracking-tight text-sm leading-none block">BIA <span className="text-violet-300">OS</span></span>
            <span className="text-[9px] text-violet-300 leading-tight block mt-1 whitespace-nowrap">
              Biofabrication Operating System
            </span>
            <span className="text-[9px] text-gray-500 leading-tight block mt-0.5 whitespace-nowrap">
              Powered by Quantis Biotechnology
            </span>
          </div>
        </Link>
        {onTogglePin && (
          <button
            type="button"
            onClick={onTogglePin}
            data-testid="sidebar-pin"
            aria-pressed={!!pinned}
            title={pinned ? "Desafixar: a barra recolhe sozinha quando não estiver em uso" : "Fixar a barra aberta"}
            className={cn(
              "hidden md:inline-flex absolute top-3 right-3 p-1.5 rounded-lg border transition-colors shrink-0",
              pinned
                ? "text-violet-300 border-violet-500/30 bg-violet-500/10 hover:bg-violet-500/20"
                : "text-gray-500 border-white/[0.06] hover:text-gray-200 hover:bg-white/[0.06]",
            )}
          >
            {pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* ── Plan badge + Modo Clínico/Pesquisador (R14.1) ── */}
      <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2 flex-wrap">
        <div className={cn(
          "inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border",
          PLAN_COLORS[plan] ?? PLAN_COLORS.DISCOVERY
        )}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          {PLAN_LABEL[plan] ?? plan}
        </div>
        <UIModeToggle compact />
      </div>

      {/* ── Main nav · R14.1 em 5 grupos colapsáveis ── */}
      <SidebarGroupedNav onNavigate={onNavigate} pathname={pathname} />

      {/* ── Bottom section ── */}
      <div className="px-2 pb-3 border-t border-white/[0.06] pt-2 space-y-0.5">

        {/* Admin / SuperAdmin link */}
        {(isSuperAdmin(user?.email) || (user as { role?: string })?.role === "ADMIN") && (
          <Link href="/dashboard/admin" onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mb-1",
              "bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20",
              "text-amber-300 hover:from-amber-500/15 hover:to-orange-500/15 hover:border-amber-500/35"
            )}>
            <Crown className="w-4 h-4 shrink-0 text-amber-400" />
            <span className="flex-1 font-semibold">Admin Dashboard</span>
            <span className="text-[9px] bg-amber-500/25 text-amber-300 px-1.5 py-0.5 rounded-full font-bold tracking-wide">ELITE</span>
          </Link>
        )}

        {BOTTOM_ITEMS.map(item => {
          const active = isActive(item.href)
          return (
            <Link key={item.href} href={item.href} onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                active
                  ? "bg-violet-500/10 text-violet-300 border border-violet-500/15"
                  : "text-gray-400 hover:bg-white/[0.05] hover:text-gray-200"
              )}>
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          )
        })}

        {/* Credits widget */}
        <div className={cn(
          "mt-1.5 p-3 rounded-xl border",
          isLowCredits
            ? "bg-red-500/[0.06] border-red-500/15"
            : "bg-violet-500/[0.06] border-violet-500/10"
        )}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Zap className={cn("w-3.5 h-3.5", isLowCredits ? "text-red-400" : "text-violet-400")} />
              <span className="text-xs text-gray-400 font-medium">Créditos</span>
            </div>
            <span className={cn("text-xs font-bold", isLowCredits ? "text-red-400" : "text-violet-400")}>
              {credits.toLocaleString("pt-BR")}
            </span>
          </div>
          <div className="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
            <div className={cn(
              "h-full rounded-full transition-all duration-700",
              isLowCredits
                ? "bg-gradient-to-r from-red-500 to-orange-400"
                : "bg-gradient-to-r from-violet-500 to-purple-400"
            )} style={{ width: `${pct}%` }} />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[10px] text-gray-600">{pct.toFixed(0)}% restante</span>
            <Link href="/dashboard/billing" onClick={onNavigate}
              className={cn(
                "text-[10px] font-medium transition-colors",
                isLowCredits ? "text-red-400 hover:text-red-300" : "text-violet-500 hover:text-violet-300"
              )}>
              {isLowCredits ? "⚡ Recarregar →" : "Upgrade →"}
            </Link>
          </div>
        </div>

        {/* Preferências — tema + idioma */}
        <div className="mt-2 flex items-center justify-between gap-2 px-1">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>

        {/* User row */}
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-white/[0.04] transition-all mt-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-quantis-purple-600 to-quantis-lilac-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-300 truncate leading-none mb-0.5">{user?.name ?? "Usuário"}</p>
            <p className="text-[10px] text-gray-600 truncate">{user?.email}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/auth/login" })}
            title="Sair"
            className="p-1.5 text-gray-600 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/5"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────────────────
   Desktop sidebar
────────────────────────────────────────────────────────────────────────── */
/* R41 — Trilho compacto: só os ícones dos tópicos da BIA, visível quando a barra está recolhida. */
export const SIDEBAR_RAIL_W = 68
export const SIDEBAR_FULL_W = 256
const SIDEBAR_PIN_KEY = "bia:sidebar-pinned-v41"

function SidebarRail({ pathname }: { pathname: string }) {
  const { data: session } = useSession()
  const user = session?.user
  const credits = (user?.credits as number) ?? 0
  const initials = user?.name ? user.name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase() : "U"
  const homeActive = pathname === "/dashboard"
  return (
    <div className="flex flex-col h-full items-center py-3 gap-1" data-testid="sidebar-rail">
      <Link href="/dashboard" title="BIA OS · Visão Geral" aria-label="BIA OS"
        className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-900/50 mb-2">
        <BiaLogoIcon size={22} />
      </Link>
      <Link href={NAV_HOME.href} title={NAV_HOME.label} aria-label={NAV_HOME.label}
        className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center border transition-colors",
          homeActive ? "bg-violet-500/15 text-violet-200 border-violet-500/30" : "text-gray-400 border-transparent hover:bg-white/[0.06] hover:text-white",
        )}>
        <NAV_HOME.icon className="w-[18px] h-[18px]" />
      </Link>
      <div className="w-6 h-px bg-white/[0.08] my-1.5 shrink-0" />
      {/* R45.1 · 11 grupos: a lista rola dentro do trilho em telas baixas, sem achatar os ícones */}
      <div data-testid="sidebar-rail-groups" className="flex-1 min-h-0 w-full flex flex-col items-center gap-1 overflow-y-auto [scrollbar-width:none]">
      {NAV_GROUPS.map((g) => {
        const active = g.items.some((it) => navItemMatches(pathname, it))
        const entry = g.entry ?? g.items[0].href
        return (
          <Link key={g.id} href={entry} title={g.label} aria-label={g.label}
            data-testid={`sidebar-rail-${g.id}`}
            className={cn(
              "relative w-10 h-10 shrink-0 rounded-xl flex items-center justify-center border transition-colors",
              active ? "bg-white/[0.07] border-white/[0.1]" : "border-transparent hover:bg-white/[0.06]",
            )}>
            <g.icon className={cn("w-[18px] h-[18px]", g.accent, !active && "opacity-70")} />
            {active && <span className="absolute -left-[9px] top-2.5 bottom-2.5 w-[3px] rounded-full bg-violet-400" />}
          </Link>
        )
      })}
      </div>
      <Link href="/dashboard/billing" title={`Créditos: ${credits.toLocaleString("pt-BR")}`}
        className="flex flex-col items-center gap-0.5 text-violet-400 hover:text-violet-200 transition-colors mb-1">
        <Zap className="w-4 h-4" />
        <span className="text-[9px] font-bold leading-none">{credits >= 1000 ? `${Math.round(credits / 100) / 10}k` : credits}</span>
      </Link>
      <div title={user?.name ?? "Usuário"} className="w-8 h-8 rounded-full bg-gradient-to-br from-quantis-purple-600 to-quantis-lilac-500 flex items-center justify-center text-[11px] font-bold text-white">
        {initials}
      </div>
    </div>
  )
}

/* R41 — Desktop sidebar recolhe sozinha quando não está em uso:
   • Recolhida: trilho de 68 px com os ícones dos tópicos.
   • Mouse em cima / foco por teclado: expande SOBRE o conteúdo (não empurra a página).
   • Sai o mouse / clica num link / Esc: recolhe (pequeno atraso para não piscar).
   • Botão fixar (📌) mantém aberta e em fluxo — preferência salva em localStorage. */
function DesktopSidebar() {
  const pathname = usePathname()
  const [pinned, setPinned] = useState(false)
  const [hover, setHover] = useState(false)
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    try { setPinned(window.localStorage.getItem(SIDEBAR_PIN_KEY) === "1") } catch { /* modo privado */ }
  }, [])

  const togglePin = useCallback(() => {
    setPinned((p) => {
      const next = !p
      try { window.localStorage.setItem(SIDEBAR_PIN_KEY, next ? "1" : "0") } catch { /* ignore */ }
      return next
    })
    setHover(false)
  }, [])

  const cancelLeave = () => { if (leaveTimer.current) { clearTimeout(leaveTimer.current); leaveTimer.current = null } }
  const open = () => { cancelLeave(); setHover(true) }
  const closeSoon = (ms = 220) => { cancelLeave(); leaveTimer.current = setTimeout(() => setHover(false), ms) }
  useEffect(() => () => cancelLeave(), [])

  // Navegou (clicou num link) → recolhe na hora, salvo se fixada
  useEffect(() => { if (!pinned) setHover(false) }, [pathname, pinned])

  const expanded = pinned || hover

  return (
    <aside
      data-testid="desktop-sidebar"
      data-expanded={expanded ? "1" : "0"}
      data-pinned={pinned ? "1" : "0"}
      className="hidden md:block relative shrink-0 h-full transition-[width] duration-200 ease-out"
      style={{ width: pinned ? SIDEBAR_FULL_W : SIDEBAR_RAIL_W }}
      onMouseEnter={open}
      onMouseLeave={() => { if (!pinned) closeSoon() }}
      onFocusCapture={open}
      onBlurCapture={(e) => { if (!pinned && !e.currentTarget.contains(e.relatedTarget as Node | null)) closeSoon(120) }}
      onKeyDown={(e) => { if (e.key === "Escape" && !pinned) setHover(false) }}
    >
      <div
        className={cn(
          "h-full flex flex-col border-r border-white/[0.06] overflow-hidden transition-[width,box-shadow] duration-200 ease-out",
          pinned
            ? "relative bg-[#080412]/70"
            : expanded
              ? "absolute inset-y-0 left-0 z-40 bg-[#080412]/97 backdrop-blur-xl shadow-[12px_0_40px_-12px_rgba(0,0,0,0.7)]"
              : "relative bg-[#080412]/70",
        )}
        style={{ width: expanded ? SIDEBAR_FULL_W : SIDEBAR_RAIL_W }}
      >
        {expanded
          ? <SidebarContent pinned={pinned} onTogglePin={togglePin} onNavigate={() => { if (!pinned) setHover(false) }} />
          : <SidebarRail pathname={pathname} />}
      </div>
    </aside>
  )
}

/* ──────────────────────────────────────────────────────────────────────────
   Mobile: top header + slide-in drawer
────────────────────────────────────────────────────────────────────────── */
function MobileHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { data: session } = useSession()
  const user = session?.user
  const credits = (user?.credits as number) ?? 0
  const plan = (user?.plan as string) ?? "FREE"
  const maxCr = PLAN_CREDITS[plan] ?? 500
  const isLow = credits < maxCr * 0.15

  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [open])

  const allItems = [...NAV_ITEMS, ...BOTTOM_ITEMS]
  const currentItem = allItems.find(item =>
    item.exact
      ? pathname === item.href
      : item.href !== "/dashboard" && pathname.startsWith(item.href)
  ) ?? allItems[0]

  return (
    <>
      {/* ── Top bar ── */}
      <header className="md:hidden fixed top-0 inset-x-0 z-40 h-14 flex items-center px-3 gap-2 bg-[#080412]/95 backdrop-blur-2xl border-b border-white/[0.06]">
        <button
          onClick={() => setOpen(true)}
          className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-gray-300 active:scale-95 transition-all"
          aria-label="Abrir menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex-1 flex items-center justify-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shrink-0">
            <BiaLogoIcon size={15} />
          </div>
          <span className="text-sm font-semibold text-white truncate">
            {currentItem?.label ?? "BIA OS"}
          </span>
        </div>

        {/* Idioma rápido no header mobile (R14.6) */}
        <LocaleSwitcher />

        <Link href="/dashboard/billing"
          className={cn(
            "flex items-center gap-1 rounded-lg px-2.5 py-1.5 active:scale-95 transition-all border shrink-0",
            isLow
              ? "bg-red-500/10 border-red-500/25 text-red-400"
              : "bg-violet-500/10 border-violet-500/20 text-violet-400"
          )}>
          <Zap className="w-3 h-3" />
          <span className="text-xs font-bold">{credits.toLocaleString("pt-BR")}</span>
        </Link>
      </header>

      {/* ── Backdrop ── */}
      <div
        className={cn(
          "md:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm transition-opacity duration-300",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setOpen(false)}
      />

      {/* ── Drawer ── */}
      <div className={cn(
        "md:hidden fixed top-0 left-0 bottom-0 z-50 w-[280px] bg-[#080412] border-r border-white/[0.08] flex flex-col shadow-2xl",
        "transition-transform duration-300 ease-out will-change-transform",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        <button
          onClick={() => setOpen(false)}
          className="absolute top-3 right-3 w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-gray-400 hover:text-white z-10 active:scale-95 transition-all"
        >
          <X className="w-4 h-4" />
        </button>
        <SidebarContent onNavigate={() => setOpen(false)} />
      </div>
    </>
  )
}

/* ──────────────────────────────────────────────────────────────────────────
   Main export
────────────────────────────────────────────────────────────────────────── */
export function DashboardSidebar() {
  return (
    <>
      <DesktopSidebar />
      <MobileHeader />
    </>
  )
}
