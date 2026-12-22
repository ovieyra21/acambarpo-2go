import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { repartidores } from "@/lib/data";
import { tick } from "@/lib/haptics";
import { assign, useOrder } from "@/lib/orders";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function Asignar() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const c = useThemeColors();
  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingVertical: 12 }}
    >
      {repartidores.map((name, i) => {
        const selected = order?.repartidor === name;
        return (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => {
              if (id) assign(id, name);
              tick();
              router.back();
            }}
            className="min-h-[56px] flex-row items-center gap-item px-margin active:bg-secondary"
          >
            <View className="h-[36px] w-[36px] items-center justify-center rounded-full bg-secondary">
              <Text className="text-[13px] font-semibold">
                {name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")}
              </Text>
            </View>
            <View
              className={`min-h-[56px] flex-1 flex-row items-center ${i === repartidores.length - 1 ? "" : "border-b-hairline border-border"}`}
            >
              <Text className="flex-1 text-[17px]">{name}</Text>
              {selected ? (
                <SymbolView {...symbolProps("checkmark")} size={20} tintColor={c.primary} />
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
