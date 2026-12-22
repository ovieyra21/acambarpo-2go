import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiGet, apiHandlers, apiPut, withoutUndefined } from "@/lib/api-route";

const Me = z.object({
  id: z.uuid(),
  name: z.string(),
  phone: z.string(),
  address: z.string(),
  // Tipo de usuario: sin ninguno de los dos, es cliente.
  isRepartidor: z.boolean(),
  localIds: z.array(z.string()),
});

export const Route = createFileRoute("/api/public/me")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMe",
        output: Me,
        handler: async ({ supabase, userId }) => {
          const [profile, roles, staff] = await Promise.all([
            supabase.from("profiles").select("name, phone, address").eq("id", userId).maybeSingle(),
            supabase.from("user_roles").select("role").eq("user_id", userId),
            supabase.from("local_staff").select("local_id").eq("user_id", userId),
          ]);
          if (profile.error) throw profile.error;
          if (roles.error) throw roles.error;
          if (staff.error) throw staff.error;
          return {
            id: userId,
            name: profile.data?.name ?? "",
            phone: profile.data?.phone ?? "",
            address: profile.data?.address ?? "",
            isRepartidor: roles.data.some((r) => r.role === "repartidor"),
            localIds: staff.data.map((s) => s.local_id),
          };
        },
      }),
      apiPut({
        name: "updateMe",
        input: z.object({
          name: z.string().trim().min(1).max(80).optional(),
          phone: z.string().trim().max(30).optional(),
          address: z.string().trim().max(200).optional(),
        }),
        output: z.object({ name: z.string(), phone: z.string(), address: z.string() }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("profiles")
            .update(withoutUndefined(input))
            .eq("id", userId)
            .select("name, phone, address")
            .single();
          if (error) throw error;
          return data;
        },
      }),
      apiDelete({
        name: "deleteAccount",
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ userId }) => {
          // El único paso con permisos altos: borra la cuenta de quien llama, ya verificada, y con ella su perfil y pedidos.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw error;
          return { deleted: true };
        },
      }),
    ),
  },
});
