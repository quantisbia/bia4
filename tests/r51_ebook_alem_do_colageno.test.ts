/**
 * R51 · E-book gratuito "Além do Colágeno" com formulário de download
 *
 * - entrada na biblioteca: open-access, pede celular, PDF e capa existem em /public
 * - formulário (BrindeDownloadGate) com o campo de celular quando requirePhone
 * - POST /api/library/lead: exige celular neste e-book, grava no lead, e o QMatrix segue sem celular
 * - landing /academy: card do e-book com o formulário e atalho na seção do curso
 * - coluna phone no schema, na migration, na tela de leads e no CSV
 */
import { describe, it, expect, vi, beforeEach } from "vitest"
import { readFileSync, existsSync, statSync } from "node:fs"
import { resolve } from "node:path"

const { upsert } = vi.hoisted(() => ({
  upsert: vi.fn(async (_args: unknown) => ({ id: "lead_teste", downloadCount: 1 })),
}))
vi.mock("@/lib/db/prisma", () => ({ prisma: { libraryLead: { upsert: (a: unknown) => upsert(a) } } }))

import { POST } from "@/app/api/library/lead/route"
import {
  getWhitePaperById, getOpenAccessEbooks, getStudentOnlyEbooks, getFeaturedWhitePaper,
  getAllStudentAccessibleMaterials, getStudentOnlyMaterialById,
} from "@/lib/academy/library-content"
import { BEYOND_COLLAGEN_COURSE } from "@/lib/academy/courses"

const ROOT = resolve(__dirname, "..")
const read = (p: string) => readFileSync(resolve(ROOT, p), "utf8")
const ID = "ebook-alem-do-colageno-2026"
const ebook = getWhitePaperById(ID)!

const post = (body: Record<string, unknown>) =>
  POST(new Request("http://localhost/api/library/lead", {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": "vitest" },
    body: JSON.stringify(body),
  }) as never)
const lead = { resourceId: ID, name: "Maria Teste", email: "Maria@Exemplo.com", institution: "Clínica Exemplo" }
type UpsertArgs = { create: Record<string, unknown>; update: Record<string, unknown> }
const lastUpsert = () => upsert.mock.calls[upsert.mock.calls.length - 1][0] as UpsertArgs

describe("R51 · e-book na biblioteca", () => {
  it("título, autora e ficha conferem com o expediente do e-book", () => {
    expect(ebook.title).toBe("Além do Colágeno: O Futuro da Estética Regenerativa")
    expect(ebook.authors).toEqual(["Dra. Janaína Dernowsek, PhD"])
    expect(ebook.kind).toBe("ebook")
    expect(ebook.pages).toBe(26)
    expect(ebook.language).toBe("pt-BR")
  })

  it("é aberto com formulário: open-access, não restrito a alunos, pede celular", () => {
    expect(ebook.openAccess).toBe(true)
    expect(ebook.restrictedToStudents).toBeFalsy()
    expect(ebook.requiresPhone).toBe(true)
    expect(getStudentOnlyMaterialById(ID)).toBeUndefined()
  })

  it("aparece nos e-books gratuitos da landing e na biblioteca dos alunos", () => {
    expect(getOpenAccessEbooks().map((e) => e.id)).toContain(ID)
    expect(getAllStudentAccessibleMaterials().map((e) => e.id)).toContain(ID)
    expect(getStudentOnlyEbooks().map((e) => e.id)).not.toContain(ID)
  })

  it("o brinde em destaque da landing continua sendo o white paper QMatrix", () => {
    expect(getFeaturedWhitePaper()?.id).toBe("qmatrix-esferoides-2026")
    expect(getWhitePaperById("qmatrix-esferoides-2026")?.requiresPhone).toBeFalsy()
  })

  it("o PDF existe em /public, é um PDF e o tamanho informado confere", () => {
    expect(ebook.pdfUrl).toBe("/library/ebook-alem-do-colageno-estetica-regenerativa-2026.pdf")
    const file = resolve(ROOT, "public", ebook.pdfUrl.slice(1))
    expect(existsSync(file)).toBe(true)
    expect(readFileSync(file).subarray(0, 5).toString("latin1")).toBe("%PDF-")
    expect(Math.abs(statSync(file).size / 1_000_000 - ebook.sizeMb)).toBeLessThan(0.05)
  })

  it("a capa existe em /public e é um JPEG", () => {
    const file = resolve(ROOT, "public", ebook.coverUrl!.slice(1))
    expect(existsSync(file)).toBe(true)
    const head = readFileSync(file).subarray(0, 3)
    expect([head[0], head[1], head[2]]).toEqual([0xff, 0xd8, 0xff])
  })
})

