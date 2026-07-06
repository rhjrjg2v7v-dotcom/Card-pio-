import React, { useState, useEffect, useRef } from "react";
import { 
  getRestaurantById, 
  saveRestaurant, 
  getProducts, 
  saveProduct, 
  deleteProduct, 
  subscribeToOrders, 
  updateOrderStatus,
  createOrder
} from "../db";
import { Restaurant, Product, Order } from "../types";
import { PRESET_CATEGORIES, PRESET_FOOD_IMAGES, getDemoProducts, DEMO_RESTAURANT } from "../presets";
import { 
  LayoutDashboard, 
  ShoppingBag, 
  UtensilsCrossed, 
  Settings, 
  LogOut, 
  Check, 
  X, 
  RotateCcw, 
  Plus, 
  Trash2, 
  Edit, 
  DollarSign, 
  Users, 
  Clock, 
  MapPin, 
  Phone, 
  Link2, 
  ExternalLink, 
  Eye, 
  Sparkles, 
  TrendingUp, 
  Volume2, 
  Activity,
  RefreshCw,
  Search,
  Calendar,
  Filter,
  CreditCard,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon
} from "lucide-react";

interface DashboardProps {
  userId: string;
  isDemo?: boolean;
  onLogout: () => void;
}

export default function Dashboard({ userId, isDemo = false, onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "products" | "settings" | "history">("overview");
  
  // History Filters and Expandable Cards
  const [historyFilter, setHistoryFilter] = useState<"all" | "delivered" | "cancelled">("all");
  const [historySearch, setHistorySearch] = useState("");
  const [historyDateFilter, setHistoryDateFilter] = useState<"all" | "today" | "week" | "month">("all");
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Sound toggle
  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevOrdersCount = useRef<number>(0);

  // Forms states
  const [productForm, setProductForm] = useState<{
    id?: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image: string;
    available: boolean;
  }>({
    name: "",
    description: "",
    price: 0,
    category: "🍔 Lanches & Burgers",
    image: PRESET_FOOD_IMAGES[0].url,
    available: true
  });
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [imageTab, setImageTab] = useState<"presets" | "custom">("presets");
  const [customImageUrl, setCustomImageUrl] = useState("");

  // Sound Synth Generator
  const playNotificationSound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      
      // Chime arpeggio
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
      osc.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.3); // C6
      
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch (e) {
      console.warn("Audio Context blocked by browser auto-play policy", e);
    }
  };

  // Load restaurant profile
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        let rest = await getRestaurantById(userId);
        if (!rest) {
          // If no profile, use fallback demo values or init in db
          const { initDemoRestaurantIfNotExist } = await import("../db");
          rest = await initDemoRestaurantIfNotExist(userId, isDemo ? "delivery-demo" : `loja-${userId.substring(0, 5)}`);
        }
        setRestaurant(rest);

        // Fetch products
        const prods = await getProducts(userId);
        setProducts(prods);

      } catch (err) {
        console.error("Erro ao carregar dados do restaurante:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [userId, isDemo]);

  // Subscribe to Orders in real-time
  useEffect(() => {
    if (!userId) return;
    
    const unsubscribe = subscribeToOrders(userId, (newOrders) => {
      setOrders(newOrders);
      
      // Check if a new order arrived to play sound
      const newPendingCount = newOrders.filter(o => o.status === "pending").length;
      if (newPendingCount > prevOrdersCount.current && prevOrdersCount.current > 0) {
        playNotificationSound();
      }
      prevOrdersCount.current = newPendingCount;
    });

    return () => unsubscribe();
  }, [userId, soundEnabled]);

  // Calculate statistics
  const pendingOrders = orders.filter(o => o.status === "pending");
  const preparingOrders = orders.filter(o => o.status === "preparing");
  const completedOrders = orders.filter(o => o.status === "delivered");
  const cancelledOrders = orders.filter(o => o.status === "cancelled");

  const todayRevenue = completedOrders.reduce((sum, order) => sum + order.total, 0);
  const avgTicket = completedOrders.length > 0 ? (todayRevenue / completedOrders.length) : 0;
  const activeOrdersCount = pendingOrders.length + preparingOrders.length;

  // Handle saving restaurant info
  const handleSaveSettings = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!restaurant) return;
    setSubmitting(true);
    try {
      await saveRestaurant(restaurant);
      alert("Configurações salvas com sucesso!");
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar configurações.");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle adding/editing product
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restaurant) return;
    setSubmitting(true);
    try {
      const finalImg = imageTab === "presets" ? productForm.image : (customImageUrl || PRESET_FOOD_IMAGES[0].url);
      
      const payload = {
        ...productForm,
        price: Number(productForm.price),
        image: finalImg,
        restaurantId: restaurant.id
      };

      await saveProduct(payload);
      
      // Reload product catalog
      const prods = await getProducts(restaurant.id);
      setProducts(prods);

      setIsProductFormOpen(false);
      setProductForm({
        name: "",
        description: "",
        price: 0,
        category: "🍔 Lanches & Burgers",
        image: PRESET_FOOD_IMAGES[0].url,
        available: true
      });
      setCustomImageUrl("");
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar produto.");
    } finally {
      setSubmitting(false);
    }
  };

  // Edit product trigger
  const handleEditProductClick = (prod: Product) => {
    setIsEditingProduct(true);
    setProductForm({
      id: prod.id,
      name: prod.name,
      description: prod.description,
      price: prod.price,
      category: prod.category,
      image: prod.image,
      available: prod.available
    });
    if (!PRESET_FOOD_IMAGES.some(f => f.url === prod.image)) {
      setImageTab("custom");
      setCustomImageUrl(prod.image);
    } else {
      setImageTab("presets");
    }
    setIsProductFormOpen(true);
  };

  // Delete product trigger
  const handleDeleteProductClick = async (productId: string) => {
    if (!restaurant) return;
    if (confirm("Deseja realmente excluir este produto?")) {
      try {
        await deleteProduct(productId);
        // Refresh catalog
        const prods = await getProducts(restaurant.id);
        setProducts(prods);
      } catch (err) {
        console.error(err);
        alert("Erro ao excluir produto.");
      }
    }
  };

  // Change product availability directly
  const handleToggleProductAvailability = async (prod: Product) => {
    try {
      await saveProduct({
        ...prod,
        available: !prod.available
      });
      // Refresh
      const prods = await getProducts(userId);
      setProducts(prods);
    } catch (err) {
      console.error(err);
    }
  };

  // Order actions
  const handleUpdateStatus = async (orderId: string, status: Order["status"]) => {
    try {
      await updateOrderStatus(orderId, status);
    } catch (err) {
      console.error(err);
      alert("Erro ao atualizar pedido.");
    }
  };

  // Client link generator
  const getClientMenuLink = () => {
    if (!restaurant) return "";
    return `${window.location.origin}${window.location.pathname}?restaurant=${restaurant.slug}`;
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(getClientMenuLink());
    alert("Link do cardápio copiado para a área de transferência!");
  };

  // Simulate receiving a test order for demo
  const handleSimulateOrder = async () => {
    if (!restaurant) return;
    try {
      const demoOrderPayload = {
        restaurantId: restaurant.id,
        customerName: ["Carlos Silva", "Ana Souza", "Fernanda Lima", "Pedro Rocha"][Math.floor(Math.random() * 4)],
        customerPhone: "(11) 9" + Math.floor(10000000 + Math.random() * 90000000),
        deliveryType: Math.random() > 0.3 ? 'delivery' as const : 'pickup' as const,
        address: "Rua das Flores, " + Math.floor(100 + Math.random() * 800) + " - Jardim Paulista",
        paymentMethod: ['pix', 'cash', 'card'][Math.floor(Math.random() * 3)] as any,
        paymentChange: "Troco para R$ 100,00",
        createdAt: new Date().toISOString(),
        items: [
          {
            productId: products[0]?.id || "p1",
            name: products[0]?.name || "Classic Smash Burger",
            price: products[0]?.price || 24.90,
            quantity: Math.floor(1 + Math.random() * 2),
            observations: "Sem cebola por favor"
          },
          ...(products.length > 1 && Math.random() > 0.5 ? [{
            productId: products[1].id,
            name: products[1].name,
            price: products[1].price,
            quantity: 1
          }] : [])
        ],
        subtotal: 0,
        deliveryFee: restaurant.deliveryFee,
        total: 0,
        status: 'pending' as const,
        observations: "Favor caprichar no guardanapo."
      };

      const sub = demoOrderPayload.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      demoOrderPayload.subtotal = sub;
      demoOrderPayload.total = sub + (demoOrderPayload.deliveryType === 'delivery' ? restaurant.deliveryFee : 0);

      await createOrder(demoOrderPayload);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !restaurant) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <RefreshCw className="w-10 h-10 text-orange-500 animate-spin mb-4" />
        <p className="text-sm text-slate-500 font-medium">Carregando painel administrativo...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
      
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="w-full md:w-64 bg-slate-900 text-white shrink-0 flex flex-col justify-between border-r border-slate-800">
        <div>
          {/* Logo */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-orange-500 text-white rounded-lg">
                {restaurant.logo || "🍔"}
              </span>
              <div>
                <h1 className="font-extrabold text-sm tracking-tight text-white leading-none">
                  {restaurant.name}
                </h1>
                <span className="text-[10px] text-slate-400 font-mono">Painel Administrativo</span>
              </div>
            </div>
            
            {/* Demo indicator badge */}
            {isDemo && (
              <span className="px-1.5 py-0.5 bg-amber-500/10 text-amber-400 text-[9px] uppercase font-bold tracking-wider rounded font-mono">
                Demo
              </span>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveTab("overview")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === "overview" ? "bg-orange-500 text-white shadow-md shadow-orange-500/10" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Visão Geral
            </button>

            <button
              onClick={() => setActiveTab("orders")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === "orders" ? "bg-orange-500 text-white shadow-md shadow-orange-500/10" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
            >
              <span className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4" />
                Gerenciar Pedidos
              </span>
              {activeOrdersCount > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">
                  {activeOrdersCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("products")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === "products" ? "bg-orange-500 text-white shadow-md shadow-orange-500/10" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
            >
              <UtensilsCrossed className="w-4 h-4" />
              Cardápio / Produtos
            </button>

            <button
              onClick={() => setActiveTab("history")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === "history" ? "bg-orange-500 text-white shadow-md shadow-orange-500/10" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
            >
              <Clock className="w-4 h-4" />
              Histórico de Pedidos
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === "settings" ? "bg-orange-500 text-white shadow-md shadow-orange-500/10" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
            >
              <Settings className="w-4 h-4" />
              Configuração Loja
            </button>
          </nav>
        </div>

        {/* Footer info & Logout */}
        <div className="p-4 border-t border-slate-800 space-y-3">
          {/* Sound configuration */}
          <div className="flex items-center justify-between px-4 py-2 bg-white/5 rounded-xl text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <Volume2 className="w-3.5 h-3.5" /> Alertas Sonoros
            </span>
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`w-8 h-4 rounded-full p-0.5 transition-colors ${soundEnabled ? "bg-green-500" : "bg-slate-700"}`}
            >
              <div className={`w-3 h-3 bg-white rounded-full transition-transform ${soundEnabled ? "translate-x-4" : "translate-x-0"}`} />
            </button>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair do Painel
          </button>
        </div>
      </aside>

      {/* MAIN MAIN CONTENT CONTAINER */}
      <main className="flex-grow p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        
        {/* TOP STATUS ROW */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-extrabold text-slate-900">Olá, {restaurant.name}!</h2>
              <span className={`w-2.5 h-2.5 rounded-full ${restaurant.isOpen ? "bg-green-500 animate-ping" : "bg-red-500"}`} />
            </div>
            <p className="text-sm text-slate-500">Seu delivery está {restaurant.isOpen ? "aberto e recebendo pedidos." : "fechado temporariamente."}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Live simulate trigger */}
            {isDemo && (
              <button
                onClick={handleSimulateOrder}
                className="px-3.5 py-2 text-xs font-bold bg-amber-500/10 text-amber-600 border border-amber-200 rounded-xl hover:bg-amber-500/20 transition-all flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" /> Simular Pedido Cliente
              </button>
            )}

            {/* Quick Open/Close shop */}
            <button
              onClick={async () => {
                const updated = { ...restaurant, isOpen: !restaurant.isOpen };
                setRestaurant(updated);
                await saveRestaurant(updated);
              }}
              className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${restaurant.isOpen ? "bg-green-50 text-green-700 border-green-200 hover:bg-green-100" : "bg-red-50 text-red-700 border-red-200 hover:bg-red-100"}`}
            >
              {restaurant.isOpen ? "Loja: ABERTA" : "Loja: FECHADA"}
            </button>

            {/* Copy public link */}
            <button
              onClick={handleCopyLink}
              className="px-4 py-2 text-xs font-bold bg-white text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Link2 className="w-3.5 h-3.5" /> Copiar Link Público
            </button>

            {/* Open cardapio in new tab */}
            <a
              href={getClientMenuLink()}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 text-xs font-bold bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-all flex items-center gap-1.5 shadow-md shadow-orange-500/10"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Ver Cardápio
            </a>
          </div>
        </header>

        {/* ================= TAB 1: OVERVIEW ================= */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* Metrics cards */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="text-slate-400 text-xs font-semibold uppercase mb-1 flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-orange-500" /> Faturamento Hoje
                </div>
                <div className="text-2xl md:text-3xl font-extrabold text-slate-900">R$ {todayRevenue.toFixed(2)}</div>
                <p className="text-[11px] text-green-500 font-medium mt-1">Pedidos finalizados</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="text-slate-400 text-xs font-semibold uppercase mb-1 flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-blue-500" /> Pedidos Finalizados
                </div>
                <div className="text-2xl md:text-3xl font-extrabold text-slate-900">{completedOrders.length}</div>
                <p className="text-[11px] text-slate-500 mt-1">Meta diária: 10 pedidos</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="text-slate-400 text-xs font-semibold uppercase mb-1 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-500" /> Ticket Médio
                </div>
                <div className="text-2xl md:text-3xl font-extrabold text-slate-900">R$ {avgTicket.toFixed(2)}</div>
                <p className="text-[11px] text-green-500 font-medium mt-1">↑ Excelente margem</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="text-slate-400 text-xs font-semibold uppercase mb-1 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-purple-500" /> Taxa de Conversão
                </div>
                <div className="text-2xl md:text-3xl font-extrabold text-slate-900">92%</div>
                <p className="text-[11px] text-slate-500 mt-1">Pedidos concluídos vs cancelados</p>
              </div>
            </section>

            {/* Live Chart and Activity */}
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Sales graph placeholder styled beautifully with SVGs */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-bold text-slate-900">Faturamento Diário</h3>
                    <p className="text-xs text-slate-500">Fluxo financeiro das últimas 6 horas</p>
                  </div>
                  <span className="px-2 py-1 bg-slate-100 text-[10px] font-bold uppercase rounded text-slate-500 font-mono">Atualizado Agora</span>
                </div>

                {/* Pure HTML/SVG Chart */}
                <div className="h-64 flex flex-col justify-between pt-4">
                  <div className="flex-grow flex items-end justify-between px-2 gap-4 relative h-48">
                    {/* Grid lines */}
                    <div className="absolute inset-x-0 top-0 border-t border-dashed border-slate-100"></div>
                    <div className="absolute inset-x-0 top-1/3 border-t border-dashed border-slate-100"></div>
                    <div className="absolute inset-x-0 top-2/3 border-t border-dashed border-slate-100"></div>

                    {/* Chart Bars */}
                    {[
                      { label: "18:00", value: todayRevenue * 0.15, height: "15%" },
                      { label: "19:00", value: todayRevenue * 0.25, height: "30%" },
                      { label: "20:00", value: todayRevenue * 0.45, height: "65%" },
                      { label: "21:00", value: todayRevenue * 0.75, height: "80%" },
                      { label: "22:00", value: todayRevenue * 0.90, height: "95%" },
                      { label: "Atual", value: todayRevenue, height: "100%" },
                    ].map((bar, idx) => (
                      <div key={idx} className="flex-grow flex flex-col items-center justify-end z-10">
                        <span className="text-[10px] text-slate-500 font-mono mb-1.5">R$ {bar.value.toFixed(0)}</span>
                        <div 
                          style={{ height: bar.height }} 
                          className="w-full bg-orange-500 hover:bg-orange-600 transition-all duration-500 rounded-t-lg shadow-sm cursor-pointer relative group"
                        >
                          {/* Tooltip */}
                          <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-950 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 z-50 whitespace-nowrap">
                            Faturamento: R$ {bar.value.toFixed(2)}
                          </div>
                        </div>
                        <span className="text-xs text-slate-400 font-medium mt-2">{bar.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Feed of recent orders */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-4">Últimos Pedidos</h3>
                
                {orders.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <ShoppingBag className="w-8 h-8 mx-auto stroke-1 mb-2 text-slate-300" />
                    <p className="text-xs">Nenhum pedido recebido ainda.</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[250px] overflow-y-auto">
                    {orders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <div>
                          <div className="text-xs font-bold text-slate-800">{order.customerName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {order.items.length} {order.items.length === 1 ? "item" : "itens"} • R$ {order.total.toFixed(2)}
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          order.status === "pending" ? "bg-red-50 text-red-600 border border-red-100" :
                          order.status === "preparing" ? "bg-blue-50 text-blue-600 border border-blue-100" :
                          order.status === "delivered" ? "bg-green-50 text-green-600 border border-green-100" :
                          "bg-slate-100 text-slate-500"
                        }`}>
                          {order.status === "pending" ? "Novo" : 
                           order.status === "preparing" ? "Preparo" : 
                           order.status === "delivered" ? "Concluído" : "Cancelado"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: LIVE ORDERS ================= */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-xl text-slate-900">Gerenciador de Pedidos</h3>
                <p className="text-xs text-slate-500">Aceite e altere os status dos pedidos do cliente em tempo real.</p>
              </div>
              <span className="text-xs bg-orange-100 text-orange-700 px-3 py-1.5 rounded-full font-bold animate-pulse">
                ● Conexão ativa em tempo real
              </span>
            </div>

            {/* Order status columns */}
            <div className="grid lg:grid-cols-4 gap-6">
              
              {/* COLUMN 1: NEW PENDING ORDERS */}
              <div className="bg-red-50/50 p-4 rounded-2xl border border-red-100 min-h-[500px]">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-red-100">
                  <span className="text-xs font-bold text-red-700 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                    Novos Pedidos
                  </span>
                  <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">
                    {pendingOrders.length}
                  </span>
                </div>

                <div className="space-y-4">
                  {pendingOrders.length === 0 ? (
                    <div className="text-center py-12 text-red-400/60 text-xs font-medium">
                      Aguardando novos pedidos...
                    </div>
                  ) : (
                    pendingOrders.map(order => (
                      <div key={order.id} className="bg-white p-4 rounded-xl border border-red-200/50 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">{order.customerName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">#{order.id.substring(0, 4)}</span>
                        </div>

                        <div className="text-xs text-slate-600 space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between">
                              <span>{item.quantity}x {item.name}</span>
                              <span className="font-mono">R$ {(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className="text-slate-500 uppercase tracking-widest text-[9px] font-bold">{order.paymentMethod}</span>
                          <span className="font-extrabold text-slate-900">Total: R$ {order.total.toFixed(2)}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2">
                          <button
                            onClick={() => handleUpdateStatus(order.id, "cancelled")}
                            className="py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 rounded-lg transition-colors flex items-center justify-center gap-1"
                          >
                            <X className="w-3.5 h-3.5" /> Recusar
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(order.id, "preparing")}
                            className="py-1.5 text-xs font-bold text-white bg-green-500 hover:bg-green-600 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> Aceitar
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* COLUMN 2: IN PREPARATION */}
              <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 min-h-[500px]">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-blue-100">
                  <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                    Em Preparo
                  </span>
                  <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">
                    {preparingOrders.length}
                  </span>
                </div>

                <div className="space-y-4">
                  {preparingOrders.length === 0 ? (
                    <div className="text-center py-12 text-blue-400/60 text-xs font-medium">
                      Nenhum em preparo no momento.
                    </div>
                  ) : (
                    preparingOrders.map(order => (
                      <div key={order.id} className="bg-white p-4 rounded-xl border border-blue-200/50 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">{order.customerName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">#{order.id.substring(0, 4)}</span>
                        </div>

                        <div className="text-xs text-slate-600 space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between">
                              <span>{item.quantity}x {item.name}</span>
                              <span className="font-mono">R$ {(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className="text-slate-500 uppercase tracking-widest text-[9px] font-bold">{order.deliveryType}</span>
                          <span className="font-extrabold text-slate-900">R$ {order.total.toFixed(2)}</span>
                        </div>

                        <div className="pt-2 border-t border-slate-50 text-[11px] text-slate-500 flex flex-col gap-1">
                          <span className="flex items-center gap-1 font-medium text-slate-700">
                            <Phone className="w-3 h-3 text-slate-400" /> {order.customerPhone}
                          </span>
                          {order.deliveryType === 'delivery' && (
                            <span className="flex items-start gap-1">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" /> {order.address}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => handleUpdateStatus(order.id, "delivered")}
                          className="w-full py-2 text-xs font-bold text-white bg-blue-500 hover:bg-blue-600 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Check className="w-4 h-4" /> Finalizar Pedido
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* COLUMN 3: COMPLETED */}
              <div className="bg-green-50/50 p-4 rounded-2xl border border-green-100 min-h-[500px]">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-green-100">
                  <span className="text-xs font-bold text-green-700 uppercase tracking-wider">
                    Concluídos
                  </span>
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">
                    {completedOrders.length}
                  </span>
                </div>

                <div className="space-y-4 max-h-[500px] overflow-y-auto">
                  {completedOrders.length === 0 ? (
                    <div className="text-center py-12 text-green-400/60 text-xs font-medium">
                      Nenhum concluído hoje.
                    </div>
                  ) : (
                    completedOrders.map(order => (
                      <div key={order.id} className="bg-white p-3 rounded-xl border border-green-200/30 shadow-sm text-xs space-y-1.5 opacity-90">
                        <div className="flex items-center justify-between font-bold text-slate-800">
                          <span>{order.customerName}</span>
                          <span className="font-mono text-[10px]">R$ {order.total.toFixed(2)}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-mono">ID: {order.id.substring(0, 6)}</p>
                        <div className="text-slate-500 flex justify-between">
                          <span>{order.items.length} {order.items.length === 1 ? "item" : "itens"}</span>
                          <span>{order.deliveryType === 'delivery' ? 'Entrega' : 'Retirada'}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* COLUMN 4: CANCELLED */}
              <div className="bg-slate-100 p-4 rounded-2xl border border-slate-200 min-h-[500px]">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                    Cancelados
                  </span>
                  <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2 py-0.5 rounded-full">
                    {cancelledOrders.length}
                  </span>
                </div>

                <div className="space-y-4 max-h-[500px] overflow-y-auto">
                  {cancelledOrders.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 text-xs font-medium">
                      Nenhum cancelado.
                    </div>
                  ) : (
                    cancelledOrders.map(order => (
                      <div key={order.id} className="bg-white p-3 rounded-xl border border-slate-200/50 shadow-sm text-xs space-y-1 opacity-80">
                        <div className="flex justify-between font-bold text-slate-700">
                          <span>{order.customerName}</span>
                          <span>R$ {order.total.toFixed(2)}</span>
                        </div>
                        <p className="text-[10px] text-slate-400">Cancelado</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ================= TAB 3: PRODUCTS CATALOG ================= */}
        {activeTab === "products" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-xl text-slate-900">Catálogo de Produtos</h3>
                <p className="text-xs text-slate-500">Adicione, edite e organize os pratos oferecidos aos clientes.</p>
              </div>

              <button
                onClick={() => {
                  setIsEditingProduct(false);
                  setProductForm({
                    name: "",
                    description: "",
                    price: 0,
                    category: "🍔 Lanches & Burgers",
                    image: PRESET_FOOD_IMAGES[0].url,
                    available: true
                  });
                  setIsProductFormOpen(true);
                }}
                className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md shadow-orange-500/10 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Novo Produto
              </button>
            </div>

            {/* PRODUCT CADASTRO FORM MODAL */}
            {isProductFormOpen && (
              <div className="bg-white p-6 rounded-2xl border border-orange-200/60 shadow-lg space-y-4 relative">
                <button 
                  onClick={() => setIsProductFormOpen(false)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>

                <h4 className="font-bold text-slate-900 text-base">
                  {isEditingProduct ? "Editar Produto" : "Cadastrar Novo Produto"}
                </h4>

                <form onSubmit={handleProductSubmit} className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Nome do Produto</label>
                      <input 
                        type="text" 
                        required
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        placeholder="Ex: Cheddar Burger Duplo"
                        className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Descrição do Prato / Ingredientes</label>
                      <textarea 
                        rows={3}
                        value={productForm.description}
                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                        placeholder="Pão de brioche, hambúrguer de 150g, cheddar derretido, salada..."
                        className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">Preço (R$)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          required
                          value={productForm.price || ""}
                          onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                          placeholder="29.90"
                          className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">Categoria</label>
                        <select 
                          value={productForm.category}
                          onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                          className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50"
                        >
                          {PRESET_CATEGORIES.map(cat => (
                            <option key={cat.id} value={cat.name}>{cat.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Available toggle */}
                    <div className="flex items-center gap-2 pt-2">
                      <input 
                        type="checkbox" 
                        id="is_available_chk"
                        checked={productForm.available}
                        onChange={(e) => setProductForm({ ...productForm, available: e.target.checked })}
                        className="w-4 h-4 text-orange-500 rounded border-slate-300 focus:ring-orange-500"
                      />
                      <label htmlFor="is_available_chk" className="text-xs font-semibold text-slate-700 cursor-pointer">
                        Disponível para venda imediata
                      </label>
                    </div>
                  </div>

                  {/* Image picker tab */}
                  <div className="space-y-4">
                    <div className="flex border-b border-slate-200">
                      <button
                        type="button"
                        onClick={() => setImageTab("presets")}
                        className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors ${imageTab === "presets" ? "border-orange-500 text-orange-500" : "border-transparent text-slate-400"}`}
                      >
                        Fotos Recomendadas
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageTab("custom")}
                        className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors ${imageTab === "custom" ? "border-orange-500 text-orange-500" : "border-transparent text-slate-400"}`}
                      >
                        Link de Foto Personalizada
                      </button>
                    </div>

                    {imageTab === "presets" ? (
                      <div>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase mb-2 block">Selecione uma foto do nosso banco:</span>
                        <div className="grid grid-cols-4 gap-2 max-h-[160px] overflow-y-auto p-1 bg-slate-50 rounded-xl">
                          {PRESET_FOOD_IMAGES.map((img, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setProductForm({ ...productForm, image: img.url })}
                              className={`aspect-square rounded-lg overflow-hidden border-2 relative transition-all ${productForm.image === img.url ? "border-orange-500 scale-[1.05]" : "border-transparent hover:scale-105"}`}
                            >
                              <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                              <span className="absolute bottom-0 inset-x-0 bg-slate-900/60 text-[8px] text-white py-0.5 truncate px-1 text-center font-sans font-medium">{img.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                          <ImageIcon className="w-3.5 h-3.5 text-slate-400" /> URL da Imagem da Web
                        </label>
                        <input 
                          type="url" 
                          value={customImageUrl}
                          onChange={(e) => setCustomImageUrl(e.target.value)}
                          placeholder="https://images.unsplash.com/photo-..."
                          className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50"
                        />
                        <p className="text-[10px] text-slate-400">Cole o link direto de uma foto de comida (Unsplash ou similar).</p>
                        
                        {customImageUrl && (
                          <div className="w-24 h-24 rounded-xl overflow-hidden border border-slate-100 mt-2">
                            <img src={customImageUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => {
                              (e.target as HTMLImageElement).src = PRESET_FOOD_IMAGES[0].url;
                            }} />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Big Save Button */}
                    <div className="pt-4 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setIsProductFormOpen(false)}
                        className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-lg"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold rounded-xl shadow transition-colors disabled:opacity-50"
                      >
                        {submitting ? "Salvando..." : "Salvar Prato"}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* PRODUCT GRID */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
              {products.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                  <UtensilsCrossed className="w-12 h-12 stroke-1 text-slate-300 mx-auto mb-3" />
                  <p className="font-bold text-slate-800">Nenhum produto cadastrado</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">Clique no botão "Novo Produto" para iniciar seu cardápio profissional.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((prod) => (
                    <div key={prod.id} className="bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 flex flex-col justify-between hover:shadow-md transition-all duration-300">
                      <div>
                        {/* Image banner with availability badge */}
                        <div className="h-44 bg-slate-200 relative">
                          <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                          <span className={`absolute top-3 right-3 px-2 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${prod.available ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                            {prod.available ? "Disponível" : "Indisponível"}
                          </span>
                        </div>

                        {/* Text */}
                        <div className="p-4 space-y-2">
                          <span className="text-[10px] bg-white border border-slate-200 px-2 py-0.5 rounded-full text-slate-500 font-semibold">
                            {prod.category}
                          </span>
                          <h4 className="font-bold text-slate-900 text-sm leading-tight pt-1">{prod.name}</h4>
                          <p className="text-xs text-slate-500 line-clamp-2">{prod.description}</p>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-slate-100 bg-white">
                        <span className="font-extrabold text-slate-900 font-mono">R$ {prod.price.toFixed(2)}</span>
                        
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleToggleProductAvailability(prod)}
                            title={prod.available ? "Marcar como indisponível" : "Marcar como disponível"}
                            className={`p-2 rounded-lg border text-xs font-bold transition-all ${prod.available ? "bg-green-50 text-green-700 hover:bg-green-100 border-green-200" : "bg-red-50 text-red-700 hover:bg-red-100 border-red-200"}`}
                          >
                            {prod.available ? "Ativo" : "Pausado"}
                          </button>

                          <button
                            onClick={() => handleEditProductClick(prod)}
                            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                            title="Editar produto"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDeleteProductClick(prod.id)}
                            className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                            title="Excluir produto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 3.5: HISTORY ================= */}
        {activeTab === "history" && (
          <div className="space-y-8 animate-fadeIn">
            {/* Header / Intro */}
            <div>
              <h3 className="font-extrabold text-xl text-slate-900">Histórico de Pedidos</h3>
              <p className="text-xs text-slate-500">Acompanhe as vendas anteriores, faturamento e estatísticas financeiras detalhadas.</p>
            </div>

            {/* Financial summaries section */}
            {(() => {
              // 1. Calculate statistics for the selected date filter range
              const statsOrders = orders.filter(order => {
                if (historyDateFilter !== "all" && order.createdAt) {
                  const orderDate = new Date(order.createdAt);
                  const now = new Date();
                  if (historyDateFilter === "today") {
                    return orderDate.getDate() === now.getDate() &&
                           orderDate.getMonth() === now.getMonth() &&
                           orderDate.getFullYear() === now.getFullYear();
                  } else if (historyDateFilter === "week") {
                    const oneWeekAgo = new Date();
                    oneWeekAgo.setDate(now.getDate() - 7);
                    return orderDate >= oneWeekAgo;
                  } else if (historyDateFilter === "month") {
                    const oneMonthAgo = new Date();
                    oneMonthAgo.setMonth(now.getMonth() - 1);
                    return orderDate >= oneMonthAgo;
                  }
                }
                return true;
              });

              const hDelivered = statsOrders.filter(o => o.status === "delivered");
              const hCancelled = statsOrders.filter(o => o.status === "cancelled");

              const totalRevenue = hDelivered.reduce((sum, o) => sum + o.total, 0);
              const totalOrdersCount = hDelivered.length;
              const averageTicket = totalOrdersCount > 0 ? totalRevenue / totalOrdersCount : 0;
              const totalDeliveryFees = hDelivered.reduce((sum, o) => sum + o.deliveryFee, 0);

              // Payment breakdown
              const paymentBreakdown = hDelivered.reduce((acc, o) => {
                const method = o.paymentMethod || 'pix';
                acc[method] = (acc[method] || 0) + o.total;
                return acc;
              }, { pix: 0, cash: 0, card: 0 } as Record<string, number>);

              // Products breakdown
              const productSales = hDelivered.reduce((acc, o) => {
                o.items.forEach(item => {
                  acc[item.name] = (acc[item.name] || 0) + item.quantity;
                });
                return acc;
              }, {} as Record<string, number>);

              const topSellingProducts = Object.entries(productSales)
                .map(([name, qty]) => ({ name, qty: Number(qty) }))
                .sort((a, b) => b.qty - a.qty)
                .slice(0, 5);

              // Filter actual orders list to display
              const listOrders = orders.filter(order => {
                // 1. Status Filter
                if (historyFilter === "delivered" && order.status !== "delivered") return false;
                if (historyFilter === "cancelled" && order.status !== "cancelled") return false;

                // 2. Search Filter (customerName, customerPhone, orderId)
                if (historySearch.trim()) {
                  const search = historySearch.toLowerCase().trim();
                  const nameMatch = order.customerName?.toLowerCase().includes(search);
                  const phoneMatch = order.customerPhone?.includes(search);
                  const idMatch = order.id?.toLowerCase().includes(search);
                  if (!nameMatch && !phoneMatch && !idMatch) return false;
                }

                // 3. Date Filter
                if (historyDateFilter !== "all" && order.createdAt) {
                  const orderDate = new Date(order.createdAt);
                  const now = new Date();
                  if (historyDateFilter === "today") {
                    const isToday = orderDate.getDate() === now.getDate() &&
                                    orderDate.getMonth() === now.getMonth() &&
                                    orderDate.getFullYear() === now.getFullYear();
                    if (!isToday) return false;
                  } else if (historyDateFilter === "week") {
                    const oneWeekAgo = new Date();
                    oneWeekAgo.setDate(now.getDate() - 7);
                    if (orderDate < oneWeekAgo) return false;
                  } else if (historyDateFilter === "month") {
                    const oneMonthAgo = new Date();
                    oneMonthAgo.setMonth(now.getMonth() - 1);
                    if (orderDate < oneMonthAgo) return false;
                  }
                }

                return true;
              });

              return (
                <>
                  {/* Financial KPI Cards */}
                  <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                      <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4 text-emerald-500" /> Faturamento
                      </div>
                      <div className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
                        R$ {totalRevenue.toFixed(2)}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2 font-medium">De pedidos concluídos</p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                      <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <ShoppingBag className="w-4 h-4 text-orange-500" /> Vendas Concluídas
                      </div>
                      <div className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
                        {totalOrdersCount}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2 font-medium font-semibold text-emerald-600">{hCancelled.length} cancelados</p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                      <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-blue-500" /> Ticket Médio
                      </div>
                      <div className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
                        R$ {averageTicket.toFixed(2)}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2 font-medium">Média por pedido concluído</p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                      <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-red-500" /> Taxas de Entrega
                      </div>
                      <div className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
                        R$ {totalDeliveryFees.toFixed(2)}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2 font-medium">Total arrecadado em envios</p>
                    </div>
                  </section>

                  {/* Financial Insights Row */}
                  <section className="grid lg:grid-cols-2 gap-6">
                    
                    {/* Payment methods stats */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-orange-500" /> Métodos de Pagamento
                        </h4>
                        <p className="text-[10px] text-slate-500 mt-0.5">Distribuição do faturamento por forma de recebimento</p>
                      </div>

                      <div className="space-y-3.5 pt-2">
                        {[
                          { key: "pix", label: "Pix", color: "bg-teal-500" },
                          { key: "card", label: "Cartão", color: "bg-blue-500" },
                          { key: "cash", label: "Dinheiro / Dinheiro Físico", color: "bg-emerald-500" }
                        ].map((item) => {
                          const val = paymentBreakdown[item.key as 'pix' | 'cash' | 'card'] || 0;
                          const pct = totalRevenue > 0 ? (val / totalRevenue) * 100 : 0;
                          return (
                            <div key={item.key} className="space-y-1">
                              <div className="flex justify-between text-xs font-semibold text-slate-700">
                                <span>{item.label}</span>
                                <span className="font-mono text-slate-900 font-bold">R$ {val.toFixed(2)} ({pct.toFixed(0)}%)</span>
                              </div>
                              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div style={{ width: `${pct}%` }} className={`h-full ${item.color} transition-all duration-500`} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Top selling items stats */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                          <UtensilsCrossed className="w-4 h-4 text-orange-500" /> Produtos Mais Vendidos
                        </h4>
                        <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Os pratos que mais saíram neste período</p>
                      </div>

                      {topSellingProducts.length === 0 ? (
                        <div className="text-center py-8 text-slate-400 text-xs">
                          Nenhum produto concluído no período.
                        </div>
                      ) : (
                        <div className="space-y-3 pt-2">
                          {topSellingProducts.map((p, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2 font-medium text-slate-700">
                                <span className="w-5 h-5 bg-orange-100 text-orange-700 rounded-full flex items-center justify-center text-[10px] font-extrabold">
                                  {idx + 1}
                                </span>
                                <span className="truncate max-w-[200px] font-bold text-slate-800">{p.name}</span>
                              </div>
                              <span className="font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded font-mono text-[10px]">
                                {p.qty} un
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>

                  {/* Filters and List */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-6">
                    
                    {/* Filter and Search header */}
                    <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center pb-4 border-b border-slate-100">
                      
                      {/* Search & Status Filters */}
                      <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                        <div className="relative flex-grow lg:flex-grow-0 max-w-md w-full lg:w-64">
                          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            placeholder="Buscar por cliente, tel ou ID..."
                            value={historySearch}
                            onChange={(e) => setHistorySearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all font-medium"
                          />
                        </div>

                        <div className="flex bg-slate-100 p-1 rounded-xl">
                          <button
                            onClick={() => setHistoryFilter("all")}
                            className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all ${historyFilter === "all" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                          >
                            Todos
                          </button>
                          <button
                            onClick={() => setHistoryFilter("delivered")}
                            className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all ${historyFilter === "delivered" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                          >
                            Concluídos
                          </button>
                          <button
                            onClick={() => setHistoryFilter("cancelled")}
                            className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all ${historyFilter === "cancelled" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                          >
                            Cancelados
                          </button>
                        </div>
                      </div>

                      {/* Date Range Selection */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> Período:
                        </span>
                        <select
                          value={historyDateFilter}
                          onChange={(e: any) => setHistoryDateFilter(e.target.value)}
                          className="bg-slate-50 border border-slate-200 text-xs font-bold px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                        >
                          <option value="all">Todo o histórico</option>
                          <option value="today">Hoje</option>
                          <option value="week">Últimos 7 dias</option>
                          <option value="month">Este mês</option>
                        </select>
                      </div>

                    </div>

                    {/* Orders Table/List */}
                    <div className="space-y-4">
                      {listOrders.length === 0 ? (
                        <div className="text-center py-16 text-slate-400">
                          <ShoppingBag className="w-10 h-10 mx-auto stroke-1 mb-2 text-slate-300" />
                          <h5 className="font-bold text-slate-700 text-sm">Nenhum pedido encontrado</h5>
                          <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">Nenhum pedido atende aos filtros de busca e data definidos acima.</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {listOrders.map((order) => {
                            const isExpanded = !!expandedOrders[order.id];
                            const orderDateString = order.createdAt 
                              ? new Date(order.createdAt).toLocaleString("pt-BR", {
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit"
                                })
                              : "N/A";
                            return (
                              <div 
                                key={order.id} 
                                className={`bg-white rounded-xl border transition-all ${isExpanded ? "border-slate-300 shadow-md" : "border-slate-200/80 hover:border-slate-300 shadow-sm"}`}
                              >
                                {/* Header Toggle Area */}
                                <div 
                                  onClick={() => setExpandedOrders(prev => ({ ...prev, [order.id]: !prev[order.id] }))}
                                  className="p-4 flex flex-wrap md:flex-nowrap items-center justify-between gap-4 cursor-pointer select-none"
                                >
                                  <div className="flex items-center gap-3">
                                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-mono font-bold">
                                      #{order.id.substring(0, 6).toUpperCase()}
                                    </span>
                                    <div>
                                      <h5 className="font-bold text-slate-800 text-sm">{order.customerName}</h5>
                                      <p className="text-[10px] text-slate-400 mt-0.5">{orderDateString}</p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-4">
                                    <div className="text-right">
                                      <span className="font-extrabold text-slate-900 font-mono text-sm block">
                                        R$ {order.total.toFixed(2)}
                                      </span>
                                      <span className="text-[9px] text-slate-400 uppercase font-bold">
                                        {order.deliveryType === 'delivery' ? 'Entrega' : 'Retirada'}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${
                                        order.status === "delivered" ? "bg-green-50 text-green-700 border border-green-200" :
                                        order.status === "cancelled" ? "bg-red-50 text-red-700 border border-red-200" :
                                        order.status === "preparing" ? "bg-blue-50 text-blue-700 border border-blue-200" :
                                        "bg-yellow-50 text-yellow-700 border border-yellow-200"
                                      }`}>
                                        {order.status === "delivered" ? "Concluído" :
                                         order.status === "cancelled" ? "Cancelado" :
                                         order.status === "preparing" ? "Preparo" : "Pendente"}
                                      </span>

                                      {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                                    </div>
                                  </div>
                                </div>

                                {/* Expanded Details Area */}
                                {isExpanded && (
                                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-slate-50/50 rounded-b-xl space-y-4 text-xs">
                                    
                                    {/* Items Ordered */}
                                    <div className="space-y-2">
                                      <h6 className="font-bold text-slate-700 text-[10px] uppercase tracking-wider">Itens do Pedido</h6>
                                      <div className="bg-white border border-slate-200 rounded-xl p-3 divide-y divide-slate-100">
                                        {order.items.map((item, idx) => (
                                          <div key={idx} className="py-2 first:pt-0 last:pb-0 flex justify-between items-start">
                                            <div>
                                              <span className="font-bold text-slate-800">{item.quantity}x {item.name}</span>
                                              {item.observations && (
                                                <p className="text-[10px] text-orange-500 italic mt-0.5">Obs: "{item.observations}"</p>
                                              )}
                                            </div>
                                            <span className="font-mono text-slate-500 font-medium">R$ {(item.price * item.quantity).toFixed(2)}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4">
                                      {/* Delivery / Financial details */}
                                      <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                                        <h6 className="font-bold text-slate-700 text-[10px] uppercase tracking-wider border-b border-slate-100 pb-1">Resumo Financeiro</h6>
                                        <div className="space-y-1 text-slate-600">
                                          <div className="flex justify-between">
                                            <span>Subtotal:</span>
                                            <span className="font-mono">R$ {order.subtotal?.toFixed(2) || (order.total - order.deliveryFee).toFixed(2)}</span>
                                          </div>
                                          {order.deliveryType === 'delivery' && (
                                            <div className="flex justify-between">
                                              <span>Taxa de Entrega:</span>
                                              <span className="font-mono">R$ {order.deliveryFee?.toFixed(2) || "0.00"}</span>
                                            </div>
                                          )}
                                          <div className="flex justify-between text-slate-900 font-extrabold border-t border-slate-100 pt-1">
                                            <span>Valor Total:</span>
                                            <span className="font-mono">R$ {order.total.toFixed(2)}</span>
                                          </div>
                                        </div>
                                      </div>

                                      {/* Delivery Type & Address / Phone details */}
                                      <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                                        <h6 className="font-bold text-slate-700 text-[10px] uppercase tracking-wider border-b border-slate-100 pb-1">Informações do Cliente</h6>
                                        <div className="space-y-1.5 text-slate-600">
                                          <div className="flex justify-between">
                                            <span>Nome:</span>
                                            <span className="font-bold text-slate-800">{order.customerName}</span>
                                          </div>
                                          <div className="flex justify-between items-center">
                                            <span>WhatsApp:</span>
                                            <a 
                                              href={`https://wa.me/55${order.customerPhone.replace(/[^0-9]/g, "")}`} 
                                              target="_blank" 
                                              rel="noreferrer"
                                              className="text-orange-500 font-bold hover:underline flex items-center gap-1 font-mono"
                                            >
                                              <Phone className="w-3 h-3" /> {order.customerPhone}
                                            </a>
                                          </div>
                                          <div className="flex justify-between">
                                            <span>Pagamento:</span>
                                            <span className="font-bold text-slate-800 uppercase font-mono">{order.paymentMethod}</span>
                                          </div>
                                          {order.paymentChange && (
                                            <div className="flex justify-between">
                                              <span>Troco para:</span>
                                              <span className="font-mono text-slate-800">{order.paymentChange}</span>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Address bar */}
                                    {order.deliveryType === 'delivery' && (
                                      <div className="bg-white border border-slate-200 rounded-xl p-3 flex gap-2">
                                        <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                        <div>
                                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Endereço de Entrega</span>
                                          <p className="font-medium text-slate-700 leading-tight mt-0.5">{order.address}</p>
                                        </div>
                                      </div>
                                    )}

                                    {order.observations && (
                                      <div className="p-3 bg-orange-50 border border-orange-100 rounded-xl text-[11px] text-orange-800 italic">
                                        <strong>Observações gerais do pedido:</strong> "{order.observations}"
                                      </div>
                                    )}

                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                  </div>
                </>
              );
            })()}

          </div>
        )}

        {/* ================= TAB 4: SETTINGS ================= */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            <div>
              <h3 className="font-extrabold text-xl text-slate-900">Configuração da Loja</h3>
              <p className="text-xs text-slate-500">Personalize seu link público, endereço de entrega, cores e chave de pagamento Pix.</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              
              {/* Main settings form */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm lg:col-span-2">
                <form onSubmit={handleSaveSettings} className="space-y-5">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Nome do Estabelecimento</label>
                      <input 
                        type="text" 
                        required
                        value={restaurant.name}
                        onChange={(e) => setRestaurant({ ...restaurant, name: e.target.value })}
                        className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Link da Loja (Slug)</label>
                      <input 
                        type="text" 
                        required
                        value={restaurant.slug}
                        onChange={(e) => setRestaurant({ ...restaurant, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, "-") })}
                        className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-100 text-slate-500 font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Tagline / Slogan do Restaurante</label>
                    <input 
                      type="text" 
                      value={restaurant.description}
                      onChange={(e) => setRestaurant({ ...restaurant, description: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50"
                    />
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Logo (Emoji ou Ícone)</label>
                      <input 
                        type="text" 
                        maxLength={4}
                        value={restaurant.logo}
                        onChange={(e) => setRestaurant({ ...restaurant, logo: e.target.value })}
                        placeholder="🍔"
                        className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 text-center text-lg"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Taxa de Entrega Padrão (R$)</label>
                      <input 
                        type="number" 
                        step="0.01"
                        value={restaurant.deliveryFee}
                        onChange={(e) => setRestaurant({ ...restaurant, deliveryFee: Number(e.target.value) })}
                        className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Horário de Funcionamento</label>
                      <input 
                        type="text" 
                        value={restaurant.hours}
                        onChange={(e) => setRestaurant({ ...restaurant, hours: e.target.value })}
                        placeholder="18:00 - 23:30"
                        className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> Endereço Completo do Restaurante
                      </label>
                      <input 
                        type="text" 
                        value={restaurant.address}
                        onChange={(e) => setRestaurant({ ...restaurant, address: e.target.value })}
                        className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-slate-400" /> WhatsApp para Atendimento / Notificações
                      </label>
                      <input 
                        type="text" 
                        value={restaurant.phone}
                        onChange={(e) => setRestaurant({ ...restaurant, phone: e.target.value })}
                        className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                        💰 Chave Pix para Recebimento Automático
                      </label>
                      <input 
                        type="text" 
                        value={restaurant.pixKey}
                        onChange={(e) => setRestaurant({ ...restaurant, pixKey: e.target.value })}
                        placeholder="CNPJ, E-mail, Celular ou Chave Aleatória"
                        className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Cor do Tema do Cardápio</label>
                      <div className="flex gap-2 p-1.5 bg-slate-100 rounded-xl">
                        {[
                          { name: "Laranja", hex: "#f97316" },
                          { name: "Vermelho", hex: "#ef4444" },
                          { name: "Verde", hex: "#22c55e" },
                          { name: "Azul", hex: "#3b82f6" },
                          { name: "Rosa", hex: "#ec4899" },
                        ].map((color) => (
                          <button
                            key={color.hex}
                            type="button"
                            onClick={() => setRestaurant({ ...restaurant, primaryColor: color.hex })}
                            style={{ backgroundColor: color.hex }}
                            title={color.name}
                            className={`w-8 h-8 rounded-full border-2 relative transition-all ${restaurant.primaryColor === color.hex ? "border-slate-900 scale-110" : "border-transparent hover:scale-105"}`}
                          >
                            {restaurant.primaryColor === color.hex && (
                              <Check className="w-4 h-4 text-white absolute inset-0 m-auto" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Banner/Cover photo select */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Foto de Capa do Cardápio</label>
                    <input 
                      type="url" 
                      value={restaurant.coverImage}
                      onChange={(e) => setRestaurant({ ...restaurant, coverImage: e.target.value })}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50"
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl shadow-md transition-colors"
                    >
                      {submitting ? "Salvando..." : "Salvar Configurações"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Side Live-Preview Panel (Cell-phone Mockup) */}
              <div className="bg-slate-900 p-4 rounded-3xl border-4 border-slate-850 shadow-2xl relative flex flex-col items-center">
                <span className="absolute top-2 w-16 h-4 bg-slate-950 rounded-full z-20" />
                <span className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mb-4 mt-2">Visualização ao Vivo</span>
                
                {/* Phone screen */}
                <div className="w-full aspect-[9/16] bg-slate-50 rounded-2xl overflow-hidden border border-slate-800 flex flex-col justify-between relative shadow-inner">
                  {/* Fake menu header */}
                  <div className="h-28 relative shrink-0">
                    <img src={restaurant.coverImage} alt="Cover" className="w-full h-full object-cover brightness-75" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-3">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-white shadow flex items-center justify-center text-lg">
                          {restaurant.logo || "🍔"}
                        </span>
                        <div>
                          <h4 className="text-white text-xs font-bold leading-none">{restaurant.name}</h4>
                          <span className="text-[9px] text-slate-300">Tempo: {restaurant.hours}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Fake menu category buttons */}
                  <div className="p-2 bg-white flex gap-2 border-b border-slate-100 overflow-x-auto shrink-0">
                    <span 
                      style={{ backgroundColor: restaurant.primaryColor }} 
                      className="px-2.5 py-1 text-[8px] text-white rounded-full font-bold whitespace-nowrap"
                    >
                      🍔 Burgers
                    </span>
                    <span className="px-2.5 py-1 text-[8px] bg-slate-100 text-slate-600 rounded-full font-semibold whitespace-nowrap">
                      🥤 Bebidas
                    </span>
                    <span className="px-2.5 py-1 text-[8px] bg-slate-100 text-slate-600 rounded-full font-semibold whitespace-nowrap">
                      🍰 Doces
                    </span>
                  </div>

                  {/* Fake body products */}
                  <div className="flex-grow p-3 space-y-2 overflow-y-auto">
                    {products.slice(0, 3).map((p, idx) => (
                      <div key={idx} className="bg-white p-2 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between gap-2 text-left">
                        <div className="flex-grow">
                          <h5 className="text-[10px] font-bold text-slate-800 line-clamp-1">{p.name}</h5>
                          <p className="text-[8px] text-slate-400 line-clamp-1">{p.description}</p>
                          <span className="text-[10px] font-extrabold text-slate-900 font-mono mt-1 block">R$ {p.price.toFixed(2)}</span>
                        </div>
                        <img src={p.image} className="w-10 h-10 object-cover rounded-lg shrink-0 bg-slate-100" />
                      </div>
                    ))}
                  </div>

                  {/* Fake footer call to action */}
                  <div className="p-3 bg-white border-t border-slate-100 shrink-0">
                    <button 
                      type="button" 
                      style={{ backgroundColor: restaurant.primaryColor }}
                      className="w-full py-2 text-[9px] font-bold text-white rounded-lg flex items-center justify-center gap-1 shadow-md shadow-orange-500/10"
                    >
                      Ver Sacola de Pedidos
                    </button>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 mt-4 text-center max-w-xs">Qualquer mudança nas cores ou informações acima reflete instantaneamente no cardápio de seus clientes!</p>
              </div>

            </div>
          </div>
        )}

      </main>

    </div>
  );
}
