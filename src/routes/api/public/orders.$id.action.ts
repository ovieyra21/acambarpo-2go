import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { Order, ORDER_COLUMNS, toOrder } from "@/lib/api-schemas/order";

export const Route = createFileRoute("/api/public/orders/$id/action")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "orderAction",
        // aceptar: el local; tomar, recoger y entregar: el repartidor; cancelar: el cliente. La base revisa quién llama.
        input: z.object({
          id: z.uuid(),
          action: z.enum(["aceptar", "tomar", "recoger", "entregar", "cancelar"]),
        }),
        output: Order,
        handler: async ({ input, supabase, userId }) => {
          const args = { _id: input.id };
          const res =
            input.action === "aceptar"
              ? await supabase.rpc("accept_order", args)
              : input.action === "tomar"
                ? await supabase.rpc("take_errand", args)
                : input.action === "cancelar"
                  ? await supabase.rpc("cancel_order", args)
                  : await supabase.rpc("courier_advance", args);
          if (res.error) throw res.error;
          if (!res.data) throw apiError(409, "Este pedido ya cambió");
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
