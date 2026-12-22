import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { success } from "@/lib/haptics";
import { ENVIO, formatMXN } from "@/lib/money";
import { placeOrder, useStore } from "@/lib/orders";

export default function Mandado() {
  const { idea } = useLocalSearchParams<{ idea?: string }>();
  const saved = useStore().address;
  const [detail, setDetail] = useState(idea ?? "");
  const [pickup, setPickup] = useState("");
  const [address, setAddress] = useState<string | undefined>(undefined);
  const [tried, setTried] = useState(false);
  const to = address ?? saved;
  const missingDetail = detail.trim().length < 3;
  const missingAddress = to.trim().length < 3;

  const send = () => {
    setTried(true);
    if (missingDetail || missingAddress) return;
    const order = placeOrder({
      kind: "mandado",
      title: "Mandado",
      detail: detail.trim(),
      pickup: pickup.trim() || undefined,
      address: to.trim(),
      lines: [],
    });
    success();
    router.replace({ pathname: "/pedido/[id]", params: { id: order.id } });
  };

  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 20, gap: 16 }}
    >
      <View className="gap-stack">
        <Text className="text-[15px] font-semibold">¿Qué necesitas?</Text>
        <Input
          autoFocus
          multiline
          value={detail}
          onChangeText={setDetail}
          placeholder="2 kg de tortillas y un refresco"
          accessibilityLabel="Qué necesitas"
          className="min-h-[96px] text-[17px]"
          style={{ textAlignVertical: "top" }}
        />
        {tried && missingDetail ? (
          <Text className="text-[13px] text-destructive">Escribe qué te traemos.</Text>
        ) : null}
      </View>
      <View className="gap-stack">
        <Text className="text-[15px] font-semibold">¿Dónde lo conseguimos?</Text>
        <Input
          value={pickup}
          onChangeText={setPickup}
          placeholder="Opcional: tienda o dirección"
          accessibilityLabel="Dónde lo conseguimos"
          className="text-[17px]"
        />
      </View>
      <View className="gap-stack">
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
      </View>
      <Text className="text-[13px] text-muted-foreground">
        Envío {formatMXN(ENVIO)} más lo que cueste la compra. Pagas en efectivo al recibir.
      </Text>
      <Button className="min-h-[52px]" onPress={send}>
        Pedir mandado
      </Button>
    </ScrollView>
  );
}
