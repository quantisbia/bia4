/**
 * BIA Academy · Desconto temporário no curso online (20% OFF) — R53
 * ─────────────────────────────────────────────────────────────────────
 * Pedido direto (2026-12-28): 20% de desconto no curso online até 05/01/2027.
 * Fica em arquivo separado (como o padrão já usado em src/lib/promo/black-friday.ts
 * com BF_PAYMENT_LINKS) para não conflitar com os testes que travam o único
 * link Asaas "cheio" (ASAAS_LINK) dentro de src/app/academy/page.tsx.
 *
 * Para encerrar a promoção antes da data: ACADEMY_PROMO_ACTIVE = false.
 * Para trocar o link de pagamento promocional: edite ACADEMY_PROMO_PAYMENT_LINK.
 */

export const ACADEMY_PROMO_ACTIVE = true
export const ACADEMY_PROMO_DISCOUNT_PCT = 20
/** Último dia da promoção (inclusive), fuso America/Sao_Paulo */
export const ACADEMY_PROMO_ENDS_AT = "2027-01-05T23:59:59-03:00"
export const ACADEMY_PROMO_ENDS_LABEL = "05/01/2027"
/** Link Asaas com o valor já promocional (20% OFF), confirmado em 2026-12-28. */
export const ACADEMY_PROMO_PAYMENT_LINK = "https://www.asaas.com/000/c/afwbp6n1kbpmhrec"

export function isAcademyPromoActive(now: Date = new Date()): boolean {
  if (!ACADEMY_PROMO_ACTIVE) return false
  return now.getTime() <= new Date(ACADEMY_PROMO_ENDS_AT).getTime()
}

/** Resolve o link de pagamento do curso online: promocional se a promo estiver ativa, senão o original. */
export function academyCheckoutLink(originalAsaasLink: string): string {
  return isAcademyPromoActive() ? ACADEMY_PROMO_PAYMENT_LINK : originalAsaasLink
}
