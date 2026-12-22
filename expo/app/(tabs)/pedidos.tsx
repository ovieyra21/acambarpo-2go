import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, View } from "react-native";

import { Row } from "@/components/app/Row";
import { EmptyState } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { findLocal } from "@/lib/data";
import { useTabInsets } from "@/lib/insets";
import { readable } from "@/lib/layout";
import { formatMXN } from "@/lib/money";
import { ago, type Order, statusLabel, totalOf, useStore } from "@/lib/orders";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

function Lead({ order }: { order: Order }) {
  const c = useThemeColors();
  const local = findLocal(order.localId);
  if (local)
    return (
      <Image
        source={local.image}
        contentFit="cover"
        style={{ width: 44, height: 44, borderRadius: 10 }}
      />
    );
  return (
    <View className="h-[44px] w-[44px] items-center justify-center rounded-[10px] bg-secondary">
      <SymbolView {...symbolProps("bag")} size={22} tintColor={c.primary} />
    </View>
  );
}

export default function Pedidos() {
  const { top, bottom } = useTabInsets();
  const { orders } = useStore();
  const mine = orders.filter((o) => o.mine);
  return (
    <FlatList
      className="flex-1 bg-background"
      data={mine}
      keyExtractor={(o) => o.id}
      contentContainerStyle={{
        ...readable,
        flexGrow: 1,
        paddingTop: top + 16,
        paddingBottom: bottom + 32,
      }}
      ListHeaderComponent={
        <Text
          accessibilityRole="header"
          className="mb-item px-margin font-display text-[34px]"
          style={{ lineHeight: 40 }}
        >
          Mis pedidos
        </Text>
      }
      ListEmptyComponent={
        <EmptyState
          title="Aún no pides nada"
          description="Aquí verás por dónde va cada pedido."
          action={{ label: "Pedir un mandado", onPress: () => router.push("/mandado") }}
        />
      }
      renderItem={({ item, index }) => {
        const total = totalOf(item);
        return (
          <Row
            leading={<Lead order={item} />}
            title={item.kind === "mandado" ? (item.detail ?? item.title) : item.title}
            detail={`${statusLabel(item)}, ${ago(item.createdAt)}`}
            trailing={total > 0 ? formatMXN(total) : undefined}
            last={index === mine.length - 1}
            onPress={() => router.push({ pathname: "/pedido/[id]", params: { id: item.id } })}
          />
        );
      }}
    />
  );
}
