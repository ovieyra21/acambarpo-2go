import { SymbolView, type SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

type RowProps = {
  title: string;
  detail?: string;
  sf?: SFSymbol;
  leading?: ReactNode;
  trailing?: string;
  last?: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
};

/** Una fila de lista: lo que es al frente, una línea de detalle y a dónde lleva. */
export function Row({
  title,
  detail,
  sf,
  leading,
  trailing,
  last,
  onPress,
  accessibilityLabel,
}: RowProps) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className="min-h-[60px] flex-row items-center gap-item px-margin active:bg-secondary"
    >
      {leading ?? (sf ? <SymbolView {...symbolProps(sf)} size={24} tintColor={c.primary} /> : null)}
      <View
        className={`min-h-[60px] flex-1 flex-row items-center gap-item py-item ${last ? "" : "border-b-hairline border-border"}`}
      >
        <View className="flex-1 gap-[2px]">
          <Text className="text-[17px] font-medium">{title}</Text>
          {detail ? <Text className="text-[13px] text-muted-foreground">{detail}</Text> : null}
        </View>
        {trailing ? (
          <Text
            className="text-[15px] text-muted-foreground"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {trailing}
          </Text>
        ) : null}
        <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
      </View>
    </Pressable>
  );
}
