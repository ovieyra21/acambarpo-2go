import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { ENVIO, type Line, orderTotal } from "./money";

export type Status = "recibido" | "preparando" | "en_camino" | "entregado" | "cancelado";
export const FLOW: Status[] = ["recibido", "preparando", "en_camino", "entregado"];

export type Order = {
  id: string;
  folio: number;
  kind: "mandado" | "local";
  localId?: string;
  title: string;
  /** El mandado en palabras del cliente. */
  detail?: string;
  pickup?: string;
  lines: Line[];
  address: string;
  customer: string;
  mine: boolean;
  status: Status;
  repartidor?: string;
  createdAt: number;
  sample?: boolean;
};

type State = { orders: Order[]; address: string; nextFolio: number };

const KEY = "acambaro-go/v2";
const MIN = 60_000;
const DAY = 24 * 60 * MIN;

function samples(now: number): Order[] {
  const base = { sample: true as const, mine: false };
  return [
    {
      ...base,
      id: "s1",
      folio: 1041,
      kind: "local",
      localId: "tacos",
      title: "Tacos El Güero",
      mine: true,
      lines: [
        { name: "Taco al pastor", qty: 5, price: 18 },
        { name: "Agua de horchata", qty: 1, price: 25 },
      ],
      address: "Av. Hidalgo 214, Centro",
      customer: "Tú",
      status: "en_camino",
      repartidor: "Chuy Ramírez",
      createdAt: now - 24 * MIN,
    },
    {
      ...base,
      id: "s2",
      folio: 1042,
      kind: "mandado",
      title: "Mandado",
      detail: "2 kg de tortillas y un litro de leche",
      pickup: "Tortillería La Esperanza",
      lines: [],
      address: "Guerrero 58, San Francisco",
      customer: "Rosa Martínez",
      status: "recibido",
      createdAt: now - 6 * MIN,
    },
    {
      ...base,
      id: "s3",
      folio: 1040,
      kind: "local",
      localId: "farmacia",
      title: "Farmacia San Francisco",
      lines: [
        { name: "Suero oral", qty: 2, price: 26 },
        { name: "Paracetamol, 10 tabletas", qty: 1, price: 22 },
      ],
      address: "Leona Vicario 12, La Soledad",
      customer: "Don Arturo Vega",
      status: "preparando",
      repartidor: "Lupita Ortega",
      createdAt: now - 15 * MIN,
    },
    {
      ...base,
      id: "s7",
      folio: 1043,
      kind: "local",
      localId: "tacos",
      title: "Tacos El Güero",
      lines: [
        { name: "Gringa", qty: 2, price: 55 },
        { name: "Taco de bistec", qty: 4, price: 20 },
      ],
      address: "Morelos 77, Centro",
      customer: "Jorge Mendoza",
      status: "recibido",
      createdAt: now - 3 * MIN,
    },
    {
      ...base,
      id: "s4",
      folio: 1036,
      kind: "local",
      localId: "pan",
      title: "Panadería La Tradicional",
      mine: true,
      lines: [
        { name: "Acambarita", qty: 2, price: 35 },
        { name: "Concha", qty: 4, price: 12 },
      ],
      address: "Av. Hidalgo 214, Centro",
      customer: "Tú",
      status: "entregado",
      repartidor: "Beto Sánchez",
      createdAt: now - DAY - 3 * 60 * MIN,
    },
    {
      ...base,
      id: "s5",
      folio: 1029,
      kind: "mandado",
      title: "Mandado",
      detail: "Recoger un paquete en la paquetería del centro",
      mine: true,
      lines: [],
      address: "Av. Hidalgo 214, Centro",
      customer: "Tú",
      status: "entregado",
      repartidor: "Chuy Ramírez",
      createdAt: now - 4 * DAY,
    },
    {
      ...base,
      id: "s6",
      folio: 1022,
      kind: "local",
      localId: "abarrotes",
      title: "Abarrotes Doña Mary",
      lines: [
        { name: "Huevo, 12 piezas", qty: 1, price: 42 },
        { name: "Refresco, 2 litros", qty: 2, price: 38 },
      ],
      address: "Abasolo 301, Centro",
      customer: "Maricela Ruiz",
      status: "entregado",
      repartidor: "Lupita Ortega",
      createdAt: now - 2 * DAY,
    },
  ];
}

