import { z } from "zod/v4";

export const OrderLine = z.object({ name: z.string(), qty: z.number(), price: z.number() });

export const Order = z.object({
  id: z.uuid(),
  folio: z.number(),
  kind: z.enum(["mandado", "local"]),
  localId: z.string().nullable(),
  title: z.string(),
  detail: z.string().nullable(),
  pickup: z.string().nullable(),
  address: z.string(),
  lines: z.array(OrderLine),
  envio: z.number(),
  customerName: z.string(),
  customerPhone: z.string(),
  status: z.enum(["recibido", "preparando", "en_camino", "entregado", "cancelado"]),
  repartidorId: z.uuid().nullable(),
  repartidorName: z.string().nullable(),
  createdAt: z.iso.datetime({ offset: true }),
  // El pedido lo hizo quien llama.
  mine: z.boolean(),
});

export const ORDER_COLUMNS =
  "id, folio, kind, local_id, title, detail, pickup, address, lines, envio, customer_id, customer_name, customer_phone, status, repartidor_id, repartidor_name, created_at";

type Row = {
  id: string;
  folio: number;
  kind: string;
  local_id: string | null;
  title: string;
  detail: string | null;
  pickup: string | null;
  address: string;
  lines: unknown;
  envio: number;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  status: string;
  repartidor_id: string | null;
  repartidor_name: string | null;
  created_at: string;
};

export function toOrder(row: Row, userId: string): z.input<typeof Order> {
  const lines = z.array(OrderLine).safeParse(row.lines);
  return {
    id: row.id,
    folio: Number(row.folio),
    kind: row.kind === "mandado" ? "mandado" : "local",
    localId: row.local_id,
    title: row.title,
    detail: row.detail,
    pickup: row.pickup,
    address: row.address,
    lines: lines.success ? lines.data : [],
    envio: row.envio,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    status: z
      .enum(["recibido", "preparando", "en_camino", "entregado", "cancelado"])
      .parse(row.status),
    repartidorId: row.repartidor_id,
    repartidorName: row.repartidor_name,
    createdAt: new Date(row.created_at).toISOString(),
    mine: row.customer_id === userId,
  };
}
