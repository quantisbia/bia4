/**
 * BIA · Campanha "Conheça a BIA Academy" · dez/2026
 *
 * Público: TODOS os usuários com cadastro na plataforma BIA que AINDA NÃO
 * são alunos matriculados da Academy (exclui equipe interna @quantis.bio,
 * contas de teste/QA, duplicatas internas e quem já tem AcademyEnrollment).
 * Base construída diretamente do banco (Prisma) em
 * marketing/campanha-boasvindas-plataforma-2026-12/base-cadastros.csv.
 *
 * Conteúdo do e-mail:
 *   · Ex-alunos da plataforma antiga têm acesso já migrado/liberado na nova BIA Academy
 *   · Conteúdo da BIA Academy (12 módulos + plataforma BIA integrada)
 *   · 35% de desconto para alunos de graduação/pós-graduação (mediante comprovante de matrícula)
 *     → link de matrícula: https://www.asaas.com/000/c/rdbbdgamxurhtcri
 *   · Programa de indicação: chaveiros colecionáveis 3D da Quantis (osso, dente, vaso sanguíneo, orelha)
 *     — o novo aluno precisa avisar que foi indicação
 *
 * Envio individualizado via Resend (um e-mail por contato; destinatários nunca expostos).
 *
 *   npx tsx --env-file=.env.local scripts/send-campanha-boasvindas-plataforma-2026-12.ts --dry
 *   npx tsx --env-file=.env.local scripts/send-campanha-boasvindas-plataforma-2026-12.ts --test=voce@dominio
 *   npx tsx --env-file=.env.local scripts/send-campanha-boasvindas-plataforma-2026-12.ts --send --confirm=ENVIAR
 *
 * Proteções:
 *   · NUNCA envia sem --send E --confirm=ENVIAR.
 *   · Reconsulta o banco no momento do envio e pula quem já tem AcademyEnrollment
 *     (evita mandar "convite" para quem matriculou entre a extração da base e o disparo).
 *   · Exclui domínio @quantis.bio/@biaquantis.bio, supressao.csv (descadastros) e quem já
 *     recebeu nesta campanha (log em scripts/logs/).
 *   · Lotes de 4 com pausa de 1,1 s (limite Resend 10 req/s).
 *     Log em scripts/logs/campanha-boasvindas-plataforma-2026-12.<ts>.csv
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs"
import { resolve } from "node:path"
import { prisma } from "../src/lib/db/prisma"

const DIR = "marketing/campanha-boasvindas-plataforma-2026-12"
const BASE_CSV = `${DIR}/base-cadastros.csv`
const SUPRESSAO = `${DIR}/supressao.csv` // uma coluna: email
const FROM = process.env.RESEND_FROM_EMAIL || "Quantis Biotechnology <contato@biaquantis.bio>"
const REPLY_TO = "suporte@quantis.bio"
const SUBJECT = (first: string) =>
  first ? `${first}, conheça a BIA Academy — Biofabricação, Bioimpressão e Bioengenharia` : "Conheça a BIA Academy — Biofabricação, Bioimpressão e Bioengenharia"
const PRE = "Ex-alunos têm acesso liberado · 35% de desconto para graduação/pós-graduação · indique e ganhe um chaveiro colecionável Quantis."

const args = process.argv.slice(2)
const flag = (n: string) => args.includes(`--${n}`)
const val = (n: string) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3)
const DRY = flag("dry"), SEND = flag("send"), TEST = val("test"), CONFIRM = val("confirm")

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i
type Contact = { nome: string; first: string; email: string }

function readCsvCol(path: string): Set<string> {
  if (!existsSync(path)) return new Set()
  return new Set(readFileSync(path, "utf8").split(/\r?\n/).slice(1).map((l) => l.split(",")[0]?.trim().toLowerCase()).filter(Boolean))
}
function alreadySent(): Set<string> {
  const dir = resolve("scripts/logs"); if (!existsSync(dir)) return new Set()
  const out = new Set<string>()
  for (const f of readdirSync(dir)) {
    if (!f.startsWith("campanha-boasvindas-plataforma-2026-12.")) continue
    for (const l of readFileSync(resolve(dir, f), "utf8").split(/\r?\n/).slice(1)) {
      const [e, st] = l.split(","); if (e && st === "ok") out.add(e.toLowerCase())
    }
  }
  return out
}
function parseCsv(text: string): Contact[] {
  return text.split(/\r?\n/).slice(1).filter(Boolean).map((l) => {
    const cells = l.match(/("([^"]|"")*"|[^,]*)(,|$)/g)!.map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"'))
    return { nome: cells[0]?.trim() ?? "", first: cells[1]?.trim() ?? "", email: cells[2]?.trim().toLowerCase() ?? "" }
  })
}
function fill(html: string, c: Contact): string {
  const greeting = c.first ? `Olá, ${c.first},` : "Olá,"
  return html
    .replaceAll("{{preheader}}", PRE)
    .replaceAll("{{greeting}}", greeting)
    .replaceAll("{{unsubscribe_url}}", `mailto:suporte@quantis.bio?subject=${encodeURIComponent("Descadastrar — convites Quantis")}&body=${encodeURIComponent(c.email)}`)
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function send(apiKey: string, c: Contact, html: string, isTest: boolean): Promise<{ ok: boolean; id?: string; error?: string }> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      from: FROM, to: [c.email], reply_to: REPLY_TO, subject: isTest ? `[TESTE] ${SUBJECT(c.first)}` : SUBJECT(c.first), html,
      tags: [{ name: "campaign", value: "plataforma_boasvindas_dez26" }],
      headers: { "List-Unsubscribe": `<mailto:suporte@quantis.bio?subject=Descadastrar>` },
    }),
  })
  if (!res.ok) return { ok: false, error: `${res.status} ${(await res.text()).slice(0, 160)}` }
  return { ok: true, id: ((await res.json()) as { id?: string }).id }
}

async function main() {
  const html = readFileSync(`${DIR}/email-principal.html`, "utf8")
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) throw new Error("RESEND_API_KEY ausente")

  if (TEST) {
    const c: Contact = { nome: "Teste", first: "Janaina", email: TEST }
    const r = await send(apiKey, c, fill(html, c), true)
    console.log("TESTE →", TEST, r)
    return
  }

  const rows = parseCsv(readFileSync(BASE_CSV, "utf8"))
  // Reconsulta o banco agora, no momento do envio, para não convidar quem já matriculou.
  const alunos = new Set((await prisma.academyEnrollment.findMany({ select: { user: { select: { email: true } } } })).map((e) => e.user.email.toLowerCase()))
  const supress = readCsvCol(SUPRESSAO), sent = alreadySent()

  const seen = new Set<string>(); const targets: Contact[] = []; const skipped: Array<[string, string]> = []
  for (const r of rows) {
    if (!EMAIL_RE.test(r.email)) { skipped.push([r.email, "inválido"]); continue }
    if (seen.has(r.email)) continue; seen.add(r.email)
    if (/@(quantis|biaquantis)\.bio$/.test(r.email)) { skipped.push([r.email, "interno"]); continue }
    const why = alunos.has(r.email) ? "já é aluno" : supress.has(r.email) ? "descadastro" : sent.has(r.email) ? "já recebeu" : null
    if (why) { skipped.push([r.email, why]); continue }
    targets.push(r)
  }
  console.log(`Base: ${rows.length} · elegíveis: ${targets.length} · pulados: ${skipped.length}`)
  for (const s of skipped) console.log("  ✗", s.join(" · "))

  if (DRY || !SEND || CONFIRM !== "ENVIAR") {
    console.log(`\n(dry) ${targets.length} e-mails seriam enviados. Para disparar: --send --confirm=ENVIAR`)
    for (const t of targets) console.log(`  → ${t.email} · "${SUBJECT(t.first)}"`)
    return
  }

  mkdirSync("scripts/logs", { recursive: true })
  const logPath = resolve(`scripts/logs/campanha-boasvindas-plataforma-2026-12.${Date.now()}.csv`)
  const log: string[] = ["email,status,id_ou_erro"]; let ok = 0
  for (let i = 0; i < targets.length; i += 4) {
    if (i) await sleep(1100)
    const outs = await Promise.all(targets.slice(i, i + 4).map(async (c) => ({ c, r: await send(apiKey, c, fill(html, c), false) })))
    for (const { c, r } of outs) {
      log.push(`${c.email},${r.ok ? "ok" : "erro"},${(r.id ?? r.error ?? "").replace(/,/g, ";")}`)
      if (r.ok) ok++; else console.log("  ✗", c.email, r.error)
    }
    writeFileSync(logPath, log.join("\n"))
  }
  console.log(`\n✓ ${ok}/${targets.length} enviados · log: ${logPath}`)
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
