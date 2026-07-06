import React, { useState, useEffect } from "react";
import { Order, Restaurant } from "../types";
import { subscribeToSingleOrder, getRestaurantById } from "../db";
import { 
  CheckCircle, 
  Clock, 
  MapPin, 
  Phone, 
  ShoppingBag, 
  ChevronRight, 
  Utensils, 
  XCircle, 
  RefreshCw, 
  TrendingUp,
  MessageSquare
} from "lucide-react";

interface OrderTrackerProps {
  orderId: string;
  onBackToMenu: () => void;
}

export default function OrderTracker({ orderId, onBackToMenu }: OrderTrackerProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;

    // Listen to order state in real-time
    const unsubscribe = subscribeToSingleOrder(orderId, async (updatedOrder) => {
      setOrder(updatedOrder);
      setLoading(false);

      if (updatedOrder && !restaurant) {
        // Fetch restaurant brand details for contact phone & address
        const rest = await getRestaurantById(updatedOrder.restaurantId);
        setRestaurant(rest);
      }
    });

    return () => unsubscribe();
  }, [orderId, restaurant]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <RefreshCw className="w-10 h-10 text-orange-500 animate-spin mb-4" />
        <p className="text-sm text-slate-500 font-medium">Buscando status do seu pedido...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <XCircle className="w-12 h-12 text-red-500 mb-4" />
        <h3 className="text-lg font-bold text-slate-800">Pedido não encontrado</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-xs">O pedido pode ter sido cancelado ou excluído do sistema pelo restaurante.</p>
        <button
          onClick={onBackToMenu}
          className="mt-6 px-5 py-2.5 bg-orange-500 text-white rounded-xl text-xs font-bold shadow-md shadow-orange-500/10"
        >
          Voltar para o Cardápio
        </button>
      </div>
    );
  }

  // Determine current active step
  const getActiveStep = () => {
    if (order.status === 'cancelled') return -1;
    if (order.status === 'pending') return 0;
    if (order.status === 'preparing') return 1;
    if (order.status === 'delivered') return 2;
    return 0;
  };

  const activeStep = getActiveStep();

  // Create customized WhatsApp message for customer inquiry
  const getWhatsAppLink = () => {
    if (!restaurant) return "#";
    const cleanPhone = restaurant.phone.replace(/[^0-9]/g, "");
    const text = encodeURIComponent(
      `Olá ${restaurant.name}! Gostaria de saber informações sobre o meu pedido #${order.id.substring(0, 4)} de ${order.customerName}. Obrigado!`
    );
    return `https://wa.me/55${cleanPhone}?text=${text}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-12">
      
      {/* HEADER */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-orange-500 text-white rounded-lg">
              <Utensils className="w-4 h-4" />
            </span>
            <span className="font-extrabold text-slate-900 text-sm">
              Status do Pedido
            </span>
          </div>

          <button
            onClick={onBackToMenu}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all"
          >
            Fazer outro Pedido
          </button>
        </div>
      </nav>

      <main className="max-w-xl mx-auto px-4 mt-6 space-y-6">
        
        {/* ORDER TRACKER STATUS CARD */}
        <section className="bg-white rounded-2xl border border-slate-100 shadow-xl p-6 text-center space-y-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-amber-500"></div>

          <div>
            <span className="text-[10px] bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
              Código: #{order.id.substring(0, 6).toUpperCase()}
            </span>
            
            {order.status === 'cancelled' ? (
              <h1 className="text-xl font-extrabold text-red-500 mt-4">Pedido Cancelado 😞</h1>
            ) : order.status === 'delivered' ? (
              <h1 className="text-xl font-extrabold text-green-500 mt-4">Pedido Concluído! 🎉</h1>
            ) : (
              <h1 className="text-xl font-extrabold text-slate-900 mt-4">Seu pedido está sendo preparado!</h1>
            )}

            <p className="text-xs text-slate-400 mt-1">Atualizado em tempo real pelo restaurante.</p>
          </div>

          {/* STEP ANIMATED PROGRESS TRACKER (Omit if cancelled) */}
          {order.status !== 'cancelled' && (
            <div className="py-2">
              <div className="flex items-center justify-between relative max-w-sm mx-auto">
                
                {/* Horizontal progress bar backgrounds */}
                <div className="absolute inset-x-0 h-1 bg-slate-100 rounded top-1/2 -translate-y-1/2 z-0"></div>
                <div 
                  style={{ width: activeStep === 0 ? "0%" : activeStep === 1 ? "50%" : "100%" }}
                  className="absolute left-0 h-1 bg-orange-500 rounded top-1/2 -translate-y-1/2 z-0 transition-all duration-700"
                ></div>

                {/* Step 1 */}
                <div className="flex flex-col items-center z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-md transition-all duration-300 ${activeStep >= 0 ? "bg-orange-500 text-white" : "bg-white text-slate-400 border border-slate-200"}`}>
                    1
                  </div>
                  <span className="text-[9px] font-bold text-slate-500 mt-2">Enviado</span>
                </div>

                {/* Step 2 */}
                <div className="flex flex-col items-center z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-md transition-all duration-300 ${activeStep >= 1 ? "bg-orange-500 text-white" : "bg-white text-slate-400 border border-slate-200"}`}>
                    2
                  </div>
                  <span className="text-[9px] font-bold text-slate-500 mt-2">Preparando</span>
                </div>

                {/* Step 3 */}
                <div className="flex flex-col items-center z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-md transition-all duration-300 ${activeStep >= 2 ? "bg-orange-500 text-white animate-pulse" : "bg-white text-slate-400 border border-slate-200"}`}>
                    3
                  </div>
                  <span className="text-[9px] font-bold text-slate-500 mt-2">
                    {order.deliveryType === 'delivery' ? 'A Caminho' : 'Pronto'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Time tracker */}
          {order.status !== 'cancelled' && order.status !== 'delivered' && (
            <div className="flex items-center justify-center gap-2 p-3 bg-slate-50 rounded-xl max-w-xs mx-auto border border-slate-100">
              <Clock className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-700">Tempo estimado: <strong className="text-slate-900 font-extrabold">30 a 50 minutos</strong></span>
            </div>
          )}
        </section>

        {/* RESTAURANT BRAND INFORMATION */}
        {restaurant && (
          <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-xl shadow-inner">
                {restaurant.logo || "🍔"}
              </span>
              <div>
                <h4 className="font-extrabold text-sm text-slate-900 leading-none">{restaurant.name}</h4>
                <p className="text-[10px] text-slate-400 mt-1">{restaurant.address}</p>
              </div>
            </div>

            <a
              href={getWhatsAppLink()}
              target="_blank"
              rel="noreferrer"
              className="p-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl shadow-md shadow-green-500/10 flex items-center gap-1 text-xs font-bold transition-all"
            >
              <MessageSquare className="w-4 h-4" /> Perguntar
            </a>
          </section>
        )}

        {/* ORDER REVIEW SUMMARY */}
        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
          <h3 className="font-extrabold text-sm text-slate-900 border-b border-slate-100 pb-2">Resumo da Compra</h3>
          
          <div className="space-y-3">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-start text-xs">
                <div>
                  <div className="font-bold text-slate-800">{item.quantity}x {item.name}</div>
                  {item.observations && (
                    <p className="text-[10px] text-orange-500 italic">Obs: "{item.observations}"</p>
                  )}
                </div>
                <span className="font-mono text-slate-500 font-medium">R$ {(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs text-slate-500">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono">R$ {order.subtotal.toFixed(2)}</span>
            </div>
            {order.deliveryType === 'delivery' && (
              <div className="flex justify-between">
                <span>Taxa de Entrega</span>
                <span className="font-mono">R$ {order.deliveryFee.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-extrabold text-slate-900 border-t border-slate-100 pt-2.5">
              <span>Valor Total</span>
              <span className="font-mono">R$ {order.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment & address specifications */}
          <div className="border-t border-slate-100 pt-3.5 grid grid-cols-2 gap-4 text-xs text-slate-500">
            <div>
              <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">Forma de Pagamento</span>
              <span className="font-bold text-slate-800 uppercase">{order.paymentMethod}</span>
              {order.paymentChange && (
                <p className="text-[10px] text-slate-500">Troco: {order.paymentChange}</p>
              )}
            </div>

            <div>
              <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">Tipo de Entrega</span>
              <span className="font-bold text-slate-800 uppercase">{order.deliveryType === 'delivery' ? 'Delivery' : 'Retirada'}</span>
            </div>
          </div>

          {order.deliveryType === 'delivery' && (
            <div className="border-t border-slate-100 pt-3 flex gap-2 text-xs text-slate-600">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Endereço de Entrega</span>
                <p className="font-medium text-slate-700 mt-0.5 leading-tight">{order.address}</p>
              </div>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
