/**
 * R50 · Curso presencial Beyond Collagen na landing /academy
 *
 * - dados do curso em src/lib/academy/courses.ts (datas, local, link de inscrição)
 * - a arte de divulgação existe em /public e é um JPEG
 * - a landing mostra a seção do curso, com a imagem e o botão apontando para o link do curso
 * - o checkout da BIA Academy online (ASAAS_LINK) continua o mesmo e separado do link do curso
 */
import { describe, it, expect } from "vitest"
import { readFileSync, existsSync } from "node:fs"
import { resolve } from "node:path"
import { BEYOND_COLLAGEN_COURSE, PRESENTIAL_COURSES } from "@/lib/academy/courses"

const ROOT = resolve(__dirname, "..")
const read = (p: string) => readFileSync(resolve(ROOT, p), "utf8")
const landing = read("src/app/academy/page.tsx")

const COURSE_LINK = "https://www.asaas.com/000/c/9nzedgwxtixywefh"
const ACADEMY_LINK = "https://www.asaas.com/c/iu7ym1dp93cei9zk"

describe("R50 · dados do curso Beyond Collagen", () => {
  it("título, datas e local conferem com a arte de divulgação", () => {
    expect(BEYOND_COLLAGEN_COURSE.title).toBe("Beyond Collagen")
    expect(BEYOND_COLLAGEN_COURSE.subtitle).toBe("Biofabricação e ciência da regeneração cutânea")
    expect(BEYOND_COLLAGEN_COURSE.format).toBe("Formação teórica e prática")
    expect(BEYOND_COLLAGEN_COURSE.dates).toBe("28 e 29 de janeiro de 2027")
    expect(BEYOND_COLLAGEN_COURSE.location).toBe("Bayer — São Paulo (SP)")
    expect(BEYOND_COLLAGEN_COURSE.coordinator.name).toBe("PhD Janaína Dernowsek")
    expect(BEYOND_COLLAGEN_COURSE.gifts).toContain("QMatrix")
  })

  it("o link de inscrição é o do curso, não o checkout da Academy", () => {
    expect(BEYOND_COLLAGEN_COURSE.enrollUrl).toBe(COURSE_LINK)
    expect(BEYOND_COLLAGEN_COURSE.enrollUrl).not.toBe(ACADEMY_LINK)
  })

  it("o curso está na lista exibida na landing", () => {
    expect(PRESENTIAL_COURSES).toContain(BEYOND_COLLAGEN_COURSE)
    expect(new Set(PRESENTIAL_COURSES.map((c) => c.id)).size).toBe(PRESENTIAL_COURSES.length)
  })

  it("a arte de divulgação existe em /public e é um JPEG", () => {
    expect(BEYOND_COLLAGEN_COURSE.imageUrl).toBe("/images/cursos/beyond-collagen-2027.jpg")
    const file = resolve(ROOT, "public", BEYOND_COLLAGEN_COURSE.imageUrl.slice(1))
    expect(existsSync(file)).toBe(true)
    const head = readFileSync(file).subarray(0, 3)
    expect([head[0], head[1], head[2]]).toEqual([0xff, 0xd8, 0xff])
    expect(BEYOND_COLLAGEN_COURSE.imageAlt.length).toBeGreaterThan(40)
  })
})

describe("R50 · seção do curso na landing /academy", () => {
  it("a landing percorre PRESENTIAL_COURSES e identifica a seção pelo id do curso", () => {
    expect(landing).toContain('import { PRESENTIAL_COURSES } from "@/lib/academy/courses"')
    expect(landing).toContain("PRESENTIAL_COURSES.map((course) =>")
    expect(landing).toContain("data-testid={`academy-section-course-${course.id}`}")
  })

  it("imagem e botão de inscrição usam os dados do curso", () => {
    expect(landing).toContain("src={course.imageUrl}")
    expect(landing).toContain("alt={course.imageAlt}")
    expect(landing).toContain("data-testid={`academy-course-cta-${course.id}`}")
    // os dois links da seção (imagem e botão) apontam para a inscrição do curso
    expect((landing.match(/href=\{course\.enrollUrl\}/g) ?? []).length).toBe(2)
    expect(landing).toContain("Inscrever-se no {course.title}")
  })

  it("os links de inscrição abrem em nova aba com rel seguro e registram o clique", () => {
    const start = landing.indexOf("PRESENTIAL_COURSES.map((course) =>")
    const end = landing.indexOf("</section>", landing.indexOf("</section>", start) + 1)
    const block = landing.slice(start, end)
    expect((block.match(/target="_blank"/g) ?? []).length).toBe(2)
    expect((block.match(/rel="noopener noreferrer"/g) ?? []).length).toBe(2)
    expect((block.match(/trackEvent\("course_enroll_clicked"/g) ?? []).length).toBe(2)
  })

  // R52 · Reposicionado para fora do fluxo principal da Academy, em seção
  // própria "Formações especializadas" — agora vem depois da biblioteca de
  // e-books (ebooks-open) e antes de "Para quem é?", não mais logo após o hero.
  it("a seção do curso vive em 'Formações especializadas', fora do fluxo principal (depois da biblioteca, antes de 'Para quem é?')", () => {
    const hero = landing.indexOf('data-testid="academy-cta-asaas-hero"')
    const ebooksOpen = landing.indexOf('data-testid="academy-section-ebooks-open"')
    const formacoes = landing.indexOf('data-testid="academy-section-formacoes-especializadas"')
    const course = landing.indexOf("academy-section-course-")
    const publico = landing.indexOf('data-testid="academy-section-publico"')
    expect(hero).toBeGreaterThan(-1)
    expect(formacoes).toBeGreaterThan(-1)
    expect(formacoes).toBeGreaterThan(ebooksOpen)
    expect(course).toBeGreaterThan(formacoes)
    expect(publico).toBeGreaterThan(course)
  })

  it("o checkout da BIA Academy não mudou e o link do curso não está escrito na landing", () => {
    expect(landing).toContain(`const ASAAS_LINK = "${ACADEMY_LINK}"`)
    expect(landing).not.toContain(COURSE_LINK)
  })
})
