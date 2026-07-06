import React, { useState } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase";
import { initDemoRestaurantIfNotExist, getRestaurantBySlug } from "../db";
import { Store, Mail, Lock, Sparkles, ArrowLeft, RefreshCw, Smartphone, Key } from "lucide-react";

interface LoginFormProps {
  onSuccess: (userId: string, isDemo?: boolean) => void;
  onNavigateBack: () => void;
  initialMode?: "login" | "register";
}

export default function LoginForm({ onSuccess, onNavigateBack, initialMode = "login" }: LoginFormProps) {
  const [mode, setMode] = useState<"login" | "register" | "forgot">((initialMode === "register") ? "register" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Extra fields for Register
  const [restaurantName, setRestaurantName] = useState("");
  const [restaurantSlug, setRestaurantSlug] = useState("");
  
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Auto convert spaces to hyphens for slug
  const handleSlugChange = (val: string) => {
    const formatted = val
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // remove accents
      .replace(/[^a-z0-9-_]/g, "-") // replace special chars with hyphens
      .replace(/-+/g, "-") // collapse multiple hyphens
      .trim();
    setRestaurantSlug(formatted);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      onSuccess(userCredential.user.uid);
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        setError("E-mail ou senha incorretos. Verifique suas credenciais.");
      } else {
        setError("Erro ao autenticar: " + (err.message || err.code));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!restaurantName.trim()) {
      setError("Por favor, insira o nome do restaurante.");
      return;
    }
    if (!restaurantSlug.trim()) {
      setError("Por favor, insira o link exclusivo (slug) da sua loja.");
      return;
    }
    if (restaurantSlug.length < 3) {
      setError("O link exclusivo deve ter no mínimo 3 caracteres.");
      return;
    }

    setLoading(true);
    try {
      // 1. Check if the slug is already taken
      const existing = await getRestaurantBySlug(restaurantSlug);
      if (existing) {
        setError(`O link público "menusaas.com/${restaurantSlug}" já está em uso por outro restaurante. Escolha outro.`);
        setLoading(false);
        return;
      }

      // 2. Register owner
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const uid = userCredential.user.uid;

      // 3. Initialize the restaurant documents with the chosen slug & name
      await initDemoRestaurantIfNotExist(uid, restaurantSlug);

      // Save custom name to created profile
      const { saveRestaurant, getRestaurantById } = await import("../db");
      const rest = await getRestaurantById(uid);
      if (rest) {
        rest.name = restaurantName.trim();
        await saveRestaurant(rest);
      }

      setSuccessMsg("Conta criada com sucesso! Redirecionando para o seu painel...");
      setTimeout(() => {
        onSuccess(uid);
      }, 1500);

    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        setError("Este e-mail já está cadastrado em nosso sistema.");
      } else if (err.code === "auth/weak-password") {
        setError("A senha deve conter pelo menos 6 caracteres.");
      } else if (err.code === "auth/invalid-email") {
        setError("O e-mail digitado é inválido.");
      } else {
        setError("Erro ao criar conta: " + (err.message || err.code));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    if (!email.trim()) {
      setError("Por favor, preencha o seu e-mail.");
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSuccessMsg("E-mail de recuperação enviado com sucesso! Verifique sua caixa de entrada.");
    } catch (err: any) {
      console.error(err);
      setError("Erro ao enviar e-mail: " + (err.message || err.code));
    } finally {
      setLoading(false);
    }
  };

  // Instant demo mode bypass
  const handleDemoBypass = async () => {
    setLoading(true);
    try {
      // Create or ensure the existence of the predefined demo-restaurant-id
      await initDemoRestaurantIfNotExist("demo-restaurant-id", "delivery-demo");
      onSuccess("demo-restaurant-id", true);
    } catch (err) {
      console.error(err);
      // Even if Firebase fails, we can succeed offline/mock
      onSuccess("demo-restaurant-id", true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md">
        {/* LOGO LINK TO LANDING */}
        <div className="text-center mb-8">
          <button 
            onClick={onNavigateBack}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 transition-colors mb-4 bg-white px-3 py-1.5 rounded-full border border-slate-100 shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Voltar para o site
          </button>

          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="p-1.5 bg-orange-500 text-white rounded-lg">
              <Store className="w-5 h-5" />
            </span>
            <span className="font-extrabold text-xl tracking-tight text-slate-900">
              Menu<span className="text-orange-500">SaaS</span>
            </span>
          </div>
          <p className="text-sm text-slate-500">A melhor gestão para o seu Delivery</p>
        </div>

        {/* MAIN CARD */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xl relative overflow-hidden">
          {/* Top colored line */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-500 to-amber-500"></div>

          {/* LOGIN MODE */}
          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="mb-2">
                <h2 className="text-2xl font-bold text-slate-900">Acessar Painel</h2>
                <p className="text-xs text-slate-500">Insira suas credenciais para gerenciar sua loja.</p>
              </div>

              {error && (
                <div className="p-3.5 bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl font-medium">
                  {error}
                </div>
              )}

              {successMsg && (
                <div className="p-3.5 bg-green-50 border border-green-100 text-green-600 text-xs rounded-xl font-medium">
                  {successMsg}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> E-mail comercial
                </label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@restaurante.com"
                  required
                  className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 bg-slate-50/50"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-slate-400" /> Senha secreta
                  </label>
                  <button 
                    type="button"
                    onClick={() => setMode("forgot")}
                    className="text-[11px] text-orange-500 font-semibold hover:underline"
                  >
                    Esqueceu a senha?
                  </button>
                </div>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 bg-slate-50/50"
                />
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-3.5 text-sm font-bold text-white bg-orange-500 rounded-xl hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/10 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Entrar no sistema"}
              </button>

              <div className="text-center pt-2">
                <p className="text-xs text-slate-500">
                  Não possui uma conta?{" "}
                  <button 
                    type="button" 
                    onClick={() => setMode("register")}
                    className="text-orange-500 font-bold hover:underline"
                  >
                    Cadastre-se grátis
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* REGISTER MODE */}
          {mode === "register" && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Criar Loja Grátis</h2>
                <p className="text-xs text-slate-500 font-medium text-orange-500 flex items-center gap-1 mt-1">
                  <Sparkles className="w-3.5 h-3.5" /> Ganhe 15 dias de licença Pro premium!
                </p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl font-medium">
                  {error}
                </div>
              )}

              {successMsg && (
                <div className="p-3 bg-green-50 border border-green-100 text-green-600 text-xs rounded-xl font-medium">
                  {successMsg}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Nome do Restaurante</label>
                <input 
                  type="text" 
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  placeholder="Ex: Pizzaria Bella Massa"
                  required
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 bg-slate-50/50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 flex justify-between">
                  <span>Link Exclusivo do Cardápio</span>
                  <span className="text-slate-400 font-normal">Somente letras e hífens</span>
                </label>
                <div className="flex rounded-xl overflow-hidden border border-slate-200 focus-within:border-orange-500">
                  <span className="bg-slate-100 px-3 py-2.5 text-xs text-slate-500 border-r border-slate-200 flex items-center font-mono">
                    /
                  </span>
                  <input 
                    type="text" 
                    value={restaurantSlug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    placeholder="bellamassa"
                    required
                    className="w-full px-3 py-2.5 text-sm focus:outline-none bg-slate-50/50 font-mono"
                  />
                </div>
                {restaurantSlug && (
                  <p className="text-[10px] text-slate-500 font-mono">
                    Seu cardápio ficará em: <span className="text-orange-500 font-bold">?restaurant={restaurantSlug}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">E-mail de acesso</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  required
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 bg-slate-50/50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Senha (mín. 6 dígitos)</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 bg-slate-50/50"
                />
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-3 text-sm font-bold text-white bg-slate-950 rounded-xl hover:bg-slate-900 transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Criar minha conta e loja"}
              </button>

              <div className="text-center pt-1">
                <p className="text-xs text-slate-500">
                  Já possui conta?{" "}
                  <button 
                    type="button" 
                    onClick={() => setMode("login")}
                    className="text-orange-500 font-bold hover:underline"
                  >
                    Entrar agora
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* FORGOT PASSWORD */}
          {mode === "forgot" && (
            <form onSubmit={handleForgotPassword} className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Recuperar Senha</h2>
                <p className="text-xs text-slate-500">Enviaremos um link para redefinir sua senha.</p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl font-medium">
                  {error}
                </div>
              )}

              {successMsg && (
                <div className="p-3 bg-green-50 border border-green-100 text-green-600 text-xs rounded-xl font-medium">
                  {successMsg}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> E-mail cadastrado
                </label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@restaurante.com"
                  required
                  className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 bg-slate-50/50"
                />
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-3.5 text-sm font-bold text-white bg-orange-500 rounded-xl hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/10 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Enviar e-mail de redefinição"}
              </button>

              <div className="text-center">
                <button 
                  type="button" 
                  onClick={() => setMode("login")}
                  className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
                >
                  Voltar para o Login
                </button>
              </div>
            </form>
          )}

          {/* QUICK DEMO TEST */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col gap-2.5">
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-100"></div>
              <span className="flex-shrink mx-3 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Acesso Instantâneo</span>
              <div className="flex-grow border-t border-slate-100"></div>
            </div>

            <button
              onClick={handleDemoBypass}
              type="button"
              disabled={loading}
              className="w-full py-3 bg-orange-50 hover:bg-orange-100/80 text-orange-600 rounded-xl text-xs font-bold transition-all border border-orange-100 flex items-center justify-center gap-1.5 hover:scale-[1.01]"
            >
              <Sparkles className="w-4 h-4 text-orange-500" />
              Experimentar sem cadastro (Modo Demo)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
