/**
 * BIA · Academy · R13.14 · Biblioteca · White Papers Quantis
 *
 * Lista curada de white papers institucionais da Quantis Biotechnology,
 * usados como material de apoio (open access) na biblioteca da Academy.
 *
 * O primeiro item (QMatrix / esferoides) é um BRINDE público — fica
 * acessível sem login via /library/*.pdf para atrair alunos aos cursos.
 *
 * Como adicionar um novo white paper:
 *   1. Colocar o PDF em  /public/library/<slug>.pdf
 *   2. Adicionar entrada no array `QUANTIS_WHITE_PAPERS` abaixo
 *   3. Se `openAccess=true`, ele aparece também na landing /academy (CTA)
 */

export interface QuantisWhitePaper {
  /** ID estável, usado como key em listas */
  id: string
  /** Tipo do material — define posicionamento visual e cópia */
  kind?: "white-paper" | "ebook"
  /** Título completo (impresso em cards e no PDF) */
  title: string
  /** Subtítulo opcional (usado em e-books) */
  subtitle?: string
  /** Lista de autores — texto já formatado "Dra. X, Dr. Y" */
  authors: string[]
  /** Ano de publicação */
  year: number
  /** Categoria temática — ex: "Esferoides & MEC", "Biotintas", "Impressão 3D" */
  category: string
  /** Resumo técnico (3-6 linhas) para preview em cards */
  abstract: string
  /** Palavras-chave (chips coloridos no card) */
  keywords: string[]
  /**
   * URL pública do PDF (relativa à raiz do site).
   * Para materiais `restrictedToStudents=true`, este path NUNCA deve existir
   * em /public/library — o arquivo real fica em `/private-library/` e é
   * servido via /api/library/download/[id] após checar matrícula.
   * Para materiais open-access, pode apontar direto para /public/library/*.pdf.
   */
  pdfUrl: string
  /**
   * Path do arquivo PDF relativo à raiz do REPO (fora de /public).
   * Obrigatório para materiais `restrictedToStudents=true`.
   * Ex: "private-library/ebook-biofabricacao-ortopedia-2026.pdf"
   * O servidor usa isso para ler o arquivo via fs.readFile e stream pro cliente.
   */
  privateFilePath?: string
  /** URL de thumbnail/capa (opcional) — mostra na landing / card.
   *  Capas PODEM ficar em /public (são só preview, não o conteúdo protegido). */
  coverUrl?: string
  /** Público-alvo específico (ex: "Médicos ortopedistas") */
  audience?: string
  /** Número de páginas */
  pages: number
  /** Tamanho do PDF em MB (para mostrar antes do download) */
  sizeMb: number
  /** Idioma — "pt-BR", "en-US" */
  language: "pt-BR" | "en-US" | "es-ES"
  /**
   * Se true, acessível sem login (brinde público via /library/*.pdf direto
   * ou via /api/library/lead → redirect ao PDF após captura de lead).
   */
  openAccess: boolean
  /**
   * Se true, SÓ é liberado para alunos BIA Academy com matrícula ACTIVE ou
   * COMPLETED. É mutuamente exclusivo com `openAccess` — se um e-book é
   * restricted, não pode ser open-access ao mesmo tempo.
   * Enforcement: rota /api/library/download/[id] faz o check server-side,
   * e o arquivo físico NÃO fica em /public (fica em /private-library).
   */
  restrictedToStudents?: boolean
  /**
   * R51 · Se true, o formulário de download deste material também pede o celular
   * (campo obrigatório). Só faz sentido em materiais open-access, que passam pelo
   * formulário de /api/library/lead.
   */
  requiresPhone?: boolean
  /** Citação formatada no padrão da Quantis */
  citation: string
  /** Patente relacionada (opcional) — ex: "BR102021019538-0A" */
  relatedPatent?: string
  /** DOI (opcional) */
  doi?: string
}

/* ═══════════════════════════════════════════════════════════════════════════
   WHITE PAPERS QUANTIS — material institucional curado
═══════════════════════════════════════════════════════════════════════════ */

