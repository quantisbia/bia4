-- R51 · Celular do lead
-- O formulário de download dos e-books gratuitos passa a pedir o celular.
-- Coluna opcional: os leads antigos e os materiais que não pedem celular ficam com NULL.

ALTER TABLE "library_leads" ADD COLUMN "phone" TEXT;
