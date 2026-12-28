"use client"

/**
 * BIA · Academy · Landing pública — R13.02
 *
 * Rota: /academy  (não exige login)
 *
 * Estrutura (6 seções + footer):
 *  1. Hero + 2 CTAs (Asaas curso online, WhatsApp corporativo)
 *  2. Programa oficial (verbatim da copy padronizada)
 *  3. Como funciona? (3 passos)
 *  4. Grade dos 12 módulos com destaque no Módulo 1 (já disponível)
 *  5. Para quem é? (público-alvo do doc R13)
 *  6. Investimento (2 cards)
 *  7. FAQ colapsável
 *  8. Footer
 *
 * Tracking mínimo: dispara POST /api/academy/analytics fire-and-forget
 * nos cliques dos CTAs principais. Sem cookies, sem GA, só dados
 * agregados para o time comercial.
 */

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  GraduationCap, PlayCircle, Wrench, Save, CheckCircle2,
  Sparkles, ArrowRight, Users, Building2, Flag, Award,
  MessageCircle, ExternalLink, ChevronDown, ChevronUp,
  Zap, Gift, FileText, Flame, Timer, CalendarDays, MapPin,
} from "lucide-react"
import { cn } from "@/lib/utils/helpers"
import {
  isBlackFridayActive, BF_ACADEMY, BF_ENDS_LABEL, bfAcademyAnchor, bfAcademyPercent,
  bfAcademyAnnualPerMonth, bfAcademyCta, bfMsLeft, brl,
} from "@/lib/promo/black-friday"
import { isAcademyPromoActive, academyCheckoutLink } from "@/lib/promo/academy-discount"
import {
  getFeaturedWhitePaper,
  getOpenAccessEbooks,
  getStudentOnlyEbooks,
} from "@/lib/academy/library-content"
import { PRESENTIAL_COURSES } from "@/lib/academy/courses"
import { BrindeDownloadGate } from "./_components/BrindeDownloadGate"

// ─── Constantes comerciais oficiais (LOCKED) ─────────────────────
// Link Asaas do checkout individual online (verbatim, não alterar sem OK da Janaina).
const ASAAS_LINK = "https://www.asaas.com/c/iu7ym1dp93cei9zk"
// WhatsApp comercial da Janaina para o card corporativo/in-company.
const WHATSAPP_LINK = "https://wa.me/11968632231"
// Valor do curso online individual (R$) — confirmado por Janaina em 2026-08-07.
// Curso online individual com plataforma BIA integrada + 12 meses de acesso.
const PRICE_BRL = 2375
// Brinde público (open-access) — white paper em destaque na landing.
// Resolvido fora do render porque esta página é "use client".
const FEATURED_BRINDE = getFeaturedWhitePaper()
// R13.15.2 · E-books agora são EXCLUSIVOS para alunos matriculados — viram
// atrativo da matrícula. Também mantemos os open-access caso existam no futuro.
// R13.15.3 · Force rebuild — e-book continuava aparecendo como gratuito em prod.
const FEATURED_EBOOKS = getOpenAccessEbooks()
const STUDENT_ONLY_EBOOKS = getStudentOnlyEbooks()
const PRICE_BRL_FORMATTED = PRICE_BRL.toLocaleString("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
})
// Parcelamento sugerido (12x sem juros no cartão — Asaas oferece)
const PRICE_INSTALLMENTS = 12
const PRICE_PER_INSTALLMENT = (PRICE_BRL / PRICE_INSTALLMENTS).toLocaleString("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
})

// ─── Promo temporária: 20% OFF no curso online (válida até 05/01/2027) ───
// Pedido direto (2026-12-28). Não mexe no PRICE_BRL "cheio" (fallback pós-promo),
// só exibe o valor promocional enquanto a promoção estiver ativa.
const PROMO_DISCOUNT_PCT = 20
const PROMO_ENDS_AT = "2027-01-05T23:59:59-03:00"
const PROMO_ENDS_LABEL = "05/01/2027"
function isPromoActive(now: Date = new Date()): boolean {
  return now.getTime() <= new Date(PROMO_ENDS_AT).getTime()
}
const PROMO_PRICE_BRL = Math.round(PRICE_BRL * (1 - PROMO_DISCOUNT_PCT / 100))
const PROMO_PRICE_BRL_FORMATTED = PROMO_PRICE_BRL.toLocaleString("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
})
const PROMO_PRICE_PER_INSTALLMENT = (PROMO_PRICE_BRL / PRICE_INSTALLMENTS).toLocaleString("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
})

// ─── R42 · Black Friday da Academy (curso + acesso integral à BIA) ───────
function useCountdown() {
  const [ms, setMs] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setMs(bfMsLeft())
    tick(); const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  if (ms === null) return null
  const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000)
  return { d, h, m, s }
}

function BfCountdown({ className }: { className?: string }) {
  const c = useCountdown()
  if (!c) return <span className={cn("tabular-nums", className)}>até {BF_ENDS_LABEL}</span>
  const pad = (n: number) => String(n).padStart(2, "0")
  return (
    <span className={cn("tabular-nums", className)} data-testid="academy-bf-countdown">
      {c.d > 0 && <>{c.d}d </>}{pad(c.h)}:{pad(c.m)}:{pad(c.s)}
    </span>
  )
}

function AcademyBlackFridayPricing() {
  const anchor = bfAcademyAnchor()
  const pct = bfAcademyPercent()
  const monthlyCta = bfAcademyCta("monthly", WHATSAPP_LINK)
  const annualCta = bfAcademyCta("annual", WHATSAPP_LINK)
  const perks = [
    <><strong className="text-white">Todos os 12 módulos</strong> liberados no 1º dia</>,
    <>3 encontros online ao vivo com a Dra. Kamila Leichtweis</>,
    <><strong className="text-white">Acesso integral à plataforma BIA</strong> — Formulador Pro, Bioimpressão (STL → G-code), Impressão Básica com joystick USB, Organoid Builder, Protocolos GLP/GMP, Chat IA ({BF_ACADEMY.creditsPerMonth.toLocaleString("pt-BR")} créditos/mês)</>,
    <>Biblioteca com 65+ artigos e white papers</>,
    <>Certificado por aula + certificado final verificável</>,
    <><strong className="text-white">7 dias de garantia</strong> incondicional</>,
  ]
  return (
    <div data-testid="academy-bf-pricing" className="relative overflow-hidden rounded-3xl border border-amber-400/40 bg-gradient-to-br from-[#1a0b00] via-[#200c14] to-[#1a0633] p-5 sm:p-8">
      <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 left-1/4 w-72 h-72 rounded-full bg-fuchsia-600/15 blur-3xl pointer-events-none" />

      <div className="relative flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 mb-6">
        <div className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-900/50">
          <Flame className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-300">Black Friday · só até {BF_ENDS_LABEL}</p>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
            BIA Academy <span className="text-amber-200">+ acesso integral à plataforma BIA</span>
          </h3>
          <p className="text-xs sm:text-sm text-gray-300 mt-1">Aprenda e já saia imprimindo: curso completo e a ferramenta no mesmo plano.</p>
        </div>
        <div className="inline-flex items-center gap-2 self-start sm:self-center rounded-xl border border-amber-400/40 bg-black/40 px-3 py-2 text-amber-200 text-sm font-bold">
          <Timer className="w-4 h-4" /> <BfCountdown />
        </div>
      </div>

      <div className="relative grid md:grid-cols-2 gap-4">
        {/* Mensal */}
        <div className="rounded-2xl border border-white/10 bg-black/35 p-5 flex flex-col" data-testid="academy-bf-monthly">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Mensal · cancele quando quiser</p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-4xl font-extrabold text-white tracking-tight">{brl(BF_ACADEMY.monthly)}</span>
            <span className="text-sm text-gray-400">/mês</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Curso + plataforma BIA. Sem fidelidade.</p>
          <a href={monthlyCta.href} target="_blank" rel="noopener noreferrer"
            onClick={() => trackEvent("cta_bf_academy_clicked", { kind: "monthly", viaAsaas: monthlyCta.viaAsaas })}
            data-testid="academy-bf-cta-monthly"
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-100 text-sm font-semibold px-5 py-3 transition-colors">
            Quero o mensal <ArrowRight className="w-4 h-4" />
          </a>
        </div>
        {/* Anual */}
        <div className="relative rounded-2xl border-2 border-amber-400/70 bg-black/45 p-5 flex flex-col shadow-xl shadow-amber-900/20" data-testid="academy-bf-annual">
          <span className="absolute -top-3 left-4 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-600 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 shadow">
            Melhor oferta · {pct}% OFF
          </span>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2 mt-1">Anual · 12 meses</p>
          <p className="text-sm text-gray-400">
            de <span className="line-through decoration-red-400/70" data-testid="academy-bf-anchor">{brl(anchor)}</span>
          </p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-4xl font-extrabold text-white tracking-tight">{brl(BF_ACADEMY.annual)}</span>
            <span className="text-sm text-gray-400">/ano</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">≈ {brl(bfAcademyAnnualPerMonth())}/mês · âncora = curso avulso {brl(BF_ACADEMY.courseList)} + 12 × BIA Clínico {brl(BF_ACADEMY.clinicoMonthly)}</p>
          <a href={annualCta.href} target="_blank" rel="noopener noreferrer"
            onClick={() => trackEvent("cta_bf_academy_clicked", { kind: "annual", viaAsaas: annualCta.viaAsaas })}
            data-testid="academy-bf-cta-annual"
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-600 hover:from-amber-300 hover:to-orange-500 text-white text-sm font-bold px-5 py-3 shadow-lg shadow-orange-900/40 transition-colors">
            Quero o anual com {pct}% OFF <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      <ul className="relative mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-gray-300">
        {perks.map((p, i) => <li key={i} className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" /><span>{p}</span></li>)}
      </ul>
      <p className="relative text-[11px] text-gray-500 mt-4">
        {monthlyCta.viaAsaas && annualCta.viaAsaas
          ? "Pagamento seguro via Asaas · Boleto, Pix ou cartão · Liberação em 24h úteis"
          : "Confirme a oferta pelo WhatsApp comercial — enviamos o link de pagamento Asaas (boleto, Pix ou cartão). Liberação em 24h úteis."}
        {" "}Após {BF_ENDS_LABEL}, curso e plataforma voltam a ser vendidos separadamente.
      </p>
    </div>
  )
}

// ─── Tracking helper (fire-and-forget) ──────────────────────────
function trackEvent(event: string, metadata?: Record<string, unknown>) {
  // Não bloqueia UX se der erro — usa keepalive para eventos de saída
  try {
    fetch("/api/academy/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event,
        path: "/academy",
        metadata,
      }),
      keepalive: true,
    }).catch(() => {})
  } catch {
    /* silencioso */
  }
}

