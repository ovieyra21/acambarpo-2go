import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/repartidores")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listRepartidores",
        // Vacía para quien no es cuenta de un local.
        output: z.object({ repartidores: z.array(z.object({ id: z.uuid(), name: z.string() })) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase.rpc("list_repartidores");
          if (error) throw error;
          return { repartidores: data };
        },
      }),
    ),
  },
});
