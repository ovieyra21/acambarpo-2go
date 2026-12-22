import type { Order } from "./orders";

/** Quién mira Gestión: un local ve solo sus pedidos; un repartidor, sus entregas y los mandados libres. */
export type Viewer = { role: "local"; localId: string } | { role: "repartidor"; name: string };
export type Action = "aceptar" | "tomar" | "recoger" | "entregar";

type O = Pick<Order, "kind" | "localId" | "status" | "repartidor">;

const freeErrand = (o: O) => o.kind === "mandado" && !o.repartidor && o.status === "recibido";

export function visibleTo(viewer: Viewer, o: O): boolean {
  if (viewer.role === "local") return o.kind === "local" && o.localId === viewer.localId;
  return o.repartidor === viewer.name || freeErrand(o);
}

/** El siguiente paso que le toca a quien mira, si le toca alguno. */
export function actionFor(viewer: Viewer, o: O): Action | undefined {
  if (!visibleTo(viewer, o)) return undefined;
  if (viewer.role === "local") return o.status === "recibido" ? "aceptar" : undefined;
  if (freeErrand(o)) return "tomar";
  if (o.status === "preparando") return "recoger";
  if (o.status === "en_camino") return "entregar";
  return undefined;
}

/** Solo el local asigna repartidor, antes de que el pedido salga. */
export function canAssign(viewer: Viewer, o: O): boolean {
  return (
    viewer.role === "local" &&
    visibleTo(viewer, o) &&
    (o.status === "recibido" || o.status === "preparando")
  );
}