// ─── 12 módulos oficiais (do doc R13) ───────────────────────────
// Todos marcados como "disponíveis" na landing — vão sendo abertos
// progressivamente ao longo dos 12 meses. Alunos têm acesso completo
// a partir do dia 1.
// R52 · Ementa enriquecida em 4 blocos (Fundamentos → Engenharia →
// Sistemas biológicos → Translação), com competências e a ferramenta
// BIA associada a cada módulo (nomes alinhados ao que já existe no
// perks da oferta Black Friday, acima).
const MODULE_PHASES = [
  {
    phase: "Fundamentos",
    phaseLabel: "Bloco 1 · Fundamentos",
    description: "A base científica da biofabricação: dos princípios da engenharia tecidual à formulação de biotintas.",
    range: [1, 3],
  },
  {
    phase: "Engenharia",
    phaseLabel: "Bloco 2 · Engenharia",
    description: "Parâmetros de processo e desenho de arquitetura — da bioimpressão 3D ao projeto do scaffold.",
    range: [4, 5],
  },
  {
    phase: "Sistemas biológicos",
    phaseLabel: "Bloco 3 · Sistemas biológicos",
    description: "Células, tecidos e organoides — da escolha biológica à avaliação pós-impressão.",
    range: [6, 9],
  },
  {
    phase: "Translação",
    phaseLabel: "Bloco 4 · Translação",
    description: "Do protocolo de bancada ao projeto próprio, pronto para escalar e publicar.",
    range: [10, 12],
  },
] as const

const MODULES = [
  { n:  1, title: "Introdução à Biofabricação",   description: "Engenharia tecidual · Bioimpressão · Aplicações · Limitações",              competencies: "Mapear o estado da arte e identificar onde a biofabricação se aplica ao seu projeto.", biaTool: "Chat IA científico",                          available: true },
  { n:  2, title: "Biomateriais",                 description: "Polímeros naturais/sintéticos · Hidrogéis · MEC · Biocompatibilidade",     competencies: "Selecionar biomateriais por biocompatibilidade, custo e disponibilidade.",                              biaTool: "Formulador Pro",                              available: true },
  { n:  3, title: "Biotintas",                    description: "Formulação · Viscosidade · Reologia · Reticulação · Printabilidade",       competencies: "Formular e ajustar biotintas com critérios reológicos reprodutíveis.",                                  biaTool: "Formulador Pro",                              available: true },
  { n:  4, title: "Bioimpressão 3D",              description: "Extrusão · Pressão · Velocidade · Altura de camada · Bicos · Temperatura", competencies: "Calibrar parâmetros de impressão para diferentes biotintas e geometrias.",                              biaTool: "Bioimpressão (STL → G-code)",                 available: true },
  { n:  5, title: "Arquitetura 3D",               description: "Scaffold · Porosidade · Infill · STL · G-code · Geometria",                competencies: "Desenhar scaffolds com porosidade e infill adequados ao tecido-alvo.",                                  biaTool: "Bioimpressão (STL → G-code)",                 available: true },
  { n:  6, title: "Células",                      description: "Tipos celulares · Densidade · Viabilidade · Cultura pós-impressão",         competencies: "Definir densidade celular e protocolo de cultura pós-impressão.",                                       biaTool: "Protocolos GLP/GMP",                          available: true },
  { n:  7, title: "Tecidos",                      description: "Pele · Osso · Cartilagem · Tecidos moles · Vasos",                          competencies: "Aplicar estratégias de biofabricação específicas por tipo de tecido.",                                  biaTool: "Formulador Pro",                              available: true },
  { n:  8, title: "Esferoides e organoides",      description: "Building blocks · Scaffold-free · Organoides · Modelos de doença",         competencies: "Construir organoides e modelos de doença scaffold-free.",                                              biaTool: "Organoid Builder",                            available: true },
  { n:  9, title: "Avaliação pós-impressão",      description: "Viabilidade · Morfologia · Mecânica · Histologia · Marcadores",             competencies: "Avaliar viabilidade, morfologia e marcadores com rigor experimental.",                                  biaTool: "Protocolos GLP/GMP",                          available: true },
  { n: 10, title: "Translação",                   description: "Escalabilidade · Reprodutibilidade · Qualidade · Regulação",                competencies: "Planejar escalabilidade, reprodutibilidade e enquadramento regulatório.",                               biaTool: "Protocolos GLP/GMP",                          available: true },
  { n: 11, title: "Desenvolvimento de projeto",   description: "Estruture o seu projeto de biofabricação próprio",                          competencies: "Estruturar um projeto de biofabricação próprio, do zero.",                                             biaTool: "Chat IA científico",                          available: true },
  { n: 12, title: "Projeto final",                description: "Da ideia ao protocolo experimental exportável em PDF/DOCX",                 competencies: "Consolidar e exportar um protocolo experimental pronto para bancada ou publicação.",                    biaTool: "Notebook versionado (V1/V2/V3)",              available: true },
]

