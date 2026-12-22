import { Image } from "expo-image";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState, Stepper } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToastClearance } from "@/components/ui/Toast";
import { findLocal } from "@/lib/data";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { ENVIO, formatMXN, type Line, orderTotal, subtotal } from "@/lib/money";
import { placeOrder, useStore } from "@/lib/orders";

const BAR = 76;

export default function LocalScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const local = findLocal(id);
  const insets = useSafeAreaInsets();
  const saved = useStore().address;
  const [qty, setQty] = useState<Record<string, number>>({});
  const [address, setAddress] = useState<string | undefined>(undefined);
  const [tried, setTried] = useState(false);
  useToastClearance(BAR);

  if (!local) {
    return (
      <View className="flex-1 bg-background">
        <EmptyState
          title="No encontramos este local"
          action={{ label: "Volver", onPress: () => router.back() }}
        />
      </View>
    );
  }

  const lines: Line[] = local.products
    .filter((p) => (qty[p.id] ?? 0) > 0)
    .map((p) => ({ name: p.name, qty: qty[p.id] ?? 0, price: p.price }));
  const total = orderTotal(lines);
  const to = address ?? saved;
  const missingAddress = to.trim().length < 3;

  const send = () => {
    setTried(true);
    if (total === 0 || missingAddress) return;
    const order = placeOrder({
      kind: "local",
      localId: local.id,
      title: local.name,
      address: to.trim(),
      lines,
    });
    success();
    router.replace({ pathname: "/pedido/[id]", params: { id: order.id } });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Stack.Screen options={{ title: local.name }} />
      <FlatList
        className="flex-1 bg-background"
        data={local.products}
        keyExtractor={(p) => p.id}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingBottom: BAR + insets.bottom + 32 }}
        ListHeaderComponent={
          <View className="gap-inline px-margin pb-item pt-item">
            <Image
              source={local.image}
              contentFit="cover"
              transition={200}
              accessibilityLabel={local.name}
              style={{ width: "100%", aspectRatio: 16 / 10, borderRadius: 18 }}
            />
            <Text className="mt-item text-[15px] text-muted-foreground">
              {local.kind}. {local.hours}
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <View
            className={`mx-margin py-stack ${index === local.products.length - 1 ? "" : "border-b-hairline border-border"}`}
          >
            <Stepper
              label={item.name}
              detail={formatMXN(item.price)}
              value={qty[item.id] ?? 0}
              max={20}
              onChange={(v) => setQty((q) => ({ ...q, [item.id]: v }))}
            />
          </View>
        )}
        ListFooterComponent={
          <View className="mt-group gap-stack px-margin">
            <Text className="text-[15px] font-semibold">¿A dónde lo llevamos?</Text>
            <Input
              value={to}
              onChangeText={setAddress}
              placeholder="Calle, número y colonia"
              textContentType="fullStreetAddress"
              autoComplete="street-address"
              accessibilityLabel="A dónde lo llevamos"
              className="text-[17px]"
            />
            {tried && missingAddress ? (
              <Text className="text-[13px] text-destructive">Falta la dirección de entrega.</Text>
            ) : null}
            {total > 0 ? (
              <Text className="mt-stack text-[13px] text-muted-foreground">
                Productos {formatMXN(subtotal(lines))} más envío {formatMXN(ENVIO)}. Pagas en
                efectivo al recibir.
              </Text>
            ) : null}
          </View>
        }
      />
      <View
        className="absolute bottom-0 left-0 right-0 bg-background px-margin pt-item"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        <View style={readable}>
          <Button
            className="min-h-[52px]"
            disabled={total === 0}
            style={{ opacity: total === 0 ? 0.45 : 1 }}
            onPress={send}
          >
            {total === 0 ? "Elige qué pedir" : `Pedir, ${formatMXN(total)}`}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
