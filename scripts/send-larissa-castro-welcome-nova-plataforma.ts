/**
 * Boas-vindas · Larissa Moreira Spinola de Castro Raucci — nova plataforma BIA Academy
 *
 * Ex-aluna da plataforma antiga. Comunica que agora existe uma nova BIA Academy
 * com materiais atualizados (12 módulos, biblioteca, encontros ao vivo, etc.)
 * e que o acesso dela já está liberado na nova plataforma.
 *
 * TO: larissa_spinola@yahoo.com.br
 * CC: janaina.dernowsek@quantis.bio
 *
 * Uso:
 *   npx tsx --env-file=.env.local scripts/send-larissa-castro-welcome-nova-plataforma.ts --dry
 *   npx tsx --env-file=.env.local scripts/send-larissa-castro-welcome-nova-plataforma.ts
 */
const KEY = process.env.RESEND_API_KEY
const FROM = process.env.RESEND_FROM_EMAIL || "BIA Academy <contato@biaquantis.bio>"
const TO = "larissa_spinola@yahoo.com.br"
const CC = "janaina.dernowsek@quantis.bio"
const DRY = process.argv.includes("--dry")

if (!KEY && !DRY) { console.error("❌ RESEND_API_KEY ausente — defina em .env.local"); process.exit(1) }

const fn = "Larissa"
const subject = `${fn}, a BIA Academy é nova — e seu acesso já está liberado 🎉`

