import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Store,
  ShoppingBag,
  Bike,
  ClipboardList,
  MapPin,
  Clock,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Truck,
  User,
  Search,
  Sparkles,
  Package,
  Pill,
  Utensils,
  ChevronRight,
  AlertCircle,
  Check,
  Send,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: AcambaroGoApp,
});

type Product = {
  id: string;
  name: string;
  price: number;
};

type LocalStore = {
  id: string;
  name: string;
  kind: string;
  hours: string;
  imageBg: string;
  products: Product[];
};

type CartItem = {
  product: Product;
  localId: string;
  localName: string;
  qty: number;
};

type Order = {
  id: string;
  kind: "local" | "mandado";
  localName?: string;
  items?: { name: string; price: number; qty: number }[];
  detail?: string;
  pickup?: string;
  address: string;
  total: number;
  status: "Pendiente" | "Preparando" | "En camino" | "Entregado";
  driver?: string;
  createdAt: string;
};

const LOCAL_STORES: LocalStore[] = [
  {
    id: "tacos",
    name: "Tacos El Güero",
    kind: "Taquería",
    hours: "6 pm - 12 am",
    imageBg: "from-amber-500/20 to-orange-600/20",
    products: [
      { id: "pastor", name: "Taco al pastor", price: 18 },
      { id: "bistec", name: "Taco de bistec", price: 20 },
      { id: "gringa", name: "Gringa", price: 55 },
      { id: "quesadilla", name: "Quesadilla con carne", price: 45 },
      { id: "agua", name: "Agua de horchata (litro)", price: 25 },
    ],
  },
  {
    id: "pan",
    name: "Panadería La Tradicional",
    kind: "Pan de Acámbaro",
    hours: "7 am - 9 pm",
    imageBg: "from-yellow-500/20 to-amber-600/20",
    products: [
      { id: "acambarita", name: "Acambarita tradicional", price: 35 },
      { id: "pan-leche", name: "Pan de leche", price: 40 },
      { id: "tallado", name: "Pan tallado", price: 45 },
      { id: "concha", name: "Concha de vainilla/chocolate", price: 12 },
      { id: "ranchero", name: "Pan ranchero", price: 38 },
    ],
  },
  {
    id: "abarrotes",
    name: "Abarrotes Doña Mary",
    kind: "Tienda y Abarrotes",
    hours: "8 am - 10 pm",
    imageBg: "from-emerald-500/20 to-teal-600/20",
    products: [
      { id: "tortillas", name: "Tortillas de maíz (1 kg)", price: 24 },
      { id: "huevo", name: "Huevo fresco (12 pzas)", price: 42 },
      { id: "leche", name: "Leche entera (1 L)", price: 28 },
      { id: "jitomate", name: "Jitomate saladet (1 kg)", price: 30 },
      { id: "refresco", name: "Refresco Cola (2 L)", price: 38 },
    ],
  },
  {
    id: "farmacia",
    name: "Farmacia San Francisco",
    kind: "Farmacia 24/7",
    hours: "Abierto 24 hrs",
    imageBg: "from-blue-500/20 to-indigo-600/20",
    products: [
      { id: "paracetamol", name: "Paracetamol 500mg (10 tab)", price: 22 },
      { id: "suero", name: "Suero oral Electrolit", price: 32 },
      { id: "curitas", name: "Curitas caja con 20", price: 30 },
      { id: "alcohol", name: "Alcohol desinfectante 250ml", price: 28 },
      { id: "antiflu", name: "Antiflu-Des (12 cápsulas)", price: 65 },
    ],
  },
];

const REPARTIDORES = ["Chuy Ramírez", "Lupita Ortega", "Beto Sánchez"];

const ERRAND_IDEAS = [
  { id: "tienda", label: "Algo de la tienda", text: "De la tienda necesito: ", icon: ShoppingBag },
  { id: "medicina", label: "Medicina de farmacia", text: "De la farmacia necesito: ", icon: Pill },
  { id: "paquete", label: "Recoger paquete", text: "Recoger un paquete en: ", icon: Package },
  { id: "recibo", label: "Pagar un recibo", text: "Pagar el recibo de: ", icon: Store },
];

