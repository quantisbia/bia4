/**
 * Campanha · "Cursos abertos + Black Friday (último dia)" — 30/11/2026
 *
 * Envio individual via Resend (um e-mail por destinatário; ninguém vê os
 * demais). Corpo = HTML enviado pela Janaína (cursos abertos na BIA Academy +
 * aviso de último dia da Black Friday, 22% OFF na loja). Anexo = PDF do curso
 * "Além do Colágeno" (imersão 28–29/jan/2027).
 *
 *   npx tsx --env-file=.env.local scripts/send-blackfriday-cursos-2026-11-30.ts --dry
 *   npx tsx --env-file=.env.local scripts/send-blackfriday-cursos-2026-11-30.ts --only=x@y.z
 *   npx tsx --env-file=.env.local scripts/send-blackfriday-cursos-2026-11-30.ts --send --confirm=ENVIAR
 *
 * Log: scripts/logs/blackfriday-cursos-2026-11-30.<timestamp>.csv
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
import { resolve } from "node:path"

const KEY = process.env.RESEND_API_KEY
const FROM = process.env.RESEND_FROM_EMAIL || "Quantis Biotechnology <contato@biaquantis.bio>"
const REPLY_TO = "suporte@quantis.bio"
const SUBJECT = "🔥 Último dia da Black Friday (22% OFF) + cursos abertos na BIA Academy"
const UNSUB_MAILTO = "mailto:contato@biaquantis.bio?subject=Descadastrar"

const HTML_PATH = resolve("marketing/campanha-blackfriday-cursos-2026-11-30/email-principal.html")
const PDF_PATH = resolve("scripts/assets/Curso-Alem-do-Colageno-2027.pdf")
const PDF_FILENAME = "Quantis-Curso-Alem-do-Colageno-2027.pdf"

const RAW_RECIPIENTS = [
  "a300219@dac.unicamp.br", "admin@quantis.bio", "analuisavb@hotmail.com", "andrerafare@hotmail.com",
  "anevitaly@gmail.com", "ariane.domingos@ime.eb.br", "boutaud@uol.com.br", "brunapigatto.bp@gmail.com",
  "buffonbruna@hotmail.com", "caiobarreto88@yahoo.com.br", "carlosgian123@gmail.com",
  "contatofprado@hotmail.com", "crisopatrol@gmail.com", "d199188@dac.unicamp.br",
  "dentista.paloma@gmail.com", "dercyfelix2016@gmail.com", "drapamelaribas@gmail.com",
  "drfrcarneiro@gmail.com", "elsa_materon@yahoo.com", "enzoaugusto721@gmail.com",
  "francescacamilleri25@outlook.com", "fw.anesth@gmail.com", "gabriel.holanda@usp.br",
  "garbinrenan18@gmail.com", "helenasmishima@usp.br", "henrique.cruz-silva@unesp.br",
  "isabelalino@yahoo.com.br", "isabella.palaver@unifesp.br", "jadernowsek@gmail.com",
  "joaopcs@estudante.ufscar.br", "jpcarvalho900@gmail.com", "karinlisesouza@hotmail.com",
  "kotireddy.tiyyagura@nayaslabs.com", "larissa_spinola@yahoo.com.br", "liliane.pedreiro@ashland.com",
  "livia.damazio@terra.com.br", "lucasp.guarnier@gmail.com", "lucortez@univap.br",
  "marcelomelo61@gmail.com", "marcos.vinicius@baseconsulting.com.br", "mariafernandatemporal@gmail.com",
  "mariianalves@hotmail.com", "marta.maia@sp.senai.br", "mauroluismtz@gmail.com",
  "natashasantoslemes@gmail.com", "pamelaribas.implante@gmail.com", "pedro.certo1306@gmail.com",
  "pietramoscovich@gmail.com", "profadani.projetos@gmail.com", "ptahptah@gmail.com",
  "rajesh.chinnasubbanna@nayaslabs.com", "renanfioravanti@live.com", "renatamarrara@gmail.com",
  "rmjenilce@hotmail.com", "rodri_abuna@hotmial.com", "sampaio@paulosampaio.com",
  "sergioy@iqsc.usp.br", "sevilla791@pm.me", "simonendc@gmail.com", "tali_odonto@hotmail.com",
  "tawany_goncalves@hotmail.com", "thiagoveira.silva022@gmail.com", "victorweo.vw@gmail.com",
  "vitorsallesgomes@gmail.com", "wilsonjunior.lacerda@hotmail.com",
]

const args = process.argv.slice(2)
const DRY = args.includes("--dry")
const SEND = args.includes("--send")
const CONFIRM = args.find((a) => a.startsWith("--confirm="))?.slice(10)
const ONLY = args.find((a) => a.startsWith("--only="))?.slice(7)?.toLowerCase()
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i

if (!KEY && !DRY) { console.error("❌ RESEND_API_KEY ausente — defina em .env.local"); process.exit(1) }

function prepareHtml(raw: string): string {
  let h = raw
  // Beacon do Cloudflare não roda em cliente de e-mail e piora a entregabilidade
  h = h.replace(/<script[\s\S]*?<\/script>\s*/gi, "")
  return h
}