describe("R51 · POST /api/library/lead", () => {
  beforeEach(() => upsert.mockClear())

  it("sem celular, este e-book responde 400 e nada é gravado", async () => {
    const res = await post(lead)
    expect(res.status).toBe(400)
    expect((await res.json()).error).toMatch(/celular/i)
    expect(upsert).not.toHaveBeenCalled()
  })

  it("celular curto demais responde 400", async () => {
    const res = await post({ ...lead, phone: "9999-8888" })
    expect(res.status).toBe(400)
    expect(upsert).not.toHaveBeenCalled()
  })

  it("com celular válido grava o lead e devolve o endereço do PDF", async () => {
    const res = await post({ ...lead, phone: "(11) 91234-5678" })
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.downloadUrl).toBe(ebook.pdfUrl)
    expect(upsert).toHaveBeenCalledTimes(1)
    const args = lastUpsert()
    expect(args.create.phone).toBe("(11) 91234-5678")
    expect(args.create.email).toBe("maria@exemplo.com")
    expect(args.create.institution).toBe("Clínica Exemplo")
    expect(args.create.resourceTitle).toBe(ebook.title)
    expect(args.update.phone).toBe("(11) 91234-5678")
  })

  it("o white paper QMatrix continua aceitando o formulário sem celular", async () => {
    const res = await post({ ...lead, resourceId: "qmatrix-esferoides-2026" })
    expect(res.status).toBe(200)
    const args = lastUpsert()
    expect(args.create.phone).toBeNull()
    expect(args.update.phone).toBeUndefined()
  })
})

describe("R51 · formulário, landing e admin", () => {
  const gate = read("src/app/academy/_components/BrindeDownloadGate.tsx")
  const landing = read("src/app/academy/page.tsx")

  it("o formulário tem o campo de celular obrigatório, exibido só com requirePhone", () => {
    expect(gate).toMatch(/requirePhone\?: boolean/)
    expect(gate).toMatch(/\{requirePhone && \(/)
    expect(gate).toMatch(/name="phone"[^>]*required/)
    expect(gate).toContain("Celular / WhatsApp")
    expect(gate).toContain("Instituição / Empresa")
    expect(gate).toMatch(/phone:\s+String\(fd\.get\("phone"\)/)
  })

  it("a landing mostra os e-books gratuitos com capa e passa requirePhone ao formulário", () => {
    const start = landing.indexOf('data-testid="academy-section-ebooks-open"')
    const block = landing.slice(start, landing.indexOf("Para quem é?", start))
    expect(start).toBeGreaterThan(-1)
    expect(block).toContain("<BrindeDownloadGate")
    expect(block).toContain("requirePhone={eb.requiresPhone === true}")
    expect(block).toContain("src={eb.coverUrl}")
    expect(block).toContain("nome, celular, e-mail e empresa")
  })

  it("a seção do curso Beyond Collagen leva ao e-book", () => {
    expect(BEYOND_COLLAGEN_COURSE.ebook?.href).toBe("#ebooks-open")
    expect(landing).toContain('id="ebooks-open"')
    expect(landing).toContain("href={course.ebook.href}")
  })

  it("a coluna phone existe no schema e na migration", () => {
    const schema = read("prisma/schema.prisma")
    const model = schema.slice(schema.indexOf("model LibraryLead {"), schema.indexOf('@@map("library_leads")'))
    expect(model).toMatch(/\n\s+phone\s+String\?/)
    const sql = read("prisma/migrations/20261129000001_r51_library_lead_phone/migration.sql")
    expect(sql).toMatch(/ALTER TABLE "library_leads" ADD COLUMN "phone" TEXT;/)
  })

  it("o celular aparece na tela de leads e no CSV", () => {
    const admin = read("src/app/dashboard/admin/academy/leads/page.tsx")
    expect(admin).toContain(">Celular</th>")
    expect(admin).toContain('{l.phone ?? "—"}')
    const csv = read("src/app/api/library/leads/export/route.ts")
    expect(csv).toContain('"nome", "email", "celular", "instituicao"')
    expect(csv).toContain('l.phone ?? ""')
  })
})
