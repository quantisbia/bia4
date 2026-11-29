/**
 * BIA · Academy · R50 · Cursos presenciais divulgados na landing /academy
 *
 * Cursos da Quantis vendidos à parte da BIA Academy online. Cada um tem o seu
 * próprio link de inscrição no Asaas, que NÃO é o checkout da Academy
 * (ASAAS_LINK em src/app/academy/page.tsx). Os links ficam neste arquivo para
 * que a landing continue com um único link de checkout da Academy.
 *
 * Os textos de `summary`, `highlights` e `gifts` vêm da descrição publicada
 * pela Quantis na página de inscrição do curso (Asaas), consultada em 29/11/2026.
 */

export interface PresentialCourse {
  /** ID estável, usado em data-testid e nos eventos de analytics */
  id: string
  title: string
  subtitle: string
  /** Modalidade, como aparece na arte de divulgação */
  format: string
  dates: string
  location: string
  summary: string
  highlights: string[]
  gifts: string
  coordinator: { name: string; role: string }
  /** Arte de divulgação (em /public) */
  imageUrl: string
  imageAlt: string
  /** Link de inscrição e pagamento (Asaas) */
  enrollUrl: string
  /** Atalho para o e-book do curso na mesma página (opcional) */
  ebook?: { label: string; href: string }
}

export const BEYOND_COLLAGEN_COURSE: PresentialCourse = {
  id: "beyond-collagen-2027",
  title: "Beyond Collagen",
  subtitle: "Biofabricação e ciência da regeneração cutânea",
  format: "Formação teórica e prática",
  dates: "28 e 29 de janeiro de 2027",
  location: "Bayer — São Paulo (SP)",
  summary:
    "Compreenda o que acontece no tecido após uma intervenção estética. O curso conecta biologia celular, genética, " +
    "mecanobiologia e biomateriais à biofabricação de modelos cutâneos 3D, explorando novas formas de investigar a " +
    "saúde e a funcionalidade da pele.",
  highlights: [
    "Matriz extracelular, envelhecimento cutâneo e engenharia tecidual aplicados à estética e à inovação cosmética",
    "Imersão presencial com práticas e demonstrações técnicas",
    "Dois dias de práticas em laboratório",
  ],
  gifts:
    "QMatrix (matriz extracelular), biomateriais, kit educativo de biofabricação com guia prático de estudo, modelos 3D e press kit",
  coordinator: {
    name: "PhD Janaína Dernowsek",
    role: "CEO da Quantis Biotechnology · Geneticista · Especialista em Biofabricação Tecidual",
  },
  imageUrl: "/images/cursos/beyond-collagen-2027.jpg",
  imageAlt:
    "Arte do curso Beyond Collagen — Biofabricação e ciência da regeneração cutânea. Formação teórica e prática, " +
    "28 e 29 de janeiro de 2027, Bayer, São Paulo (SP). Coordenação científica: PhD Janaína Dernowsek. Brinde especial QMatrix.",
  enrollUrl: "https://www.asaas.com/000/c/9nzedgwxtixywefh",
  ebook: { label: "Baixar o e-book gratuito “Além do Colágeno”", href: "#ebooks-open" },
}

/** Cursos presenciais com inscrições abertas, na ordem em que aparecem na landing. */
export const PRESENTIAL_COURSES: PresentialCourse[] = [BEYOND_COLLAGEN_COURSE]
