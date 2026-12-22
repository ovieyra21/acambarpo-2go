import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, ScrollView, View } from "react-native";

import { EmptyState, SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { locales, repartidores } from "@/lib/data";
import { success } from "@/lib/haptics";
import { useTabInsets } from "@/lib/insets";
import { readable } from "@/lib/layout";
import { formatMXN } from "@/lib/money";
import {
  advance,
  ago,
  clearSamples,
  isActive,
  type Order,
  restoreOrder,
  statusLabel,
  takeOrder,
  totalOf,
  useStore,
} from "@/lib/orders";
import { type Action, actionFor, canAssign, type Viewer, visibleTo } from "@/lib/roles";

type Mode = Viewer["role"];

const actionLabel: Record<Action, string> = {
  aceptar: "Aceptar",
  tomar: "Tomar mandado",
  recoger: "Salí a entregar",
  entregar: "Marcar entregado",
};

function doneMessage(action: Action, folio: number): string {
  if (action === "aceptar") return `Pedido ${folio} aceptado`;
  if (action === "tomar") return `Mandado ${folio} tomado`;
  if (action === "recoger") return `Pedido ${folio} en camino`;
  return `Pedido ${folio} entregado`;
}

function what(o: Order): string {
  if (o.kind === "mandado") return o.detail ?? "Mandado";
  return `${o.title}: ${o.lines.map((l) => `${l.qty} ${l.name}`).join(", ")}`;
}

export default function Gestion() {
  const { top, bottom } = useTabInsets();
  const { orders } = useStore();
  const toast = useToast();
  const [mode, setMode] = useState<Mode>("local");
  const [localId, setLocalId] = useState(locales[0]!.id);
  const [name, setName] = useState(repartidores[0]!);
  const viewer: Viewer =
    mode === "local" ? { role: "local", localId } : { role: "repartidor", name };
  const shown = orders
    .filter((o) => visibleTo(viewer, o))
    .sort(
      (a, b) =>
        Number(isActive(b)) - Number(isActive(a)) ||
        (isActive(a) ? a.createdAt - b.createdAt : b.createdAt - a.createdAt),
    );
  const hasSamples = orders.some((o) => o.sample);
  const who =
    mode === "local"
      ? locales.map((l) => ({
          id: l.id,
          label: l.name,
          selected: l.id === localId,
          pick: () => setLocalId(l.id),
        }))
      : repartidores.map((r) => ({
          id: r,
          label: r,
          selected: r === name,
          pick: () => setName(r),
        }));

  const run = (o: Order, action: Action) => {
    const before = { status: o.status, repartidor: o.repartidor };
    if (action === "tomar") takeOrder(o.id, name);
    else advance(o.id);
    success();
    toast.show({
      message: doneMessage(action, o.folio),
      action: { label: "Deshacer", onPress: () => restoreOrder(o.id, before) },
    });
  };

  return (
    <FlatList
      className="flex-1 bg-background"
      data={shown}
      keyExtractor={(o) => o.id}
      contentContainerStyle={{
        ...readable,
        flexGrow: 1,
        paddingTop: top + 16,
        paddingBottom: bottom + 32,
      }}
      ListHeaderComponent={
        <View className="gap-item px-margin pb-item">
          <Text
            accessibilityRole="header"
            className="font-display text-[34px]"
            style={{ lineHeight: 40 }}
          >
            Gestión
          </Text>
          <SegmentedControl<Mode>
            options={[
              { label: "Local", value: "local" },
              { label: "Repartidor", value: "repartidor" },
            ]}
            value={mode}
            onChange={setMode}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="-mx-margin"
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          >
            {who.map((w) => (
              <Pressable
                key={w.id}
                accessibilityRole="button"
                accessibilityState={{ selected: w.selected }}
                accessibilityLabel={`Ver como ${w.label}`}
                onPress={w.pick}
                className={`min-h-[44px] justify-center rounded-full px-inset active:opacity-70 ${w.selected ? "bg-primary" : "bg-secondary"}`}
              >
                <Text
                  className={`text-[15px] font-medium ${w.selected ? "text-primary-foreground" : "text-foreground"}`}
                >
                  {w.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      }
      ListEmptyComponent={
        <EmptyState
          title={mode === "local" ? "Sin pedidos para este local" : "Sin entregas asignadas"}
          description={
            mode === "local"
              ? "Los pedidos nuevos del local aparecen aquí."
              : "Aquí aparecen tus entregas y los mandados libres."
          }
        />
      }
      ListFooterComponent={
        hasSamples ? (
          <View className="mt-group items-center gap-inline px-margin">
            <Text className="text-[13px] text-muted-foreground">Pedidos de ejemplo</Text>
            <Button variant="ghost" onPress={clearSamples}>
              Borrar ejemplos
            </Button>
          </View>
        ) : undefined
      }
      renderItem={({ item, index }) => {
        const action = actionFor(viewer, item);
        const total = totalOf(item);
        return (
          <View
            className={`mx-margin gap-item py-inset ${index === shown.length - 1 ? "" : "border-b-hairline border-border"}`}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Pedido ${item.folio} de ${item.customer}`}
              onPress={() => router.push({ pathname: "/pedido/[id]", params: { id: item.id } })}
              className="gap-inline active:opacity-60"
            >
              <View className="flex-row items-baseline gap-stack">
                <Text className="flex-1 text-[17px] font-semibold">{item.customer}</Text>
                <Text
                  className="text-[13px] text-muted-foreground"
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {item.folio} · {ago(item.createdAt)}
                </Text>
              </View>
              <Text className="text-[15px]">{what(item)}</Text>
              <Text className="text-[13px] text-muted-foreground">
                {item.pickup ? `De ${item.pickup} a ${item.address}` : item.address}
              </Text>
            </Pressable>
            <View className="flex-row flex-wrap items-center gap-stack">
              <Text className="flex-1 text-[15px] font-medium text-primary">
                {action === "tomar" ? "Mandado libre" : statusLabel(item)}
                {total > 0 ? `, cobra ${formatMXN(total)}` : ""}
              </Text>
              {canAssign(viewer, item) ? (
                <Button
                  variant="tinted"
                  accessibilityLabel={`Repartidor del pedido ${item.folio}`}
                  onPress={() =>
                    router.push({ pathname: "/asignar/[id]", params: { id: item.id } })
                  }
                >
                  {item.repartidor ? item.repartidor.split(" ")[0]! : "Asignar"}
                </Button>
              ) : null}
              {action ? (
                <Button
                  accessibilityLabel={`${actionLabel[action]}, pedido ${item.folio}`}
                  onPress={() => run(item, action)}
                >
                  {actionLabel[action]}
                </Button>
              ) : null}
            </View>
          </View>
        );
      }}
    />
  );
}
