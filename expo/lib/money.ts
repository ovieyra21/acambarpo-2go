/** Costo de envío de ejemplo, en pesos. */
export const ENVIO = 30;

export type Line = { name: string; qty: number; price: number };

export function subtotal(lines: readonly Line[]): number {
  return lines.reduce((sum, l) => sum + l.qty * l.price, 0);
}

/** Lo que paga el cliente: productos más un solo envío; sin productos no hay cobro. */
export function orderTotal(lines: readonly Line[], envio: number = ENVIO): number {
  const sub = subtotal(lines);
  return sub > 0 ? sub + envio : 0;
}

export function formatMXN(amount: number): string {
  const whole = Number.isInteger(amount);
  return `$${amount.toLocaleString("es-MX", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}