export const QUANTIS_WHITE_PAPERS: QuantisWhitePaper[] = [
  {
    id: "qmatrix-esferoides-2026",
    kind: "white-paper",
    title:
      "QMatrix: Agregação de esferoides em células com baixa produção de matriz extracelular",
    authors: ["Dra. Kamila Leichtweis", "Dr. Lucas Guarnier"],
    year: 2026,
    category: "Esferoides & Matriz Extracelular",
    abstract:
      "White paper técnico que apresenta a tecnologia QMatrix da Quantis Biotechnology — uma matriz extracelular humana descelularizada e processada, " +
      "desenvolvida para resgatar a capacidade de agregação de linhagens celulares com baixa produção endógena de MEC (ex: L929, HEK293). " +
      "O estudo demonstra que, com QMatrix a 200µg/mL, a esfericidade de esferoides de L929 passa de 0.52 para 0.95 em apenas 24h, " +
      "viabilizando ensaios 3D reprodutíveis com linhagens antes consideradas 'não-formadoras'. Inclui protocolo passo-a-passo, " +
      "comparação com colágeno tipo I e Matrigel, controle de qualidade e discussão de aplicações em bioprinting e drug screening.",
    keywords: [
      "esferoides",
      "matriz extracelular",
      "QMatrix",
      "L929",
      "colágeno tipo I",
      "MEC humana",
      "bioprinting",
      "cultura 3D",
    ],
    pdfUrl: "/library/quantis-white-paper-qmatrix-esferoides-2026.pdf",
    pages: 13,
    sizeMb: 1.67,
    language: "pt-BR",
    openAccess: true,
    citation:
      "Leichtweis, K.; Guarnier, L. QMatrix: Agregação de esferoides em células com baixa produção de matriz extracelular. " +
      "Quantis Biotechnology, White Paper técnico, Outubro de 2026, 13p.",
    relatedPatent: "BR102021019538-0A",
  },
  {
    // R51 · E-book do curso Beyond Collagen. Download aberto a qualquer pessoa,
    // liberado depois do formulário (nome, celular, e-mail e empresa). Para os
    // alunos da Academy aparece na biblioteca, com download direto.
    id: "ebook-alem-do-colageno-2026",
    kind: "ebook",
    title: "Além do Colágeno: O Futuro da Estética Regenerativa",
    subtitle:
      "Matriz extracelular, mecanobiologia, envelhecimento cutâneo e a próxima geração de biomateriais para a estética e a indústria cosmética",
    authors: ["Dra. Janaína Dernowsek, PhD"],
    year: 2026,
    category: "Estética Regenerativa · Matriz Extracelular",
    audience:
      "Dermatologistas, médicos estetas, cirurgiões plásticos, farmacêuticos estetas, biomédicos, formuladores cosméticos e pesquisadores de biomateriais",
    abstract:
      "E-book técnico de 26 páginas (Vol. 03 da linha editorial Quantis) sobre matriz extracelular, mecanobiologia e envelhecimento cutâneo aplicados à estética e à indústria cosmética. " +
      "Em 14 capítulos e quatro partes, o material percorre: a biologia fundamental da pele (a pele além da barreira física, a matriz extracelular como microambiente celular, " +
      "o que muda no envelhecimento e como as células sentem a rigidez do tecido); uma análise crítica das tecnologias atuais (cicatrização, regeneração e rejuvenescimento, " +
      "bioestimuladores de colágeno, os riscos de estimular demais e os limites do ácido hialurônico isolado); a nova geração da estética e dos cosméticos " +
      "(reconstrução do microambiente, cosméticos biomiméticos, lições da medicina regenerativa e pele humana 3D como ferramenta para a indústria); " +
      "e o caminho da ciência ao mercado (como comprovar a remodelação fisiológica de um biomaterial, segurança, marco regulatório e oportunidades). " +
      "Inclui estudos de caso da literatura, tabelas comparativas e referências selecionadas.",
    keywords: [
      "matriz extracelular",
      "mecanobiologia",
      "envelhecimento cutâneo",
      "bioestimuladores de colágeno",
      "ácido hialurônico",
      "cosméticos biomiméticos",
      "pele humana 3D",
      "estética regenerativa",
      "biomateriais",
    ],
    pdfUrl: "/library/ebook-alem-do-colageno-estetica-regenerativa-2026.pdf",
    coverUrl: "/library/ebook-assets/cover-alem-do-colageno-2026.jpg",
    pages: 26,
    sizeMb: 1.83,
    language: "pt-BR",
    openAccess: true,
    requiresPhone: true,
    citation:
      "Dernowsek, J. Além do Colágeno: O Futuro da Estética Regenerativa. " +
      "Quantis Biotechnology / BIA Academy, E-book técnico, Vol. 03, 1ª ed., 2026/2027, 26p.",
  },
  {
    // R34.2 · E-book técnico Vol. 02 (substitui o documento institucional da
    // imersão, que saiu da biblioteca). Restrito a alunos, como o Vol. 01.
    id: "ebook-biofabricacao-odontologia-2026",
    kind: "ebook",
    title: "Biofabricação em Odontologia",
    subtitle: "Do dente perdido ao tecido oral bioimpresso",
    authors: ["Equipe editorial Quantis Biotechnology", "BIA Academy"],
    year: 2026,
    category: "Aplicações Clínicas · Odontologia",
    audience: "Cirurgiões-dentistas, cirurgiões bucomaxilofaciais, endodontistas, periodontistas, implantodontistas, residentes, pós-graduandos em engenharia biomédica e pesquisadores em regeneração oral",
    abstract:
      "E-book técnico-educacional de 50 páginas (Vol. 02 da coleção BIA Academy) que percorre a biofabricação oral do dente perdido ao tecido bioimpresso. " +
      "Em 11 capítulos ilustrados com figuras open-access (CC-BY) e ilustrações originais Quantis, o guia cobre: o problema odontológico (edentulismo, limites do implante, remodelação do rebordo); " +
      "anatomia oral para engenheiros (esmalte, dentina, polpa, cemento, PDL, osso alveolar); biomateriais odontológicos (PCL, PLGA, β-TCP, HA, biovidro, GelMA, fibrina, dECM); " +
      "arquitetura tecido-específica (complexo dentina–polpa, microcanais, PDL orientado, TPMS); células da cavidade oral (DPSC, SCAP, PDLSC, GMSC); polpa e endodontia regenerativa; " +
      "periodonto e mucosa oral (GTR, scaffolds multifásicos, epitélio estratificado); casos clínicos reais (mandíbula impressa, ATM 5 anos, metanálise maxilofacial); " +
      "avaliação pré-clínica (μCT, histologia, DSPP/DMP-1, push-out); caminho regulatório (RDC 751/2022, RDC 338/2020, 510(k) × PMA, ISO 13485/10993); " +
      "e como um dentista começa (pipeline CBCT → CAD → impressão, checklist, armadilhas). Inclui glossário, referências essenciais, pesquisadores de referência e sociedades/congressos.",
    keywords: [
      "odontologia regenerativa",
      "engenharia tecidual oral",
      "osso alveolar",
      "complexo dentina–polpa",
      "endodontia regenerativa",
      "periodonto",
      "DPSC",
      "PCL",
      "β-TCP",
      "GelMA",
      "CBCT → CAD",
      "ANVISA",
      "ISO 13485",
    ],
    // pdfUrl é o PATH PÚBLICO da rota protegida; o arquivo real está em src/content/ebooks/.
    pdfUrl: "/api/library/download/ebook-biofabricacao-odontologia-2026",
    privateFilePath: "src/content/ebooks/ebook-biofabricacao-odontologia-2026.pdf",
    coverUrl: "/library/ebook-assets/cover-odontologia-2026.jpg",
    pages: 50,
    sizeMb: 9.1,
    language: "pt-BR",
    openAccess: false,          // ⬅ PRIVADO
    restrictedToStudents: true, // ⬅ só alunos BIA Academy ACTIVE/COMPLETED
    citation:
      "Dernowsek, J. et al. Biofabricação em Odontologia — do dente perdido ao tecido oral bioimpresso. " +
      "BIA Academy / Quantis Biotechnology, 1ª ed., 2026, 50p. Exclusivo para alunos da BIA Academy — biaquantis.bio/academy",
  },
  {
    id: "ebook-biofabricacao-ortopedia-2026",
    kind: "ebook",
    title: "Biofabricação em Ortopedia",
    subtitle: "Do defeito ósseo crítico ao implante bioimpresso paciente-específico",
    authors: ["Equipe editorial Quantis Biotechnology", "BIA Academy"],
    year: 2026,
    category: "Aplicações Clínicas · Ortopedia",
    audience: "Médicos ortopedistas, cirurgiões bucomaxilofaciais, residentes e pesquisadores em engenharia tecidual musculoesquelética",
    abstract:
      "E-book técnico-educacional de 53 páginas que percorre a biofabricação ortopédica do defeito ósseo crítico ao implante bioimpresso paciente-específico. " +
      "Em 10 capítulos ricamente ilustrados — com imagens originais e figuras open-access de artigos CC-BY da Nature, Frontiers e Springer — o guia cobre: " +
      "anatomia e biologia óssea para engenheiros, biomateriais (PCL, PLA, hidroxiapatita, β-TCP, biovidro), arquitetura 3D (TPMS gyroid, Voronoi, pore size 300-500 μm), " +
      "fontes de MSC e pré-vascularização com HUVEC, cartilagem articular (os desafios de hipertrofia), " +
      "casos clínicos reais (AuriNovo, Instituto Gandu, mandíbula impressa belga, Humacyte), avaliação pré-clínica (μCT, histomorfometria, ensaios mecânicos), " +
      "caminho regulatório (ANVISA, FDA 510(k) × PMA, ISO 13485/10993, TRL 1-9), e guia prático para o ortopedista começar hoje. Inclui glossário, " +
      "referências com DOI, 11 pesquisadores de referência e congressos/sociedades (TERMIS, ORS, AAOS, SBB, SBOT, SBCBMF).",
    keywords: [
      "ortopedia",
      "biofabricação",
      "scaffold ósseo",
      "PCL",
      "hidroxiapatita",
      "TPMS gyroid",
      "paciente-específico",
      "ANVISA",
      "FDA",
      "ISO 13485",
      "cartilagem articular",
      "MSC",
      "pré-vascularização",
    ],
    // pdfUrl aqui é o PATH PÚBLICO da rota protegida — NÃO é o arquivo real.
    // A rota /api/library/download/ebook-biofabricacao-ortopedia-2026 autentica
    // e serve o arquivo de /private-library/.
    pdfUrl: "/api/library/download/ebook-biofabricacao-ortopedia-2026",
    privateFilePath: "src/content/ebooks/ebook-biofabricacao-ortopedia-2026.pdf",
    coverUrl: "/library/ebook-assets/ai-cover.jpg",
    pages: 53,
    sizeMb: 3.9,
    language: "pt-BR",
    openAccess: false,         // ⬅ PRIVADO
    restrictedToStudents: true, // ⬅ só alunos BIA Academy ACTIVE/COMPLETED
    citation:
      "Dernowsek, J. et al. Biofabricação em Ortopedia — do defeito ósseo crítico ao implante bioimpresso paciente-específico. " +
      "BIA Academy / Quantis Biotechnology, 1ª ed., 2026, 53p. Exclusivo para alunos da BIA Academy — biaquantis.bio/academy",
  },
  {
    id: "ebook-limitacoes-desafios-biofabricacao-2026",
    kind: "ebook",
    title: "Limitações e desafios da biofabricação",
    subtitle: "O estado da arte em 2024–2026 e o que ele significa para o seu projeto",
    authors: ["BIA Academy", "Equipe editorial Quantis Biotechnology"],
    year: 2026,
    category: "Estado da arte · Estratégia de projeto",
    audience: "Alunos de pós-graduação, pesquisadores e empreendedores que vão desenhar um projeto em biofabricação",
    abstract:
      "Leitura estratégica de 18 páginas que atualiza a Parte 5 da aula Introdução à Biofabricação com as 27 principais revisões publicadas entre 2024 e 2026 (todas com DOI verificado). " +
      "Mapeia o que mudou em cada gargalo — vascularização (da geometria do canal à maturação biológica do vaso), trilema resolução × velocidade × volume, trade-off das biotintas, " +
      "controle de qualidade em tempo real, organoides como blocos de construção, imunidade como parâmetro de projeto, bioimpressão in situ / in vivo e os limites de validação da IA. " +
      "Inclui o panorama regulatório comparado (UE · EUA · China · Austrália · ANVISA), o que os ensaios clínicos registrados ensinam, uma matriz maturidade × oportunidade com 10 frentes, " +
      "as 7 decisões que separam projetos que avançam, um guia para ler revisões criticamente e a ponte com as 6 fases da BIA. Cada seção termina com 'O que isso muda para o seu projeto'.",
    keywords: [
      "estado da arte",
      "vascularização",
      "reprodutibilidade",
      "biotintas",
      "organoides",
      "bioimpressão in situ",
      "IA",
      "regulação",
      "ANVISA",
      "translação clínica",
      "estratégia de projeto",
      "revisões 2024–2026",
    ],
    pdfUrl: "/api/library/download/ebook-limitacoes-desafios-biofabricacao-2026",
    privateFilePath: "src/content/ebooks/ebook-limitacoes-desafios-biofabricacao-2026.pdf",
    coverUrl: "/library/ebook-assets/cover-limitacoes-desafios-2026.jpg",
    pages: 18,
    sizeMb: 0.13,
    language: "pt-BR",
    openAccess: false,
    restrictedToStudents: true,
    citation:
      "BIA Academy. Limitações e desafios da biofabricação — o estado da arte em 2024–2026 e o que ele significa para o seu projeto. " +
      "Quantis Biotechnology, complemento de leitura do Módulo 1, novembro de 2026, 18p. Exclusivo para alunos da BIA Academy — biaquantis.bio/academy",
  },
  {
    id: "ebook-hidrogeis-regenerativos-2026",
    kind: "ebook",
    title: "Hidrogéis regenerativos: da pele ao osso",
    subtitle: "Composição, evidências científicas, panorama regulatório e tempo de desenvolvimento",
    authors: ["Dra. Janaína Dernowsek, PhD", "Quantis Biotechnology"],
    year: 2026,
    category: "Biomateriais · Hidrogéis Regenerativos",
    audience:
      "Pesquisadores, médicos, biomédicos, engenheiros de tecidos, profissionais regulatórios e estudantes de pós-graduação em medicina regenerativa e biomateriais",
    abstract:
      "E-book técnico de 26 páginas que mapeia o panorama de biomateriais em medicina regenerativa a partir de evidências públicas sobre hidrogéis bioativos. " +
      "Percorre, produto a produto, com composição, evidência clínica, cronologia de desenvolvimento e status regulatório: ECMT-100 WMD (MEC para feridas, FDA 510(k) 2026), " +
      "Regranex/becaplermin (FDA 1997), Hemastyl (FDA 510(k) 2025), Skinvive by Juvéderm (FDA PMA), GelrinC (CE Israel, cartilagem), BST-CarGel e ChondroFiller (cartilagem articular), " +
      "Cartistem (terapia celular MFDS Coreia), CartRevive e VentriGel (plataformas investigacionais em cartilagem e coração), i-FACTOR (FDA PMA, fusão óssea), " +
      "MEC humana biofabricada (FDM-gel, Hutrigel) e Intrasite Gel (registrado na Anvisa). Inclui tabela comparativa de propriedades e limitações de 10 biomateriais " +
      "(ácido hialurônico, colágeno, GelMA, alginato, quitosana, PEG, CMC, fibrina, MEC descelularizada e MEC humana biofabricada), panorama regulatório brasileiro " +
      "(RDC 751/2022, RDC 848/2024), cronologia comparada de tempo de P&D de cada tecnologia e 34 referências bibliográficas com DOI.",
    keywords: [
      "hidrogéis regenerativos",
      "medicina regenerativa",
      "biomateriais",
      "matriz extracelular",
      "cartilagem articular",
      "regeneração óssea",
      "cicatrização de feridas",
      "FDA 510(k)",
      "panorama regulatório",
      "ANVISA",
      "GelMA",
      "MEC descelularizada",
    ],
    // pdfUrl é o PATH PÚBLICO da rota protegida; o arquivo real está em src/content/ebooks/.
    pdfUrl: "/api/library/download/ebook-hidrogeis-regenerativos-2026",
    privateFilePath: "src/content/ebooks/ebook-hidrogeis-regenerativos-2026.pdf",
    coverUrl: "/library/ebook-assets/cover-hidrogeis-regenerativos-2026.jpg",
    pages: 26,
    sizeMb: 5.85,
    language: "pt-BR",
    openAccess: false,          // ⬅ PRIVADO
    restrictedToStudents: true, // ⬅ só alunos BIA Academy ACTIVE/COMPLETED
    citation:
      "Dernowsek, J. Hidrogéis regenerativos: da pele ao osso — panorama de biomateriais em medicina regenerativa. " +
      "Quantis Biotechnology / BIA Academy, edição pública, dezembro de 2026, 26p. Exclusivo para alunos da BIA Academy — biaquantis.bio/academy",
  },
]

