export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  description: string;
  logo: string;
  coverImage: string;
  primaryColor: string;
  deliveryFee: number;
  address: string;
  phone: string;
  pixKey: string;
  isOpen: boolean;
  hours: string;
}

export interface Product {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  available: boolean;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  observations?: string;
  selectedAddons?: string[];
}

export interface Order {
  id: string;
  restaurantId: string;
  customerName: string;
  customerPhone: string;
  deliveryType: 'delivery' | 'pickup';
  address: string;
  paymentMethod: 'pix' | 'cash' | 'card';
  paymentChange?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: 'pending' | 'preparing' | 'delivered' | 'cancelled';
  createdAt: string;
  observations?: string;
}

export interface RestaurantPreserves {
  id: string;
  name: string;
  slug: string;
  logo: string;
  primaryColor: string;
}
