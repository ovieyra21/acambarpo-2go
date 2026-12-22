import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";
import {
  Store,
  ShoppingBag,
  Bike,
  ClipboardList,
  MapPin,
  Clock,
  Plus,
  Minus,
  CheckCircle2,
  Truck,
  User as UserIcon,
  Search,
  Sparkles,
  Package,
  Pill,
  Utensils,
  ChevronRight,
  Pencil,
  ArrowRight,
  Sun,
  Moon,
  CreditCard,
  Building2,
  Trash2,
  Edit3,
  ShieldCheck,
  LogOut,
  LogIn,
  Store as StoreIcon,
  Percent,
  ShieldAlert,
  CheckCircle,
  XCircle,
  UserCheck,
  Wallet,
  Map as MapIcon,
  Bell,
  Award,
  Zap,
  Navigation,
  Compass,
} from "lucide-react";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(
  app,
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId,
);

export const Route = createFileRoute("/")({
  component: AcambaroGoApp,
});

type Product = {
  id: string;
  localId: string;
  name: string;
  price: number;
  available: boolean;
};

type LocalStore = {
  id: string;
  name: string;
  kind: string;
  hours: string;
  image: string;
  ownerEmail?: string;
  commissionRate?: number;
};

type Driver = {
  id: string;
  name: string;
  phone: string;
  vehicle: "Moto" | "Bicicleta" | "Automóvil";
  plate: string;
  ine: string;
  status: "pendiente" | "aprobado" | "suspendido";
  rating: number;
  balance: number;
  totalDeliveries: number;
};

type CartItem = {
  product: Product;
  localId: string;
  localName: string;
  qty: number;
};

type Order = {
  id: string;
  userId: string;
  kind: "local" | "mandado" | "moto";
  localName?: string;
  items?: { name: string; price: number; qty: number }[];
  detail?: string;
  origin?: string;
  destination?: string;
  address: string;
  total: number;
  commission: number;
  storeEarnings: number;
  driverEarnings: number;
  status: "Pendiente" | "Preparando" | "En camino" | "Entregado";
  driver?: string;
  paymentMethod: "efectivo" | "stripe" | "spei";
  createdAt: string;
};

const ACAMBARO_ZONES = [
  { name: "Centro Histórico (Plaza Principal)", distFactor: 1 },
  { name: "Central de Autobuses", distFactor: 1.4 },
  { name: "Mercado Hidalgo", distFactor: 1.1 },
  { name: "Hospital General de Acámbaro", distFactor: 1.8 },
  { name: "Colonia San Isidro", distFactor: 1.3 },
  { name: "Soriana / Plaza Acámbaro", distFactor: 1.6 },
  { name: "Colonia Infonavit 1", distFactor: 1.5 },
];

const DEFAULT_LOCAL_STORES: LocalStore[] = [
  {
    id: "tacos",
    name: "Tacos El Güero",
    kind: "Taquería",
    hours: "6 pm - 12 am",
    image:
      "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=500&auto=format&fit=crop&q=60",
    commissionRate: 10,
  },
  {
    id: "pan",
    name: "Panadería La Tradicional",
    kind: "Pan de Acámbaro",
    hours: "7 am - 9 pm",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=60",
    commissionRate: 8,
  },
  {
    id: "abarrotes",
    name: "Abarrotes Doña Mary",
    kind: "Tienda y Abarrotes",
    hours: "8 am - 10 pm",
    image:
      "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=500&auto=format&fit=crop&q=60",
    commissionRate: 10,
  },
  {
    id: "farmacia",
    name: "Farmacia San Francisco",
    kind: "Farmacia 24/7",
    hours: "Abierto 24 hrs",
    image:
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60",
    commissionRate: 12,
  },
];

const DEFAULT_PRODUCTS: Product[] = [
  { id: "p1", localId: "tacos", name: "Taco al pastor", price: 18, available: true },
  { id: "p2", localId: "tacos", name: "Taco de bistec", price: 20, available: true },
  { id: "p3", localId: "tacos", name: "Gringa de pastor", price: 55, available: true },
  { id: "p4", localId: "pan", name: "Acambarita tradicional", price: 35, available: true },
  { id: "p5", localId: "pan", name: "Pan de leche", price: 40, available: true },
  { id: "p6", localId: "abarrotes", name: "Tortillas de maíz (1 kg)", price: 24, available: true },
  { id: "p7", localId: "abarrotes", name: "Huevo fresco (12 pzas)", price: 42, available: true },
  { id: "p8", localId: "farmacia", name: "Paracetamol 500mg", price: 22, available: true },
];

const INITIAL_DRIVERS: Driver[] = [
  {
    id: "d1",
    name: "Chuy Ramírez",
    phone: "417 102 3456",
    vehicle: "Moto",
    plate: "ACAM-88",
    ine: "INE***7890",
    status: "aprobado",
    rating: 4.9,
    balance: 850,
    totalDeliveries: 34,
  },
  {
    id: "d2",
    name: "Lupita Ortega",
    phone: "417 119 8877",
    vehicle: "Moto",
    plate: "ACAM-45",
    ine: "INE***4512",
    status: "aprobado",
    rating: 4.8,
    balance: 620,
    totalDeliveries: 25,
  },
  {
    id: "d3",
    name: "Beto Sánchez",
    phone: "417 155 2233",
    vehicle: "Moto",
    plate: "ACAM-12",
    ine: "INE***9081",
    status: "aprobado",
    rating: 4.7,
    balance: 940,
    totalDeliveries: 41,
  },
];