/* ─────────────────────────────────────────────────────────────────────────
   Helpers
───────────────────────────────────────────────────────────────────────── */

/** Retorna apenas os white papers de acesso público (brindes) */
export function getOpenAccessWhitePapers(): QuantisWhitePaper[] {
  return QUANTIS_WHITE_PAPERS.filter((wp) => wp.openAccess)
}

/** Busca white paper por ID */
export function getWhitePaperById(id: string): QuantisWhitePaper | undefined {
  return QUANTIS_WHITE_PAPERS.find((wp) => wp.id === id)
}

/** White paper em destaque para CTA na landing /academy — pega o white-paper primeiro */
export function getFeaturedWhitePaper(): QuantisWhitePaper | undefined {
  // Prioriza o white paper QMatrix (kind=white-paper), e-books têm seção própria
  return (
    QUANTIS_WHITE_PAPERS.find((wp) => wp.openAccess && wp.kind === "white-paper") ??
    QUANTIS_WHITE_PAPERS.find((wp) => wp.openAccess)
  )
}

/** Retorna apenas os e-books educacionais open-access (sem a flag restrictedToStudents). */
export function getOpenAccessEbooks(): QuantisWhitePaper[] {
  return QUANTIS_WHITE_PAPERS.filter(
    (wp) => wp.openAccess && wp.kind === "ebook" && !wp.restrictedToStudents,
  )
}

