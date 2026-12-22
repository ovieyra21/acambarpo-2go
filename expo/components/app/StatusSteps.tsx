import { View } from "react-native";

import { FLOW, type Order, statusLabel } from "@/lib/orders";
import { cn } from "@/lib/utils";

/** Los cuatro pasos de un pedido, llenos hasta donde va. */
export function StatusSteps({ order, className }: { order: Order; className?: string }) {
  const at = FLOW.indexOf(order.status);
  return (
    <View
      accessible
      accessibilityLabel={`${statusLabel(order)}, paso ${Math.max(at, 0) + 1} de ${FLOW.length}`}
      className={cn("flex-row gap-inline", className)}
    >
      {FLOW.map((step, i) => (
        <View
          key={step}
          className={cn("h-[6px] flex-1 rounded-full", i <= at ? "bg-primary" : "bg-secondary")}
        />
      ))}
    </View>
  );
}