// ─── Público-alvo ────────────────────────────────────────────────
// R52 · Personas dedicadas (professores, pós-doc, P&D) com copy própria,
// além dos chips de área de atuação já existentes (mantidos abaixo).
const PERSONAS = [
  {
    icon: GraduationCap,
    title: "Professores universitários",
    text: "Leve biofabricação para a sala de aula com uma plataforma pronta para demonstrações práticas, sem precisar montar um laboratório úmido. Use os módulos como base de disciplina e os protocolos exportáveis como material didático.",
  },
  {
    icon: Award,
    title: "Pesquisadores e pós-doutorandos",
    text: "Acelere a fase de padronização de protocolo: formule biotintas, ajuste parâmetros de impressão e documente tudo com versionamento automático, pronto para compor a metodologia de um artigo ou projeto de bolsa.",
  },
  {
    icon: Building2,
    title: "Diretores e times de P&D",
    text: "Capacite a equipe técnica em biofabricação com uma trilha estruturada e uma ferramenta de IA que já fica disponível no dia a dia do time — sem depender de consultoria externa para cada novo experimento.",
  },
]

const AUDIENCES = [
  { icon: Sparkles,   label: "Biofabricação" },
  { icon: PlayCircle, label: "Bioimpressão 3D" },
  { icon: Zap,        label: "Engenharia tecidual" },
  { icon: Wrench,     label: "Biomateriais" },
  { icon: Award,      label: "Odontologia" },
  { icon: Flag,       label: "Medicina regenerativa" },
  { icon: Users,      label: "Cosméticos" },
  { icon: Building2,  label: "Farmacêutica" },
  { icon: GraduationCap, label: "Universidades" },
  { icon: Save,       label: "P&D empresarial" },
]

// ─── FAQ ────────────────────────────────────────────────────────
const FAQ = [
  {
    q: "Preciso ter experiência prévia em biofabricação?",
    a: "Não. O programa começa do zero (Módulo 1: Introdução) e avança até projeto final. Alunos iniciantes e pesquisadores experientes acompanham no seu ritmo — o acesso é de 12 meses e você pode voltar nos módulos quantas vezes quiser.",
  },
  {
    q: "Os 12 módulos estão disponíveis desde o 1º dia?",
    a: "Sim. **Você tem acesso completo aos 12 módulos** assim que a matrícula é confirmada, sem liberação progressiva. Assista na ordem recomendada ou pule direto para o módulo que mais precisa — a estrutura é feita para quem quer aprender e aplicar no seu ritmo.",
  },
  {
    q: "As aulas são ao vivo ou gravadas?",
    a: "O conteúdo dos 12 módulos é **100% gravado** (você assiste no seu ritmo dentro dos 12 meses de acesso). Além disso, existem **3 encontros online ao vivo** com a Dra. Kamila Leichtweis e o time Quantis — você vê as datas confirmadas no seu dashboard assim que entra na plataforma.",
  },
  {
    q: "Como funciona a integração com a plataforma BIA?",
    a: "A plataforma de IA BIA está **incluída por 12 meses, com 300 créditos por mês**. Dentro de cada aula, um botão abre a ferramenta correspondente da BIA (Formulador Pro para biotintas, Bioimpressão 3D para fatiar modelos, Organoid Builder para design 3D, etc). Tudo o que você criar fica salvo no seu Notebook com versionamento automático V1/V2/V3 — totalmente rastreável para publicação acadêmica. A BIA pode ser usada em **português e inglês**; a versão em espanhol está em estudo. As aulas são ministradas em português.",
  },
  {
    q: "Existem práticas presenciais?",
    a: "Práticas presenciais são oferecidas apenas para cursos corporativos, institucionais ou grupos fechados (fale com o time comercial pelo WhatsApp). Para o curso online individual, não há prática presencial — mas você aplica TUDO na plataforma BIA, que é a mesma ferramenta usada por laboratórios parceiros da Quantis.",
  },
  {
    q: "Recebo certificado?",
    a: "Sim — ao concluir 100% das aulas e entregar o Projeto Final, você recebe o **certificado final de conclusão da BIA Academy** em PDF, com código único de verificação pública. Durante o percurso, o painel mostra seu progresso por módulo.",
  },
  {
    q: "O que acontece depois dos 12 meses?",
    a: "Você continua tendo acesso ao Notebook com todos os seus protocolos e formulações (permanente). O acesso a novas atualizações do Academy e à BIA precisa ser renovado — entre em contato com o time comercial via WhatsApp quando se aproximar do fim.",
  },
  {
    q: "Quais são as formas de pagamento?",
    a: "R$ 2.375,00 à vista via Pix ou boleto, OU **até 12x de R$ 197,92 no cartão de crédito** (sem juros). Pagamento processado com segurança pela Asaas. A liberação do acesso à plataforma acontece em até 24 horas úteis após confirmação.",
  },
  {
    q: "E se eu não gostar do curso?",
    a: "Oferecemos **7 dias de garantia incondicional**. Se nos primeiros 7 dias você sentir que o curso não é para você, basta nos avisar por e-mail que devolvemos 100% do valor pago, sem perguntas. Depois dos 7 dias, o acesso segue válido pelos 12 meses contratados.",
  },
]

// ─── Componente ──────────────────────────────────────────────────