/** Retorna todos os materiais open-access (white papers + ebooks) para a biblioteca interna */
export function getAllOpenAccessMaterials(): QuantisWhitePaper[] {
  return QUANTIS_WHITE_PAPERS.filter((wp) => wp.openAccess)
}

/**
 * R13.15.2 · Retorna e-books EXCLUSIVOS para alunos matriculados.
 * Esses aparecem como "brinde da matrícula" na landing /academy (teaser) e
 * como material completo na biblioteca interna /academy/(app)/library.
 */
export function getStudentOnlyEbooks(): QuantisWhitePaper[] {
  return QUANTIS_WHITE_PAPERS.filter(
    (wp) => wp.kind === "ebook" && wp.restrictedToStudents === true,
  )
}

/**
 * R13.15.2 · Busca material protegido por ID para a rota de download.
 * Garante que só retorna se for restrictedToStudents=true E tiver privateFilePath.
 * Rejeita se o material é open-access (deve usar o fluxo normal /library/*.pdf).
 */
export function getStudentOnlyMaterialById(id: string): QuantisWhitePaper | undefined {
  const wp = QUANTIS_WHITE_PAPERS.find((m) => m.id === id)
  if (!wp) return undefined
  if (!wp.restrictedToStudents) return undefined
  if (!wp.privateFilePath) return undefined
  return wp
}

/**
 * R13.15.2 · Lista TODOS os materiais acessíveis a quem tem matrícula ativa:
 * - Open-access (white papers e e-books públicos)
 * - Restritos a alunos (brindes da matrícula)
 * Usado em /academy/(app)/library para alunos logados.
 */
export function getAllStudentAccessibleMaterials(): QuantisWhitePaper[] {
  return QUANTIS_WHITE_PAPERS.filter(
    (wp) => wp.openAccess || wp.restrictedToStudents === true,
  )
}
