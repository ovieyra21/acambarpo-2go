import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Order, ORDER_COLUMNS, toOrder } from "@/lib/api-schemas/order";

export const Route = createFileRoute("/api/public/orders")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listOrders",
        // Los pedidos que quien llama puede ver: los suyos, los de su local, sus entregas y los mandados libres.
        output: z.object({ orders: z.array(Order) }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("orders")
            .select(ORDER_COLUMNS)
            .order("created_at", { ascending: false })
            .order("id")
            .limit(200);
          if (error) throw error;
          return { orders: data.map((row) => toOrder(row, userId)) };
        },
      }),
      apiPost({
        name: "createOrder",
        input: z.object({
          kind: z.enum(["mandado", "local"]),
          address: z.string().trim().min(3).max(200),
          detail: z.string().trim().min(3).max(500).optional(),
          pickup: z.string().trim().max(200).optional(),
          localId: z.string().max(60).optional(),
          items: z
            .array(z.object({ productId: z.uuid(), qty: z.number().int().min(1).max(20) }))
            .max(50)
            .optional(),
        }),
        output: Order,
        handler: async ({ input, supabase, userId }) => {
          let id: string | null;
          if (input.kind === "mandado") {
            if (!input.detail) throw apiError(400, "Falta el mandado");
            const res = await supabase.rpc("place_errand", {
              _detail: input.detail,
              _pickup: input.pickup ?? "",
              _address: input.address,
            });
            if (res.error) throw res.error;
            id = res.data;
          } else {
            if (!input.localId || !input.items?.length) throw apiError(400, "Faltan productos");
            const res = await supabase.rpc("place_local_order", {
              _local_id: input.localId,
              _items: input.items.map((i) => ({ product_id: i.productId, qty: i.qty })),
              _address: input.address,
            });
            if (res.error) throw res.error;
            id = res.data;
          }
          if (!id) throw apiError(400, "No se pudo crear el pedido");
          const { data, error } = await supabase
            .from("orders")
            .select(ORDER_COLUMNS)
            .eq("id", id)
            .single();
          if (error) throw error;
          return toOrder(data, userId);
        },
      }),
    ),
  },
});
