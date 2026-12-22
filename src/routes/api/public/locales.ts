import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

const Product = z.object({ id: z.uuid(), name: z.string(), price: z.number() });
const Local = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.string(),
  hours: z.string(),
  products: z.array(Product),
});

export const Route = createFileRoute("/api/public/locales")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listLocales",
        public: true,
        output: z.object({ locales: z.array(Local) }),
        handler: async ({ supabase }) => {
          const [locales, products] = await Promise.all([
            supabase.from("locales").select("id, name, kind, hours").order("sort"),
            supabase
              .from("products")
              .select("id, local_id, name, price")
              .eq("available", true)
              .order("sort"),
          ]);
          if (locales.error) throw locales.error;
          if (products.error) throw products.error;
          return {
            locales: locales.data.map((l) => ({
              ...l,
              products: products.data
                .filter((p) => p.local_id === l.id)
                .map((p) => ({ id: p.id, name: p.name, price: p.price })),
            })),
          };
        },
      }),
    ),
  },
});
