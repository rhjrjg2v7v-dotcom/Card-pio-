import React, { useState, useEffect } from "react";
import { Restaurant, Product, OrderItem, Order } from "../types";
import { getProducts, createOrder } from "../db";
import { PRESET_CATEGORIES } from "../presets";
import { 
  ShoppingBag, 
  MapPin, 
  Phone, 
  Clock, 
  ChevronRight, 
  Plus, 
  Minus, 
  X, 
  CreditCard, 
  Check, 
  AlertCircle, 
  Utensils, 
  DollarSign, 
  Coins 
} from "lucide-react";

interface PublicMenuProps {
  restaurant: Restaurant;
  onOrderPlaced: (orderId: string) => void;
}

export default function PublicMenu({ restaurant, onOrderPlaced }: PublicMenuProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("todos");
  
  // Cart state
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Customization modal
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [modalQuantity, setModalQuantity] = useState(1);
  const [modalObs, setModalObs] = useState("");

  // Checkout inputs
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'cash' | 'card'>('pix');
  const [paymentChange, setPaymentChange] = useState("");
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "details" | "payment">("cart");
  const [submitting, setSubmitting] = useState(false);

  // Load products
  useEffect(() => {
    async function loadProducts() {
      try {
        const prods = await getProducts(restaurant.id);
        // filter only available products
        setProducts(prods.filter(p => p.available));
      } catch (err) {
        console.error("Erro ao buscar produtos:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, [restaurant.id]);

  // Unique categories in current restaurant's products
  const availableCategories = ["todos", ...Array.from(new Set(products.map(p => p.category)))];

  // Filtered list
  const filteredProducts = selectedCategory === "todos" 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  // Add to cart helper
  const handleOpenProductModal = (product: Product) => {
    setActiveProduct(product);
    setModalQuantity(1);
    setModalObs("");
  };

  const handleAddToCart = () => {
    if (!activeProduct) return;

    // Check if item already exists with exact same observations
    const existingIndex = cart.findIndex(
      item => item.productId === activeProduct.id && item.observations === modalObs
    );

    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += modalQuantity;
      setCart(updated);
    } else {
      setCart([
        ...cart,
        {
          productId: activeProduct.id,
          name: activeProduct.name,
          price: activeProduct.price,
          quantity: modalQuantity,
          observations: modalObs || undefined
        }
      ]);
    }

    setActiveProduct(null);
  };

  const handleQuantityChange = (index: number, delta: number) => {
    const updated = [...cart];
    updated[index].quantity += delta;
    if (updated[index].quantity <= 0) {
      updated.splice(index, 1);
    }
    setCart(updated);
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = deliveryType === 'delivery' ? restaurant.deliveryFee : 0;
  const total = subtotal + deliveryFee;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      alert("Por favor, preencha seu nome e telefone WhatsApp.");
      return;
    }
    if (deliveryType === 'delivery' && !address.trim()) {
      alert("Por favor, preencha o endereço de entrega.");
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload: Omit<Order, "id"> = {
        restaurantId: restaurant.id,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryType,
        address: deliveryType === 'delivery' ? address.trim() : "Retirada no Balcão",
        paymentMethod,
        paymentChange: paymentMethod === 'cash' ? (paymentChange.trim() || "Não precisa") : undefined,
        items: cart,
        subtotal,
        deliveryFee,
        total,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      const orderId = await createOrder(orderPayload);
      onOrderPlaced(orderId);
    } catch (err) {
      console.error(err);
      alert("Houve um erro ao registrar seu pedido. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
        <Utensils className="w-10 h-10 text-orange-500 animate-bounce mb-4" />
        <p className="text-sm text-slate-500 font-medium">Carregando cardápio digital...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-24 selection:bg-orange-500 selection:text-white">
      
      {/* RESTAURANT COVER BANNER */}
      <header className="relative h-48 md:h-64 bg-slate-200">
        <img 
          src={restaurant.coverImage || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80"} 
          alt={restaurant.name} 
          className="w-full h-full object-cover brightness-[0.75]" 
        />
        
        {/* Open/Closed badge on Cover */}
        <div className="absolute top-4 right-4">
          <span className={`px-3 py-1 rounded-full text-xs font-bold text-white shadow-md ${restaurant.isOpen ? "bg-green-500" : "bg-red-500"}`}>
            {restaurant.isOpen ? "● Aberto Agora" : "● Fechado"}
          </span>
        </div>
      </header>

      {/* RESTAURANT BRAND DETAIL CARD */}
      <section className="max-w-3xl mx-auto px-4 -mt-16 relative z-10">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xl p-6 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
          {/* Logo badge */}
          <span className="w-20 h-20 rounded-2xl bg-white border border-slate-100 shadow-lg flex items-center justify-center text-4xl shrink-0">
            {restaurant.logo || "🍔"}
          </span>

          <div className="space-y-2 flex-grow">
            <h1 className="text-2xl font-extrabold text-slate-900 leading-tight">
              {restaurant.name}
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed max-w-xl">
              {restaurant.description}
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2 text-xs text-slate-600 font-medium pt-1">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-slate-400" /> {restaurant.hours || "18:00 - 23:30"}
              </span>
              <span className="flex items-center gap-1">
                <DollarSign className="w-4 h-4 text-slate-400" /> Entrega: R$ {restaurant.deliveryFee.toFixed(2)}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4 text-slate-400" /> {restaurant.address}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES NAVIGATION CAROUSEL */}
      <section className="max-w-3xl mx-auto px-4 mt-8 sticky top-0 z-30 bg-slate-50 py-3">
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {availableCategories.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-bold rounded-full border transition-all whitespace-nowrap shadow-sm ${
                selectedCategory === cat
                  ? "bg-orange-500 border-orange-500 text-white"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {cat === "todos" ? "📋 Ver Todos" : cat}
            </button>
          ))}
        </div>
      </section>

      {/* PRODUCTS LIST */}
      <main className="max-w-3xl mx-auto px-4 mt-6">
        {filteredProducts.length === 0 ? (
          <div className="text-center bg-white py-16 rounded-2xl border border-slate-100 text-slate-400 shadow-sm">
            <Utensils className="w-12 h-12 stroke-1 text-slate-300 mx-auto mb-3 animate-pulse" />
            <p className="font-bold text-slate-800">Cardápio vazio</p>
            <p className="text-xs text-slate-400 mt-1">Este restaurante ainda não tem pratos ativos nesta categoria.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProducts.map((prod) => (
              <button
                key={prod.id}
                onClick={() => handleOpenProductModal(prod)}
                className="w-full bg-white p-4 rounded-2xl border border-slate-100 hover:border-orange-200 hover:shadow-md transition-all text-left flex gap-4 shadow-sm items-start relative group"
              >
                {/* Text specs */}
                <div className="flex-grow space-y-1">
                  <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-500 font-semibold uppercase tracking-wider">
                    {prod.category}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base group-hover:text-orange-500 transition-colors pt-1 leading-tight">
                    {prod.name}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                    {prod.description}
                  </p>
                  <span className="text-base font-extrabold text-slate-900 font-mono pt-1 block">
                    R$ {prod.price.toFixed(2)}
                  </span>
                </div>

                {/* Cover small image */}
                {prod.image && (
                  <div className="w-24 h-24 md:w-28 md:h-28 rounded-xl overflow-hidden shrink-0 border border-slate-50 relative bg-slate-50 shadow-sm">
                    <img src={prod.image} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <span className="absolute bottom-2 right-2 p-1.5 bg-orange-500 text-white rounded-lg shadow-md group-hover:bg-orange-600">
                      <Plus className="w-3.5 h-3.5" />
                    </span>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </main>

      {/* FLOAT ACTION FLOATING CART BAR */}
      {cart.length > 0 && (
        <div className="fixed bottom-6 inset-x-4 max-w-md mx-auto z-40">
          <button
            onClick={() => {
              setCheckoutStep("cart");
              setIsCartOpen(true);
            }}
            className="w-full bg-slate-900 text-white py-4 px-6 rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-between shadow-xl animate-bounce hover:scale-[1.02]"
          >
            <div className="flex items-center gap-3">
              <span className="p-1.5 bg-orange-500 text-white rounded-lg relative">
                <ShoppingBag className="w-4 h-4" />
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              </span>
              <span className="text-sm font-bold">Ver Sacola de Pedidos</span>
            </div>
            <span className="text-sm font-extrabold font-mono">Total: R$ {total.toFixed(2)}</span>
          </button>
        </div>
      )}

      {/* 1. PRODUCT ADD MODAL POPUP */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden relative shadow-2xl border border-slate-100 flex flex-col">
            
            {/* Top image on Modal */}
            {activeProduct.image && (
              <div className="h-48 w-full bg-slate-100 relative">
                <img src={activeProduct.image} alt={activeProduct.name} className="w-full h-full object-cover" />
                <button
                  onClick={() => setActiveProduct(null)}
                  className="absolute top-4 right-4 p-1.5 bg-black/50 text-white hover:bg-black/70 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 leading-tight">{activeProduct.name}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{activeProduct.description}</p>
                <span className="text-lg font-extrabold text-slate-900 font-mono mt-2 block">R$ {activeProduct.price.toFixed(2)}</span>
              </div>

              {/* Special instructions field */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="text-xs font-semibold text-slate-600 block">Alguma observação?</label>
                <input
                  type="text"
                  value={modalObs}
                  onChange={(e) => setModalObs(e.target.value)}
                  placeholder="Ex: sem cebola, ponto da carne, molho à parte..."
                  className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-orange-500"
                />
              </div>

              {/* Bottom add bar with item count selector */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 bg-slate-100 p-1 rounded-xl">
                  <button
                    onClick={() => setModalQuantity(Math.max(1, modalQuantity - 1))}
                    className="p-1.5 bg-white text-slate-700 hover:bg-slate-50 rounded-lg shadow-sm"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-bold text-sm w-4 text-center text-slate-800">{modalQuantity}</span>
                  <button
                    onClick={() => setModalQuantity(modalQuantity + 1)}
                    className="p-1.5 bg-white text-slate-700 hover:bg-slate-50 rounded-lg shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={!restaurant.isOpen}
                  className="flex-grow py-3 px-5 text-xs font-extrabold text-white bg-orange-500 hover:bg-orange-600 rounded-xl shadow-lg shadow-orange-500/10 transition-colors disabled:opacity-50"
                >
                  {restaurant.isOpen ? `Adicionar • R$ ${(activeProduct.price * modalQuantity).toFixed(2)}` : "Fechado temporariamente"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. CUSTOMER CART SLIDING DRAWER / DIALOG */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between relative overflow-y-auto">
            
            {/* Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-orange-500" />
                <h3 className="font-bold text-slate-900">Sua Sacola</h3>
              </div>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Steps breadcrumbs */}
            <div className="flex px-5 py-2 bg-slate-50 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-400 gap-2 shrink-0">
              <span className={checkoutStep === "cart" ? "text-orange-500" : ""}>1. Sacola</span>
              <ChevronRight className="w-3 h-3 text-slate-300" />
              <span className={checkoutStep === "details" ? "text-orange-500" : ""}>2. Informações</span>
              <ChevronRight className="w-3 h-3 text-slate-300" />
              <span className={checkoutStep === "payment" ? "text-orange-500" : ""}>3. Pagamento</span>
            </div>

            {/* STEP 1: CART ITEMS LIST */}
            {checkoutStep === "cart" && (
              <div className="flex-grow p-5 overflow-y-auto space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-20 text-slate-400">
                    <ShoppingBag className="w-12 h-12 stroke-1 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold">Sacola Vazia</p>
                    <p className="text-xs">Selecione pratos no cardápio para adicionar.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cart.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-4 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex-grow">
                          <h4 className="font-bold text-sm text-slate-900 leading-tight">{item.name}</h4>
                          {item.observations && (
                            <p className="text-[10px] text-orange-500 italic mt-0.5">Obs: "{item.observations}"</p>
                          )}
                          <span className="text-xs font-semibold text-slate-500 font-mono block mt-1">R$ {item.price.toFixed(2)}</span>
                        </div>

                        {/* quantity */}
                        <div className="flex items-center gap-2.5 bg-white p-1 rounded-lg border border-slate-100">
                          <button
                            onClick={() => handleQuantityChange(idx, -1)}
                            className="p-1 text-slate-500 hover:bg-slate-50 rounded"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-bold text-xs text-slate-800 font-mono">{item.quantity}</span>
                          <button
                            onClick={() => handleQuantityChange(idx, 1)}
                            className="p-1 text-slate-500 hover:bg-slate-50 rounded"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: DETAILS FORM */}
            {checkoutStep === "details" && (
              <form onSubmit={(e) => { e.preventDefault(); setCheckoutStep("payment"); }} className="flex-grow p-5 space-y-4 overflow-y-auto">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Seu Nome Completo</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Como podemos te chamar?"
                    className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Telefone WhatsApp</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Ex: (11) 99999-9999"
                    className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="space-y-1 pt-1">
                  <label className="text-xs font-semibold text-slate-600 block">Como quer receber?</label>
                  <div className="grid grid-cols-2 gap-3 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setDeliveryType('delivery')}
                      className={`py-2 text-xs font-bold rounded-lg transition-all ${deliveryType === 'delivery' ? "bg-white text-slate-800 shadow" : "text-slate-500"}`}
                    >
                      Entrega em Casa
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryType('pickup')}
                      className={`py-2 text-xs font-bold rounded-lg transition-all ${deliveryType === 'pickup' ? "bg-white text-slate-800 shadow" : "text-slate-500"}`}
                    >
                      Retirar no Balcão
                    </button>
                  </div>
                </div>

                {deliveryType === 'delivery' && (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Endereço de Entrega</label>
                    <textarea
                      required
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Rua, número, complemento e bairro..."
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-orange-500 resize-none"
                    />
                    <div className="p-3 bg-orange-50 border border-orange-100 rounded-xl text-[11px] text-orange-600 flex gap-1.5 items-start">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>Será adicionado o frete padrão de R$ {restaurant.deliveryFee.toFixed(2)} ao total do seu pedido.</span>
                    </div>
                  </div>
                )}
                
                <button type="submit" id="btn-submit-details-step" className="hidden" />
              </form>
            )}

            {/* STEP 3: PAYMENT & CONFIRMATION */}
            {checkoutStep === "payment" && (
              <form onSubmit={handleSubmitOrder} className="flex-grow p-5 space-y-4 overflow-y-auto">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">Forma de Pagamento</label>
                  <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('pix')}
                      className={`py-2 text-xs font-bold rounded-lg transition-all flex flex-col items-center gap-1 ${paymentMethod === 'pix' ? "bg-white text-slate-800 shadow" : "text-slate-500"}`}
                    >
                      <span>💸 Pix</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cash')}
                      className={`py-2 text-xs font-bold rounded-lg transition-all flex flex-col items-center gap-1 ${paymentMethod === 'cash' ? "bg-white text-slate-800 shadow" : "text-slate-500"}`}
                    >
                      <span>💵 Dinheiro</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`py-2 text-xs font-bold rounded-lg transition-all flex flex-col items-center gap-1 ${paymentMethod === 'card' ? "bg-white text-slate-800 shadow" : "text-slate-500"}`}
                    >
                      <span>💳 Cartão</span>
                    </button>
                  </div>
                </div>

                {/* Pix payment box details */}
                {paymentMethod === "pix" && (
                  <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl text-center space-y-2">
                    <span className="text-[10px] bg-orange-500 text-white font-bold px-2 py-0.5 rounded uppercase tracking-wider">Pix Chave</span>
                    <p className="text-xs font-extrabold text-slate-800 font-mono select-all break-all pt-1">
                      {restaurant.pixKey || "pix@restaurante.com.br"}
                    </p>
                    <p className="text-[10px] text-slate-500">Realize a transferência após finalizar. O restaurante irá conferir o recebimento ao aceitar seu pedido.</p>
                  </div>
                )}

                {/* Cash change helper */}
                {paymentMethod === "cash" && (
                  <div className="space-y-1.5 p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
                    <label className="text-xs font-semibold text-slate-600 block">Precisa de troco?</label>
                    <input
                      type="text"
                      value={paymentChange}
                      onChange={(e) => setPaymentChange(e.target.value)}
                      placeholder="Troco para R$ 50,00 ou Não preciso de troco..."
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                )}

                {/* Confirmation Box summary */}
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Cliente</span>
                    <span className="font-bold text-slate-800">{customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Celular</span>
                    <span className="font-bold text-slate-800">{customerPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Método</span>
                    <span className="font-bold text-slate-800 uppercase">{paymentMethod}</span>
                  </div>
                  {deliveryType === "delivery" && (
                    <div className="border-t border-slate-200/50 pt-2 flex flex-col gap-0.5">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">Enviar para</span>
                      <span className="font-medium text-slate-700 leading-tight">{address}</span>
                    </div>
                  )}
                </div>

                <button type="submit" id="btn-submit-order" className="hidden" />
              </form>
            )}

            {/* Footer Summary & Action buttons inside drawer */}
            <div className="p-5 border-t border-slate-100 bg-slate-50 space-y-4 shrink-0">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-mono">R$ {subtotal.toFixed(2)}</span>
                </div>
                {deliveryType === 'delivery' && (
                  <div className="flex justify-between text-slate-500">
                    <span>Taxa de Entrega</span>
                    <span className="font-mono">R$ {restaurant.deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-extrabold text-base text-slate-900 border-t border-slate-200 pt-2">
                  <span>Valor Total</span>
                  <span className="font-mono">R$ {total.toFixed(2)}</span>
                </div>
              </div>

              {/* Action slide buttons */}
              <div className="flex gap-3">
                {checkoutStep !== "cart" && (
                  <button
                    onClick={() => {
                      if (checkoutStep === "payment") setCheckoutStep("details");
                      else if (checkoutStep === "details") setCheckoutStep("cart");
                    }}
                    className="px-4 py-3.5 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-100 transition-colors"
                  >
                    Voltar
                  </button>
                )}

                {checkoutStep === "cart" && (
                  <button
                    onClick={() => setCheckoutStep("details")}
                    disabled={cart.length === 0}
                    className="flex-grow py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-1 disabled:opacity-50"
                  >
                    Continuar Pedido
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                {checkoutStep === "details" && (
                  <button
                    onClick={() => document.getElementById("btn-submit-details-step")?.click()}
                    className="flex-grow py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-1"
                  >
                    Ir para Pagamento
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                {checkoutStep === "payment" && (
                  <button
                    onClick={() => document.getElementById("btn-submit-order")?.click()}
                    disabled={submitting}
                    className="flex-grow py-3.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-orange-500/10 flex items-center justify-center gap-1 disabled:opacity-50"
                  >
                    {submitting ? "Finalizando..." : "Enviar Pedido de Comida"}
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