let state: State = { orders: samples(Date.now()), address: "", nextFolio: 1044 };
const listeners = new Set<() => void>();
let loaded = false;

function set(next: State) {
  state = next;
  for (const l of listeners) l();
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

function load() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(KEY)
    .then((raw) => {
      if (!raw) return;
      const saved = JSON.parse(raw) as State;
      if (Array.isArray(saved.orders)) {
        state = saved;
        for (const l of listeners) l();
      }
    })
    .catch(() => {});
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
const read = () => state;

export function useStore(): State {
  return useSyncExternalStore(subscribe, read, read);
}

export function useOrder(id: string | undefined): Order | undefined {
  return useStore().orders.find((o) => o.id === id);
}

export const isActive = (o: Order) => o.status !== "entregado" && o.status !== "cancelado";

export function totalOf(o: Order): number {
  return orderTotal(o.lines, ENVIO);
}

export function statusLabel(o: Pick<Order, "status" | "kind">): string {
  switch (o.status) {
    case "recibido":
      return "Recibido";
    case "preparando":
      return o.kind === "mandado" ? "Comprando" : "Preparando";
    case "en_camino":
      return "En camino";
    case "entregado":
      return "Entregado";
    default:
      return "Cancelado";
  }
}

export function nextActionLabel(status: Status): string | undefined {
  if (status === "recibido") return "Aceptar";
  if (status === "preparando") return "Salió a entregar";
  if (status === "en_camino") return "Marcar entregado";
  return undefined;
}

type NewOrder = Pick<Order, "kind" | "title" | "address" | "lines"> &
  Partial<Pick<Order, "localId" | "detail" | "pickup">>;

export function placeOrder(input: NewOrder): Order {
  const order: Order = {
    ...input,
    id: `${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
    folio: state.nextFolio,
    customer: "Tú",
    mine: true,
    status: "recibido",
    createdAt: Date.now(),
  };
  set({ orders: [order, ...state.orders], address: input.address, nextFolio: state.nextFolio + 1 });
  return order;
}

function patch(id: string, change: Partial<Order>) {
  set({ ...state, orders: state.orders.map((o) => (o.id === id ? { ...o, ...change } : o)) });
}

export function setStatus(id: string, status: Status) {
  patch(id, { status });
}

/** Avanza al siguiente paso; devuelve el estado anterior para poder deshacer. */
export function advance(id: string): Status | undefined {
  const order = state.orders.find((o) => o.id === id);
  if (!order) return undefined;
  const next = FLOW[FLOW.indexOf(order.status) + 1];
  if (!next) return undefined;
  patch(id, { status: next });
  return order.status;
}

/** Un repartidor toma un mandado libre: queda a su nombre y empieza a comprarlo. */
export function takeOrder(id: string, repartidor: string) {
  patch(id, { repartidor, status: "preparando" });
}

/** Deshace un paso: regresa el estado y el repartidor que tenía. */
export function restoreOrder(id: string, before: Pick<Order, "status" | "repartidor">) {
  patch(id, { status: before.status, repartidor: before.repartidor });
}

export function assign(id: string, repartidor: string) {
  patch(id, { repartidor });
}

export function clearSamples() {
  set({ ...state, orders: state.orders.filter((o) => !o.sample) });
}

export function ago(at: number, now: number = Date.now()): string {
  const min = Math.max(0, Math.round((now - at) / MIN));
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ayer" : `hace ${d} días`;
}
