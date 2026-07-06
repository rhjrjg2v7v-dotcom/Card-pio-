import React from "react";
import { 
  Store, 
  Smartphone, 
  TrendingUp, 
  CheckCircle, 
  ChevronRight, 
  Utensils, 
  Sparkles, 
  Clock, 
  ShoppingBag, 
  Layers, 
  Users, 
  DollarSign 
} from "lucide-react";

interface LandingPageProps {
  onNavigate: (view: "landing" | "login" | "register" | "demo") => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-orange-500 selection:text-white">
      {/* HEADER / NAVIGATION */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-orange-500 text-white rounded-xl">
              <Utensils className="w-6 h-6" />
            </span>
            <span className="font-sans font-extrabold text-xl tracking-tight text-slate-900">
              Menu<span className="text-orange-500">SaaS</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#beneficios" className="hover:text-orange-500 transition-colors">Benefícios</a>
            <a href="#como-funciona" className="hover:text-orange-500 transition-colors">Como funciona</a>
            <a href="#depoimentos" className="hover:text-orange-500 transition-colors">Depoimentos</a>
            <a href="#precos" className="hover:text-orange-500 transition-colors">Planos</a>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => onNavigate("login")}
              className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-orange-500 transition-colors"
            >
              Entrar
            </button>
            <button 
              onClick={() => onNavigate("register")}
              className="px-5 py-2.5 text-sm font-bold text-white bg-slate-900 rounded-xl hover:bg-slate-800 shadow-sm transition-all hover:scale-[1.02]"
            >
              Criar minha loja
            </button>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="px-6 pt-16 pb-20 md:pt-24 md:pb-32 bg-radial-gradient">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-50 text-orange-600 text-xs font-semibold rounded-full mb-6 border border-orange-100">
            <Sparkles className="w-3.5 h-3.5" />
            Plataforma SaaS Multi-restaurantes 2026
          </div>
          