function toText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|tr|h\d|li|div)>/gi, "\n")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href, label) => `${String(label).replace(/<[^>]+>/g, "").trim()} (${href})`)
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&middot;/g, "·")
    .replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim()
}

function recipients(): string[] {
  const seen = new Set<string>(); const out: string[] = []; const invalid: string[] = []
  for (const raw of RAW_RECIPIENTS) {
    const e = raw.trim().toLowerCase()
    if (!EMAIL_RE.test(e)) { invalid.push(raw); continue }
    if (seen.has(e)) continue
    seen.add(e); out.push(e)
  }
  if (invalid.length) console.log("⚠️  ignorados (inválidos):", invalid.join(", "))
  return out
}

async function send(to: string, html: string, text: string, pdfB64: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: FROM, to: [to], reply_to: REPLY_TO, subject: SUBJECT, html, text,
      headers: { "List-Unsubscribe": `<${UNSUB_MAILTO}>` },
      attachments: [{ filename: PDF_FILENAME, content: pdfB64 }],
    }),
  })
  const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string; name?: string }
  if (res.status === 429) return { ok: false as const, error: "rate_limit", retry: true }
  if (!res.ok) return { ok: false as const, error: `${res.status} ${data.name ?? ""} ${data.message ?? JSON.stringify(data)}`.trim() }
  return { ok: true as const, id: data.id }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function main() {
  const html = prepareHtml(readFileSync(HTML_PATH, "utf8"))
  const text = toText(html)
  let list = recipients()
  if (ONLY) list = list.filter((e) => e === ONLY)

  console.log(`\n📨 ${list.length} destinatário(s) · from "${FROM}" · reply-to ${REPLY_TO}`)
  console.log(`   assunto: ${SUBJECT}`)
  console.log(`   anexo: ${PDF_FILENAME}${DRY ? " · DRY-RUN (nada será enviado)" : ""}\n`)

  if (DRY) {
    list.forEach((e, i) => console.log(`${String(i + 1).padStart(3)}. ${e}`))
    console.log("\n--- TEXTO (fallback) ---\n" + text.slice(0, 1500) + "\n…")
    return
  }

  if (!ONLY && !(SEND && CONFIRM === "ENVIAR")) {
    console.error("❌ Envio em massa requer --send --confirm=ENVIAR (ou use --only=email para teste)")
    process.exit(1)
  }

  const pdfB64 = readFileSync(PDF_PATH).toString("base64")

  mkdirSync(resolve("scripts/logs"), { recursive: true })
  const logPath = resolve(`scripts/logs/blackfriday-cursos-2026-11-30.${Date.now()}.csv`)
  const rows = ["email,status,id_ou_erro"]
  let ok = 0, fail = 0
  for (let i = 0; i < list.length; i++) {
    const to = list[i]
    let r = await send(to, html, text, pdfB64)
    if (!r.ok && "retry" in r && r.retry) { await sleep(2000); r = await send(to, html, text, pdfB64) }
    if (r.ok) { ok++; console.log(`✓ ${String(i + 1).padStart(3)}/${list.length} ${to} → ${r.id}`); rows.push(`${to},ok,${r.id}`) }
    else { fail++; console.log(`✗ ${String(i + 1).padStart(3)}/${list.length} ${to} → ${r.error}`); rows.push(`${to},erro,"${r.error.replace(/"/g, "'")}"`) }
    await sleep(600) // Resend: margem de segurança
  }
  writeFileSync(logPath, rows.join("\n") + "\n")
  console.log(`\n✅ enviados: ${ok} · ✗ falhas: ${fail} · log: ${logPath}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
