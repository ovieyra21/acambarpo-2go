import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { Order, ORDER_COLUMNS, toOrder } from "@/lib/api-schemas/order";

export const Route = createFileRoute("/api/public/orders/$id/assign")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "assignOrder",
        // Solo el local del pedido asigna repartidor, antes de que salga.
        input: z.object({ id: z.uuid(), repartidorId: z.uuid() }),
        output: Order,
        handler: async ({ input, supabase, userId }) => {
          const res = await supabase.rpc("assign_order", {
            _id: input.id,
            _repartidor: input.repartidorId,
          });
          if (res.error) throw res.error;
          if (!res.data) throw apiError(409, "No se pudo asignar");
          const { data, error } = await supabase
            .from("orders")
            .select(ORDER_COLUMNS)
            .eq("id", input.id)
            .single();
          if (error) throw error;
          return toOrder(data, userId);
        },
      }),
    ),
  },
});
