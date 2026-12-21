/**
 * Boas-vindas · Patricia Bunel — inscrição no curso Beyond Collagen
 *   · Skin Regeneration Science (28–29 de janeiro de 2027, Bayer/SP)
 *   · bunelpatricia@gmail.com
 *
 * Mesmo padrão de enroll-paloma-odontologia.ts / enroll-ariane-odontologia.ts:
 *   1. User role=STUDENT com senha inicial bcrypt (não sobrescreve senha existente)
 *   2. Subscription plan=GUIDE status=ACTIVE +365d (libera as ferramentas da BIA)
 *   3. CreditBalance inicial 1500
 *   4. AcademyEnrollment accessUntil = +12 meses (source manual-paying-student)
 *   5. E-mail de boas-vindas (Resend) — curso + plataforma EaD + e-book Além do Colágeno
 *
 * Fluxo de aprovação (regra: nunca enviar ao aluno sem aprovação):
 *   --dry-run   → não grava nem envia, só mostra o que faria
 *   --preview   → grava a matrícula e envia o e-mail APENAS para os revisores
 *   --send      → envia à aluna (CC revisores)
 *
 *   npx tsx --env-file=.env.local scripts/welcome-patricia-beyond-collagen.ts --dry-run
 *   npx tsx --env-file=.env.local scripts/welcome-patricia-beyond-collagen.ts --preview
 *   npx tsx --env-file=.env.local scripts/welcome-patricia-beyond-collagen.ts --send
 */
import { prisma } from "../src/lib/db/prisma"
import bcrypt from "bcryptjs"
import { calculateAccessUntil } from "../src/lib/academy/enrollment"
import { writeFileSync } from "node:fs"

const DRY = process.argv.includes("--dry-run")
const PREVIEW = process.argv.includes("--preview")
const SEND = process.argv.includes("--send")

const SENHA_INICIAL = "BiaAcademy2026!"
const MONTHLY_CREDITS = 1500
const FROM = process.env.RESEND_FROM_EMAIL || "BIA Academy <contato@biaquantis.bio>"
const COORD = "janaina.dernowsek@quantis.bio"
const EQUIPE = "equipe.lab@quantis.bio"
const REVIEWERS = [COORD, EQUIPE]
const SITE = "https://biaquantis.bio"
const WHATS = "https://wa.me/5511968632231"

const STUDENT = { email: "bunelpatricia@gmail.com", name: "Patricia Bunel", firstName: "Patricia" }