          <h1 className="text-4xl md:text-6xl font-sans font-extrabold tracking-tight text-slate-900 mb-6 leading-tight">
            Crie seu <span className="text-orange-500 relative">cardápio digital</span> próprio e venda sem taxas de marketplace
          </h1>
          
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Sua própria loja online profissional. Receba pedidos direto no seu painel em tempo real, gerencie entregas e aumente as vendas do seu restaurante com zero complicação.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => onNavigate("register")}
              className="w-full sm:w-auto px-8 py-4 text-base font-bold text-white bg-orange-500 rounded-2xl hover:bg-orange-600 shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transition-all hover:scale-[1.03] flex items-center justify-center gap-2"
            >
              Começar Grátis
              <ChevronRight className="w-5 h-5" />
            </button>
            <button 
              onClick={() => onNavigate("demo")}
              className="w-full sm:w-auto px-8 py-4 text-base font-bold text-slate-800 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center gap-2"
            >
              Ver Demonstração Live
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping" />
            </button>
          </div>

          {/* Interactive Phone/App Mockup */}
          <div className="mt-16 md:mt-20 relative max-w-4xl mx-auto rounded-3xl border border-slate-200/80 bg-white p-3 shadow-2xl">
            <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-900 aspect-[16/9] flex items-center justify-center relative">
              {/* Fake dashboard preview */}
              <div className="absolute inset-0 bg-cover bg-center opacity-10" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80')" }}></div>
              
              <div className="relative z-10 w-full h-full p-6 md:p-8 flex flex-col justify-between text-left">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-red-500"></span>
                    <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                    <span className="w-3 h-3 rounded-full bg-green-500"></span>
                    <span className="text-xs text-slate-400 font-mono ml-2">painel.menusaas.com/gourmet-burguer</span>
                  </div>
                  <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-[10px] uppercase tracking-wider rounded font-mono font-bold">● Live Server</span>
                </div>

                <div className="grid grid-cols-3 gap-4 my-auto">
                  <div className="bg-white/5 border border-white/10 p-4 rounded-xl backdrop-blur-sm">
                    <div className="text-slate-400 text-xs font-medium mb-1 flex items-center gap-1.5">
                      <DollarSign className="w-3.5 h-3.5 text-orange-400" /> Vendas do Dia
                    </div>
                    <div className="text-2xl font-bold text-white">R$ 1.240,90</div>
                    <span className="text-green-400 text-xs">↑ 14% vs ontem</span>
                  </div>
                  
                  <div className="bg-white/5 border border-white/10 p-4 rounded-xl backdrop-blur-sm">
                    <div className="text-slate-400 text-xs font-medium mb-1 flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5 text-blue-400" /> Pedidos Ativos
                    </div>
                    <div className="text-2xl font-bold text-white">8 Novos</div>
                    <span className="text-blue-400 text-xs">Aguardando aceite</span>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-4 rounded-xl backdrop-blur-sm">
                    <div className="text-slate-400 text-xs font-medium mb-1 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-yellow-400" /> Tempo Médio
                    </div>
                    <div className="text-2xl font-bold text-white">22 min</div>
                    <span className="text-slate-400 text-xs">Preparação ideal</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-4">
                  <span>Plataforma SaaS integrada com Pix e Dinheiro</span>
                  <span>Ideal para Mobile & Desktop</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* METRICS */}
      <section className="bg-slate-900 text-white py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-orange-500 mb-1">+5.000</div>
            <div className="text-sm text-slate-400">Cardápios Criados</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-orange-500 mb-1">Zero</div>
            <div className="text-sm text-slate-400">Taxas por Pedido</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-orange-500 mb-1">100%</div>
            <div className="text-sm text-slate-400">Autônomo & Seguro</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-orange-500 mb-1">&lt; 10 min</div>
            <div className="text-sm text-slate-400">Configuração Rápida</div>
          </div>
        </div>
      </section>

      {/* BENEFITS SECTION */}
      <section id="beneficios" className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-4">
            Tudo o que você precisa para decolar seu negócio
          </h2>
          <p className="text-lg text-slate-600 max-w-xl mx-auto">
            Elimine taxas abusivas dos aplicativos de delivery convencionais e crie seu próprio canal de vendas oficial.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-100 hover:shadow-xl transition-all duration-300">
            <span className="inline-block p-4 bg-orange-50 text-orange-500 rounded-2xl mb-6">
              <Smartphone className="w-6 h-6" />
            </span>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Cardápio Mobile-First</h3>
            <p className="text-slate-600 leading-relaxed">
              Design totalmente otimizado para celulares. Seu cliente acessa o link, escolhe as opções e faz o pedido em segundos, sem precisar instalar nada.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-100 hover:shadow-xl transition-all duration-300">
            <span className="inline-block p-4 bg-orange-50 text-orange-500 rounded-2xl mb-6">
              <Clock className="w-6 h-6" />
            </span>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Pedidos em Tempo Real</h3>
            <p className="text-slate-600 leading-relaxed">
              Acompanhe a chegada de novos pedidos no seu painel com alertas visuais e sonoros. Organize os pedidos em colunas: Novos, Preparando, Finalizados.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-100 hover:shadow-xl transition-all duration-300">
            <span className="inline-block p-4 bg-orange-50 text-orange-500 rounded-2xl mb-6">
              <TrendingUp className="w-6 h-6" />
            </span>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Controle de Vendas</h3>
            <p className="text-slate-600 leading-relaxed">
              Monitore faturamento, ticket médio e produtos mais vendidos com facilidade. Tome decisões baseadas em dados reais para impulsionar seu negócio.
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="como-funciona" className="py-20 bg-slate-100 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-4">Como funciona o MenuSaaS?</h2>
            <p className="text-lg text-slate-600">Simplicidade de ponta a ponta para você focar no que faz de melhor: cozinhar.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="text-center md:text-left">
              <div className="w-12 h-12 rounded-full bg-orange-500 text-white font-extrabold flex items-center justify-center text-lg mb-6 shadow-md shadow-orange-500/20 mx-auto md:mx-0">1</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Cadastre sua conta</h3>
              <p className="text-slate-600">Crie sua loja em menos de 2 minutos definindo nome, logo e suas cores favoritas.</p>
            </div>

            {/* Step 2 */}
            <div className="text-center md:text-left">
              <div className="w-12 h-12 rounded-full bg-orange-500 text-white font-extrabold flex items-center justify-center text-lg mb-6 shadow-md shadow-orange-500/20 mx-auto md:mx-0">2</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Insira seus produtos</h3>
              <p className="text-slate-600">Adicione suas refeições com fotos, descrições apetitosas e preços competitivos.</p>
            </div>

            {/* Step 3 */}
            <div className="text-center md:text-left">
              <div className="w-12 h-12 rounded-full bg-orange-500 text-white font-extrabold flex items-center justify-center text-lg mb-6 shadow-md shadow-orange-500/20 mx-auto md:mx-0">3</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Divulgue seu link</h3>
              <p className="text-slate-600">Compartilhe o link no Instagram e WhatsApp. Os pedidos chegam organizados no painel!</p>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="depoimentos" className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-4">Quem já usa, aprova!</h2>
          <p className="text-lg text-slate-600">Veja o sucesso que outros donos de restaurantes estão alcançando com nossa plataforma.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Testimonial 1 */}
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-1 text-orange-500 mb-4">
              <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
            </div>
            <p className="text-slate-700 italic mb-6">
              "Antes eu pagava quase 30% de comissão por cada burger vendido nos apps. Agora com meu link próprio, as vendas aumentaram e o lucro subiu muito!"
            </p>
            <div>
              <div className="font-bold text-slate-900">Rodrigo Melo</div>
              <div className="text-xs text-slate-500">Dono do Burger Lab</div>
            </div>
          </div>

          {/* Testimonial 2 */}
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-1 text-orange-500 mb-4">
              <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
            </div>
            <p className="text-slate-700 italic mb-6">
              "Meus clientes adoraram a facilidade do cardápio digital. O carrinho é intuitivo e as fotos dos pratos abrem o apetite. A entrega de Pix funciona muito bem!"
            </p>
            <div>
              <div className="font-bold text-slate-900">Mariana Santos</div>
              <div className="text-xs text-slate-500">Fundadora da Pizzaria Bella Massa</div>
            </div>
          </div>

          {/* Testimonial 3 */}
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-1 text-orange-500 mb-4">
              <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
            </div>
            <p className="text-slate-700 italic mb-6">
              "A recepção de pedidos no painel em tempo real salvou nosso atendimento do WhatsApp que vivia congestionado. Hoje tudo flui incrivelmente rápido."
            </p>
            <div>
              <div className="font-bold text-slate-900">Carlos Eduardo</div>
              <div className="text-xs text-slate-500">Gerente do Sushi Premium</div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING PLANS */}
      <section id="precos" className="py-20 bg-slate-900 text-white px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="mb-16">
            <h2 className="text-3xl font-extrabold mb-4 text-white">Planos simples e transparentes</h2>
            <p className="text-lg text-slate-400">Escolha o plano ideal para o tamanho do seu negócio. Sem fidelidade.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 text-slate-900 text-left">
            {/* Plan 1 */}
            <div className="bg-white p-8 rounded-2xl border border-slate-100 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-500 mb-2">Básico</h3>
                <div className="text-3xl font-extrabold mb-4 text-slate-900">R$ 49<span className="text-base font-normal text-slate-400">/mês</span></div>
                <p className="text-sm text-slate-500 mb-6">Ideal para pequenos deliverys individuais que estão começando.</p>
                <ul className="space-y-3 text-sm mb-8 text-slate-700">
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> Cardápio Online</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> Até 30 produtos</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> Pedidos por WhatsApp</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> Painel de pedidos básico</li>
                </ul>
              </div>
              <button 
                onClick={() => onNavigate("register")}
                className="w-full py-3 text-sm font-bold border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-slate-800 text-center"
              >
                Assinar Básico
              </button>
            </div>

            {/* Plan 2 - Pop */}
            <div className="bg-white p-8 rounded-2xl border-2 border-orange-500 flex flex-col justify-between relative shadow-xl">
              <span className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 px-3 py-1 bg-orange-500 text-white text-[10px] uppercase font-bold tracking-widest rounded-full">Mais popular</span>
              <div>
                <h3 className="text-lg font-bold text-orange-500 mb-2">Pro</h3>
                <div className="text-4xl font-extrabold mb-4 text-slate-900">R$ 99<span className="text-base font-normal text-slate-400">/mês</span></div>
                <p className="text-sm text-slate-500 mb-6">Para restaurantes que precisam de gestão avançada em tempo real.</p>
                <ul className="space-y-3 text-sm mb-8 text-slate-700">
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> <strong>Tudo do Básico</strong></li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> Produtos Ilimitados</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> <strong>Painel em Tempo Real</strong></li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> Integração de Pagamento Pix</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> Relatórios de Vendas Diários</li>
                </ul>
              </div>
              <button 
                onClick={() => onNavigate("register")}
                className="w-full py-3 text-sm font-bold text-white bg-orange-500 rounded-xl hover:bg-orange-600 transition-colors text-center shadow-md shadow-orange-500/10"
              >
                Assinar Pro
              </button>
            </div>

            {/* Plan 3 */}
            <div className="bg-white p-8 rounded-2xl border border-slate-100 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-500 mb-2">Empresarial</h3>
                <div className="text-3xl font-extrabold mb-4 text-slate-900">R$ 199<span className="text-base font-normal text-slate-400">/mês</span></div>
                <p className="text-sm text-slate-500 mb-6">Para redes de franquias ou negócios com alta demanda mensal.</p>
                <ul className="space-y-3 text-sm mb-8 text-slate-700">
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> <strong>Tudo do Pro</strong></li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> Múltiplas filiais / contas</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> Suporte VIP 24/7</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-500 shrink-0" /> Domínio personalizado (sua-marca.com)</li>
                </ul>
              </div>
              <button 
                onClick={() => onNavigate("register")}
                className="w-full py-3 text-sm font-bold border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-slate-800 text-center"
              >
                Contatar Vendas
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 py-12 px-6 border-t border-slate-900">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-orange-500 text-white rounded-lg">
              <Utensils className="w-5 h-5" />
            </span>
            <span className="font-extrabold text-white text-lg">MenuSaaS</span>
          </div>
          <div className="text-sm">
            &copy; 2026 MenuSaaS. Todos os direitos reservados. Feito com paixão para deliverys.
          </div>
          <div className="flex gap-4 text-xs">
            <a href="#" className="hover:text-white">Termos</a>
            <a href="#" className="hover:text-white">Privacidade</a>
            <a href="#" className="hover:text-white">Contato</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