export function AcambaroGoApp() {
  const [activeTab, setActiveTab] = useState<"locales" | "mandado" | "pedidos" | "gestion">(
    "locales",
  );
  const [selectedLocal, setSelectedLocal] = useState<LocalStore | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [address, setAddress] = useState("Av. Hidalgo #120, Centro, Acámbaro");

  // Mandado form state
  const [mandadoDetail, setMandadoDetail] = useState("");
  const [mandadoPickup, setMandadoPickup] = useState("");
  const [mandadoAddress, setMandadoAddress] = useState("Av. Hidalgo #120, Centro, Acámbaro");

  // Checkout modal
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orderSuccessId, setOrderSuccessId] = useState<string | null>(null);

  useEffect(() => {
    const savedOrders = localStorage.getItem("acambaro_orders");
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch {
        // ignore
      }
    } else {
      // Initial mock orders
      const initialOrders: Order[] = [
        {
          id: "ORD-9821",
          kind: "local",
          localName: "Tacos El Güero",
          items: [
            { name: "Taco al pastor", price: 18, qty: 3 },
            { name: "Agua de horchata (litro)", price: 25, qty: 1 },
          ],
          address: "Calle Morelos #45, Centro",
          total: 79,
          status: "En camino",
          driver: "Chuy Ramírez",
          createdAt: "Hace 15 min",
        },
        {
          id: "ORD-9820",
          kind: "mandado",
          detail: "Comprar 2 latas de atún y pan Bimbo en Abarrotes Doña Mary",
          address: "Zaragoza #102, Col. San Isidro",
          total: 65,
          status: "Preparando",
          driver: "Lupita Ortega",
          createdAt: "Hace 30 min",
        },
      ];
      setOrders(initialOrders);
      localStorage.setItem("acambaro_orders", JSON.stringify(initialOrders));
    }
  }, []);

  const saveOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
    localStorage.setItem("acambaro_orders", JSON.stringify(newOrders));
  };

  const addToCart = (product: Product, store: LocalStore) => {
    // If cart has items from another store, prompt or replace
    if (cart.length > 0 && cart[0].localId !== store.id) {
      if (
        !confirm(`¿Vaciar tu carrito actual de ${cart[0].localName} para pedir en ${store.name}?`)
      ) {
        return;
      }
      setCart([{ product, localId: store.id, localName: store.name, qty: 1 }]);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [...prev, { product, localId: store.id, localName: store.name, qty: 1 }];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const handlePlaceOrder = () => {
    if (cart.length === 0) return;
    const newOrder: Order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      kind: "local",
      localName: cart[0].localName,
      items: cart.map((i) => ({ name: i.product.name, price: i.product.price, qty: i.qty })),
      address: address,
      total: cartTotal + 20, // delivery fee $20
      status: "Pendiente",
      driver: REPARTIDORES[Math.floor(Math.random() * REPARTIDORES.length)],
      createdAt: "Justo ahora",
    };

    saveOrders([newOrder, ...orders]);
    setCart([]);
    setIsCheckoutOpen(false);
    setOrderSuccessId(newOrder.id);
    setActiveTab("pedidos");
  };

  const handlePlaceMandado = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mandadoDetail.trim()) return;

    const newOrder: Order = {
      id: `MAN-${Math.floor(1000 + Math.random() * 9000)}`,
      kind: "mandado",
      detail: mandadoDetail,
      pickup: mandadoPickup,
      address: mandadoAddress,
      total: 50, // estimated service fee
      status: "Pendiente",
      driver: REPARTIDORES[Math.floor(Math.random() * REPARTIDORES.length)],
      createdAt: "Justo ahora",
    };

    saveOrders([newOrder, ...orders]);
    setMandadoDetail("");
    setMandadoPickup("");
    setOrderSuccessId(newOrder.id);
    setActiveTab("pedidos");
  };

  const updateOrderStatus = (orderId: string, newStatus: Order["status"]) => {
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o));
    saveOrders(updated);
  };

  const assignDriver = (orderId: string, driver: string) => {
    const updated = orders.map((o) => (o.id === orderId ? { ...o, driver } : o));
    saveOrders(updated);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-md border-b border-border px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary text-primary-foreground p-2 rounded-xl shadow-md flex items-center justify-center">
              <Bike className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-lg tracking-tight">Acámbaro 2 Go</h1>
                <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>{" "}
                  Abierto
                </span>
              </div>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <MapPin className="w-3 h-3 text-primary" /> Acámbaro, Gto. • Entregas rápidas
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-muted/60 p-1 rounded-xl">
            <button
              onClick={() => {
                setActiveTab("locales");
                setSelectedLocal(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "locales" && !selectedLocal
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Locales
            </button>
            <button
              onClick={() => setActiveTab("mandado")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "mandado"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Pedir Mandado
            </button>
            <button
              onClick={() => setActiveTab("pedidos")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                activeTab === "pedidos"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Mis Pedidos
              {orders.length > 0 && (
                <span className="bg-primary text-primary-foreground text-xs px-1.5 py-0.2 rounded-full">
                  {orders.filter((o) => o.status !== "Entregado").length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("gestion")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "gestion"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Gestión / Repartos
            </button>
          </nav>

          {/* Cart Button */}
          <div className="flex items-center gap-2">
            {cartCount > 0 && (
              <button
                onClick={() => setIsCheckoutOpen(true)}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-medium text-sm flex items-center gap-2 shadow-lg shadow-primary/20 hover:opacity-90 transition-all animate-bounce"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{cartCount} items</span>
                <span className="bg-white/20 px-2 py-0.5 rounded-md text-xs">${cartTotal}</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden items-center justify-around mt-3 pt-3 border-t border-border text-xs font-medium">
          <button
            onClick={() => {
              setActiveTab("locales");
              setSelectedLocal(null);
            }}
            className={`flex flex-col items-center gap-1 ${activeTab === "locales" && !selectedLocal ? "text-primary font-bold" : "text-muted-foreground"}`}
          >
            <Store className="w-4 h-4" /> Locales
          </button>
          <button
            onClick={() => setActiveTab("mandado")}
            className={`flex flex-col items-center gap-1 ${activeTab === "mandado" ? "text-primary font-bold" : "text-muted-foreground"}`}
          >
            <Sparkles className="w-4 h-4" /> Mandado
          </button>
          <button
            onClick={() => setActiveTab("pedidos")}
            className={`flex flex-col items-center gap-1 ${activeTab === "pedidos" ? "text-primary font-bold" : "text-muted-foreground"}`}
          >
            <ClipboardList className="w-4 h-4" /> Pedidos
          </button>
          <button
            onClick={() => setActiveTab("gestion")}
            className={`flex flex-col items-center gap-1 ${activeTab === "gestion" ? "text-primary font-bold" : "text-muted-foreground"}`}
          >
            <Bike className="w-4 h-4" /> Gestión
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-6 pb-24">
        {orderSuccessId && (
          <div className="mb-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 p-4 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <div>
                <p className="font-semibold text-sm">¡Pedido #{orderSuccessId} creado con éxito!</p>
                <p className="text-xs opacity-90">Tu repartidor en Acámbaro ya está en camino.</p>
              </div>
            </div>
            <button
              onClick={() => setOrderSuccessId(null)}
              className="text-xs underline font-medium hover:opacity-80"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Tab 1: Locales & Store Menu */}
        {activeTab === "locales" && !selectedLocal && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 rounded-3xl border border-primary/20 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <span className="bg-primary/20 text-primary text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Servicio local 100% acambarense
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  ¿Qué se te antoja hoy en Acámbaro?
                </h2>
                <p className="text-sm text-muted-foreground max-w-lg">
                  Pide tacos, pan tradicional de Acámbaro, mandados del súper o medicamentos de
                  farmacia directo a tu puerta.
                </p>
              </div>
              <div className="bg-card p-4 rounded-2xl border border-border shadow-sm flex items-center gap-3 w-full md:w-auto">
                <MapPin className="w-5 h-5 text-primary flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Dirección de entrega</p>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="text-sm font-semibold bg-transparent border-none outline-none w-full"
                    placeholder="Calle, número y colonia..."
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Store className="w-5 h-5 text-primary" /> Locales y Comercios Afiliados
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {LOCAL_STORES.map((store) => (
                  <div
                    key={store.id}
                    onClick={() => setSelectedLocal(store)}
                    className="group bg-card rounded-2xl border border-border overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <div
                      className={`h-32 bg-gradient-to-br ${store.imageBg} p-4 flex flex-col justify-between relative`}
                    >
                      <span className="bg-background/90 backdrop-blur-sm text-foreground text-xs font-semibold px-2.5 py-1 rounded-full w-max shadow-sm">
                        {store.kind}
                      </span>
                      <div className="flex items-center gap-1 bg-background/90 backdrop-blur-sm text-xs font-medium px-2 py-1 rounded-full w-max">
                        <Clock className="w-3 h-3 text-primary" /> {store.hours}
                      </div>
                    </div>
                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-base group-hover:text-primary transition-colors">
                          {store.name}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {store.products.length} productos disponibles
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Selected Store Menu */}
        {activeTab === "locales" && selectedLocal && (
          <div className="space-y-6">
            <button
              onClick={() => setSelectedLocal(null)}
              className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 font-medium"
            >
              ← Volver a todos los locales
            </button>

            <div
              className={`p-6 rounded-3xl bg-gradient-to-r ${selectedLocal.imageBg} border border-border flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  {selectedLocal.kind}
                </span>
                <h2 className="text-2xl font-extrabold">{selectedLocal.name}</h2>
                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                  <Clock className="w-4 h-4" /> {selectedLocal.hours}
                </p>
              </div>
              <div className="bg-background/80 backdrop-blur-sm px-4 py-2 rounded-xl text-xs font-medium border border-border">
                Entrega estimada: 20-30 min ($20 envío)
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4">Menú y Productos</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedLocal.products.map((product) => {
                  const inCart = cart.find((i) => i.product.id === product.id);
                  return (
                    <div
                      key={product.id}
                      className="bg-card p-4 rounded-2xl border border-border flex items-center justify-between gap-4 shadow-sm"
                    >
                      <div>
                        <h4 className="font-semibold text-sm">{product.name}</h4>
                        <p className="text-primary font-bold text-sm mt-1">${product.price} MXN</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {inCart ? (
                          <div className="flex items-center gap-2 bg-muted rounded-xl p-1">
                            <button
                              onClick={() => updateCartQty(product.id, -1)}
                              className="w-7 h-7 bg-background rounded-lg flex items-center justify-center text-foreground hover:bg-card shadow-sm"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold px-1">{inCart.qty}</span>
                            <button
                              onClick={() => updateCartQty(product.id, 1)}
                              className="w-7 h-7 bg-background rounded-lg flex items-center justify-center text-foreground hover:bg-card shadow-sm"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(product, selectedLocal)}
                            className="bg-primary text-primary-foreground px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 shadow-sm hover:opacity-90"
                          >
                            <Plus className="w-4 h-4" /> Agregar
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Mandado Libre */}
        {activeTab === "mandado" && (
          <div className="max-w-xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl mx-auto flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight">
                ¿Qué mandado necesitas en Acámbaro?
              </h2>
              <p className="text-sm text-muted-foreground">
                Te hacemos el mandado que quieras: recoger un paquete, comprar tortillas calientes,
                medicinas o pagar algún recibo.
              </p>
            </div>

            {/* Quick Idea Chips */}
            <div className="grid grid-cols-2 gap-2">
              {ERRAND_IDEAS.map((idea) => {
                const IconComponent = idea.icon;
                return (
                  <button
                    key={idea.id}
                    type="button"
                    onClick={() => setMandadoDetail(idea.text)}
                    className="p-3 bg-card rounded-xl border border-border text-left hover:border-primary transition-all flex items-center gap-2 text-xs font-medium shadow-sm"
                  >
                    <IconComponent className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="truncate">{idea.label}</span>
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={handlePlaceMandado}
              className="bg-card p-6 rounded-3xl border border-border shadow-sm space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                  ¿Qué mandado deseas? *
                </label>
                <textarea
                  rows={3}
                  required
                  value={mandadoDetail}
                  onChange={(e) => setMandadoDetail(e.target.value)}
                  placeholder="Ej. Comprar 1 kilo de tortillas en el molino de la esquina y pasar a la farmacia..."
                  className="w-full p-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                  ¿Dónde hay que recoger o comprar? (Opcional)
                </label>
                <input
                  type="text"
                  value={mandadoPickup}
                  onChange={(e) => setMandadoPickup(e.target.value)}
                  placeholder="Ej. Tienda Doña Mary en calle Hidalgo..."
                  className="w-full p-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                  ¿A dónde lo entregamos? *
                </label>
                <input
                  type="text"
                  required
                  value={mandadoAddress}
                  onChange={(e) => setMandadoAddress(e.target.value)}
                  placeholder="Tu dirección en Acámbaro..."
                  className="w-full p-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="bg-muted/50 p-3 rounded-xl text-xs text-muted-foreground flex items-center justify-between">
                <span>Tarifa estimada de servicio:</span>
                <span className="font-bold text-foreground">$50 MXN + costo de compra</span>
              </div>

              <button
                type="submit"
                className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-xl shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Send className="w-4 h-4" /> Solicitar Mandado Ahora
              </button>
            </form>
          </div>
        )}

        {/* Tab 3: Pedidos */}
        {activeTab === "pedidos" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">Mis Pedidos y Entregas</h2>
              <p className="text-sm text-muted-foreground">
                Sigue el estado en tiempo real de tus pedidos en Acámbaro.
              </p>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-12 bg-card rounded-3xl border border-border p-8">
                <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-40" />
                <h3 className="font-bold text-base">No tienes pedidos activos</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Explora los locales o pide un mandado para empezar.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const statusColors = {
                    Pendiente: "bg-amber-500/10 text-amber-600 border-amber-500/30",
                    Preparando: "bg-blue-500/10 text-blue-600 border-blue-500/30",
                    "En camino": "bg-purple-500/10 text-purple-600 border-purple-500/30",
                    Entregado: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
                  };

                  return (
                    <div
                      key={order.id}
                      className="bg-card p-5 rounded-2xl border border-border shadow-sm space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-base">Pedido #{order.id}</span>
                          <span
                            className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${statusColors[order.status]}`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">{order.createdAt}</span>
                      </div>

                      {order.kind === "local" ? (
                        <div>
                          <p className="text-xs font-bold text-primary mb-1">{order.localName}</p>
                          <div className="text-sm space-y-1 bg-muted/40 p-3 rounded-xl">
                            {order.items?.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-xs">
                                <span>
                                  {item.qty}x {item.name}
                                </span>
                                <span className="font-medium">${item.price * item.qty}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="bg-muted/40 p-3 rounded-xl text-xs space-y-1">
                          <p className="font-semibold text-primary">Mandado Libre:</p>
                          <p>{order.detail}</p>
                          {order.pickup && (
                            <p className="text-muted-foreground">Recoger en: {order.pickup}</p>
                          )}
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-border text-xs">
                        <div className="space-y-0.5">
                          <p className="text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-primary" /> {order.address}
                          </p>
                          {order.driver && (
                            <p className="text-muted-foreground flex items-center gap-1">
                              <Bike className="w-3.5 h-3.5 text-primary" /> Repartidor:{" "}
                              <span className="font-semibold text-foreground">{order.driver}</span>
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-3 w-full sm:w-auto justify-between">
                          <span className="font-bold text-sm">Total: ${order.total} MXN</span>
                          {order.status !== "Entregado" && (
                            <button
                              onClick={() => updateOrderStatus(order.id, "Entregado")}
                              className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl font-medium text-xs hover:bg-emerald-700 transition-colors"
                            >
                              Marcar Entregado
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Gestión / Repartos */}
        {activeTab === "gestion" && (
          <div className="space-y-6">
            <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="bg-primary/20 text-primary text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Panel de Control y Repartidores
                </span>
                <h2 className="text-2xl font-extrabold tracking-tight mt-1">
                  Gestión de Pedidos en Vivo
                </h2>
                <p className="text-sm text-muted-foreground">
                  Asigna repartidores y actualiza el estado de los pedidos de Acámbaro 2 Go.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="bg-muted px-3 py-2 rounded-xl text-xs font-semibold">
                  Activos: {orders.filter((o) => o.status !== "Entregado").length}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-card p-5 rounded-2xl border border-border shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">#{order.id}</span>
                      <span className="text-xs bg-muted px-2 py-0.5 rounded-md font-medium">
                        {order.kind === "local" ? order.localName : "Mandado"}
                      </span>
                    </div>

                    {/* Status Changer */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(["Pendiente", "Preparando", "En camino", "Entregado"] as const).map(
                        (st) => (
                          <button
                            key={st}
                            onClick={() => updateOrderStatus(order.id, st)}
                            className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all ${
                              order.status === st
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "bg-muted text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {st}
                          </button>
                        ),
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">Entrega:</span> {order.address}
                  </p>

                  <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground font-medium">
                        Repartidor asignado:
                      </span>
                      <select
                        value={order.driver ?? REPARTIDORES[0]}
                        onChange={(e) => assignDriver(order.id, e.target.value)}
                        className="bg-muted border border-border rounded-lg px-2 py-1 font-semibold text-xs focus:outline-none"
                      >
                        {REPARTIDORES.map((rep) => (
                          <option key={rep} value={rep}>
                            {rep}
                          </option>
                        ))}
                      </select>
                    </div>
                    <span className="font-bold text-sm">${order.total} MXN</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Checkout Slide-over / Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-card w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-border shadow-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-primary" /> Tu Carrito ({cartCount})
              </h3>
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold hover:bg-muted/80"
              >
                ✕
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-3">
              {cart.length > 0 && (
                <div className="text-xs font-bold text-primary bg-primary/10 p-2 rounded-xl">
                  Local: {cart[0].localName}
                </div>
              )}
              <div className="space-y-2">
                {cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between bg-muted/40 p-3 rounded-xl text-sm"
                  >
                    <div>
                      <p className="font-semibold text-xs">{item.product.name}</p>
                      <p className="text-xs text-muted-foreground">${item.product.price} c/u</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateCartQty(item.product.id, -1)}
                        className="w-6 h-6 bg-background rounded-md flex items-center justify-center text-xs shadow-sm"
                      >
                        -
                      </button>
                      <span className="text-xs font-bold w-4 text-center">{item.qty}</span>
                      <button
                        onClick={() => updateCartQty(item.product.id, 1)}
                        className="w-6 h-6 bg-background rounded-md flex items-center justify-center text-xs shadow-sm"
                      >
                        +
                      </button>
                      <span className="font-bold text-xs w-12 text-right">
                        ${item.product.price * item.qty}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-border space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                    Dirección de entrega en Acámbaro *
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-input bg-background text-xs font-medium focus:outline-none"
                    placeholder="Calle, número, colonia..."
                  />
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>${cartTotal}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Costo de envío</span>
                    <span>$20</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-2 border-t border-border text-foreground">
                    <span>Total a pagar</span>
                    <span>${cartTotal + 20} MXN</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-border bg-muted/20">
              <button
                onClick={handlePlaceOrder}
                className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-xl shadow-md hover:opacity-90 transition-all text-sm flex items-center justify-center gap-2"
              >
                Confirmar Pedido (${cartTotal + 20} MXN) <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
