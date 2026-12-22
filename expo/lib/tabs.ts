export const tabs = [
  {
    name: "index",
    title: "Pedir",
    sf: { default: "bag", selected: "bag.fill" },
    md: "shopping_bag",
  },
  {
    name: "pedidos",
    title: "Mis pedidos",
    sf: { default: "shippingbox", selected: "shippingbox.fill" },
    md: "inventory_2",
  },
  {
    name: "gestion",
    title: "Gestión",
    sf: { default: "tray", selected: "tray.fill" },
    md: "inbox",
  },
] as const;