async function enroll(s: typeof STUDENT) {
  const email = s.email.toLowerCase().trim()
  const changes: string[] = []
  const existing = await prisma.user.findUnique({ where: { email }, include: { subscription: true, creditBalance: true, academyEnrollment: true } })
  let userId = existing?.id ?? "DRY"
  let passwordIsInitial = false

  if (!existing) {
    changes.push("criar User STUDENT + senha inicial"); passwordIsInitial = true
    if (!DRY) userId = (await prisma.user.create({ data: { email, name: s.name, password: await bcrypt.hash(SENHA_INICIAL, 10), role: "STUDENT", emailVerified: new Date(), researchArea: "Estética Regenerativa" } })).id
  } else {
    changes.push(`User já existe (role=${existing.role})`)
    if (!existing.password) { changes.push("senha NULL → senha inicial"); passwordIsInitial = true; if (!DRY) await prisma.user.update({ where: { id: userId }, data: { password: await bcrypt.hash(SENHA_INICIAL, 10) } }) }
    else if (await bcrypt.compare(SENHA_INICIAL, existing.password)) passwordIsInitial = true
    if (existing.role === "USER") { changes.push("role USER → STUDENT"); if (!DRY) await prisma.user.update({ where: { id: userId }, data: { role: "STUDENT" } }) }
    if (!existing.name && !DRY) await prisma.user.update({ where: { id: userId }, data: { name: s.name } })
  }

  const now = new Date(); const periodEnd = new Date(now.getTime() + 365 * 864e5)
  const sub = existing?.subscription
  if (!sub) { changes.push("criar Subscription GUIDE/ACTIVE +365d"); if (!DRY) await prisma.subscription.create({ data: { userId, plan: "GUIDE", status: "ACTIVE", currentPeriodStart: now, currentPeriodEnd: periodEnd, monthlyCredits: MONTHLY_CREDITS } }) }
  else if (sub.plan === "FREE" || (sub.status !== "ACTIVE" && sub.status !== "TRIALING")) { changes.push(`Subscription ${sub.plan}/${sub.status} → GUIDE/ACTIVE`); if (!DRY) await prisma.subscription.update({ where: { userId }, data: { plan: "GUIDE", status: "ACTIVE", currentPeriodEnd: periodEnd, monthlyCredits: MONTHLY_CREDITS } }) }
  else changes.push(`Subscription ok (${sub.plan}/${sub.status})`)

  if (!existing?.creditBalance) { changes.push(`criar CreditBalance ${MONTHLY_CREDITS}`); if (!DRY) await prisma.creditBalance.create({ data: { userId, balance: MONTHLY_CREDITS, totalEarned: MONTHLY_CREDITS, totalSpent: 0 } }) }
  else changes.push(`CreditBalance ok (saldo ${existing.creditBalance.balance})`)

  const enr = existing?.academyEnrollment
  let accessUntil = enr?.accessUntil ?? calculateAccessUntil(now)
  if (!enr) { changes.push(`criar AcademyEnrollment até ${accessUntil.toISOString().slice(0, 10)}`); if (!DRY) await prisma.academyEnrollment.create({ data: { userId, enrolledAt: now, accessUntil, source: "manual-paying-student" } }) }
  else if (enr.accessUntil < now) { accessUntil = calculateAccessUntil(now); changes.push(`renovar matrícula até ${accessUntil.toISOString().slice(0, 10)}`); if (!DRY) await prisma.academyEnrollment.update({ where: { userId }, data: { accessUntil } }) }
  else changes.push(`AcademyEnrollment ok (até ${enr.accessUntil.toISOString().slice(0, 10)})`)

  if (!DRY && userId !== "DRY") await prisma.auditLog.create({ data: { userId, action: "admin_enroll_student", entity: "user", entityId: userId, metadata: { course: "Beyond Collagen — Skin Regeneration Science (28-29/01/2027)", by: "scripts/welcome-patricia-beyond-collagen.ts", changes } } }).catch(() => {})
  return { email, changes, passwordIsInitial, accessUntil }
}

