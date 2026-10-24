// Логотипи платіжних методів з Figma «Верифікація» (payment-methods, 48×24) — моки для історій.
// У продукті логотип методу приходить з каси разом з методом.

export const paymentLogos = {
  visa: new URL('./payments/visa.svg', import.meta.url).href,
  mastercard: new URL('./payments/mastercard.svg', import.meta.url).href,
  applePay: new URL('./payments/apay.svg', import.meta.url).href,
  googlePay: new URL('./payments/gpay.svg', import.meta.url).href,
  iban: new URL('./payments/iban.svg', import.meta.url).href,
};

export type PaymentLogo = keyof typeof paymentLogos;

export const paymentNames: Record<PaymentLogo, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  applePay: 'Apple Pay',
  googlePay: 'Google Pay',
  iban: 'IBAN',
};

/** Іконка Apple 12px для бейджа методу (кольором тексту). */
export const appleLogo = new URL('./payments/apple-logo.svg', import.meta.url).href;