export default function AcademyLandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  useEffect(() => {
    trackEvent("landing_viewed")
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f7f6fb] via-[#f3f1fa] to-[#eef0f4] text-[#241f33]">
      {/* ── Nav ─────────────────────────────────────────────── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 border-b border-violet-900/10 bg-[#f7f6fb]/90 backdrop-blur-xl"
        data-testid="academy-nav"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link href="/academy" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-700 to-[#2c6e7f] flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight leading-tight block text-[#241f33]">
                BIA <span className="text-violet-700">Academy</span>
              </span>
              <span className="hidden sm:block text-[9px] text-violet-700/60 tracking-widest uppercase leading-tight">
                Quantis Biotechnology · Formação científica
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-7 text-sm text-[#5b5468]">
            <a href="#programa"   className="hover:text-violet-800 transition-colors">Programa</a>
            <a href="#como-funciona" className="hover:text-violet-800 transition-colors">Como funciona?</a>
            <a href="#modulos"    className="hover:text-violet-800 transition-colors">Módulos</a>
            <a href="#publico"    className="hover:text-violet-800 transition-colors">Para quem é</a>
            <a href="#investimento" className="hover:text-violet-800 transition-colors">Investimento</a>
            <a href="#faq"        className="hover:text-violet-800 transition-colors">FAQ</a>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* R13.10.2 fix: "Já sou aluno" DEVE aparecer também no mobile
                (bug reportado pela Janaina — só aparecia com sm:block). */}
            <Link
              href="/auth/login?callbackUrl=/academy/dashboard"
              onClick={() => trackEvent("cta_login_clicked")}
              className="text-xs sm:text-sm text-violet-800 hover:text-violet-950 transition-colors px-2.5 sm:px-3 py-2 rounded-lg border border-violet-700/25 sm:border-transparent hover:border-violet-700/40 whitespace-nowrap"
              data-testid="academy-cta-login"
            >
              Já sou aluno
            </Link>
            <a
              href={academyCheckoutLink(ASAAS_LINK)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("cta_asaas_clicked", { location: "nav" })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-700 to-[#2c6e7f] hover:from-violet-600 hover:to-[#366f80] text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 shadow-md shadow-violet-900/10 whitespace-nowrap"
              data-testid="academy-cta-asaas-nav"
            >
              Inscreva-se
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="relative pt-28 sm:pt-36 pb-16 sm:pb-24 px-4 sm:px-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-1/4 w-[32rem] h-[32rem] bg-violet-300/25 rounded-full blur-3xl" />
          <div className="absolute top-32 right-1/5 w-[28rem] h-[28rem] bg-[#2c6e7f]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[36rem] h-64 bg-gradient-to-t from-white/60 to-transparent blur-2xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          {isBlackFridayActive() ? (
            <a href="#investimento" data-testid="academy-bf-hero-chip" className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-gradient-to-r from-amber-400/15 to-orange-500/15 px-3.5 py-1.5 mb-6 text-xs text-amber-800 hover:border-amber-400 transition-colors">
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              <span className="font-bold uppercase tracking-wider text-amber-700">Black Friday</span>
              <span>curso + plataforma BIA por <strong className="text-amber-900">{brl(BF_ACADEMY.monthly)}/mês</strong> · anual <strong className="text-amber-900">{bfAcademyPercent()}% OFF</strong></span>
              <ArrowRight className="w-3 h-3" />
            </a>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#2c6e7f]/30 bg-[#2c6e7f]/[0.07] px-3 py-1.5 mb-6 text-xs text-[#1f5361] font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2c6e7f]" />
              Turma aberta · Todos os 12 módulos disponíveis desde o 1º dia
            </div>
          )}

          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-violet-700/70 mb-4">
            Vertical científica de formação · Quantis Biotechnology
          </p>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight text-[#201a30]">
            Saia da teoria e{" "}
            <span className="bg-gradient-to-r from-violet-700 to-[#2c6e7f] bg-clip-text text-transparent">
              desenvolva projetos de biofabricação
            </span>{" "}
            com rigor científico.
          </h1>

          <p className="text-base sm:text-xl text-[#4b4458] max-w-2xl mx-auto mb-3 leading-relaxed">
            A única formação em biofabricação onde a <strong className="text-[#241f33]">plataforma de IA científica</strong> abre junto com a aula.
            Formule biotintas, fatie modelos 3D e gere protocolos de bancada rastreáveis, do primeiro módulo ao projeto final.
          </p>

          <p className="text-sm sm:text-base text-[#6a6276] max-w-xl mx-auto mb-10">
            <strong className="text-[#241f33]">12 módulos</strong> · <strong className="text-[#241f33]">12 meses de acesso</strong> ·
            {" "}<strong className="text-[#241f33]">3 encontros ao vivo</strong> · <strong className="text-[#241f33]">certificado reconhecido</strong>
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-stretch max-w-xl mx-auto">
            <a
              href={academyCheckoutLink(ASAAS_LINK)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("cta_asaas_clicked", { location: "hero" })}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-[#2c6e7f] hover:from-violet-600 hover:to-[#366f80] text-white text-base font-semibold px-6 py-4 shadow-xl shadow-violet-900/15"
              data-testid="academy-cta-asaas-hero"
            >
              Garantir minha vaga
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("cta_whatsapp_clicked", { location: "hero" })}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-violet-50 border border-violet-900/15 text-[#241f33] text-base font-semibold px-6 py-4 shadow-sm"
              data-testid="academy-cta-whatsapp-hero"
            >
              <MessageCircle className="w-4 h-4" />
              Falar sobre curso corporativo
            </a>
          </div>

          <p className="text-xs text-[#847c92] mt-4">
            Pagamento à vista ou em até 12x sem juros · acesso liberado em 24h · certificado ao concluir
          </p>

          {/* Mini-prova social / destaques */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-[#5b5468]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2c6e7f]" />
              Curadoria científica <strong className="text-[#241f33]">Quantis Biotechnology</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2c6e7f]" />
              <strong className="text-[#241f33]">65+ artigos</strong> curados e citáveis
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2c6e7f]" />
              Projeto final <strong className="text-[#241f33]">rastreável e versionado</strong>
            </span>
          </div>
        </div>
      </section>

      {/* ── Programa oficial ─────────────────────────────────── */}
      <section
        id="programa"
        className="py-16 sm:py-20 px-4 sm:px-6 bg-gradient-to-b from-violet-100/40 to-transparent"
        data-testid="academy-section-programa"
      >
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-[#201a30]">O que está incluído na sua matrícula</h2>
            <p className="text-sm sm:text-base text-[#6a6276] max-w-2xl mx-auto">
              Um pacote completo. Sem letras miúdas. Tudo o que a Quantis entrega para você sair do curso aplicando.
            </p>
          </div>

          <div className="rounded-2xl border border-violet-900/10 bg-white/70 shadow-sm p-6 sm:p-8">
            <ul className="space-y-3">
              {[
                "12 módulos completos de conteúdo técnico (aulas gravadas, assista no seu ritmo)",
                "12 meses de acesso completo à plataforma — mesmo depois do fim do curso",
                "3 encontros online ao vivo com a Dra. Kamila Leichtweis e o time científico Quantis",
                "Plataforma de IA BIA incluída por 12 meses (300 créditos/mês) — a mesma IA científica usada por laboratórios parceiros",
                "Biblioteca com 65+ artigos, 20 patentes e 15 protocolos curados pela nossa equipe",
                "Meu Projeto de Biofabricação — seu protocolo próprio, versionado automaticamente e exportável em PDF/DOCX",
                "Certificado final de conclusão com código único de verificação pública",
                "White papers institucionais da Quantis (QMatrix, biotintas, etc) incluídos como material de apoio",
                "Práticas presenciais disponíveis apenas para cursos corporativos, institucionais ou grupos fechados",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-[#352f42]">
                  <CheckCircle2 className="w-5 h-5 text-[#2c6e7f] flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Como funciona? ───────────────────────────────────── */}
      <section
        id="como-funciona"
        className="py-16 sm:py-20 px-4 sm:px-6"
        data-testid="academy-section-como-funciona"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-[#201a30]">Como funciona?</h2>
            <p className="text-sm sm:text-base text-[#6a6276] max-w-2xl mx-auto">
              Aprender + aplicar no mesmo ambiente. Sem sair da BIA.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            {[
              {
                n: 1, icon: PlayCircle,
                title: "Assista à aula",
                desc: "Vídeos com resumo, objetivos claros e material complementar (PDFs, artigos, protocolos).",
              },
              {
                n: 2, icon: Wrench,
                title: "Abra a ferramenta na BIA",
                desc: "Cada aula tem 1 botão que abre a ferramenta certa: Formulador, Bioimpressão, Organoid Builder…",
              },
              {
                n: 3, icon: Save,
                title: "Salve no seu Notebook",
                desc: "Tudo o que você criar fica salvo com versionamento automático (V1/V2/V3) e é exportável em PDF/DOCX.",
              },
            ].map((step) => (
              <div
                key={step.n}
                className="rounded-2xl border border-violet-900/10 bg-white/70 p-5 sm:p-6 hover:bg-white transition-colors shadow-sm"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-200 to-[#2c6e7f]/15 border border-violet-900/10 flex items-center justify-center">
                    <step.icon className="w-5 h-5 text-violet-700" />
                  </div>
                  <span className="text-xs font-mono text-violet-700/80">Passo {step.n}</span>
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-[#241f33] mb-1.5">{step.title}</h3>
                <p className="text-sm text-[#6a6276] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Módulos ─────────────────────────────────────────── */}
      {/* R52 · Ementa expandida em 4 blocos (Fundamentos → Engenharia →
          Sistemas biológicos → Translação), usando MODULE_PHASES para
          agrupar o array MODULES enriquecido (competencies + biaTool). */}
      <section
        id="modulos"
        className="py-16 sm:py-20 px-4 sm:px-6 bg-white/50"
        data-testid="academy-section-modulos"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#2c6e7f]/30 bg-[#2c6e7f]/[0.08] px-3 py-1.5 mb-4 text-xs text-[#1f5361] font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Todos os módulos liberados no 1º dia
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-[#201a30]">12 módulos · 1 jornada completa</h2>
            <p className="text-sm sm:text-base text-[#6a6276] max-w-2xl mx-auto">
              Do fundamento ao projeto final, organizados em 4 blocos. Assista no seu ritmo, revise quando quiser — o acesso é seu por 12 meses.
            </p>
          </div>

          <div className="space-y-10">
            {MODULE_PHASES.map((phase) => {
              const [start, end] = phase.range
              const phaseModules = MODULES.filter((m) => m.n >= start && m.n <= end)
              return (
                <div key={phase.phase}>
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-4 border-b border-violet-900/10 pb-2">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-violet-700">
                      {phase.phaseLabel}
                    </h3>
                    <p className="text-xs text-[#847c92]">{phase.description}</p>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    {phaseModules.map((m) => (
                      <button
                        key={m.n}
                        onClick={() =>
                          trackEvent("module_preview_clicked", { moduleNumber: m.n, available: m.available })
                        }
                        className={cn(
                          "text-left rounded-xl border p-4 transition-all bg-white",
                          m.available
                            ? "border-violet-700/20 hover:border-violet-700/40 hover:shadow-md"
                            : "border-violet-900/10 hover:bg-violet-50",
                        )}
                        data-testid={`academy-module-card-${m.n}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-mono text-[#9a93a6]">Módulo {m.n}</span>
                          {m.available ? (
                            <span className="text-[10px] font-medium text-violet-700 bg-violet-100 px-1.5 py-0.5 rounded">
                              Disponível
                            </span>
                          ) : (
                            <span className="text-[10px] text-[#9a93a6]">Em breve</span>
                          )}
                        </div>
                        <h3 className="text-sm font-semibold text-[#241f33] mb-1 leading-tight">{m.title}</h3>
                        <p className="text-xs text-[#6a6276] leading-snug mb-2">{m.description}</p>
                        <p className="text-[11px] text-[#352f42] leading-snug mb-2">
                          <strong className="text-violet-700">Competência:</strong> {m.competencies}
                        </p>
                        <p className="text-[10px] inline-flex items-center gap-1 text-[#1f5361] bg-[#2c6e7f]/10 rounded px-1.5 py-0.5">
                          <Wrench className="w-3 h-3" /> {m.biaTool}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Brinde: White Paper QMatrix (open access) ───────── */}
      {FEATURED_BRINDE && (
          <section
            id="brinde"
            className="py-16 sm:py-20 px-4 sm:px-6"
            data-testid="academy-section-brinde"
          >
            <div className="max-w-5xl mx-auto">
              <div className="rounded-2xl border border-[#2c6e7f]/25 bg-gradient-to-br from-[#2c6e7f]/[0.06] via-violet-100/40 to-white p-6 sm:p-10 shadow-sm">
                <div className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-start">
                  {/* Badge + ícone */}
                  <div className="shrink-0">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#2c6e7f]/10 border border-[#2c6e7f]/30 text-[#1f5361] text-xs font-semibold mb-4">
                      <Gift className="w-3.5 h-3.5" />
                      BRINDE · Acesso aberto, sem cadastro
                    </div>
                    <div className="w-28 h-36 sm:w-32 sm:h-40 rounded-xl bg-gradient-to-br from-violet-200 to-[#2c6e7f]/20 border border-violet-900/10 flex items-center justify-center shadow-md">
                      <FileText className="w-14 h-14 text-violet-700/70" />
                    </div>
                  </div>

                  {/* Texto + CTA */}
                  <div className="flex-1 min-w-0">
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold leading-tight mb-2 text-[#201a30]">
                      {FEATURED_BRINDE.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#847c92] mb-4">
                      {FEATURED_BRINDE.authors.join(" · ")} · {FEATURED_BRINDE.year} · {FEATURED_BRINDE.pages} páginas · {FEATURED_BRINDE.sizeMb} MB
                    </p>
                    <p className="text-sm sm:text-base text-[#4b4458] leading-relaxed mb-5">
                      {FEATURED_BRINDE.abstract.slice(0, 420)}{FEATURED_BRINDE.abstract.length > 420 ? "…" : ""}
                    </p>

                    {/* Keywords */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      {FEATURED_BRINDE.keywords.slice(0, 6).map((kw) => (
                        <span
                          key={kw}
                          className="px-2.5 py-1 rounded-md bg-white border border-violet-900/10 text-xs text-[#5b5468]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>

                    {/* CTA download */}
                    <div className="flex flex-col sm:flex-row gap-3">
                      <BrindeDownloadGate
                        resourceId={FEATURED_BRINDE.id}
                        resourceTitle={FEATURED_BRINDE.title}
                        pdfUrl={FEATURED_BRINDE.pdfUrl}
                        pages={FEATURED_BRINDE.pages}
                        sizeMb={FEATURED_BRINDE.sizeMb}
                        buttonLabel="Baixar PDF gratuito"
                        testIdPrefix="academy-brinde"
                        onDownloaded={() =>
                          trackEvent("brinde_download_clicked", { id: FEATURED_BRINDE.id })
                        }
                      />
                      <Link
                        href={academyCheckoutLink(ASAAS_LINK)}
                        onClick={() => trackEvent("cta_asaas_clicked", { location: "brinde_section" })}
                        data-testid="academy-brinde-cta-asaas"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-violet-700/30 bg-violet-700/[0.06] hover:bg-violet-700/[0.12] text-violet-800 font-semibold text-sm transition-all"
                      >
                        <GraduationCap className="w-4 h-4" />
                        Quero me inscrever no curso completo
                      </Link>
                    </div>

                    <p className="mt-4 text-[11px] text-[#9a93a6] italic leading-relaxed">
                      Este white paper é um dos materiais que você estuda na biblioteca da Academy.
                      Material técnico produzido por {FEATURED_BRINDE.authors.join(" & ")}, publicado pela Quantis Biotechnology.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
      )}

      {/* ── Biblioteca: e-books exclusivos para alunos BIA Academy (R13.15.2) ── */}
      {/* R52 · Reorganizada como parte da "editorial library", usando as capas reais já existentes. */}
      {STUDENT_ONLY_EBOOKS.length > 0 && (
        <section
          id="ebooks"
          className="py-16 sm:py-20 px-4 sm:px-6 bg-gradient-to-b from-transparent via-violet-100/30 to-transparent"
          data-testid="academy-section-ebooks"
        >
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-violet-700/70 mb-3">Biblioteca Academy</p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-500/30 text-amber-800 text-xs font-semibold mb-4">
                <Award className="w-3.5 h-3.5" /> Brindes exclusivos da matrícula
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-[#201a30]">
                E-books técnicos — exclusivos para alunos
              </h2>
              <p className="text-sm sm:text-base text-[#6a6276] max-w-2xl mx-auto">
                Guias ricamente ilustrados por aplicação clínica, com conteúdo denso de 50+ páginas, imagens originais da Quantis e figuras reais da literatura CC-BY. <strong className="text-violet-700">Liberados automaticamente para quem se matricula na BIA Academy.</strong>
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {STUDENT_ONLY_EBOOKS.map((eb) => (
                <article
                  key={eb.id}
                  className="group relative rounded-2xl border border-violet-900/10 bg-white overflow-hidden hover:border-violet-700/30 hover:shadow-lg transition-all"
                  data-testid={`ebook-card-${eb.id}`}
                >
                  {eb.coverUrl && (
                    <div className="relative aspect-[3/4] overflow-hidden bg-violet-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={eb.coverUrl}
                        alt={`Capa — ${eb.title}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      {/* Badge "Exclusivo alunos" sobreposto */}
                      <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-400 text-[#241f33] text-xs font-bold uppercase tracking-wide shadow-lg">
                        <span>🔒</span> Exclusivo alunos
                      </div>
                    </div>
                  )}
                  <div className="p-6 sm:p-7">
                    <div className="flex items-center gap-2 mb-3 text-xs">
                      <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-500/30 text-amber-800 font-semibold uppercase tracking-wide">
                        E-book
                      </span>
                      <span className="text-[#9a93a6]">·</span>
                      <span className="text-violet-700">{eb.category}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold mb-1 leading-tight text-[#201a30]">
                      {eb.title}
                    </h3>
                    {eb.subtitle && (
                      <p className="text-sm text-[#847c92] italic mb-3">{eb.subtitle}</p>
                    )}
                    <p className="text-xs text-[#9a93a6] mb-4">
                      {eb.year} · {eb.pages} páginas · {eb.sizeMb} MB · PDF A4
                    </p>
                    {eb.audience && (
                      <div className="rounded-lg bg-violet-50 border border-violet-900/10 p-3 mb-4">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-violet-700 mb-1">
                          Para quem é
                        </div>
                        <p className="text-xs text-[#4b4458] leading-relaxed">
                          {eb.audience}
                        </p>
                      </div>
                    )}
                    <p className="text-sm text-[#4b4458] leading-relaxed mb-4">
                      {eb.abstract.slice(0, 280)}
                      {eb.abstract.length > 280 ? "…" : ""}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {eb.keywords.slice(0, 6).map((kw) => (
                        <span
                          key={kw}
                          className="px-2 py-0.5 rounded-md bg-violet-50 border border-violet-900/10 text-[10px] text-[#6a6276]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>

                    {/* ── Gate: 2 CTAs — matricular OU já sou aluno ── */}
                    <div
                      className="rounded-xl border border-amber-500/30 bg-gradient-to-br from-amber-400/10 to-violet-100/40 p-4 space-y-3"
                      data-testid={`ebook-gate-${eb.id}`}
                    >
                      <p className="text-sm text-amber-900/90 leading-snug">
                        <span className="font-semibold text-amber-800">
                          Este e-book é um brinde da matrícula.
                        </span>{" "}
                        Faça parte da BIA Academy e desbloqueie este e os próximos lançamentos.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Link
                          href={academyCheckoutLink(ASAAS_LINK)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackEvent("ebook_gate_enroll_clicked", { id: eb.id })
                          }
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-[#241f33] font-semibold text-sm transition-all shadow-md"
                          data-testid={`ebook-cta-enroll-${eb.id}`}
                        >
                          Matricular e desbloquear <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/login?callbackUrl=${encodeURIComponent(eb.pdfUrl)}&intent=download-ebook`}
                          onClick={() =>
                            trackEvent("ebook_gate_login_clicked", { id: eb.id })
                          }
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-violet-700/30 text-violet-800 hover:bg-violet-50 font-medium text-sm transition-colors"
                          data-testid={`ebook-cta-login-${eb.id}`}
                        >
                          Já sou aluno · Baixar
                        </Link>
                      </div>
                    </div>

                    <p className="text-[10px] text-[#9a93a6] mt-4 italic leading-relaxed">
                      {eb.citation}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <p className="text-xs text-[#9a93a6] text-center mt-8 italic">
              Mais e-books em produção · Próximos: Biofabricação em Odontologia, em Dermatologia, em Oncologia.
            </p>
          </div>
        </section>
      )}

      {/* ── R51 · E-books gratuitos: download liberado depois do formulário ── */}
      {FEATURED_EBOOKS.length > 0 && (
        <section
          id="ebooks-open"
          className="py-12 sm:py-16 px-4 sm:px-6"
          data-testid="academy-section-ebooks-open"
        >
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2c6e7f]/10 border border-[#2c6e7f]/30 text-[#1f5361] text-xs font-semibold mb-4">
                <Gift className="w-3.5 h-3.5" /> E-book gratuito
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-[#201a30]">Materiais gratuitos</h2>
              <p className="text-sm sm:text-base text-[#6a6276] max-w-2xl mx-auto">
                Preencha um formulário rápido e o download do PDF começa em seguida.
              </p>
            </div>

            <div className="space-y-6">
              {FEATURED_EBOOKS.map((eb) => (
                <article
                  key={eb.id}
                  className="overflow-hidden rounded-2xl border border-[#2c6e7f]/20 bg-white shadow-sm"
                  data-testid={`ebook-open-card-${eb.id}`}
                >
                  <div className="grid md:grid-cols-[280px_1fr]">
                    {eb.coverUrl && (
                      <div className="p-5 sm:p-6 md:pr-0 flex items-start justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={eb.coverUrl}
                          alt={`Capa — ${eb.title}`}
                          loading="lazy"
                          className="w-full max-w-[240px] h-auto rounded-xl shadow-2xl shadow-black/40"
                        />
                      </div>
                    )}
                    <div className="p-6 sm:p-8">
                      <div className="flex flex-wrap items-center gap-2 mb-3 text-xs">
                        <span className="px-2 py-0.5 rounded-full bg-[#2c6e7f]/10 border border-[#2c6e7f]/30 text-[#1f5361] font-semibold uppercase tracking-wide">
                          E-book
                        </span>
                        <span className="text-violet-700">{eb.category}</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold leading-tight mb-1 text-[#201a30]">{eb.title}</h3>
                      {eb.subtitle && <p className="text-sm text-[#847c92] italic mb-3">{eb.subtitle}</p>}
                      <p className="text-xs text-[#9a93a6] mb-4">
                        {eb.authors.join(" · ")} · {eb.pages} páginas · {eb.sizeMb} MB · PDF
                      </p>
                      <p className="text-sm text-[#4b4458] leading-relaxed mb-4">
                        {eb.abstract.slice(0, 330)}
                        {eb.abstract.length > 330 ? "…" : ""}
                      </p>
                      {eb.audience && (
                        <p className="text-xs text-[#6a6276] leading-relaxed mb-5">
                          <strong className="text-[#352f42]">Para quem é:</strong> {eb.audience}.
                        </p>
                      )}
                      <BrindeDownloadGate
                        resourceId={eb.id}
                        resourceTitle={eb.title}
                        pdfUrl={eb.pdfUrl}
                        pages={eb.pages}
                        sizeMb={eb.sizeMb}
                        buttonLabel="Baixar e-book gratuito"
                        testIdPrefix={`ebook-${eb.id}`}
                        requirePhone={eb.requiresPhone === true}
                        onDownloaded={() =>
                          trackEvent("ebook_download_clicked", { id: eb.id })
                        }
                      />
                      <p className="text-[11px] text-[#9a93a6] mt-3">
                        {eb.requiresPhone
                          ? "Para liberar o download, informe nome, celular, e-mail e empresa."
                          : "Para liberar o download, informe nome, e-mail e instituição."}{" "}
                        Alunos da BIA Academy encontram este e-book na Biblioteca.
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── R50/R52 · Formações especializadas (Beyond Collagen) ──────
          Movido para fora do fluxo principal da Academy, conforme pedido:
          própria seção, entre a biblioteca e "Para quem é?". ── */}
      {PRESENTIAL_COURSES.length > 0 && (
        <section
          className="py-16 sm:py-20 px-4 sm:px-6 bg-gradient-to-b from-violet-100/40 via-white to-transparent"
          data-testid="academy-section-formacoes-especializadas"
        >
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-violet-700/70 mb-3">
                Fora do fluxo online · turmas presenciais
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-[#201a30]">Formações especializadas</h2>
              <p className="text-sm sm:text-base text-[#6a6276] max-w-2xl mx-auto">
                Cursos presenciais e in-company com inscrição e pagamento próprios, vendidos à parte da BIA Academy online.
              </p>
            </div>

            {PRESENTIAL_COURSES.map((course) => (
              <section
                key={course.id}
                id={course.id}
                className="pb-4"
                data-testid={`academy-section-course-${course.id}`}
              >
                <article className="overflow-hidden rounded-3xl border border-violet-900/10 bg-white shadow-lg shadow-violet-900/5">
                  <div className="grid lg:grid-cols-2">
                    <a
                      href={course.enrollUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("course_enroll_clicked", { course: course.id, location: "image" })}
                      className="flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-violet-50/50"
                      data-testid={`academy-course-image-link-${course.id}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={course.imageUrl}
                        alt={course.imageAlt}
                        width={1024}
                        height={1024}
                        loading="lazy"
                        className="w-full h-auto rounded-2xl shadow-xl"
                        data-testid={`academy-course-image-${course.id}`}
                      />
                    </a>

                    <div className="p-6 sm:p-10 flex flex-col justify-center">
                      <div className="inline-flex items-center gap-2 self-start rounded-full border border-violet-700/30 bg-violet-700/[0.07] px-3 py-1.5 mb-4 text-xs font-semibold text-violet-800">
                        <Sparkles className="w-3.5 h-3.5" />
                        Novo curso presencial · {course.format}
                      </div>

                      <h2 className="text-3xl sm:text-4xl font-bold leading-tight text-[#201a30]">{course.title}</h2>
                      <p className="text-base sm:text-lg text-violet-700 mt-1 mb-5">{course.subtitle}</p>

                      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-x-6 gap-y-2 mb-5 text-sm text-[#352f42]">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays className="w-4 h-4 text-violet-600" />
                          <strong className="font-semibold">{course.dates}</strong>
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-violet-600" />
                          <strong className="font-semibold">{course.location}</strong>
                        </span>
                      </div>

                      <p className="text-sm sm:text-base text-[#4b4458] leading-relaxed mb-5">{course.summary}</p>

                      <ul className="space-y-2 mb-5">
                        {course.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2.5 text-sm text-[#352f42]">
                            <CheckCircle2 className="w-4 h-4 text-[#2c6e7f] flex-shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="rounded-xl border border-amber-500/30 bg-amber-400/[0.08] p-3.5 mb-5 flex items-start gap-2.5">
                        <Gift className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-amber-900/90 leading-snug">
                          <strong className="text-amber-800">Brindes:</strong> {course.gifts}.
                        </p>
                      </div>

                      <p className="flex items-start gap-2.5 text-xs sm:text-sm text-[#6a6276] mb-6">
                        <GraduationCap className="w-4 h-4 text-violet-600 flex-shrink-0 mt-0.5" />
                        <span>
                          Coordenação científica: <strong className="text-[#241f33]">{course.coordinator.name}</strong>
                          <br />
                          {course.coordinator.role}
                        </span>
                      </p>

                      <a
                        href={course.enrollUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent("course_enroll_clicked", { course: course.id, location: "button" })}
                        className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-gradient-to-r from-violet-700 to-[#2c6e7f] hover:from-violet-600 hover:to-[#366f80] text-white text-base font-semibold px-6 py-3.5 shadow-xl shadow-violet-900/15"
                        data-testid={`academy-course-cta-${course.id}`}
                      >
                        Inscrever-se no {course.title}
                        <ArrowRight className="w-4 h-4" />
                      </a>
                      <p className="text-xs text-[#9a93a6] mt-3">
                        Inscrição e pagamento pelo Asaas, em página separada. Este curso é vendido à parte da BIA Academy online.
                      </p>
                      {course.ebook && (
                        <a
                          href={course.ebook.href}
                          onClick={() => trackEvent("course_ebook_clicked", { course: course.id })}
                          className="mt-5 inline-flex items-center gap-2 self-start rounded-xl border border-[#2c6e7f]/40 bg-[#2c6e7f]/[0.08] hover:bg-[#2c6e7f]/[0.15] text-[#1f5361] text-sm font-semibold px-4 py-2.5"
                          data-testid={`academy-course-ebook-link-${course.id}`}
                        >
                          <FileText className="w-4 h-4" />
                          {course.ebook.label}
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </section>
            ))}
          </div>
        </section>
      )}

      {/* ── Para quem é? ────────────────────────────────────── */}
      {/* R52 · Expandida com PERSONAS dedicadas (professores, pós-doc, P&D)
          além dos chips de área de atuação já existentes (AUDIENCES). */}
      <section
        id="publico"
        className="py-16 sm:py-20 px-4 sm:px-6"
        data-testid="academy-section-publico"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-[#201a30]">Para quem é?</h2>
            <p className="text-sm sm:text-base text-[#6a6276] max-w-2xl mx-auto">
              Profissionais e pesquisadores das áreas de:
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-12">
            {AUDIENCES.map((a) => (
              <div
                key={a.label}
                className="rounded-xl border border-violet-900/10 bg-white/70 p-4 text-center"
              >
                <a.icon className="w-6 h-6 text-violet-700 mx-auto mb-2" />
                <span className="text-xs sm:text-sm text-[#352f42]">{a.label}</span>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            {PERSONAS.map((p) => (
              <div
                key={p.title}
                className="rounded-2xl border border-violet-900/10 bg-white p-6 shadow-sm"
                data-testid={`academy-persona-${p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-200 to-[#2c6e7f]/15 border border-violet-900/10 flex items-center justify-center mb-3">
                  <p.icon className="w-5 h-5 text-violet-700" />
                </div>
                <h3 className="text-base font-semibold text-[#241f33] mb-2">{p.title}</h3>
                <p className="text-sm text-[#6a6276] leading-relaxed">{p.text}</p>
              </div>
            ))}
          </div>

          <p className="text-xs text-[#9a93a6] text-center mt-8">
            Do iniciante ao pesquisador experiente — o acesso é individual e o ritmo é seu.
          </p>
        </div>
      </section>

      {/* ── BIA Academy for Universities & Research Centers ──── */}
      {/* R52 · Nova seção institucional com CTA de proposta via WhatsApp,
          reaproveitando o canal comercial já existente (WHATSAPP_LINK). */}
      <section
        className="py-16 sm:py-20 px-4 sm:px-6 bg-gradient-to-br from-violet-900 via-[#352a57] to-[#1f3a42]"
        data-testid="academy-section-universities"
      >
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-[1.3fr_1fr] gap-8 items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-violet-200/80 mb-3">
                Parcerias institucionais
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-white">
                BIA Academy for Universities &amp; Research Centers
              </h2>
              <p className="text-sm sm:text-base text-violet-100/90 leading-relaxed mb-5">
                Leve a trilha de biofabricação da BIA Academy e a plataforma de IA científica da Quantis
                para a sua instituição — disciplinas de graduação e pós-graduação, grupos de pesquisa e
                núcleos de inovação. Propomos um modelo de parceria sob medida: licenciamento por turma,
                acesso multiusuário à plataforma BIA e suporte científico direto da equipe Quantis.
              </p>
              <ul className="space-y-2 mb-6 text-sm text-violet-50/90">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 flex-shrink-0 mt-0.5" />
                  <span>Licenciamento por turma ou departamento, com acesso multiusuário à plataforma BIA</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 flex-shrink-0 mt-0.5" />
                  <span>Trilha curricular adaptável à disciplina ou linha de pesquisa da instituição</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 flex-shrink-0 mt-0.5" />
                  <span>Suporte científico direto do time Quantis Biotechnology</span>
                </li>
              </ul>
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("cta_whatsapp_clicked", { location: "universities_section" })}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-violet-50 text-[#241f33] text-base font-semibold px-6 py-3.5 shadow-xl"
                data-testid="academy-cta-whatsapp-universities"
              >
                <MessageCircle className="w-4 h-4" />
                Solicitar proposta para minha instituição
              </a>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs font-medium text-violet-100 uppercase tracking-wide">
                  Para quem é esta parceria
                </span>
              </div>
              <ul className="space-y-3 text-sm text-violet-50/90">
                <li className="flex items-start gap-2.5"><GraduationCap className="w-4 h-4 text-violet-200 flex-shrink-0 mt-0.5" /><span>Universidades e centros de pesquisa em ciências biológicas e da saúde</span></li>
                <li className="flex items-start gap-2.5"><Users className="w-4 h-4 text-violet-200 flex-shrink-0 mt-0.5" /><span>Programas de pós-graduação e grupos de pesquisa em biomateriais e engenharia tecidual</span></li>
                <li className="flex items-start gap-2.5"><Building2 className="w-4 h-4 text-violet-200 flex-shrink-0 mt-0.5" /><span>Núcleos de inovação e laboratórios multiusuário</span></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Investimento ────────────────────────────────────── */}
      <section
        id="investimento"
        className="py-16 sm:py-20 px-4 sm:px-6 bg-white/60"
        data-testid="academy-section-investimento"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-[#201a30]">Investimento</h2>
            <p className="text-sm sm:text-base text-[#6a6276] max-w-2xl mx-auto">
              {isBlackFridayActive() ? "Nesta Black Friday o curso vem com a plataforma BIA inteira. Depois, voltam a ser vendidos separados." : "Duas modalidades. Escolha a que faz sentido para você."}
            </p>
          </div>

          {isBlackFridayActive() && <div className="mb-6"><AcademyBlackFridayPricing /></div>}

          <div className={cn("grid md:grid-cols-2 gap-4 sm:gap-6", isBlackFridayActive() && "opacity-80")}>
            {/* Card Online */}
            <div className="rounded-2xl border border-violet-700/25 bg-white p-6 sm:p-8 flex flex-col shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-violet-100 border border-violet-700/20 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-violet-700" />
                </div>
                <span className="text-xs font-medium text-violet-700 uppercase tracking-wide">
                  Curso online individual
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#201a30] mb-1">BIA Academy · Online</h3>
              <p className="text-xs text-[#9a93a6] mb-4">{isBlackFridayActive() ? "Preço normal fora da Black Friday · pagamento único, 12 meses" : "Com plataforma BIA integrada"}</p>

              {/* Bloco de preço destacado */}
              <div
                data-testid="academy-price-block"
                className="rounded-xl bg-violet-50 border border-violet-700/15 px-4 py-3 mb-5"
              >
                {isPromoActive() && (
                  <div className="flex items-center gap-2 mb-2" data-testid="academy-promo-badge">
                    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-700 to-[#2c6e7f] text-white text-[10px] font-bold uppercase tracking-wide px-2.5 py-1">
                      <Sparkles className="w-3 h-3" /> {PROMO_DISCOUNT_PCT}% OFF
                    </span>
                    <span className="text-[11px] text-[#847c92]">até {PROMO_ENDS_LABEL}</span>
                  </div>
                )}
                <div className="flex items-baseline gap-2 flex-wrap">
                  {isPromoActive() && (
                    <span className="text-base text-[#9a93a6] line-through decoration-[#9a93a6]/70">
                      {PRICE_BRL_FORMATTED}
                    </span>
                  )}
                  <span className="text-3xl sm:text-4xl font-bold text-[#201a30] tracking-tight">
                    {isPromoActive() ? PROMO_PRICE_BRL_FORMATTED : PRICE_BRL_FORMATTED}
                  </span>
                  <span className="text-xs text-[#847c92]">à vista</span>
                </div>
                <p className="text-[11px] text-[#847c92] mt-1">
                  ou até <span className="font-semibold text-violet-700">{PRICE_INSTALLMENTS}x de {isPromoActive() ? PROMO_PRICE_PER_INSTALLMENT : PRICE_PER_INSTALLMENT}</span> no cartão
                </p>
              </div>

              <ul className="space-y-2 mb-6 text-sm text-[#352f42]">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#2c6e7f] flex-shrink-0" /><span><strong className="text-[#241f33]">Todos os 12 módulos</strong> liberados no 1º dia</span></li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#2c6e7f] flex-shrink-0" /><span><strong className="text-[#241f33]">12 meses</strong> de acesso completo</span></li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#2c6e7f] flex-shrink-0" /><span>3 encontros ao vivo com a Dra. Kamila</span></li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#2c6e7f] flex-shrink-0" /><span>Plataforma BIA integrada (12 meses · 300 créditos/mês)</span></li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#2c6e7f] flex-shrink-0" /><span>Biblioteca com 65+ artigos e white papers</span></li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#2c6e7f] flex-shrink-0" /><span>Certificado final de conclusão verificável</span></li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#2c6e7f] flex-shrink-0" /><span><strong className="text-[#241f33]">7 dias de garantia</strong> incondicional</span></li>
              </ul>
              <a
                href={academyCheckoutLink(ASAAS_LINK)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("cta_asaas_clicked", { location: "pricing" })}
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-[#2c6e7f] hover:from-violet-600 hover:to-[#366f80] text-white text-base font-semibold px-6 py-3.5 shadow-lg shadow-violet-900/15"
                data-testid="academy-cta-asaas-pricing"
              >
                Inscreva-se agora
                <ArrowRight className="w-4 h-4" />
              </a>
              <p className="text-[11px] text-[#9a93a6] mt-3 text-center">
                Pagamento seguro via Asaas · Boleto, Pix ou cartão
              </p>
            </div>

            {/* Card Corporativo */}
            <div className="rounded-2xl border border-violet-900/10 bg-white/70 p-6 sm:p-8 flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#2c6e7f]/15 border border-[#2c6e7f]/30 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-[#1f5361]" />
                </div>
                <span className="text-xs font-medium text-[#1f5361] uppercase tracking-wide">
                  Corporativo / institucional
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#201a30] mb-3">
                Turma fechada / in-company
              </h3>
              <ul className="space-y-2 mb-6 text-sm text-[#352f42]">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#2c6e7f] flex-shrink-0" />Formação in-company</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#2c6e7f] flex-shrink-0" />Turma no laboratório Quantis</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#2c6e7f] flex-shrink-0" />Práticas presenciais incluídas</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#2c6e7f] flex-shrink-0" />Parceria com universidade / centro</li>
              </ul>
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("cta_whatsapp_clicked", { location: "pricing" })}
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#2c6e7f] hover:bg-[#245d6c] text-white text-base font-semibold px-6 py-3.5"
                data-testid="academy-cta-whatsapp-pricing"
              >
                <MessageCircle className="w-4 h-4" />
                Falar com o time comercial
              </a>
              <p className="text-[11px] text-[#9a93a6] mt-3 text-center">
                Resposta pelo WhatsApp em até 1 dia útil
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────── */}
      <section
        id="faq"
        className="py-16 sm:py-20 px-4 sm:px-6"
        data-testid="academy-section-faq"
      >
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-[#201a30]">Perguntas frequentes</h2>
          </div>

          <div className="space-y-2">
            {FAQ.map((item, i) => {
              const isOpen = openFaq === i
              return (
                <div
                  key={i}
                  className="rounded-xl border border-violet-900/10 bg-white overflow-hidden"
                >
                  <button
                    onClick={() => {
                      const next = isOpen ? null : i
                      setOpenFaq(next)
                      if (next !== null) trackEvent("faq_expanded", { question: item.q })
                    }}
                    className="w-full flex items-center justify-between text-left px-4 sm:px-5 py-3.5 hover:bg-violet-50/60 transition-colors"
                    data-testid={`academy-faq-toggle-${i}`}
                  >
                    <span className="text-sm sm:text-base font-medium text-[#241f33] pr-3">
                      {item.q}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#847c92] flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#847c92] flex-shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-4 text-sm text-[#4b4458] leading-relaxed border-t border-violet-900/10 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── CTA final ───────────────────────────────────────── */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[#201a30]">
            Pronto para sair da teoria e <span className="bg-gradient-to-r from-violet-700 to-[#2c6e7f] bg-clip-text text-transparent">colocar a mão na massa</span>?
          </h2>
          <p className="text-sm sm:text-base text-[#4b4458] mb-6 leading-relaxed">
            Inscreva-se agora e, em até 24h, você já estará dentro da plataforma com
            os <strong className="text-[#241f33]">12 módulos liberados</strong>, a BIA pronta para formular
            sua primeira biotinta e o calendário dos encontros ao vivo com a Dra. Kamila.
          </p>

          {/* CTAs — inscrição + login lado-a-lado (R13.10.2: adicionado login também aqui). */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={academyCheckoutLink(ASAAS_LINK)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("cta_asaas_clicked", { location: "footer_cta" })}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-[#2c6e7f] hover:from-violet-600 hover:to-[#366f80] text-white text-base font-semibold px-8 py-4 shadow-xl shadow-violet-900/15 w-full sm:w-auto"
              data-testid="academy-cta-asaas-footer"
            >
              Inscreva-se no curso online
              <ExternalLink className="w-4 h-4" />
            </a>
            <Link
              href="/auth/login?callbackUrl=/academy/dashboard"
              onClick={() => trackEvent("cta_login_clicked", { location: "footer_cta" })}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-700/30 hover:border-violet-700/50 hover:bg-violet-50 text-violet-800 hover:text-violet-950 text-base font-semibold px-8 py-4 w-full sm:w-auto"
              data-testid="academy-cta-login-footer"
            >
              Já sou aluno · Entrar
            </Link>
          </div>

          <p className="text-[11px] text-[#9a93a6] mt-4">
            Já pagou pelo Asaas? Faça login com o email que usou na inscrição.
          </p>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="border-t border-violet-900/10 py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-[#9a93a6]">
            © 2026 Quantis Biotechnology · BIA Academy
          </div>
          <div className="flex items-center gap-4 text-xs text-[#9a93a6]">
            <Link href="/privacy" className="hover:text-violet-800">Privacidade</Link>
            <Link href="/terms" className="hover:text-violet-800">Termos</Link>
            <Link href="/" className="hover:text-violet-800">BIA (plataforma)</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