/* ────────────────────────────── E-MAIL ────────────────────────────── */
function buildEmail(s: typeof STUDENT, passwordIsInitial: boolean, accessUntil: Date, previewFor?: string) {
  const subject = (previewFor ? "[PRÉVIA PARA APROVAÇÃO] " : "") + "Bem-vinda ao Beyond Collagen — seus acessos à BIA Academy e à plataforma BIA já estão liberados"
  const senhaLinha = passwordIsInitial ? `Senha inicial: ${SENHA_INICIAL}` : `Senha: a que você já utiliza na BIA (esqueceu? ${SITE}/auth/forgot-password)`
  const until = accessUntil.toLocaleDateString("pt-BR")

  const text = `Prezada ${s.name}, seja muito bem-vinda!

Meu nome é Janaina Dernowsek e sou coordenadora científica do Beyond Collagen — Skin Regeneration Science, curso de engenharia tecidual e biofabricação 3D aplicada à pele que você se inscreveu, com realização em janeiro.

Este e-mail reúne as informações do curso presencial e apresenta a plataforma EaD BIA Academy, que já está liberada para você e complementa o conteúdo do curso — incluindo nosso e-book mais recente.

═══════════════════════════════════════
SEUS ACESSOS (já ativos)
═══════════════════════════════════════
Site: ${SITE}/auth/login
E-mail: ${s.email}
${senhaLinha}

Use sempre este mesmo e-mail (o informado na inscrição). Acesso válido até ${until}.
${passwordIsInitial ? `
No primeiro acesso, recomendamos trocar a senha inicial dentro da própria plataforma:
 1. Entre em ${SITE}/auth/login com o e-mail e a senha inicial acima;
 2. No menu do topo, clique no seu nome/avatar e depois em "Configurações" (ou acesse direto ${SITE}/dashboard/settings);
 3. Clique na aba "Segurança";
 4. Em "Alterar Senha", informe a senha atual (a inicial acima), digite a nova senha (mínimo 8 caracteres, com letra e número) e confirme;
 5. Clique em "Atualizar senha" — pronto, sua senha já estará trocada.
` : ""}

═══════════════════════════════════════
O CURSO · Beyond Collagen — Skin Regeneration Science
═══════════════════════════════════════
Quando: 28 e 29 de janeiro de 2027
Local: Bayer — Campus, São Paulo/SP (Rua Domingos Jorge, 1100 — Vila Socorro)

Dois dias de imersão presencial, com formação teórica e prática e conteúdo on-line associado. Você vai estudar:
 • Biologia celular e genética da pele, envelhecimento, matriz extracelular e resposta dos fibroblastos;
 • Mecanobiologia, interação célula-biomaterial, cicatrização, remodelamento, regeneração e fibrose;
 • Biomateriais e hidrogéis, esferoides e bioimpressão 3D de modelos cutâneos: demonstrações e atividades práticas.

Nos próximos dias enviaremos a programação detalhada, horários e orientações de chegada ao campus.

═══════════════════════════════════════
BIA ACADEMY — plataforma EaD da Quantis (já liberada)
═══════════════════════════════════════
${SITE}/academy

Ambiente com 12 módulos de aulas gravadas sobre biofabricação, biomateriais, biotintas e bioimpressão 3D, biblioteca com 65+ referências científicas e encontros ao vivo com a equipe Quantis. Um único login dá acesso também à plataforma BIA (nossa IA aplicada à biofabricação, com 1.500 créditos mensais já liberados para você).

📚 Na Biblioteca da Academy (${SITE}/academy/library) destacamos, especialmente para você:

 • NOVO — E-book "Hidrogéis regenerativos: da pele ao osso" (26 páginas, dez/2026): panorama de biomateriais em medicina regenerativa — hidrogéis para pele, cartilagem e osso, com evidências clínicas e status regulatório de cada tecnologia;

 • "Além do Colágeno: O Futuro da Estética Regenerativa" (26 páginas): matriz extracelular, mecanobiologia, envelhecimento cutâneo e a próxima geração de biomateriais para a estética e a indústria cosmética — leitura ideal para se preparar para o Beyond Collagen. Baixe gratuitamente em ${SITE}/academy#ebooks-open

Sugerimos a leitura desses dois e-books antes do curso, para aproveitar melhor a parte prática.

Dúvidas: WhatsApp (11) 96863-2231 — ${WHATS}
Ou responda a este e-mail.

Será um prazer recebê-la na Quantis para esses dias de ciência e prática aplicadas à regeneração cutânea.

Atenciosamente,
Janaina Dernowsek
Coordenação científica — Beyond Collagen
Quantis Biotechnology · biaquantis.bio`

  const li = (t: string) => `<li style="margin:4px 0;">${t}</li>`
  const box = (inner: string, border = "#7c3aed") => `<div style="margin:18px 0;padding:16px 18px;border-radius:12px;background:#140b2b;border:1px solid ${border}55;">${inner}</div>`
  const h = (t: string) => `<p style="margin:0 0 8px;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#c4b5fd;">${t}</p>`
  const a = (href: string, t: string) => `<a href="${href}" style="color:#c7a7ff;text-decoration:underline;">${t}</a>`
  const previewBanner = previewFor ? `<div style="background:#f59e0b;color:#1a0b00;font-weight:800;padding:10px 16px;border-radius:10px;margin-bottom:16px;font-size:13px;">PRÉVIA PARA APROVAÇÃO — este e-mail ainda NÃO foi enviado à aluna (${s.email}). Após o OK, será enviado com cópia para ${COORD} e ${EQUIPE}.</div>` : ""

  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#0a0514;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#e5e7eb;">
<div style="max-width:640px;margin:0 auto;padding:28px 20px;">
  ${previewBanner}
  <div style="text-align:center;margin-bottom:22px;">
    <div style="display:inline-block;width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,#7c3aed,#c026d3);line-height:52px;font-size:24px;">✨</div>
    <p style="margin:12px 0 0;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#a78bfa;">Quantis Biotechnology · Curso presencial</p>
    <h1 style="margin:6px 0 0;font-size:22px;color:#fff;line-height:1.25;">Beyond Collagen<br/>Skin Regeneration Science</h1>
    <p style="margin:6px 0 0;font-size:13px;color:#c4b5fd;">28 e 29 de janeiro de 2027 · Bayer · São Paulo/SP</p>
  </div>

  <p style="font-size:15px;line-height:1.6;">Prezada <strong style="color:#fff;">${s.name}</strong>, seja muito bem-vinda!</p>
  <p style="font-size:14px;line-height:1.65;color:#d1d5db;">Meu nome é <strong style="color:#fff;">Janaina Dernowsek</strong> e sou coordenadora científica do <strong style="color:#fff;">Beyond Collagen — Skin Regeneration Science</strong>, curso de engenharia tecidual e biofabricação 3D aplicada à pele que você se inscreveu, com realização em janeiro.</p>
  <p style="font-size:14px;line-height:1.65;color:#d1d5db;">Este e-mail reúne as informações do curso presencial e apresenta a <strong style="color:#fff;">plataforma EaD BIA Academy</strong>, que <strong style="color:#fff;">já está liberada para você</strong> e complementa o conteúdo do curso — incluindo nosso e-book mais recente.</p>

  ${box(`${h("Seus acessos · já ativos")}
    <table style="font-size:14px;line-height:1.7;color:#e5e7eb;border-collapse:collapse;"><tr><td style="padding-right:12px;color:#a78bfa;">🌐 Site</td><td>${a(`${SITE}/auth/login`, `${SITE}/auth/login`)}</td></tr>
    <tr><td style="padding-right:12px;color:#a78bfa;">✉️ E-mail</td><td><strong style="color:#fff;">${s.email}</strong></td></tr>
    <tr><td style="padding-right:12px;color:#a78bfa;">🔑 Senha</td><td>${passwordIsInitial ? `<code style="background:#241544;padding:2px 8px;border-radius:6px;color:#fff;font-size:14px;">${SENHA_INICIAL}</code> <span style="color:#9ca3af;font-size:12px;">(inicial)</span>` : `a que você já utiliza na BIA · ${a(`${SITE}/auth/forgot-password`, "esqueci minha senha")}`}</td></tr></table>
    <p style="margin:10px 0 0;font-size:12px;color:#9ca3af;line-height:1.6;">Use sempre este mesmo e-mail (o informado na inscrição). Acesso válido até <strong style="color:#e5e7eb;">${until}</strong>.</p>
    ${passwordIsInitial ? `<div style="margin-top:14px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.08);">
      <p style="margin:0 0 8px;font-size:13px;color:#fff;font-weight:700;">🔐 Como trocar a senha inicial (recomendado no 1º acesso):</p>
      <ol style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.75;color:#d1d5db;">
        <li>Entre em ${a(`${SITE}/auth/login`, `${SITE}/auth/login`)} com o e-mail e a senha inicial acima;</li>
        <li>No menu do topo, clique no seu nome/avatar e depois em <strong style="color:#fff;">"Configurações"</strong> (ou acesse direto ${a(`${SITE}/dashboard/settings`, "biaquantis.bio/dashboard/settings")});</li>
        <li>Clique na aba <strong style="color:#fff;">"Segurança"</strong>;</li>
        <li>Em <strong style="color:#fff;">"Alterar Senha"</strong>, informe a senha atual (a inicial acima), digite a nova senha (mínimo 8 caracteres, com letra e número) e confirme;</li>
        <li>Clique em <strong style="color:#fff;">"Atualizar senha"</strong> — pronto.</li>
      </ol>
    </div>` : ""}`, "#a78bfa")}

  ${box(`${h("O curso · Beyond Collagen — Skin Regeneration Science")}
    <table style="border-collapse:collapse;margin:0 0 10px;font-size:13px;color:#e5e7eb;"><tr><td style="padding:3px 10px 3px 0;color:#a78bfa;white-space:nowrap;">📅 Quando</td><td><strong style="color:#fff;">28 e 29 de janeiro de 2027</strong></td></tr>
    <tr><td style="padding:3px 10px 3px 0;color:#a78bfa;white-space:nowrap;">📍 Local</td><td><strong style="color:#fff;">Bayer — Campus, São Paulo/SP</strong><br/><span style="color:#d1d5db;font-size:12px;">Rua Domingos Jorge, 1100 — Vila Socorro</span></td></tr></table>
    <p style="margin:0 0 8px;font-size:13px;line-height:1.65;color:#d1d5db;">Dois dias de imersão presencial, com formação teórica e prática e conteúdo on-line associado. Você vai estudar:</p>
    <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.6;color:#d1d5db;">
      ${li("Biologia celular e genética da pele, envelhecimento, matriz extracelular e resposta dos fibroblastos;")}
      ${li("Mecanobiologia, interação célula-biomaterial, cicatrização, remodelamento, regeneração e fibrose;")}
      ${li("Biomateriais e hidrogéis, esferoides e bioimpressão 3D de modelos cutâneos: demonstrações e atividades práticas.")}
    </ul>
    <p style="margin:10px 0 0;font-size:12px;color:#9ca3af;line-height:1.6;">Nos próximos dias enviaremos a programação detalhada, horários e orientações de chegada ao campus.</p>`, "#f0abfc")}

  ${box(`${h("BIA Academy — plataforma EaD da Quantis (já liberada)")}
    <p style="margin:0 0 6px;font-size:14px;">${a(`${SITE}/academy`, `${SITE}/academy`)}</p>
    <p style="margin:0 0 10px;font-size:13px;line-height:1.65;color:#d1d5db;">Ambiente com <strong style="color:#fff;">12 módulos</strong> de aulas gravadas sobre biofabricação, biomateriais, biotintas e bioimpressão 3D, biblioteca com 65+ referências científicas e encontros ao vivo com a equipe Quantis. Um único login dá acesso também à <strong style="color:#fff;">plataforma BIA</strong> (nossa IA aplicada à biofabricação) — você já tem <strong style="color:#fff;">1.500 créditos mensais</strong> liberados.</p>
    <p style="margin:0 0 6px;font-size:13px;color:#fff;font-weight:700;">📚 Na Biblioteca da Academy (${a(`${SITE}/academy/library`, "biaquantis.bio/academy/library")}) destacamos, especialmente para você:</p>
    <div style="margin:10px 0;padding:12px 14px;border-radius:10px;background:rgba(251,191,36,0.08);border:1px solid rgba(251,191,36,0.3);">
      <p style="margin:0 0 4px;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#fbbf24;">🆕 Novo lançamento</p>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#f3f4f6;"><strong style="color:#fff;">"Hidrogéis regenerativos: da pele ao osso"</strong> (26 páginas, dez/2026) — panorama de biomateriais em medicina regenerativa: hidrogéis para pele, cartilagem e osso, com evidências clínicas e status regulatório de cada tecnologia. Exclusivo para alunas.</p>
    </div>
    <div style="margin:10px 0;padding:12px 14px;border-radius:10px;background:rgba(192,38,211,0.06);border:1px solid rgba(192,38,211,0.25);">
      <p style="margin:0 0 4px;font-size:13px;color:#fff;font-weight:700;">"Além do Colágeno: O Futuro da Estética Regenerativa" (26 páginas)</p>
      <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#d1d5db;">Matriz extracelular, mecanobiologia, envelhecimento cutâneo e a próxima geração de biomateriais para a estética e a indústria cosmética — leitura ideal para se preparar para o Beyond Collagen.</p>
      <a href="${SITE}/academy#ebooks-open" style="display:inline-block;padding:8px 16px;background:rgba(124,58,237,0.18);border:1px solid rgba(124,58,237,0.4);color:#c7a7ff;text-decoration:none;font-size:12px;font-weight:600;border-radius:8px;">📖 Baixar e-book gratuito</a>
    </div>
    <p style="margin:10px 0 0;font-size:13px;line-height:1.65;color:#d1d5db;"><strong style="color:#fff;">Sugestão:</strong> leia os dois e-books antes do curso, para aproveitar melhor a parte prática.</p>`)}

  <div style="text-align:center;margin:22px 0;">
    <a href="${SITE}/auth/login" style="display:inline-block;background:linear-gradient(90deg,#7c3aed,#c026d3);color:#fff;text-decoration:none;font-weight:700;padding:13px 26px;border-radius:12px;font-size:14px;">Acessar minha conta →</a>
    <p style="margin:12px 0 0;font-size:13px;color:#d1d5db;">Dúvidas: ${a(WHATS, "WhatsApp (11) 96863-2231")} ou responda a este e-mail.</p>
  </div>

  <p style="font-size:14px;line-height:1.65;color:#d1d5db;">Será um prazer recebê-la na Quantis para esses dias de ciência e prática aplicadas à regeneração cutânea.</p>
  <p style="font-size:14px;line-height:1.6;margin-top:18px;">Atenciosamente,<br/><strong style="color:#fff;">Janaina Dernowsek</strong><br/><span style="color:#a78bfa;font-size:13px;">Coordenação científica — Beyond Collagen</span><br/><span style="color:#6b7280;font-size:12px;">Quantis Biotechnology · ${a(SITE, "biaquantis.bio")}</span></p>
</div></body></html>`
  return { subject, text, html }
}

async function sendEmail(to: string[], cc: string[], m: { subject: string; text: string; html: string }) {
  const key = process.env.RESEND_API_KEY
  if (!key) throw new Error("RESEND_API_KEY ausente")
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to, cc: cc.length ? cc : undefined, reply_to: COORD, subject: m.subject, text: m.text, html: m.html, tags: [{ name: "type", value: "beyond_collagen_welcome" }] }),
  })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, id: (data as { id?: string }).id, error: (data as { message?: string }).message }
}

async function main() {
  console.log(`\n${DRY ? "🧪 DRY-RUN" : PREVIEW ? "👀 PRÉVIA (só revisores)" : SEND ? "🚀 ENVIO À ALUNA" : "ℹ️  só matrícula (sem e-mail)"} · ${STUDENT.name}\n`)
  const r = await enroll(STUDENT)
  console.log(`▶ ${STUDENT.name} <${r.email}>`); for (const c of r.changes) console.log(`   · ${c}`)

  if (PREVIEW || DRY) {
    const m = buildEmail(STUDENT, r.passwordIsInitial, r.accessUntil, REVIEWERS.join(", "))
    writeFileSync("/tmp/patricia-preview.html", m.html)
    console.log(`\n   📄 Prévia HTML salva em /tmp/patricia-preview.html`)
    if (DRY) { console.log(`   ✉ (dry) prévia → ${REVIEWERS.join(", ")}`); return }
    const out = await sendEmail(REVIEWERS, [], m)
    console.log(`   ✉ prévia ${out.ok ? "enviada" : "FALHOU"} → ${REVIEWERS.join(", ")} · ${out.id ?? out.error ?? out.status}`)
  } else if (SEND) {
    const m = buildEmail(STUDENT, r.passwordIsInitial, r.accessUntil)
    const out = await sendEmail([r.email], REVIEWERS, m)
    console.log(`   ✉ ${out.ok ? "ENVIADO À ALUNA" : "FALHOU"} → ${r.email} cc ${REVIEWERS.join(", ")} · ${out.id ?? out.error ?? out.status}`)
  }
}
main().catch(e => { console.error(e); process.exitCode = 1 }).finally(() => prisma.$disconnect())
