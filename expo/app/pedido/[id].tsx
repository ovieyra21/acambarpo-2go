import { router, Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { StatusSteps } from "@/components/app/StatusSteps";
import { EmptyState } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { ENVIO, formatMXN, subtotal } from "@/lib/money";
import { ago, setStatus, statusLabel, totalOf, useOrder } from "@/lib/orders";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="gap-[2px]">
      <Text className="text-[13px] text-muted-foreground">{label}</Text>
      <Text className="text-[17px]">{value}</Text>
    </View>
  );
}

function Amount({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View className="flex-row items-baseline">
      <Text
        className={`flex-1 ${strong ? "text-[17px] font-semibold" : "text-[15px] text-muted-foreground"}`}
      >
        {label}
      </Text>
      <Text
        className={strong ? "text-[17px] font-semibold" : "text-[15px]"}
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {value}
      </Text>
    </View>
  );
}

export default function Pedido() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const insets = useSafeAreaInsets();
  const toast = useToast();

  if (!order) {
    return (
      <View className="flex-1 bg-background">
        <EmptyState
          title="Este pedido ya no está"
          action={{ label: "Volver", onPress: () => router.back() }}
        />
      </View>
    );
  }

  const total = totalOf(order);
  const cancel = () => {
    setStatus(order.id, "cancelado");
    toast.show({
      message: "Pedido cancelado",
      action: { label: "Deshacer", onPress: () => setStatus(order.id, "recibido") },
    });
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        ...readable,
        padding: 20,
        paddingBottom: insets.bottom + 32,
        gap: 32,
      }}
    >
      <Stack.Screen options={{ title: `Pedido ${order.folio}` }} />
      <View className="gap-item">
        <Text
          className="font-display text-[13px] text-muted-foreground"
          style={{ letterSpacing: 1 }}
        >
          ACÁMBARO GO
        </Text>
        <Text
          accessibilityRole="header"
          className="font-display text-[40px] text-primary"
          style={{ lineHeight: 46, letterSpacing: -0.6 }}
        >
          {statusLabel(order)}
        </Text>
        {order.status === "cancelado" ? null : <StatusSteps order={order} />}
        <Text className="text-[15px] text-muted-foreground">
          {order.status === "recibido"
            ? "Ya lo tenemos. En un momento te confirmamos."
            : order.repartidor
              ? `Lo lleva ${order.repartidor}.`
              : `Pedido ${ago(order.createdAt)}.`}
        </Text>
      </View>

      <View className="gap-inset">
        {order.kind === "mandado" ? (
          <Fact label="Mandado" value={order.detail ?? ""} />
        ) : (
          <View className="gap-stack">
            <Text className="text-[13px] text-muted-foreground">{order.title}</Text>
            {order.lines.map((l) => (
              <View key={l.name} className="flex-row items-baseline gap-stack">
                <Text
                  className="w-[28px] text-[17px] font-semibold text-primary"
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {l.qty}
                </Text>
                <Text className="flex-1 text-[17px]">{l.name}</Text>
                <Text
                  className="text-[15px] text-muted-foreground"
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {formatMXN(l.qty * l.price)}
                </Text>
              </View>
            ))}
          </View>
        )}
        {order.pickup ? <Fact label="Se consigue en" value={order.pickup} /> : null}
        <Fact label="Se entrega en" value={order.address} />
        <Fact label="Cliente" value={order.customer} />
      </View>

      <View className="gap-stack">
        {total > 0 ? <Amount label="Productos" value={formatMXN(subtotal(order.lines))} /> : null}
        <Amount label="Envío" value={formatMXN(ENVIO)} />
        {total > 0 ? (
          <Amount label="Total, en efectivo al recibir" value={formatMXN(total)} strong />
        ) : (
          <Text className="text-[13px] text-muted-foreground">
            Más lo que cueste la compra, en efectivo al recibir.
          </Text>
        )}
      </View>

      {order.mine && order.status === "recibido" ? (
        <Button variant="ghost" onPress={cancel}>
          Cancelar pedido
        </Button>
      ) : null}
    </ScrollView>
  );
}