export function AcambaroGoApp() {
  const [user, setUser] = useState<User | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activeTab, setActiveTab] = useState<
    | "pedidos"
    | "mis-pedidos"
    | "moto"
    | "dashboard"
    | "gestion"
    | "repartidores"
    | "wallet"
    | "mapa"
  >("pedidos");
  const [selectedLocal, setSelectedLocal] = useState<LocalStore | null>(null);
  const [stores, setStores] = useState<LocalStore[]>(DEFAULT_LOCAL_STORES);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [drivers, setDrivers] = useState<Driver[]>(INITIAL_DRIVERS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [mandadoText, setMandadoText] = useState("");
  const [address, setAddress] = useState("Av. Hidalgo #120, Centro, Acámbaro");
  const [userPoints, setUserPoints] = useState(150);

  // Moto taxi form state with dynamic fare calculation
  const [motoOrigin, setMotoOrigin] = useState(ACAMBARO_ZONES[0].name);
  const [motoDest, setMotoDest] = useState(ACAMBARO_ZONES[1].name);

  // Calculated fare based on zone distance factors
  const calculateMotoFare = () => {
    const origObj = ACAMBARO_ZONES.find((z) => z.name === motoOrigin) || ACAMBARO_ZONES[0];
    const destObj = ACAMBARO_ZONES.find((z) => z.name === motoDest) || ACAMBARO_ZONES[1];
    const baseFee = 30;
    const diff = Math.abs(origObj.distFactor - destObj.distFactor);
    const calculated = Math.round(baseFee + diff * 25);
    return Math.max(35, calculated);
  };

  const motoFare = calculateMotoFare();

  // Checkout modal
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"efectivo" | "stripe" | "spei">("efectivo");
  const [stripeCard, setStripeCard] = useState({
    number: "4242 •••• •••• 4242",
    expiry: "12/28",
    cvc: "123",
  });

  // Store registration modal
  const [isRegisterStoreOpen, setIsRegisterStoreOpen] = useState(false);
  const [newStoreName, setNewStoreName] = useState("");
  const [newStoreKind, setNewStoreKind] = useState("Restaurante / Antojitos");
  const [newStoreHours, setNewStoreHours] = useState("9 am - 10 pm");
  const [newStoreCommission, setNewStoreCommission] = useState("10");

  // Driver registration modal
  const [isRegisterDriverOpen, setIsRegisterDriverOpen] = useState(false);
  const [newDriverName, setNewDriverName] = useState("");
  const [newDriverPhone, setNewDriverPhone] = useState("");
  const [newDriverVehicle, setNewDriverVehicle] = useState<Driver["vehicle"]>("Moto");
  const [newDriverPlate, setNewDriverPlate] = useState("");
  const [newDriverIne, setNewDriverIne] = useState("");

  // Store dashboard
  const [dashboardStoreId, setDashboardStoreId] = useState("tacos");
  const [newProdName, setNewProdName] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");

  const playChime = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch {
      // AudioContext not allowed
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  // Firestore orders listener
  useEffect(() => {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const loaded: Order[] = [];
        snapshot.forEach((docSnap) => {
          loaded.push({ id: docSnap.id, ...docSnap.data() } as Order);
        });
        if (loaded.length > 0) {
          setOrders(loaded);
        } else {
          setOrders([
            {
              id: "ORD-991",
              userId: "demo",
              kind: "local",
              localName: "Tacos El Güero",
              items: [{ name: "Taco al pastor", price: 18, qty: 3 }],
              address: "Centro, Acámbaro",
              total: 74,
              commission: 7.4,
              storeEarnings: 66.6,
              driverEarnings: 30,
              status: "Pendiente",
              driver: "Chuy Ramírez",
              paymentMethod: "efectivo",
              createdAt: new Date().toISOString(),
            },
          ]);
        }
      },
      (err) => {
        console.warn("Firestore offline fallback:", err);
      },
    );
    return () => unsub();
  }, []);

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (e) {
      console.error("Login error:", e);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const activeOrder = orders.find((o) => o.status !== "Entregado");

  const addToCart = (product: Product, store: LocalStore) => {
    if (cart.length > 0 && cart[0].localId !== store.id) {
      if (!confirm(`¿Vaciar carrito para pedir en ${store.name}?`)) return;
      setCart([{ product, localId: store.id, localName: store.name, qty: 1 }]);
      return;
    }
    setCart((prev) => {
      const ex = prev.find((i) => i.product.id === product.id);
      if (ex) {
        return prev.map((i) => (i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { product, localId: store.id, localName: store.name, qty: 1 }];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart(
      (prev) =>
        prev
          .map((item) => {
            if (item.product.id === productId) {
              const n = item.qty + delta;
              return n > 0 ? { ...item, qty: n } : null;
            }
            return item;
          })
          .filter(Boolean) as CartItem[],
    );
  };

  const cartTotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    playChime();
    const storeObj = stores.find((s) => s.name === cart[0].localName);
    const commRate = storeObj?.commissionRate ?? 10;
    const total = cartTotal + 20;
    const commission = Math.round(((cartTotal * commRate) / 100) * 100) / 100;
    const storeEarnings = Math.round((cartTotal - commission) * 100) / 100;
    const driverEarnings = 35;

    const approvedDrivers = drivers.filter((d) => d.status === "aprobado");
    const assignedDriverName =
      approvedDrivers.length > 0
        ? approvedDrivers[Math.floor(Math.random() * approvedDrivers.length)].name
        : "Chuy Ramírez";

    const newOrd: Omit<Order, "id"> = {
      userId: user?.uid || "anon",
      kind: "local",
      localName: cart[0].localName,
      items: cart.map((i) => ({ name: i.product.name, price: i.product.price, qty: i.qty })),
      address,
      total,
      commission,
      storeEarnings,
      driverEarnings,
      status: "Pendiente",
      driver: assignedDriverName,
      paymentMethod,
      createdAt: new Date().toISOString(),
    };

    try {
      await addDoc(collection(db, "orders"), newOrd);
    } catch {
      setOrders([{ id: Math.random().toString(), ...newOrd }, ...orders]);
    }

    setUserPoints((prev) => prev + Math.round(cartTotal * 0.1));
    setCart([]);
    setIsCheckoutOpen(false);
    setActiveTab("mis-pedidos");
  };

  const handleMandadoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mandadoText.trim()) return;
    playChime();
    const approvedDrivers = drivers.filter((d) => d.status === "aprobado");
    const assignedDriverName =
      approvedDrivers.length > 0 ? approvedDrivers[0].name : "Chuy Ramírez";

    const newOrd: Omit<Order, "id"> = {
      userId: user?.uid || "anon",
      kind: "mandado",
      detail: mandadoText,
      address,
      total: 50,
      commission: 10,
      storeEarnings: 40,
      driverEarnings: 40,
      status: "Pendiente",
      driver: assignedDriverName,
      paymentMethod: "efectivo",
      createdAt: new Date().toISOString(),
    };

    try {
      await addDoc(collection(db, "orders"), newOrd);
    } catch {
      setOrders([{ id: Math.random().toString(), ...newOrd }, ...orders]);
    }
    setMandadoText("");
    setActiveTab("mis-pedidos");
  };

  const handleMotoRideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!motoOrigin.trim() || !motoDest.trim()) return;
    playChime();
    const approvedDrivers = drivers.filter((d) => d.status === "aprobado");
    const assignedDriverName =
      approvedDrivers.length > 0
        ? approvedDrivers[Math.floor(Math.random() * approvedDrivers.length)].name
        : "Lupita Ortega";

    const newOrd: Omit<Order, "id"> = {
      userId: user?.uid || "anon",
      kind: "moto",
      origin: motoOrigin,
      destination: motoDest,
      address: `De: ${motoOrigin} a: ${motoDest}`,
      total: motoFare,
      commission: Math.round(motoFare * 0.15),
      storeEarnings: 0,
      driverEarnings: Math.round(motoFare * 0.85),
      status: "En camino",
      driver: assignedDriverName,
      paymentMethod: "efectivo",
      createdAt: new Date().toISOString(),
    };

    try {
      await addDoc(collection(db, "orders"), newOrd);
    } catch {
      setOrders([{ id: Math.random().toString(), ...newOrd }, ...orders]);
    }

    setActiveTab("mapa");
  };

  const acceptOrderOneTap = (orderId: string) => {
    playChime();
    const updated = orders.map((o) =>
      o.id === orderId ? { ...o, status: "Preparando" as const } : o,
    );
    setOrders(updated);
  };

  const handleRegisterStore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoreName) return;
    const newStore: LocalStore = {
      id: "store-" + Date.now(),
      name: newStoreName,
      kind: newStoreKind,
      hours: newStoreHours,
      image:
        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60",
      ownerEmail: user?.email || "socio@acambarogo.com",
      commissionRate: parseFloat(newStoreCommission) || 10,
    };
    setStores([...stores, newStore]);
    setDashboardStoreId(newStore.id);
    setIsRegisterStoreOpen(false);
    setNewStoreName("");
    setActiveTab("dashboard");
  };

  const handleRegisterDriver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDriverName || !newDriverPhone || !newDriverIne) return;
    const newD: Driver = {
      id: "driver-" + Date.now(),
      name: newDriverName,
      phone: newDriverPhone,
      vehicle: newDriverVehicle,
      plate: newDriverPlate || "Sin placa",
      ine: newDriverIne,
      status: "pendiente",
      rating: 5.0,
      balance: 0,
      totalDeliveries: 0,
    };
    setDrivers([...drivers, newD]);
    setIsRegisterDriverOpen(false);
    setNewDriverName("");
    setNewDriverPhone("");
    setNewDriverPlate("");
    setNewDriverIne("");
    alert("¡Registro enviado! Tu perfil de chofer está en validación de seguridad.");
  };

  const updateDriverStatus = (id: string, status: Driver["status"]) => {
    setDrivers(drivers.map((d) => (d.id === id ? { ...d, status } : d)));
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) return;
    const newP: Product = {
      id: "prod-" + Date.now(),
      localId: dashboardStoreId,
      name: newProdName,
      price: parseFloat(newProdPrice) || 25,
      available: true,
    };
    setProducts([...products, newP]);
    setNewProdName("");
    setNewProdPrice("");
  };

  const toggleProductAvailability = (id: string) => {
    setProducts(products.map((p) => (p.id === id ? { ...p, available: !p.available } : p)));
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
  };

  return (
    <div
      className={`min-h-screen ${theme === "dark" ? "bg-[#121212] text-white" : "bg-slate-50 text-slate-900"} flex justify-center transition-colors duration-300 selection:bg-amber-400 selection:text-black font-sans`}
    >
      {/* Mobile Simulator Frame Container */}
      <div
        className={`w-full max-w-[430px] min-h-screen ${theme === "dark" ? "bg-[#121212] border-neutral-800" : "bg-white border-slate-200"} flex flex-col relative shadow-2xl border-x pb-28`}
      >
        {/* Top Header */}
        <div className="bg-[#FFC107] text-neutral-900 pt-10 px-6 pb-6 rounded-b-[32px] shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold tracking-[2px] uppercase opacity-80">
              ACÁMBARO GO • MOTO & MANDA
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="w-8 h-8 rounded-full bg-black/10 flex items-center justify-center text-neutral-900 hover:bg-black/20 transition-colors"
                title="Cambiar tema"
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              {user ? (
                <button
                  onClick={handleLogout}
                  className="bg-black/10 px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 hover:bg-black/20"
                >
                  <LogOut className="w-3 h-3" /> Salir
                </button>
              ) : (
                <button
                  onClick={handleGoogleLogin}
                  className="bg-neutral-900 text-white px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 hover:bg-black shadow-sm"
                >
                  <LogIn className="w-3 h-3" /> Entrar
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <h1 className="text-[26px] font-black tracking-tight leading-tight text-[#1E293B]">
              ¿A dónde nos vamos?
            </h1>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsRegisterStoreOpen(true)}
                className="bg-[#1E293B] text-white px-2.5 py-1.5 rounded-xl text-[11px] font-bold shadow-md hover:bg-black transition-colors flex items-center gap-1"
              >
                <StoreIcon className="w-3 h-3" /> Local
              </button>
              <button
                onClick={() => setIsRegisterDriverOpen(true)}
                className="bg-emerald-700 text-white px-2.5 py-1.5 rounded-xl text-[11px] font-bold shadow-md hover:bg-emerald-800 transition-colors flex items-center gap-1"
              >
                <ShieldCheck className="w-3 h-3" /> Chofer
              </button>
            </div>
          </div>

          {/* Loyalty Points & Quick Moto Toggle */}
          <div className="flex items-center gap-2 mb-3">
            <div className="flex-1 bg-white/90 backdrop-blur-sm rounded-xl p-2.5 px-3 flex items-center justify-between shadow-sm text-xs text-neutral-900 font-bold">
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-600" /> GoPoints:
              </span>
              <span className="bg-amber-400 text-black px-2 py-0.5 rounded-lg">
                {userPoints} pts
              </span>
            </div>
            <button
              onClick={() => setActiveTab("moto")}
              className="bg-emerald-600 text-white px-3 py-2.5 rounded-xl text-xs font-extrabold shadow-md hover:bg-emerald-700 transition-colors flex items-center gap-1"
            >
              <Bike className="w-4 h-4" /> Viaje Moto
            </button>
          </div>

          {/* Search / Mandado Bar */}
          <form
            onSubmit={handleMandadoSubmit}
            className="bg-white rounded-2xl p-3.5 flex items-center gap-3 shadow-md border border-neutral-200/50"
          >
            <Pencil className="w-5 h-5 text-[#1E293B] flex-shrink-0" />
            <input
              type="text"
              value={mandadoText}
              onChange={(e) => setMandadoText(e.target.value)}
              placeholder="Escribe tu mandado o servicio"
              className="bg-transparent text-[#1E293B] text-[15px] font-medium outline-none flex-1 placeholder:text-neutral-400"
            />
            <button
              type="submit"
              className="w-8 h-8 rounded-xl bg-[#1E293B] text-white flex items-center justify-center hover:bg-black transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 px-5 pt-6 space-y-6 overflow-y-auto">
          {/* Tab 1: Pedir (Home view) */}
          {activeTab === "pedidos" && (
            <>
              {/* Active Order & Live Map Tracking Widget */}
              {activeOrder && (
                <div
                  onClick={() => setActiveTab("mapa")}
                  className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800" : "bg-slate-100 border-slate-200"} border p-4 rounded-2xl space-y-3 cursor-pointer hover:border-amber-400/50 transition-all shadow-lg relative overflow-hidden`}
                >
                  <div className="absolute top-0 right-0 bg-emerald-500 text-black text-[10px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-wider flex items-center gap-1">
                    <Zap className="w-3 h-3" /> GPS En Vivo
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-bold text-base">{activeOrder.status}</span>
                    <span className="text-xs opacity-70">Toca para ver Mapa</span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 h-1.5">
                    <div className="bg-amber-400 rounded-full"></div>
                    <div
                      className={`rounded-full ${activeOrder.status !== "Pendiente" ? "bg-amber-400" : "bg-neutral-700"}`}
                    ></div>
                    <div
                      className={`rounded-full ${activeOrder.status === "En camino" ? "bg-amber-400 animate-pulse" : "bg-neutral-700"}`}
                    ></div>
                    <div className="bg-neutral-700 rounded-full"></div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs opacity-80">
                    <span className="truncate">
                      {activeOrder.kind === "moto"
                        ? "🛵 Viaje en Moto"
                        : activeOrder.kind === "local"
                          ? activeOrder.localName
                          : "Mandado"}{" "}
                      • Chofer: <strong className="text-white">{activeOrder.driver}</strong>
                    </span>
                    <MapIcon className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  </div>
                </div>
              )}

              {/* Store Menu / Detail if selected */}
              {selectedLocal ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => setSelectedLocal(null)}
                      className="text-xs text-amber-500 dark:text-amber-400 font-semibold hover:underline"
                    >
                      ← Volver a todos los locales
                    </button>
                    <span className="text-[11px] bg-amber-400/10 text-amber-500 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Percent className="w-3 h-3" /> Comisión socio: {selectedLocal.commissionRate}
                      %
                    </span>
                  </div>

                  <div
                    className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800" : "bg-white border-slate-200 shadow-sm"} p-4 rounded-2xl border flex items-center gap-4`}
                  >
                    <img
                      src={selectedLocal.image}
                      alt={selectedLocal.name}
                      className="w-16 h-16 rounded-xl object-cover"
                    />
                    <div>
                      <span className="text-xs text-amber-500 dark:text-amber-400 font-bold">
                        {selectedLocal.kind}
                      </span>
                      <h2 className="text-lg font-bold">{selectedLocal.name}</h2>
                      <p className="text-xs opacity-70">{selectedLocal.hours}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold opacity-80 uppercase tracking-wider">
                      Menú Autogestionado
                    </h3>
                    {products
                      .filter((p) => p.localId === selectedLocal.id && p.available)
                      .map((p) => {
                        const inCart = cart.find((i) => i.product.id === p.id);
                        return (
                          <div
                            key={p.id}
                            className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800" : "bg-white border-slate-200 shadow-sm"} p-3.5 rounded-xl border flex items-center justify-between`}
                          >
                            <div>
                              <p className="font-semibold text-sm">{p.name}</p>
                              <p className="text-amber-500 dark:text-amber-400 text-xs font-bold">
                                ${p.price} MXN
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {inCart ? (
                                <div className="flex items-center gap-2 bg-neutral-800 text-white dark:bg-neutral-800 dark:text-white bg-slate-200 text-slate-900 px-2 py-1 rounded-lg">
                                  <button onClick={() => updateCartQty(p.id, -1)}>
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="text-xs font-bold">{inCart.qty}</span>
                                  <button onClick={() => updateCartQty(p.id, 1)}>
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => addToCart(p, selectedLocal)}
                                  className="bg-amber-400 text-black px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-amber-300"
                                >
                                  Agregar
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              ) : (
                <>
                  {/* Locales Section */}
                  <div>
                    <h2 className="text-[20px] font-bold mb-3 tracking-tight">
                      Comercios Asociados
                    </h2>
                    <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
                      {stores.map((store) => (
                        <div
                          key={store.id}
                          onClick={() => setSelectedLocal(store)}
                          className="flex-shrink-0 w-[148px] cursor-pointer group"
                        >
                          <div
                            className={`w-[148px] h-[148px] rounded-[22px] overflow-hidden border ${theme === "dark" ? "border-neutral-800 bg-neutral-900" : "border-slate-200 bg-white shadow-sm"} mb-2 relative`}
                          >
                            <img
                              src={store.image}
                              alt={store.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <span className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {store.commissionRate}% com.
                            </span>
                          </div>
                          <p className="font-bold text-[14px] truncate">{store.name}</p>
                          <p className="text-[12px] opacity-70 truncate">{store.kind}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mandados Section */}
                  <div>
                    <h2 className="text-[20px] font-bold mb-3 tracking-tight">
                      Mandados y Servicios
                    </h2>
                    <div
                      className={`${theme === "dark" ? "bg-neutral-900/80 border-neutral-800" : "bg-white border-slate-200 shadow-sm"} rounded-2xl border overflow-hidden divide-y ${theme === "dark" ? "divide-neutral-800" : "divide-slate-100"}`}
                    >
                      {ERRAND_IDEAS.map((idea) => (
                        <div
                          key={idea.id}
                          onClick={() => setMandadoText(idea.text)}
                          className={`p-3.5 flex items-center justify-between ${theme === "dark" ? "hover:bg-neutral-800/50" : "hover:bg-slate-50"} cursor-pointer transition-colors`}
                        >
                          <span className="text-[14px] font-medium">{idea.label}</span>
                          <ChevronRight className="w-4 h-4 opacity-50" />
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* Tab 2: Mis Pedidos */}
          {activeTab === "mis-pedidos" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Historial de Pedidos y Viajes</h2>
              {orders.length === 0 ? (
                <p className="text-sm opacity-70">No hay viajes o pedidos recientes.</p>
              ) : (
                orders.map((o) => (
                  <div
                    key={o.id}
                    className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800" : "bg-white border-slate-200 shadow-sm"} p-4 rounded-2xl border space-y-3`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold">#{o.id}</span>
                      <span className="text-xs bg-amber-400/20 text-amber-500 dark:text-amber-300 px-2 py-0.5 rounded-full font-semibold">
                        {o.status}
                      </span>
                    </div>
                    {o.kind === "moto" ? (
                      <p className="text-sm font-semibold text-emerald-400">
                        🛵 Viaje en Moto: {o.origin} ➔ {o.destination}
                      </p>
                    ) : o.kind === "local" ? (
                      <p className="text-sm opacity-90">{o.localName}</p>
                    ) : (
                      <p className="text-sm opacity-90">Mandado: {o.detail}</p>
                    )}
                    <div className="flex justify-between items-center text-xs opacity-70 pt-2 border-t border-neutral-800 dark:border-neutral-800 border-slate-100">
                      <span>
                        Chofer: <strong className="text-white">{o.driver}</strong> (Verificado ✓)
                      </span>
                      <span className="font-bold text-amber-500 dark:text-amber-400">
                        ${o.total} MXN
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab: Viaje en Moto (DiDi Moto / Uber Moto style for Acámbaro with map selection & dynamic fare) */}
          {activeTab === "moto" && (
            <div className="space-y-5">
              <div className="bg-gradient-to-r from-emerald-600/20 to-teal-600/20 p-5 rounded-3xl border border-emerald-500/30 space-y-2">
                <span className="bg-emerald-500 text-black text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase">
                  DiDi Moto Acámbaro
                </span>
                <h2 className="text-2xl font-black">Solicita tu Viaje en Moto 🛵</h2>
                <p className="text-xs opacity-80">
                  Selecciona origen y destino en Acámbaro. Tarifa calculada al instante, con casco y
                  seguro incluidos.
                </p>
              </div>

              {/* Interactive Visual Map Preview */}
              <div className="h-40 rounded-2xl bg-neutral-950 border border-neutral-800 relative overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:20px_20px]"></div>
                <div className="absolute flex flex-col items-center gap-1 text-emerald-400 text-xs font-bold animate-pulse">
                  <Compass className="w-8 h-8 animate-spin" />
                  <span>GPS Acámbaro Activo</span>
                </div>
                <div className="absolute bottom-2 left-2 bg-neutral-900/90 px-2.5 py-1 rounded-lg text-[10px] border border-neutral-800">
                  📍 Zona Centro & Colonias Conectadas
                </div>
              </div>

              <form
                onSubmit={handleMotoRideSubmit}
                className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800" : "bg-white border-slate-200 shadow-sm"} p-5 rounded-3xl border space-y-4`}
              >
                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-80">
                    Punto de Origen (Recogida)
                  </label>
                  <select
                    value={motoOrigin}
                    onChange={(e) => setMotoOrigin(e.target.value)}
                    className="w-full p-3 rounded-xl bg-neutral-800 text-white text-xs border border-neutral-700 outline-none font-medium"
                  >
                    {ACAMBARO_ZONES.map((z) => (
                      <option key={z.name} value={z.name}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-80">
                    Punto de Destino
                  </label>
                  <select
                    value={motoDest}
                    onChange={(e) => setMotoDest(e.target.value)}
                    className="w-full p-3 rounded-xl bg-neutral-800 text-white text-xs border border-neutral-700 outline-none font-medium"
                  >
                    {ACAMBARO_ZONES.map((z) => (
                      <option key={z.name} value={z.name}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs opacity-60">Tarifa estimada por distancia:</p>
                    <p className="text-[10px] text-emerald-400">⚡ Chofer más cercano asignado</p>
                  </div>
                  <span className="text-xl font-black text-amber-400">${motoFare} MXN</span>
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-600 text-white font-extrabold py-3.5 rounded-2xl hover:bg-emerald-700 transition-colors shadow-lg text-sm flex items-center justify-center gap-2"
                >
                  <Bike className="w-4 h-4" /> Pedir Viaje en Moto Ahora
                </button>
              </form>
            </div>
          )}

          {/* Tab 6: Live GPS Tracking Map */}
          {activeTab === "mapa" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <MapIcon className="w-5 h-5 text-amber-400" /> Rastreo GPS en Vivo
              </h2>
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-4 text-xs">
                <div className="h-48 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"></div>

                  <div className="absolute w-3/4 h-1 bg-emerald-400/40 rounded-full top-1/2 -translate-y-1/2"></div>

                  <div className="absolute left-6 top-1/2 -translate-y-1/2 bg-amber-400 text-black px-2.5 py-1 rounded-lg font-bold text-[10px] flex items-center gap-1 shadow-lg">
                    <MapPin className="w-3 h-3" /> Origen
                  </div>

                  <div className="absolute left-1/2 top-1/2 -translate-y-1/2 -translate-x-1/2 bg-emerald-500 text-black px-3 py-1.5 rounded-full font-black text-[11px] flex items-center gap-1.5 shadow-xl animate-bounce">
                    <Bike className="w-4 h-4" /> {activeOrder?.driver || "Chuy"} (En ruta)
                  </div>

                  <div className="absolute right-6 top-1/2 -translate-y-1/2 bg-blue-600 text-white px-2.5 py-1 rounded-lg font-bold text-[10px] flex items-center gap-1 shadow-lg">
                    <Navigation className="w-3 h-3" /> Destino
                  </div>
                </div>

                <div className="space-y-1 bg-neutral-950 p-3 rounded-xl border border-neutral-800">
                  <p className="font-bold text-sm text-amber-400">Tiempo de llegada: 6 - 10 min</p>
                  <p className="opacity-70">
                    {activeOrder?.kind === "moto"
                      ? `Viaje: ${activeOrder.origin} ➔ ${activeOrder.destination}`
                      : `Entrega: ${activeOrder?.address}`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Store Owner Dashboard */}
          {activeTab === "dashboard" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">Panel de Socio Local</h2>
                  <p className="text-xs opacity-70">Acepta pedidos con 1 toque</p>
                </div>
                <select
                  value={dashboardStoreId}
                  onChange={(e) => setDashboardStoreId(e.target.value)}
                  className="bg-neutral-800 text-white text-xs font-bold p-2 rounded-xl border border-neutral-700 outline-none"
                >
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Incoming Orders Alert Banner */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold flex items-center gap-1.5 text-amber-400">
                  <Bell className="w-4 h-4 animate-bounce" /> Pedidos Nuevos (Alerta de Sonido
                  Activa)
                </h3>
                {orders.filter((o) => o.status === "Pendiente").length === 0 ? (
                  <p className="text-xs opacity-60 bg-neutral-900 p-3 rounded-xl border border-neutral-800">
                    No hay pedidos pendientes de aceptación.
                  </p>
                ) : (
                  orders
                    .filter((o) => o.status === "Pendiente")
                    .map((o) => (
                      <div
                        key={o.id}
                        className="bg-amber-400/10 border border-amber-400/40 p-4 rounded-2xl space-y-3"
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-amber-400">
                            Pedido #{o.id} • ${o.total} MXN
                          </span>
                          <span className="text-[10px] bg-amber-400 text-black font-bold px-2 py-0.5 rounded-full">
                            NUEVO
                          </span>
                        </div>
                        <p className="text-xs">
                          {o.kind === "local" ? o.localName : "Mandado"}: {o.detail || o.address}
                        </p>
                        <button
                          onClick={() => acceptOrderOneTap(o.id)}
                          className="w-full bg-amber-400 text-black font-extrabold py-2.5 rounded-xl text-xs hover:bg-amber-300 transition-colors shadow-md flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle className="w-4 h-4" /> Aceptar Pedido con 1 Toque
                        </button>
                      </div>
                    ))
                )}
              </div>

              {/* Add Product Form */}
              <form
                onSubmit={handleAddProduct}
                className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800" : "bg-white border-slate-200 shadow-sm"} p-4 rounded-2xl border space-y-3`}
              >
                <h3 className="text-sm font-bold flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-amber-400" /> Agregar platillo o producto
                </h3>
                <div className="space-y-2">
                  <input
                    type="text"
                    required
                    placeholder="Nombre del platillo..."
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-neutral-800 text-white text-xs border border-neutral-700 outline-none"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Precio en MXN (ej. 45)"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-neutral-800 text-white text-xs border border-neutral-700 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-amber-400 text-black font-bold py-2.5 rounded-xl text-xs hover:bg-amber-300 transition-colors shadow-sm"
                >
                  Publicar en Menú
                </button>
              </form>

              {/* Products List */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold opacity-80">Tu Catálogo Actual</h3>
                {products
                  .filter((p) => p.localId === dashboardStoreId)
                  .map((p) => (
                    <div
                      key={p.id}
                      className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800" : "bg-white border-slate-200 shadow-sm"} p-3.5 rounded-xl border flex items-center justify-between`}
                    >
                      <div>
                        <p className="font-semibold text-sm">{p.name}</p>
                        <p className="text-amber-500 dark:text-amber-400 text-xs font-bold">
                          ${p.price} MXN
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleProductAvailability(p.id)}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-bold ${p.available ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"}`}
                        >
                          {p.available ? "Disponible" : "Agotado"}
                        </button>
                        <button
                          onClick={() => deleteProduct(p.id)}
                          className="p-1.5 text-neutral-400 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Tab 5: Driver Earnings Wallet */}
          {activeTab === "wallet" && (
            <div className="space-y-5">
              <div
                className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800" : "bg-white border-slate-200 shadow-sm"} p-5 rounded-3xl border space-y-4`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                      Monedero Repartidor
                    </span>
                    <h2 className="text-2xl font-black mt-0.5">$850.00 MXN</h2>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <Wallet className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/30 p-3.5 rounded-2xl text-xs space-y-1.5">
                  <p className="font-bold text-emerald-400 flex items-center gap-1">
                    <Zap className="w-4 h-4" /> ¡Esquema de Comisiones Atractivo!
                  </p>
                  <p className="opacity-90">
                    Ganas hasta <strong>$40 por viaje en moto o entrega + 100% de propinas</strong>.
                    Retiros instantáneos a tu cuenta bancaria.
                  </p>
                </div>

                <button
                  onClick={() =>
                    alert("Solicitud de retiro enviada a tu cuenta CLABE registrada. ¡Listo!")
                  }
                  className="w-full bg-emerald-600 text-white font-extrabold py-3 rounded-2xl hover:bg-emerald-700 transition-colors shadow-lg text-sm"
                >
                  Retirar Saldo Disponible
                </button>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-bold opacity-80">Flota y Estado de Choferes</h3>
                {drivers.map((d) => (
                  <div
                    key={d.id}
                    className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800" : "bg-white border-slate-200 shadow-sm"} p-4 rounded-2xl border space-y-2`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm">{d.name}</span>
                      <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                        {d.totalDeliveries} servicios
                      </span>
                    </div>
                    <p className="text-xs opacity-70">
                      Vehículo: {d.vehicle} • Placa: {d.plate} • Tel: {d.phone}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab Repartidores (Alta) */}
          {activeTab === "repartidores" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" /> Seguridad de Repartidores
                  </h2>
                  <p className="text-xs opacity-70">Validación de INE y vehículos</p>
                </div>
                <button
                  onClick={() => setIsRegisterDriverOpen(true)}
                  className="bg-emerald-600 text-white px-3 py-2 rounded-xl text-xs font-bold shadow-md hover:bg-emerald-700 transition-colors flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Alta Chofer
                </button>
              </div>

              <div className="space-y-3">
                {drivers.map((d) => (
                  <div
                    key={d.id}
                    className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800" : "bg-white border-slate-200 shadow-sm"} p-4 rounded-2xl border space-y-3`}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{d.name}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            d.status === "aprobado"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : d.status === "pendiente"
                                ? "bg-amber-500/20 text-amber-400"
                                : "bg-rose-500/20 text-rose-400"
                          }`}
                        >
                          {d.status.toUpperCase()}
                        </span>
                      </div>
                      <span className="text-xs text-amber-400 font-bold">★ {d.rating}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs opacity-80">
                      <div>
                        📞 Tel: <strong className="text-white">{d.phone}</strong>
                      </div>
                      <div>
                        🚗 Vehículo: <strong className="text-white">{d.vehicle}</strong>
                      </div>
                      <div>
                        🆔 INE: <strong className="text-white font-mono">{d.ine}</strong>
                      </div>
                      <div>
                        🏷️ Placas: <strong className="text-white font-mono">{d.plate}</strong>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-neutral-800 text-xs">
                      <span className="opacity-60">Control de seguridad</span>
                      <div className="flex items-center gap-2">
                        {d.status !== "aprobado" && (
                          <button
                            onClick={() => updateDriverStatus(d.id, "aprobado")}
                            className="bg-emerald-600 text-white px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1 hover:bg-emerald-700"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Aprobar
                          </button>
                        )}
                        {d.status !== "suspendido" && (
                          <button
                            onClick={() => updateDriverStatus(d.id, "suspendido")}
                            className="bg-rose-600 text-white px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1 hover:bg-rose-700"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Suspender
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: Gestión / Repartos */}
          {activeTab === "gestion" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Gestión de Repartos y Comisiones</h2>
              <div className="space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800" : "bg-white border-slate-200 shadow-sm"} p-4 rounded-2xl border space-y-3`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold">#{o.id}</span>
                      <select
                        value={o.status}
                        onChange={(e) => {
                          const updated = orders.map((ord) =>
                            ord.id === o.id
                              ? { ...ord, status: e.target.value as Order["status"] }
                              : ord,
                          );
                          setOrders(updated);
                        }}
                        className="bg-neutral-800 text-xs text-amber-400 font-bold px-2 py-1 rounded-lg border border-neutral-700 outline-none"
                      >
                        <option value="Pendiente">Pendiente</option>
                        <option value="Preparando">Preparando</option>
                        <option value="En camino">En camino</option>
                        <option value="Entregado">Entregado</option>
                      </select>
                    </div>
                    <p className="text-xs opacity-70">
                      Servicio:{" "}
                      {o.kind === "moto" ? `Moto (${o.origin} ➔ ${o.destination})` : o.address} •
                      Chofer: <strong className="text-white">{o.driver}</strong> (Verificado ✓)
                    </p>
                    <div className="flex justify-between text-xs pt-2 border-t border-neutral-800">
                      <span>Comisión app: ${o.commission}</span>
                      <span className="font-bold text-emerald-400">
                        Ganancia chofer/socio: ${o.driverEarnings || o.storeEarnings}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Floating Cart Checkout Bar */}
        {cartCount > 0 && (
          <div className="absolute bottom-20 left-4 right-4 bg-amber-400 text-black p-4 rounded-2xl flex items-center justify-between shadow-2xl z-40 animate-in slide-in-from-bottom-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider opacity-80">
                {cart[0]?.localName}
              </p>
              <p className="font-black text-base">
                {cartCount} productos • ${cartTotal} MXN
              </p>
            </div>
            <button
              onClick={() => setIsCheckoutOpen(true)}
              className="bg-neutral-900 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md hover:bg-black transition-colors flex items-center gap-1.5"
            >
              Pagar <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Register Store Modal */}
        {isRegisterStoreOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800 text-white" : "bg-white border-slate-200 text-slate-900"} w-full max-w-md rounded-3xl border shadow-2xl p-6 space-y-5 animate-in fade-in`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <StoreIcon className="w-5 h-5 text-amber-400" /> Registro Autogestionado de Local
                </h3>
                <button
                  onClick={() => setIsRegisterStoreOpen(false)}
                  className="w-8 h-8 rounded-full bg-neutral-800 text-white flex items-center justify-center text-xs"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleRegisterStore} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1 opacity-85">
                    Nombre del establecimiento *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStoreName}
                    onChange={(e) => setNewStoreName(e.target.value)}
                    placeholder="Ej. Antojitos Doña Lety"
                    className="w-full p-2.5 rounded-xl bg-neutral-800 text-white border border-neutral-700 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 opacity-85">Categoría *</label>
                  <input
                    type="text"
                    required
                    value={newStoreKind}
                    onChange={(e) => setNewStoreKind(e.target.value)}
                    placeholder="Ej. Taquería, Postres, Abarrotes..."
                    className="w-full p-2.5 rounded-xl bg-neutral-800 text-white border border-neutral-700 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 opacity-85">Horario *</label>
                  <input
                    type="text"
                    required
                    value={newStoreHours}
                    onChange={(e) => setNewStoreHours(e.target.value)}
                    placeholder="Ej. 10 am - 9 pm"
                    className="w-full p-2.5 rounded-xl bg-neutral-800 text-white border border-neutral-700 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 opacity-85">
                    Comisión por pedido (%) *
                  </label>
                  <input
                    type="number"
                    required
                    value={newStoreCommission}
                    onChange={(e) => setNewStoreCommission(e.target.value)}
                    placeholder="10"
                    className="w-full p-2.5 rounded-xl bg-neutral-800 text-white border border-neutral-700 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-amber-400 text-black font-extrabold py-3 rounded-2xl hover:bg-amber-300 transition-colors shadow-lg text-sm mt-3"
                >
                  Registrar mi Negocio
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Register Driver Modal */}
        {isRegisterDriverOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800 text-white" : "bg-white border-slate-200 text-slate-900"} w-full max-w-md rounded-3xl border shadow-2xl p-6 space-y-4 animate-in fade-in`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" /> Registro Seguro de Chofer
                </h3>
                <button
                  onClick={() => setIsRegisterDriverOpen(false)}
                  className="w-8 h-8 rounded-full bg-neutral-800 text-white flex items-center justify-center text-xs"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleRegisterDriver} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1 opacity-85">Nombre completo *</label>
                  <input
                    type="text"
                    required
                    value={newDriverName}
                    onChange={(e) => setNewDriverName(e.target.value)}
                    placeholder="Ej. Juan Pérez García"
                    className="w-full p-2.5 rounded-xl bg-neutral-800 text-white border border-neutral-700 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 opacity-85">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="text"
                    required
                    value={newDriverPhone}
                    onChange={(e) => setNewDriverPhone(e.target.value)}
                    placeholder="417 123 4567"
                    className="w-full p-2.5 rounded-xl bg-neutral-800 text-white border border-neutral-700 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold mb-1 opacity-85">Vehículo *</label>
                    <select
                      value={newDriverVehicle}
                      onChange={(e) => setNewDriverVehicle(e.target.value as any)}
                      className="w-full p-2.5 rounded-xl bg-neutral-800 text-white border border-neutral-700 outline-none"
                    >
                      <option value="Moto">Moto</option>
                      <option value="Bicicleta">Bicicleta</option>
                      <option value="Automóvil">Automóvil</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 opacity-85">Placas</label>
                    <input
                      type="text"
                      value={newDriverPlate}
                      onChange={(e) => setNewDriverPlate(e.target.value)}
                      placeholder="Ej. ACAM-99"
                      className="w-full p-2.5 rounded-xl bg-neutral-800 text-white border border-neutral-700 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1 opacity-85">
                    Número de INE / Identificación Oficial *
                  </label>
                  <input
                    type="text"
                    required
                    value={newDriverIne}
                    onChange={(e) => setNewDriverIne(e.target.value)}
                    placeholder="Clave de elector INE..."
                    className="w-full p-2.5 rounded-xl bg-neutral-800 text-white border border-neutral-700 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-600 text-white font-extrabold py-3 rounded-2xl hover:bg-emerald-700 transition-colors shadow-lg text-sm mt-3"
                >
                  Enviar Documentos para Validación
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Checkout Modal */}
        {isCheckoutOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className={`${theme === "dark" ? "bg-neutral-900 border-neutral-800 text-white" : "bg-white border-slate-200 text-slate-900"} w-full max-w-md rounded-3xl border shadow-2xl p-6 space-y-5 animate-in fade-in`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg">Método de Pago</h3>
                <button
                  onClick={() => setIsCheckoutOpen(false)}
                  className="w-8 h-8 rounded-full bg-neutral-800 text-white flex items-center justify-center text-xs"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("efectivo")}
                  className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${paymentMethod === "efectivo" ? "border-amber-400 bg-amber-400/10 text-amber-400" : "border-neutral-700 opacity-60"}`}
                >
                  <Bike className="w-5 h-5" /> Efectivo
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("stripe")}
                  className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${paymentMethod === "stripe" ? "border-amber-400 bg-amber-400/10 text-amber-400" : "border-neutral-700 opacity-60"}`}
                >
                  <CreditCard className="w-5 h-5" /> Stripe Card
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("spei")}
                  className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${paymentMethod === "spei" ? "border-amber-400 bg-amber-400/10 text-amber-400" : "border-neutral-700 opacity-60"}`}
                >
                  <Building2 className="w-5 h-5" /> SPEI
                </button>
              </div>

              {paymentMethod === "stripe" && (
                <div className="bg-neutral-800 p-4 rounded-2xl space-y-3 text-xs">
                  <div className="flex items-center gap-2 text-amber-400 font-bold mb-1">
                    <ShieldCheck className="w-4 h-4" /> Pago seguro con Tarjeta (Stripe)
                  </div>
                  <input
                    type="text"
                    value={stripeCard.number}
                    onChange={(e) => setStripeCard({ ...stripeCard, number: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-neutral-900 border border-neutral-700 outline-none text-white font-mono"
                    placeholder="Número de tarjeta"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={stripeCard.expiry}
                      onChange={(e) => setStripeCard({ ...stripeCard, expiry: e.target.value })}
                      className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-700 outline-none text-white font-mono"
                      placeholder="MM/AA"
                    />
                    <input
                      type="text"
                      value={stripeCard.cvc}
                      onChange={(e) => setStripeCard({ ...stripeCard, cvc: e.target.value })}
                      className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-700 outline-none text-white font-mono"
                      placeholder="CVC"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === "spei" && (
                <div className="bg-neutral-800 p-4 rounded-2xl space-y-2 text-xs text-neutral-300">
                  <div className="flex items-center gap-2 text-amber-400 font-bold">
                    <Building2 className="w-4 h-4" /> Transferencia Bancaria SPEI
                  </div>
                  <p>
                    Banco: <strong className="text-white">BBVA México</strong>
                  </p>
                  <p>
                    CLABE Interbancaria:{" "}
                    <strong className="text-white font-mono">012180001234567890</strong>
                  </p>
                  <p>
                    Beneficiario: <strong className="text-white">Acámbaro 2 Go S.A. de C.V.</strong>
                  </p>
                </div>
              )}

              <div className="space-y-1 text-xs pt-2">
                <div className="flex justify-between opacity-70">
                  <span>Subtotal</span>
                  <span>${cartTotal} MXN</span>
                </div>
                <div className="flex justify-between opacity-70">
                  <span>Envío</span>
                  <span>$20 MXN</span>
                </div>
                <div className="flex justify-between font-bold text-sm pt-2 border-t border-neutral-800">
                  <span>Total</span>
                  <span className="text-amber-400">${cartTotal + 20} MXN</span>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                className="w-full bg-amber-400 text-black font-extrabold py-3 rounded-2xl hover:bg-amber-300 transition-colors shadow-lg text-sm"
              >
                Pagar ${cartTotal + 20} MXN y Confirmar
              </button>
            </div>
          </div>
        )}

        {/* Floating Bottom Tab Bar */}
        <div className="absolute bottom-6 left-6 right-6 z-30">
          <div
            className={`${theme === "dark" ? "bg-neutral-900/90 border-neutral-800/80 text-neutral-400" : "bg-slate-900/90 border-slate-800 text-slate-300"} backdrop-blur-md border p-1.5 rounded-full flex items-center justify-around shadow-2xl`}
          >
            <button
              onClick={() => {
                setActiveTab("pedidos");
                setSelectedLocal(null);
              }}
              className={`flex-1 py-2 rounded-full flex flex-col items-center justify-center text-[9px] font-bold transition-all ${
                activeTab === "pedidos" ? "bg-amber-400 text-black shadow-md" : "hover:text-white"
              }`}
            >
              <ShoppingBag className="w-3 h-3" />
              <span>Pedir</span>
            </button>
            <button
              onClick={() => setActiveTab("moto")}
              className={`flex-1 py-2 rounded-full flex flex-col items-center justify-center text-[9px] font-bold transition-all ${
                activeTab === "moto" ? "bg-emerald-500 text-black shadow-md" : "hover:text-white"
              }`}
            >
              <Bike className="w-3 h-3" />
              <span>Moto</span>
            </button>
            <button
              onClick={() => setActiveTab("mapa")}
              className={`flex-1 py-2 rounded-full flex flex-col items-center justify-center text-[9px] font-bold transition-all ${
                activeTab === "mapa" ? "bg-amber-400 text-black shadow-md" : "hover:text-white"
              }`}
            >
              <MapIcon className="w-3 h-3" />
              <span>GPS</span>
            </button>
            <button
              onClick={() => setActiveTab("wallet")}
              className={`flex-1 py-2 rounded-full flex flex-col items-center justify-center text-[9px] font-bold transition-all ${
                activeTab === "wallet" ? "bg-amber-400 text-black shadow-md" : "hover:text-white"
              }`}
            >
              <Wallet className="w-3 h-3" />
              <span>Billetera</span>
            </button>
            <button
              onClick={() => setActiveTab("repartidores")}
              className={`flex-1 py-2 rounded-full flex flex-col items-center justify-center text-[9px] font-bold transition-all ${
                activeTab === "repartidores"
                  ? "bg-amber-400 text-black shadow-md"
                  : "hover:text-white"
              }`}
            >
              <UserCheck className="w-3 h-3" />
              <span>Choferes</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const ERRAND_IDEAS = [
  { id: "tienda", label: "Algo de la tienda", text: "De la tienda: " },
  { id: "medicina", label: "Medicina de farmacia", text: "De la farmacia: " },
  { id: "paquete", label: "Recoger un paquete", text: "Recoger un paquete en " },
  { id: "recibo", label: "Pagar un recibo", text: "Pagar el recibo de " },
];
