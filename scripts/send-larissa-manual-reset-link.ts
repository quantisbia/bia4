/**
 * Correção manual · Larissa Spinola não conseguiu redefinir senha pelo site
 *
 * Causa raiz confirmada: RESEND_API_KEY não está configurada no ambiente de
 * PRODUÇÃO (Vercel) — o endpoint /api/auth/forgot-password tenta enviar via
 * Resend, cai no modo fallback (emailProvider:"none") e nunca envia nada.
 * Isso afeta TODOS os usuários, não só a Larissa (confirmado via AuditLog:
 * nenhum reset por e-mail funcionou em produção desde maio/2026).
 *
 * Este script contorna o bug: gera um token de reset válido diretamente no
 * banco (mesma lógica do app: 32 bytes aleatórios, hash SHA-256) e envia o
 * link por e-mail via Resend (API key local, que funciona).
 *
 * TTL estendido para 24h (em vez dos 30min padrão) porque ela já teve uma
 * experiência frustrante com múltiplas tentativas falhas hoje.
 */
import { prisma } from "../src/lib/db/prisma"

const KEY = process.env.RESEND_API_KEY
const FROM = process.env.RESEND_FROM_EMAIL || "BIA Academy <contato@biaquantis.bio>"
const TO = "larissa_spinola@yahoo.com.br"
const CC = "janaina.dernowsek@quantis.bio"
const TTL_HOURS = 24

if (!KEY) { console.error("❌ RESEND_API_KEY ausente"); process.exit(1) }

// ─── mesma lógica de src/lib/auth/password-reset-token.ts ───
async function generateResetToken(): Promise<{ plainToken: string; tokenHash: string }> {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  let bin = ""
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
  const plainToken = Buffer.from(bin, "binary").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
  const enc = new TextEncoder().encode(plainToken)
  const hashBuf = await crypto.subtle.digest("SHA-256", enc)
  const tokenHash = Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, "0")).join("")
  return { plainToken, tokenHash }
}

async function main() {
  const user = await prisma.user.findUnique({ where: { email: TO } })
  if (!user) { console.error("❌ Usuária não encontrada"); process.exit(1) }

  // Invalida tokens anteriores ainda válidos (mesma lógica do endpoint real)
  await prisma.passwordResetToken.updateMany({
    where: { userId: user.id, usedAt: null, expires: { gt: new Date() } },
    data: { usedAt: new Date() },
  })

  const { plainToken, tokenHash } = await generateResetToken()
  const expires = new Date(Date.now() + TTL_HOURS * 60 * 60 * 1000)

  await prisma.passwordResetToken.create({
    data: { userId: user.id, email: user.email, tokenHash, expires, ip: "manual-support", userAgent: "manual-support-script" },
  })

  const resetUrl = `https://biaquantis.bio/auth/reset-password?token=${encodeURIComponent(plainToken)}`
  console.log(`🔗 Link gerado (válido por ${TTL_HOURS}h): ${resetUrl}`)

  const subject = "Larissa, aqui está seu link para criar uma nova senha 🔑"
  const text = `Olá, Larissa!

Vimos que você tentou redefinir sua senha algumas vezes hoje e o e-mail não chegou —
identificamos uma falha técnica no envio automático e já geramos o link manualmente
para você não ficar sem acesso.

CRIE SUA NOVA SENHA AQUI (link válido por ${TTL_HOURS} horas):
${resetUrl}

Depois de definir a nova senha, entre normalmente em:
https://biaquantis.bio/auth/login
E-mail: ${TO}

Se o link expirar ou tiver qualquer problema, é só responder este e-mail que
geramos um novo na hora.

Desculpe pelo transtorno — e seja bem-vinda à nova BIA Academy!
— Equipe Quantis Biotechnology
   https://biaquantis.bio
`

  const html = `<!doctype html>
<html>
<body style="margin:0;padding:0;background:#0a0514;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#e8e4ff;">
  <div style="max-width:600px;margin:0 auto;padding:40px 24px;">
    <div style="text-align:center;margin-bottom:32px;">
      <div style="display:inline-block;padding:12px 24px;background:linear-gradient(135deg,#7c3aed,#c026d3);border-radius:12px;">
        <span style="color:#fff;font-size:20px;font-weight:800;letter-spacing:-0.5px;">BIA Academy</span>
      </div>
    </div>
    <div style="background:linear-gradient(135deg,rgba(124,58,237,0.12),rgba(192,38,211,0.08));border:1px solid rgba(192,38,211,0.25);border-radius:16px;padding:28px;margin-bottom:24px;">
      <h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.3;font-weight:800;color:#fff;">Olá, Larissa! Aqui está seu link 🔑</h1>
      <p style="margin:0;font-size:15px;line-height:1.6;color:#c7bfe6;">Vimos que você tentou redefinir sua senha algumas vezes hoje e o e-mail não chegou — identificamos uma falha técnica no envio automático e já geramos o link manualmente para você não ficar sem acesso.</p>
    </div>
    <div style="text-align:center;margin:32px 0;">
      <a href="${resetUrl}" style="display:inline-block;padding:16px 36px;background:linear-gradient(135deg,#7c3aed,#c026d3);color:#fff;text-decoration:none;font-size:16px;font-weight:700;border-radius:12px;box-shadow:0 10px 30px rgba(124,58,237,0.3);">Criar nova senha →</a>
      <div style="margin-top:14px;font-size:12px;color:#8b7fb5;">Link válido por ${TTL_HOURS} horas</div>
    </div>
    <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:20px;margin-bottom:24px;">
      <p style="margin:0;font-size:14px;line-height:1.6;color:#c7bfe6;">Depois de definir a nova senha, entre normalmente em <a href="https://biaquantis.bio/auth/login" style="color:#c7a7ff;">biaquantis.bio/auth/login</a> com o e-mail <strong style="color:#fff;font-family:monospace;">${TO}</strong>.</p>
    </div>
    <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:20px;margin-top:32px;text-align:center;">
      <p style="margin:0 0 10px 0;font-size:13px;color:#8b7fb5;line-height:1.6;">Se o link expirar ou tiver qualquer problema, é só responder este e-mail que geramos um novo na hora.</p>
      <p style="margin:0;font-size:13px;color:#c7bfe6;">Desculpe pelo transtorno — e seja bem-vinda à nova BIA Academy!<br><strong style="color:#fff;">— Equipe Quantis Biotechnology</strong></p>
    </div>
  </div>
</body>
</html>`

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [TO], cc: [CC], reply_to: CC, subject, text, html }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) { console.error(`❌ Resend ${res.status}:`, JSON.stringify(data)); process.exit(1) }
  console.log(`✅ ENVIADO · Resend ID: ${(data as { id?: string }).id}`)
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
