import { expect, test } from "bun:test";

import { actionFor, canAssign, visibleTo, type Viewer } from "./roles";

const tacos: Viewer = { role: "local", localId: "tacos" };
const chuy: Viewer = { role: "repartidor", name: "Chuy" };

test("cada local ve y gestiona solo sus propios pedidos", () => {
  const mine = { kind: "local", localId: "tacos", status: "recibido" } as const;
  const other = { kind: "local", localId: "pan", status: "recibido" } as const;
  expect(visibleTo(tacos, mine)).toBe(true);
  expect(actionFor(tacos, mine)).toBe("aceptar");
  expect(canAssign(tacos, mine)).toBe(true);
  expect(visibleTo(tacos, other)).toBe(false);
  expect(actionFor(tacos, other)).toBeUndefined();
  expect(canAssign(tacos, other)).toBe(false);
});

test("el repartidor recibe sus asignaciones y marca la entrega", () => {
  const assigned = {
    kind: "local",
    localId: "tacos",
    status: "preparando",
    repartidor: "Chuy",
  } as const;
  expect(actionFor(chuy, assigned)).toBe("recoger");
  expect(actionFor(chuy, { ...assigned, status: "en_camino" })).toBe("entregar");
  expect(visibleTo(chuy, { ...assigned, repartidor: "Lupita" })).toBe(false);
  expect(canAssign(chuy, assigned)).toBe(false);
});

test("un mandado libre lo puede tomar cualquier repartidor; el local no lo ve", () => {
  const errand = { kind: "mandado", status: "recibido" } as const;
  expect(actionFor(chuy, errand)).toBe("tomar");
  expect(visibleTo(tacos, errand)).toBe(false);
});
