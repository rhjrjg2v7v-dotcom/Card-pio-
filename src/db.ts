import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot 
} from "firebase/firestore";
import { db } from "./firebase";
import { Restaurant, Product, Order } from "./types";
import { getDemoProducts } from "./presets";

// Coleções
const RESTAURANTS_COLL = "restaurants";
const PRODUCTS_COLL = "products";
const ORDERS_COLL = "orders";

// 1. Restaurante - Criar ou Atualizar
export async function saveRestaurant(restaurant: Restaurant): Promise<void> {
  const docRef = doc(db, RESTAURANTS_COLL, restaurant.id);
  await setDoc(docRef, restaurant, { merge: true });
}

// 2. Restaurante - Buscar por ID
export async function getRestaurantById(id: string): Promise<Restaurant | null> {
  const docRef = doc(db, RESTAURANTS_COLL, id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as Restaurant;
  }
  return null;
}

// 3. Restaurante - Buscar por Slug (Link do cliente)
export async function getRestaurantBySlug(slug: string): Promise<Restaurant | null> {
  const q = query(collection(db, RESTAURANTS_COLL), where("slug", "==", slug.toLowerCase().trim()));
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    const firstDoc = querySnapshot.docs[0];
    return { id: firstDoc.id, ...firstDoc.data() } as Restaurant;
  }
  return null;
}

// 4. Produtos - Buscar todos de um restaurante
export async function getProducts(restaurantId: string): Promise<Product[]> {
  const q = query(
    collection(db, PRODUCTS_COLL), 
    where("restaurantId", "==", restaurantId)
  );
  const querySnapshot = await getDocs(q);
  const products: Product[] = [];
  querySnapshot.forEach((docSnap) => {
    products.push({ id: docSnap.id, ...docSnap.data() } as Product);
  });
  return products;
}

// 5. Produto - Salvar (Criar ou Atualizar)
export async function saveProduct(product: Omit<Product, "id"> & { id?: string }): Promise<string> {
  if (product.id) {
    const docRef = doc(db, PRODUCTS_COLL, product.id);
    await setDoc(docRef, product, { merge: true });
    return product.id;
  } else {
    const collRef = collection(db, PRODUCTS_COLL);
    const docRef = await addDoc(collRef, product);
    return docRef.id;
  }
}

// 6. Produto - Deletar
export async function deleteProduct(productId: string): Promise<void> {
  const docRef = doc(db, PRODUCTS_COLL, productId);
  await deleteDoc(docRef);
}

// 7. Pedidos - Criar novo pedido (Cliente faz)
export async function createOrder(order: Omit<Order, "id">): Promise<string> {
  const collRef = collection(db, ORDERS_COLL);
  const docRef = await addDoc(collRef, {
    ...order,
    createdAt: new Date().toISOString()
  });
  return docRef.id;
}

// 8. Pedido - Atualizar Status (Restaurante faz)
export async function updateOrderStatus(orderId: string, status: Order["status"]): Promise<void> {
  const docRef = doc(db, ORDERS_COLL, orderId);
  await updateDoc(docRef, { status });
}

// 9. Pedidos - Inscrição em tempo real (Painel do Dono)
export function subscribeToOrders(restaurantId: string, callback: (orders: Order[]) => void) {
  const q = query(
    collection(db, ORDERS_COLL),
    where("restaurantId", "==", restaurantId),
    orderBy("createdAt", "desc")
  );
  
  return onSnapshot(q, (snapshot) => {
    const orders: Order[] = [];
    snapshot.forEach((docSnap) => {
      orders.push({ id: docSnap.id, ...docSnap.data() } as Order);
    });
    callback(orders);
  }, (error) => {
    console.error("Erro ao escutar pedidos em tempo real:", error);
  });
}

// 10. Pedido Único - Inscrição em tempo real (Rastreamento do Cliente)
export function subscribeToSingleOrder(orderId: string, callback: (order: Order | null) => void) {
  const docRef = doc(db, ORDERS_COLL, orderId);
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback({ id: docSnap.id, ...docSnap.data() } as Order);
    } else {
      callback(null);
    }
  }, (error) => {
    console.error("Erro ao escutar pedido:", error);
  });
}

// 11. Inicializar Restaurante Demo no banco se não existir
export async function initDemoRestaurantIfNotExist(restaurantId: string, customSlug?: string): Promise<Restaurant> {
  const existing = await getRestaurantById(restaurantId);
  if (existing) return existing;

  const slug = customSlug || "gourmet-burger";
  const demoRest: Restaurant = {
    id: restaurantId,
    slug,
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

  await saveRestaurant(demoRest);

  // Inicializa produtos demo
  const products = getDemoProducts(restaurantId);
  for (const prod of products) {
    // Remove o id local temporário antes de salvar para criar IDs gerados no Firestore ou salvar com ids específicos
    const { id, ...restProd } = prod;
    await saveProduct({ ...restProd, id: `${restaurantId}-${id}` });
  }

  return demoRest;
}
