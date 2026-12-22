import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Row } from "@/components/app/Row";
import { StatusSteps } from "@/components/app/StatusSteps";
import { Shelf } from "@/components/ui/Shelf";
import { Text } from "@/components/ui/Text";
import { ideas, locales } from "@/lib/data";
import { useTabInsets } from "@/lib/insets";
import { readable } from "@/lib/layout";
import { ago, isActive, statusLabel, useStore } from "@/lib/orders";
import { symbolProps } from "@/lib/symbols";
import { brand, depth, useThemeColors } from "@/lib/theme";

const CARD = 148;

export default function Pedir() {
  const c = useThemeColors();
  const { top, bottom } = useTabInsets();
  const insets = useSafeAreaInsets();
  const { orders } = useStore();
  const active = orders.find((o) => o.mine && isActive(o));

  return (
    <View className="flex-1 bg-background">
      {/* La banda sigue detrás de la barra de estado y cuando se jala hacia abajo. */}
      <View
        pointerEvents="none"
        className="absolute left-0 right-0 top-0 bg-sun"
        style={{ height: insets.top + 160 }}
      />
      <ScrollView
        contentContainerStyle={{ paddingBottom: bottom + 32 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-sun px-margin pb-group" style={{ paddingTop: top + 16 }}>
          <View style={readable}>
            <Text
              className="font-display text-[13px] text-sun-foreground"
              style={{ letterSpacing: 1 }}
            >
              ACÁMBARO GO
            </Text>
            <Text
              accessibilityRole="header"
              className="mt-item font-display text-[40px] text-cobalt"
              style={{ lineHeight: 46, letterSpacing: -0.6 }}
            >
              ¿Qué te traemos?
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Pedir un mandado"
              onPress={() => router.push("/mandado")}
              className="mt-inset min-h-[60px] flex-row items-center gap-item rounded-control bg-paper px-inset active:opacity-80"
              style={depth}
            >
              <SymbolView {...symbolProps("pencil")} size={22} tintColor={brand.cobalt} />
              <Text className="flex-1 text-[17px] text-sun-muted">Escribe tu mandado</Text>
              <SymbolView {...symbolProps("arrow.right")} size={20} tintColor={brand.cobalt} />
            </Pressable>
          </View>
        </View>

        <View className="bg-background" style={readable}>
          {active ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Tu pedido de ${active.title}: ${statusLabel(active)}`}
              onPress={() => router.push({ pathname: "/pedido/[id]", params: { id: active.id } })}
              className="gap-item px-margin pb-inset pt-margin active:bg-secondary"
            >
              <View className="flex-row items-baseline gap-stack">
                <Text className="flex-1 text-[22px] font-bold">{statusLabel(active)}</Text>
                <Text className="text-[13px] text-muted-foreground">{ago(active.createdAt)}</Text>
              </View>
              <StatusSteps order={active} />
              <View className="flex-row items-center gap-stack">
                <Text className="flex-1 text-[15px] text-muted-foreground">
                  {active.title}
                  {active.repartidor ? `, lo lleva ${active.repartidor.split(" ")[0]}` : ""}
                </Text>
                <SymbolView
                  {...symbolProps("chevron.right")}
                  size={16}
                  tintColor={c.mutedForeground}
                />
              </View>
            </Pressable>
          ) : null}

          <Text
            accessibilityRole="header"
            className="mb-item mt-inset px-margin text-[22px] font-bold"
          >
            Locales
          </Text>
          <Shelf
            data={locales}
            keyExtractor={(l) => l.id}
            itemWidth={CARD}
            accessibilityLabel="Locales"
            renderItem={(local) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${local.name}, ${local.kind}`}
                onPress={() => router.push({ pathname: "/local/[id]", params: { id: local.id } })}
                className="gap-stack active:opacity-80"
                style={{ width: CARD }}
              >
                <Image
                  source={local.image}
                  contentFit="cover"
                  transition={200}
                  style={{
                    width: CARD,
                    height: CARD,
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor: c.border,
                  }}
                />
                <View className="gap-[2px]">
                  <Text className="text-[15px] font-semibold">{local.name}</Text>
                  <Text className="text-[13px] text-muted-foreground">{local.kind}</Text>
                </View>
              </Pressable>
            )}
          />

          <Text
            accessibilityRole="header"
            className="mb-inline mt-group px-margin text-[22px] font-bold"
          >
            Mandados
          </Text>
          {ideas.map((idea, i) => (
            <Row
              key={idea.id}
              sf={idea.sf}
              title={idea.label}
              last={i === ideas.length - 1}
              onPress={() => router.push({ pathname: "/mandado", params: { idea: idea.text } })}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
