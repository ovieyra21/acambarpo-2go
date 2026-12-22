// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch =
      shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key))
        record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface AssignOrderInput {
  id: string;
  repartidorId: string;
}
export interface AssignOrderOutput {
  id: string;
  folio: number;
  kind: "mandado" | "local" | "__unknown__";
  localId: string | null;
  title: string;
  detail: string | null;
  pickup: string | null;
  address: string;
  lines: {
    name: string;
    qty: number;
    price: number;
  }[];
  envio: number;
  customerName: string;
  customerPhone: string;
  status: "recibido" | "preparando" | "en_camino" | "entregado" | "cancelado" | "__unknown__";
  repartidorId: string | null;
  repartidorName: string | null;
  createdAt: string;
  mine: boolean;
}
export function assignOrder(input: AssignOrderInput): Promise<AssignOrderOutput> {
  const { id, ...rest } = input;
  return api
    .post<AssignOrderOutput>(`/api/public/orders/${encodeURIComponent(String(id))}/assign`, rest)
    .then(
      (data) =>
        _knownEnums(data, {
          props: {
            kind: { enum: ["mandado", "local"] },
            status: { enum: ["recibido", "preparando", "en_camino", "entregado", "cancelado"] },
          },
        }) as AssignOrderOutput,
    );
}

export interface CreateOrderInput {
  kind: "mandado" | "local";
  address: string;
  detail?: string;
  pickup?: string;
  localId?: string;
  /**
   * @maxItems 50
   */
  items?: {
    productId: string;
    qty: number;
  }[];
}
export interface CreateOrderOutput {
  id: string;
  folio: number;
  kind: "mandado" | "local" | "__unknown__";
  localId: string | null;
  title: string;
  detail: string | null;
  pickup: string | null;
  address: string;
  lines: {
    name: string;
    qty: number;
    price: number;
  }[];
  envio: number;
  customerName: string;
  customerPhone: string;
  status: "recibido" | "preparando" | "en_camino" | "entregado" | "cancelado" | "__unknown__";
  repartidorId: string | null;
  repartidorName: string | null;
  createdAt: string;
  mine: boolean;
}
export function createOrder(input: CreateOrderInput): Promise<CreateOrderOutput> {
  return api
    .post<CreateOrderOutput>(`/api/public/orders`, input)
    .then(
      (data) =>
        _knownEnums(data, {
          props: {
            kind: { enum: ["mandado", "local"] },
            status: { enum: ["recibido", "preparando", "en_camino", "entregado", "cancelado"] },
          },
        }) as CreateOrderOutput,
    );
}

export interface DeleteAccountOutput {
  deleted: boolean;
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/me`);
}

export interface GetMeOutput {
  id: string;
  name: string;
  phone: string;
  address: string;
  isRepartidor: boolean;
  localIds: string[];
}
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`);
}

export interface ListLocalesOutput {
  locales: {
    id: string;
    name: string;
    kind: string;
    hours: string;
    products: {
      id: string;
      name: string;
      price: number;
    }[];
  }[];
}
export function listLocales(): Promise<ListLocalesOutput> {
  return api.get<ListLocalesOutput>(`/api/public/locales`);
}

export interface ListOrdersOutput {
  orders: {
    id: string;
    folio: number;
    kind: "mandado" | "local" | "__unknown__";
    localId: string | null;
    title: string;
    detail: string | null;
    pickup: string | null;
    address: string;
    lines: {
      name: string;
      qty: number;
      price: number;
    }[];
    envio: number;
    customerName: string;
    customerPhone: string;
    status: "recibido" | "preparando" | "en_camino" | "entregado" | "cancelado" | "__unknown__";
    repartidorId: string | null;
    repartidorName: string | null;
    createdAt: string;
    mine: boolean;
  }[];
}
export function listOrders(): Promise<ListOrdersOutput> {
  return api
    .get<ListOrdersOutput>(`/api/public/orders`)
    .then(
      (data) =>
        _knownEnums(data, {
          props: {
            orders: {
              items: {
                props: {
                  kind: { enum: ["mandado", "local"] },
                  status: {
                    enum: ["recibido", "preparando", "en_camino", "entregado", "cancelado"],
                  },
                },
              },
            },
          },
        }) as ListOrdersOutput,
    );
}

export interface ListRepartidoresOutput {
  repartidores: {
    id: string;
    name: string;
  }[];
}
export function listRepartidores(): Promise<ListRepartidoresOutput> {
  return api.get<ListRepartidoresOutput>(`/api/public/repartidores`);
}

export interface OrderActionInput {
  id: string;
  action: "aceptar" | "tomar" | "recoger" | "entregar" | "cancelar";
}
export interface OrderActionOutput {
  id: string;
  folio: number;
  kind: "mandado" | "local" | "__unknown__";
  localId: string | null;
  title: string;
  detail: string | null;
  pickup: string | null;
  address: string;
  lines: {
    name: string;
    qty: number;
    price: number;
  }[];
  envio: number;
  customerName: string;
  customerPhone: string;
  status: "recibido" | "preparando" | "en_camino" | "entregado" | "cancelado" | "__unknown__";
  repartidorId: string | null;
  repartidorName: string | null;
  createdAt: string;
  mine: boolean;
}
export function orderAction(input: OrderActionInput): Promise<OrderActionOutput> {
  const { id, ...rest } = input;
  return api
    .post<OrderActionOutput>(`/api/public/orders/${encodeURIComponent(String(id))}/action`, rest)
    .then(
      (data) =>
        _knownEnums(data, {
          props: {
            kind: { enum: ["mandado", "local"] },
            status: { enum: ["recibido", "preparando", "en_camino", "entregado", "cancelado"] },
          },
        }) as OrderActionOutput,
    );
}

export interface UpdateMeInput {
  name?: string;
  phone?: string;
  address?: string;
}
export interface UpdateMeOutput {
  name: string;
  phone: string;
  address: string;
}
export function updateMe(input: UpdateMeInput = {}): Promise<UpdateMeOutput> {
  return api.put<UpdateMeOutput>(`/api/public/me`, input);
}
