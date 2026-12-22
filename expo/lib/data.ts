import type { SFSymbol } from "expo-symbols";
import type { ImageSource } from "expo-image";

export type Product = { id: string; name: string; price: number };
export type Local = {
  id: string;
  name: string;
  kind: string;
  hours: string;
  image: ImageSource | number;
  products: Product[];
};

// Locales y precios de ejemplo.
export const locales: Local[] = [
  {
    id: "tacos",
    name: "Tacos El Güero",
    kind: "Taquería",
    hours: "Abre de 6 pm a 12 am",
    image: require("../assets/local-tacos.jpg"),
    products: [
      { id: "pastor", name: "Taco al pastor", price: 18 },
      { id: "bistec", name: "Taco de bistec", price: 20 },
      { id: "gringa", name: "Gringa", price: 55 },
      { id: "quesadilla", name: "Quesadilla con carne", price: 45 },
      { id: "agua", name: "Agua de horchata", price: 25 },
    ],
  },
  {
    id: "pan",
    name: "Panadería La Tradicional",
    kind: "Pan de Acámbaro",
    hours: "Abre de 7 am a 9 pm",
    image: require("../assets/local-pan.jpg"),
    products: [
      { id: "acambarita", name: "Acambarita", price: 35 },
      { id: "pan-leche", name: "Pan de leche", price: 40 },
      { id: "tallado", name: "Pan tallado", price: 45 },
      { id: "concha", name: "Concha", price: 12 },
      { id: "ranchero", name: "Pan ranchero", price: 38 },
    ],
  },
  {
    id: "abarrotes",
    name: "Abarrotes Doña Mary",
    kind: "Tienda",
    hours: "Abre de 8 am a 10 pm",
    image: require("../assets/local-abarrotes.jpg"),
    products: [
      { id: "tortillas", name: "Tortillas, 1 kg", price: 24 },
      { id: "huevo", name: "Huevo, 12 piezas", price: 42 },
      { id: "leche", name: "Leche, 1 litro", price: 28 },
      { id: "jitomate", name: "Jitomate, 1 kg", price: 30 },
      { id: "refresco", name: "Refresco, 2 litros", price: 38 },
    ],
  },
  {
    id: "farmacia",
    name: "Farmacia San Francisco",
    kind: "Farmacia",
    hours: "Abre de 8 am a 11 pm",
    image: require("../assets/local-farmacia.jpg"),
    products: [
      { id: "paracetamol", name: "Paracetamol, 10 tabletas", price: 22 },
      { id: "suero", name: "Suero oral", price: 26 },
      { id: "curitas", name: "Curitas, caja", price: 30 },
      { id: "alcohol", name: "Alcohol, 250 ml", price: 28 },
      { id: "cubrebocas", name: "Cubrebocas, 10 piezas", price: 35 },
    ],
  },
];

export function findLocal(id: string | undefined): Local | undefined {
  return locales.find((l) => l.id === id);
}

export const ideas: { id: string; label: string; text: string; sf: SFSymbol }[] = [
  { id: "tienda", label: "Algo de la tienda", text: "De la tienda: ", sf: "cart" },
  { id: "medicina", label: "Medicina de la farmacia", text: "De la farmacia: ", sf: "pills" },
  { id: "paquete", label: "Recoger un paquete", text: "Recoger un paquete en ", sf: "shippingbox" },
  { id: "recibo", label: "Pagar un recibo", text: "Pagar el recibo de ", sf: "doc.text" },
];

// Repartidores de ejemplo.
export const repartidores = ["Chuy Ramírez", "Lupita Ortega", "Beto Sánchez"];