const text = `Olá, ${fn}!

Você fez parte da nossa primeira turma lá na plataforma antiga da BIA Academy — e temos uma novidade: reconstruímos tudo em uma plataforma nova, com conteúdo totalmente atualizado.

🌐 Entrar na nova plataforma: https://biaquantis.bio/auth/login
E-mail: ${TO}

Esqueceu a senha (bem provável, já que é uma plataforma nova)? Crie uma nova em segundos:
https://biaquantis.bio/auth/forgot-password
(o link de redefinição chega no seu e-mail e vale por 30 minutos)

O QUE MUDOU NA NOVA BIA ACADEMY
  ✓ Os 12 módulos revisados e ampliados, liberados desde o 1º acesso
  ✓ Plataforma BIA integrada: Formulador de biotintas, Bioimpressão 3D em 6 fases,
    Organoid Builder, Pipeline, Protocolos, Chat IA, Notebook do Pesquisador
  ✓ 3 encontros online ao vivo com a Dra. Kamila Leichtweis
    (25/nov · 15/dez · 26/jan — todos às 19:00, horário de Brasília)
  ✓ Biblioteca ampliada: 65+ artigos científicos, white papers e e-books exclusivos
    (incluindo "Biofabricação em Ortopedia")
  ✓ Certificado por aula + certificado final (código único verificável)
  ✓ Projeto de biofabricação próprio, versionado automaticamente

Seu acesso como aluna já está ativo na nova plataforma — é só entrar com o seu e-mail.

Qualquer dúvida, é só responder este e-mail.

Boas-vindas de volta!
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
      <div style="margin-top:10px;font-size:11px;color:#8b7fb5;text-transform:uppercase;letter-spacing:1.5px;">Plataforma renovada</div>
    </div>

    <div style="background:linear-gradient(135deg,rgba(124,58,237,0.12),rgba(192,38,211,0.08));border:1px solid rgba(192,38,211,0.25);border-radius:16px;padding:28px;margin-bottom:24px;">
      <div style="display:inline-block;padding:4px 10px;background:rgba(16,185,129,0.15);border:1px solid rgba(16,185,129,0.3);border-radius:999px;color:#86efac;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:12px;">✓ Acesso liberado</div>
      <h1 style="margin:0 0 12px 0;font-size:24px;line-height:1.3;font-weight:800;color:#fff;">Olá, ${fn}! Bem-vinda de volta 🎉</h1>
      <p style="margin:0;font-size:15px;line-height:1.6;color:#c7bfe6;">Você fez parte da nossa primeira turma na <strong style="color:#fff;">plataforma antiga</strong> da BIA Academy — e temos uma novidade: reconstruímos tudo em uma <strong style="color:#fff;">plataforma nova</strong>, com conteúdo totalmente atualizado.</p>
    </div>

    <div style="text-align:center;margin:32px 0;">
      <a href="https://biaquantis.bio/auth/login" style="display:inline-block;padding:16px 36px;background:linear-gradient(135deg,#7c3aed,#c026d3);color:#fff;text-decoration:none;font-size:16px;font-weight:700;border-radius:12px;box-shadow:0 10px 30px rgba(124,58,237,0.3);">Entrar na nova plataforma →</a>
      <div style="margin-top:14px;font-size:12px;color:#8b7fb5;"><a href="https://biaquantis.bio/auth/login" style="color:#c7a7ff;">biaquantis.bio/auth/login</a></div>
    </div>

    <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:20px;margin-bottom:24px;">
      <h3 style="margin:0 0 12px 0;font-size:14px;font-weight:600;color:#fff;text-transform:uppercase;letter-spacing:0.5px;">🔑 Seu acesso</h3>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:6px 0;color:#8b7fb5;width:120px;">E-mail:</td><td style="padding:6px 0;color:#fff;font-family:monospace;">${TO}</td></tr>
      </table>
      <div style="margin-top:14px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.08);font-size:13px;color:#c7bfe6;line-height:1.5;">
        <strong style="color:#fff;">Esqueceu a senha?</strong> Bem provável, já que é uma plataforma nova — crie uma em segundos:
      </div>
      <div style="text-align:center;margin-top:12px;">
        <a href="https://biaquantis.bio/auth/forgot-password" style="display:inline-block;padding:10px 20px;background:rgba(124,58,237,0.15);border:1px solid rgba(124,58,237,0.4);color:#c7a7ff;text-decoration:none;font-size:13px;font-weight:600;border-radius:8px;">🔑 Criar nova senha</a>
        <div style="margin-top:8px;font-size:11px;color:#5b4f82;">O link de redefinição chega no seu e-mail e vale por 30 minutos</div>
      </div>
    </div>

    <div style="margin-bottom:28px;">
      <h3 style="margin:0 0 14px 0;font-size:15px;font-weight:700;color:#fff;">O que mudou na nova BIA Academy:</h3>
      <ul style="margin:0;padding-left:0;list-style:none;">
        <li style="padding:8px 0;color:#c7bfe6;font-size:14px;line-height:1.6;">✅ <strong style="color:#fff;">Os 12 módulos revisados e ampliados</strong>, liberados desde o 1º acesso</li>
        <li style="padding:8px 0;color:#c7bfe6;font-size:14px;line-height:1.6;">✅ <strong style="color:#fff;">Plataforma BIA integrada</strong> — Formulador de biotintas, Bioimpressão 3D em 6 fases, Organoid Builder, Pipeline, Protocolos, Chat IA, Notebook do Pesquisador</li>
        <li style="padding:8px 0;color:#c7bfe6;font-size:14px;line-height:1.6;">✅ <strong style="color:#fff;">3 encontros online ao vivo</strong> com a Dra. Kamila Leichtweis<br><span style="color:#8b7fb5;font-size:12px;margin-left:22px;">25/nov · 15/dez · 26/jan — todos às 19:00 (horário de Brasília)</span></li>
        <li style="padding:8px 0;color:#c7bfe6;font-size:14px;line-height:1.6;">✅ <strong style="color:#fff;">Biblioteca ampliada</strong>: 65+ artigos científicos, white papers e e-books exclusivos (incluindo <strong style="color:#fbbf24;">"Biofabricação em Ortopedia"</strong>)</li>
        <li style="padding:8px 0;color:#c7bfe6;font-size:14px;line-height:1.6;">✅ <strong style="color:#fff;">Certificado por aula</strong> + certificado final (código único verificável)</li>
        <li style="padding:8px 0;color:#c7bfe6;font-size:14px;line-height:1.6;">✅ Projeto de biofabricação próprio, versionado automaticamente</li>
      </ul>
    </div>

    <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:20px;margin-top:32px;text-align:center;">
      <p style="margin:0 0 10px 0;font-size:13px;color:#8b7fb5;line-height:1.6;">Seu acesso como aluna já está ativo na nova plataforma — é só entrar com o seu e-mail. Qualquer dúvida, é só responder este e-mail.</p>
      <p style="margin:0;font-size:13px;color:#c7bfe6;">Boas-vindas de volta!<br><strong style="color:#fff;">— Equipe Quantis Biotechnology</strong></p>
      <p style="margin:18px 0 0 0;font-size:11px;color:#5b4f82;"><a href="https://biaquantis.bio" style="color:#8b7fb5;text-decoration:none;">biaquantis.bio</a></p>
    </div>
  </div>
</body>
</html>`

async function main() {
  console.log(`📩 Para: ${TO} · CC: ${CC}`)
  console.log(`   Assunto: ${subject}`)
  if (DRY) {
    console.log("\n--- TEXTO (fallback) ---\n" + text)
    return
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: FROM, to: [TO], cc: [CC], reply_to: CC, subject, text, html,
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    console.error(`❌ Resend ${res.status}:`, JSON.stringify(data))
    process.exit(1)
  }
  console.log(`✅ ENVIADO · Resend ID: ${(data as { id?: string }).id}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
