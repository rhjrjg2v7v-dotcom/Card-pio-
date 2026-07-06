import React, { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import { getRestaurantBySlug, getRestaurantById } from "./db";
import { Restaurant } from "./types";
import LandingPage from "./components/LandingPage";
import LoginForm from "./components/LoginForm";
import Dashboard from "./components/Dashboard";
import PublicMenu from "./components/PublicMenu";
import OrderTracker from "./components/OrderTracker";
import { RefreshCw, Utensils, AlertTriangle } from "lucide-react";

type AppView = 
  | "loading" 
  | "landing" 
  | "login" 
  | "register" 
  | "dashboard" 
  | "customer-menu" 
  | "customer-order";

export default function App() {
  const [view, setView] = useState<AppView>("loading");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isDemoUser, setIsDemoUser] = useState(false);
  
  // Customer view variables
  const [customerRestaurant, setCustomerRestaurant] = useState<Restaurant | null>(null);
  const [activeCustomerOrderId, setActiveCustomerOrderId] = useState<string | null>(null);

  // URL Query Parameters Router
  useEffect(() => {
    async function checkUrlParams() {
      const params = new URLSearchParams(window.location.search);
      const restaurantSlug = params.get("restaurant") || params.get("r");

      if (restaurantSlug) {
        // We have a direct public menu link! e.g., ?restaurant=delivery-demo
        try {
          const restaurantObj = await getRestaurantBySlug(restaurantSlug.trim());
          if (restaurantObj) {
            setCustomerRestaurant(restaurantObj);
            setView("customer-menu");
          } else {
            // Slug not found
            setView("landing");
          }
        } catch (e) {
          console.error("Erro ao buscar restaurante do link:", e);
          setView("landing");
        }
      } else {
        // No client parameter, handle default owner/auth flow
        const unsubscribe = onAuthStateChanged(auth, (user) => {
          if (user) {
            setCurrentUserId(user.uid);
            setIsDemoUser(false);
            setView("dashboard");
          } else {
            setCurrentUserId(null);
            setIsDemoUser(false);
            setView("landing");
          }
        });
        return () => unsubscribe();
      }
    }
    
    checkUrlParams();
  }, []);

  // Handle successful login
  const handleAuthSuccess = (userId: string, isDemo: boolean = false) => {
    setCurrentUserId(userId);
    setIsDemoUser(isDemo);
    setView("dashboard");
  };

  // Handle logout
  const handleLogout = async () => {
    setView("loading");
    try {
      if (!isDemoUser) {
        await signOut(auth);
      }
    } catch (e) {
      console.error(e);
    }
    setCurrentUserId(null);
    setIsDemoUser(false);
    setView("landing");
  };

  if (view === "loading") {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-white font-sans select-none">
        <RefreshCw className="w-10 h-10 text-orange-500 animate-spin mb-4" />
        <span className="p-1.5 bg-orange-500 text-white rounded-lg mb-2">
          <Utensils className="w-5 h-5" />
        </span>
        <h2 className="font-extrabold text-lg">MenuSaaS</h2>
        <p className="text-xs text-slate-400 mt-1">Carregando sistema em nuvem...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-orange-500 selection:text-white">
      {/* 1. LANDING PAGE VIEW */}
      {view === "landing" && (
        <LandingPage 
          onNavigate={(target) => {
            if (target === "demo") {
              // Direct login bypass for quick live demo
              handleAuthSuccess("demo-restaurant-id", true);
            } else if (target === "login") {
              setView("login");
            } else if (target === "register") {
              setView("register");
            }
          }} 
        />
      )}

      {/* 2. LOGIN / REGISTER AUTH FORMS */}
      {(view === "login" || view === "register") && (
        <LoginForm 
          initialMode={view === "register" ? "register" : "login"}
          onSuccess={(userId, isDemo) => handleAuthSuccess(userId, isDemo)}
          onNavigateBack={() => setView("landing")}
        />
      )}

      {/* 3. OWNER DASHBOARD */}
      {view === "dashboard" && currentUserId && (
        <Dashboard 
          userId={currentUserId}
          isDemo={isDemoUser}
          onLogout={handleLogout}
        />
      )}

      {/* 4. CUSTOMER PUBLIC MENU */}
      {view === "customer-menu" && customerRestaurant && (
        <PublicMenu 
          restaurant={customerRestaurant}
          onOrderPlaced={(orderId) => {
            setActiveCustomerOrderId(orderId);
            setView("customer-order");
          }}
        />
      )}

      {/* 5. CUSTOMER REAL-TIME ORDER TRACKER */}
      {view === "customer-order" && activeCustomerOrderId && (
        <OrderTracker 
          orderId={activeCustomerOrderId}
          onBackToMenu={() => setView("customer-menu")}
        />
      )}
    </div>
  );
}
