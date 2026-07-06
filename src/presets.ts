import { Product, Restaurant } from "./types";

export const PRESET_CATEGORIES = [
  { id: "burgers", name: "🍔 Lanches & Burgers" },
  { id: "pizza", name: "🍕 Pizzas" },
  { id: "combos", name: "🎁 Combos Promocionais" },
  { id: "portions", name: "🍟 Porções & Acompanhamentos" },
  { id: "drinks", name: "🥤 Bebidas" },
  { id: "desserts", name: "🍰 Sobremesas" }
];

export const PRESET_FOOD_IMAGES = [
  { name: "Burger Artesanal", url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80" },
  { name: "Burger Duplo", url: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&auto=format&fit=crop&q=80" },
  { name: "Pizza Calabresa", url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80" },
  { name: "Pizza Quatro Queijos", url: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&auto=format&fit=crop&q=80" },
  { name: "Batata Frita Rústica", url: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80" },
  { name: "Anéis de Cebola", url: "https://images.unsplash.com/photo-1639024471283-2bc7b3c6a267?w=600&auto=format&fit=crop&q=80" },
  { name: "Combo Família", url: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop&q=80" },
  { name: "Coca-Cola Lata", url: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&auto=format&fit=crop&q=80" },
  { name: "Suco Natural", url: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=600&auto=format&fit=crop&q=80" },
  { name: "Milkshake Chocolate", url: "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=600&auto=format&fit=crop&q=80" },
  { name: "Brownie com Sorvete", url: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=80" },
  { name: "Petit Gateau", url: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&auto=format&fit=crop&q=80" }
];

export const DEMO_RESTAURANT: Restaurant = {
  id: "demo-restaurant-id",
  slug: "delivery-demo",
  name: "Gourmet Burguer & Co.",
  description: "Os melhores burgers artesanais da cidade feitos com carne fresca grelhada no fogo.",
  logo: "🍔",
  coverImage: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80",
  primaryColor: "#f97316", // orange-500
  deliveryFee: 7.00,
  address: "Av. Paulista, 1000 - Bela Vista, São Paulo - SP",
  phone: "(11) 99999-8888",
  pixKey: "gourmetburger@pix.com.br",
  isOpen: true,
  hours: "18:00 - 23:30"
};

export const getDemoProducts = (restaurantId: string): Product[] => [
  {
    id: "prod-1",
    restaurantId,
    name: "Classic Smash Burger",
    description: "Pão brioche, blend de 120g smash grelhado, queijo cheddar derretido, picles artesanal e molho da casa.",
    price: 24.90,
    category: "🍔 Lanches & Burgers",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
    available: true
  },
  {
    id: "prod-2",
    restaurantId,
    name: "Monster Cheese Bacon",
    description: "Pão brioche, duplo blend de 150g, muito queijo cheddar, fatias de bacon crocante, cebola caramelizada e barbecue.",
    price: 36.90,
    category: "🍔 Lanches & Burgers",
    image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&auto=format&fit=crop&q=80",
    available: true
  },
  {
    id: "prod-3",
    restaurantId,
    name: "Combo Classic + Batata",
    description: "1 Classic Smash Burger + 1 Porção de Batata Rústica Individual + 1 Refrigerante em Lata de sua escolha.",
    price: 42.00,
    category: "🎁 Combos Promocionais",
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop&q=80",
    available: true
  },
  {
    id: "prod-4",
    restaurantId,
    name: "Batata Frita Rústica Especial",
    description: "Batatas rústicas fritas na hora com tempero especial de páprica e sal de alecrim. Acompanha maionese verde.",
    price: 18.00,
    category: "🍟 Porções & Acompanhamentos",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80",
    available: true
  },
  {
    id: "prod-5",
    restaurantId,
    name: "Anéis de Cebola Crocantes",
    description: "Anéis de cebola gigantes empanados em farinha panko super crocante. Acompanha molho barbecue artesanal.",
    price: 16.50,
    category: "🍟 Porções & Acompanhamentos",
    image: "https://images.unsplash.com/photo-1639024471283-2bc7b3c6a267?w=600&auto=format&fit=crop&q=80",
    available: true
  },
  {
    id: "prod-6",
    restaurantId,
    name: "Coca-Cola Lata 350ml",
    description: "Refrigerante lata super gelado para acompanhar o seu burger.",
    price: 6.00,
    category: "🥤 Bebidas",
    image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&auto=format&fit=crop&q=80",
    available: true
  },
  {
    id: "prod-7",
    restaurantId,
    name: "Brownie Fudge de Chocolate",
    description: "Brownie de chocolate belga morno, coberto com ganache de chocolate meio amargo e pedaços de nozes crocantes.",
    price: 14.00,
    category: "🍰 Sobremesas",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=80",
    available: true
  }
];
