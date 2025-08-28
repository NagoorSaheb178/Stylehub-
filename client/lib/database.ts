import { 
  collection, 
  doc, 
  addDoc, 
  getDocs, 
  getDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  where, 
  onSnapshot, 
  Timestamp,
  DocumentData,
  QuerySnapshot,
  DocumentSnapshot
} from 'firebase/firestore';
import { db } from './firebase';

// Types
export interface Product {
  id?: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  category: string;
  stock: number;
  rating: number;
  reviews: number;
  isNew: boolean;
  isSale: boolean;
  createdAt: any;
  updatedAt: any;
}

export interface Order {
  id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber?: string;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  createdAt: any;
  updatedAt: any;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
}

// Mock data for when Firebase is not configured
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Premium Leather Wallet',
    description: 'Handcrafted from genuine Italian leather with RFID protection and multiple card slots for secure storage.',
    price: 89,
    originalPrice: 129,
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&h=400&fit=crop',
    category: 'Accessories',
    stock: 15,
    rating: 4.8,
    reviews: 124,
    isNew: false,
    isSale: true,
    createdAt: { seconds: Date.now() / 1000 },
    updatedAt: { seconds: Date.now() / 1000 },
  },
  {
    id: '2',
    name: 'Wireless Earbuds Pro',
    description: 'Premium sound quality with active noise cancellation and 24-hour battery life for all-day listening.',
    price: 199,
    originalPrice: 249,
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=400&fit=crop',
    category: 'Electronics',
    stock: 8,
    rating: 4.6,
    reviews: 89,
    isNew: true,
    isSale: false,
    createdAt: { seconds: Date.now() / 1000 },
    updatedAt: { seconds: Date.now() / 1000 },
  },
  {
    id: '3',
    name: 'Designer Sunglasses',
    description: 'UV protection with polarized lenses and lightweight titanium frame for ultimate style and comfort.',
    price: 159,
    originalPrice: 199,
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop',
    category: 'Accessories',
    stock: 22,
    rating: 4.7,
    reviews: 156,
    isNew: false,
    isSale: true,
    createdAt: { seconds: Date.now() / 1000 },
    updatedAt: { seconds: Date.now() / 1000 },
  },
  {
    id: '4',
    name: 'Smart Fitness Watch',
    description: 'Track your fitness goals with advanced health monitoring, GPS, and waterproof design.',
    price: 299,
    originalPrice: 399,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
    category: 'Electronics',
    stock: 5,
    rating: 4.9,
    reviews: 203,
    isNew: false,
    isSale: true,
    createdAt: { seconds: Date.now() / 1000 },
    updatedAt: { seconds: Date.now() / 1000 },
  },
  {
    id: '5',
    name: 'Running Shoes',
    description: 'Lightweight design with superior cushioning and breathable mesh upper for maximum performance.',
    price: 129,
    originalPrice: 179,
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop',
    category: 'Footwear',
    stock: 18,
    rating: 4.5,
    reviews: 78,
    isNew: false,
    isSale: true,
    createdAt: { seconds: Date.now() / 1000 },
    updatedAt: { seconds: Date.now() / 1000 },
  },
  {
    id: '6',
    name: 'Minimalist Backpack',
    description: 'Sleek design with multiple compartments and water-resistant material for everyday use.',
    price: 79,
    originalPrice: 99,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
    category: 'Accessories',
    stock: 12,
    rating: 4.4,
    reviews: 92,
    isNew: true,
    isSale: false,
    createdAt: { seconds: Date.now() / 1000 },
    updatedAt: { seconds: Date.now() / 1000 },
  },
  {
    id: '7',
    name: 'Vintage Denim Jacket',
    description: 'Classic style with premium denim and vintage wash for a timeless look.',
    price: 149,
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop',
    category: 'Clothing',
    stock: 25,
    rating: 4.6,
    reviews: 67,
    isNew: true,
    isSale: false,
    createdAt: { seconds: Date.now() / 1000 },
    updatedAt: { seconds: Date.now() / 1000 },
  },
  {
    id: '8',
    name: 'Bluetooth Speaker',
    description: '360-degree sound with waterproof design and 12-hour battery life for outdoor adventures.',
    price: 99,
    originalPrice: 139,
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop',
    category: 'Electronics',
    stock: 20,
    rating: 4.3,
    reviews: 156,
    isNew: false,
    isSale: true,
    createdAt: { seconds: Date.now() / 1000 },
    updatedAt: { seconds: Date.now() / 1000 },
  },
  {
    id: '9',
    name: 'Leather Boot',
    description: 'Durable leather construction with comfortable sole and premium craftsmanship.',
    price: 189,
    originalPrice: 229,
    image: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5d?w=400&h=400&fit=crop',
    category: 'Footwear',
    stock: 14,
    rating: 4.7,
    reviews: 134,
    isNew: false,
    isSale: true,
    createdAt: { seconds: Date.now() / 1000 },
    updatedAt: { seconds: Date.now() / 1000 },
  },
  {
    id: '10',
    name: 'Casual T-Shirt',
    description: 'Soft cotton blend with modern fit and style for everyday comfort.',
    price: 29,
    originalPrice: 39,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop',
    category: 'Clothing',
    stock: 30,
    rating: 4.2,
    reviews: 89,
    isNew: false,
    isSale: true,
    createdAt: { seconds: Date.now() / 1000 },
    updatedAt: { seconds: Date.now() / 1000 },
  },
  {
    id: '11',
    name: 'Smartphone Case',
    description: 'Drop protection with wireless charging compatibility and premium materials.',
    price: 39,
    originalPrice: 59,
    image: 'https://images.unsplash.com/photo-1601944177325-f8867652837f?w=400&h=400&fit=crop',
    category: 'Electronics',
    stock: 35,
    rating: 4.5,
    reviews: 76,
    isNew: true,
    isSale: false,
    createdAt: { seconds: Date.now() / 1000 },
    updatedAt: { seconds: Date.now() / 1000 },
  },
  {
    id: '12',
    name: 'Canvas Tote Bag',
    description: 'Eco-friendly canvas with spacious interior and durable handles for daily use.',
    price: 49,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
    category: 'Accessories',
    stock: 18,
    rating: 4.3,
    reviews: 45,
    isNew: true,
    isSale: false,
    createdAt: { seconds: Date.now() / 1000 },
    updatedAt: { seconds: Date.now() / 1000 },
  },
];

// Check if Firebase is properly configured
const isFirebaseConfigured = () => {
  // Force using MongoDB for now
  return false;
  
  // Original logic (commented out)
  // try {
  //   return db && typeof db.collection !== 'undefined';
  // } catch {
  //   return false;
  // }
};

// Products collection reference
let productsCollection: any = null;
let ordersCollection: any = null;

if (isFirebaseConfigured()) {
  productsCollection = collection(db, 'products');
  ordersCollection = collection(db, 'orders');
}

// Product CRUD operations
export const productService = {
  // Create a new product
  async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    if (!isFirebaseConfigured()) {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...productData,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to create product');
      return json.id as string;
    }

    try {
      const docRef = await addDoc(productsCollection, {
        ...productData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating product:', error);
      throw new Error('Failed to create product');
    }
  },

  // Get all products
  async getAllProducts(): Promise<Product[]> {
    if (!isFirebaseConfigured()) {
      try {
        const res = await fetch('/api/products');
        const json = await res.json();
        if (!res.ok) return mockProducts;
        return Array.isArray(json) && json.length > 0 ? (json as Product[]) : mockProducts;
      } catch {
        return mockProducts;
      }
    }

    try {
      const q = query(productsCollection, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const products = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as any)
      } as Product));

      // If no products in Firebase, return mock data
      if (products.length === 0) {
        console.log('🔄 No products in Firebase, using mock data');
        return mockProducts;
      }

      return products;
    } catch (error) {
      console.error('Error fetching products, using mock data:', error);
      return mockProducts;
    }
  },

  // Get products by category
  async getProductsByCategory(category: string): Promise<Product[]> {
    if (!isFirebaseConfigured()) {
      try {
        const res = await fetch(`/api/products?category=${encodeURIComponent(category)}`);
        if (!res.ok) return mockProducts.filter(product => product.category === category);
        const products = await res.json();
        return Array.isArray(products) && products.length > 0 ? products : mockProducts.filter(product => product.category === category);
      } catch {
        return mockProducts.filter(product => product.category === category);
      }
    }

    try {
      const q = query(
        productsCollection, 
        where('category', '==', category),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const products = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as any)
      } as Product));

      if (products.length === 0) {
        return mockProducts.filter(product => product.category === category);
      }

      return products;
    } catch (error) {
      console.error('Error fetching products by category:', error);
      return mockProducts.filter(product => product.category === category);
    }
  },

  // Get a single product by ID
  async getProductById(productId: string): Promise<Product | null> {
    if (!isFirebaseConfigured()) {
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(productId)}`);
        
        if (!res.ok) {
          return mockProducts.find(product => product.id === productId) || null;
        }
        
        const product = await res.json();
        return product;
      } catch (error) {
        console.error('Error in getProductById:', error);
        return mockProducts.find(product => product.id === productId) || null;
      }
    }

    try {
      const docRef = doc(productsCollection, productId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...(docSnap.data() as any)
        } as Product;
      } else {
        // Fallback to mock data
        return mockProducts.find(product => product.id === productId) || null;
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      return mockProducts.find(product => product.id === productId) || null;
    }
  },

  // Update a product
  async updateProduct(productId: string, updates: Partial<Product>): Promise<void> {
    if (!isFirebaseConfigured()) {
      const res = await fetch(`/api/products/${encodeURIComponent(productId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update product');
      return;
    }

    try {
      const docRef = doc(productsCollection, productId);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      console.error('Error updating product:', error);
      throw new Error('Failed to update product');
    }
  },

  // Delete a product
  async deleteProduct(productId: string): Promise<void> {
    if (!isFirebaseConfigured()) {
      const res = await fetch(`/api/products/${encodeURIComponent(productId)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete product');
      return;
    }

    try {
      const docRef = doc(productsCollection, productId);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting product:', error);
      throw new Error('Failed to delete product');
    }
  },

  // Real-time products listener
  subscribeToProducts(callback: (products: Product[]) => void): () => void {
    if (!isFirebaseConfigured()) {
      // For MongoDB, fetch products and set up polling
      const fetchProducts = async () => {
        try {
          const products = await productService.getAllProducts();
          callback(products);
        } catch (error) {
          console.error('Error fetching products from MongoDB:', error);
          callback(mockProducts);
        }
      };
      
      // Initial fetch
      fetchProducts();
      
      // Set up polling every 5 seconds for real-time updates
      const interval = setInterval(fetchProducts, 5000);
      
      return () => clearInterval(interval);
    }

    try {
      const q = query(productsCollection, orderBy('createdAt', 'desc'));
      
      return onSnapshot(q, (querySnapshot: QuerySnapshot<DocumentData>) => {
        const products = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...(doc.data() as any)
        } as Product));

        // If no products, use mock data
        if (products.length === 0) {
          callback(mockProducts);
        } else {
          callback(products);
        }
      }, (error) => {
        console.error('Error in products subscription, using mock data:', error);
        callback(mockProducts);
      });
    } catch (error) {
      console.error('Error setting up products subscription, using mock data:', error);
      setTimeout(() => callback(mockProducts), 100);
      return () => {};
    }
  },
};

// Order CRUD operations
export const orderService = {
  // Create a new order
  async createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    if (!isFirebaseConfigured()) {
      // Persist to server (MongoDB) when Firebase is not configured
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to create order');
      return json.id;
    }

    try {
      const docRef = await addDoc(ordersCollection, {
        ...orderData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating order:', error);
      throw new Error('Failed to create order');
    }
  },

  // Get all orders
  async getAllOrders(): Promise<Order[]> {
    if (!isFirebaseConfigured()) {
      const res = await fetch('/api/orders');
      const json = await res.json();
      if (!res.ok) return [];
      return json as Order[];
    }

    try {
      const q = query(ordersCollection, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as any)
      } as Order));
    } catch (error) {
      console.error('Error fetching orders:', error);
      return [];
    }
  },

  // Get orders by user
  async getOrdersByUser(userId: string): Promise<Order[]> {
    if (!isFirebaseConfigured()) {
      const res = await fetch(`/api/orders/mine?userId=${encodeURIComponent(userId)}`);
      const json = await res.json();
      if (!res.ok) return [];
      return json as Order[];
    }

    try {
      const q = query(
        ordersCollection, 
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as any)
      } as Order));
    } catch (error) {
      console.error('Error fetching user orders:', error);
      return [];
    }
  },

  // Get a single order by ID
  async getOrderById(orderId: string): Promise<Order | null> {
    if (!isFirebaseConfigured()) {
      return null;
    }

    try {
      const docRef = doc(ordersCollection, orderId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...(docSnap.data() as any)
        } as Order;
      } else {
        return null;
      }
    } catch (error) {
      console.error('Error fetching order:', error);
      return null;
    }
  },

  // Update order status
  async updateOrderStatus(orderId: string, status: Order['status'], trackingNumber?: string): Promise<void> {
    if (!isFirebaseConfigured()) {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, trackingNumber }),
      });
      if (!res.ok) throw new Error('Failed to update order status');
      return;
    }

    try {
      const docRef = doc(ordersCollection, orderId);
      const updateData: any = {
        status,
        updatedAt: Timestamp.now(),
      };
      
      if (trackingNumber) {
        updateData.trackingNumber = trackingNumber;
      }
      
      await updateDoc(docRef, updateData);

      // Send email notification about status update
      try {
        const order = await this.getOrderById(orderId);
        if (order) {
          await fetch('/api/email/order-status-update', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              orderId: orderId,
              customerName: order.userName,
              customerEmail: order.userEmail,
              status: status,
              trackingNumber: trackingNumber || null,
            }),
          });
        }
      } catch (emailError) {
        console.error('Failed to send status update email:', emailError);
        // Don't throw error for email failure - order update should still succeed
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      throw new Error('Failed to update order status');
    }
  },

  // Update an order
  async updateOrder(orderId: string, updates: Partial<Order>): Promise<void> {
    if (!isFirebaseConfigured()) {
      // Minimal patch route not implemented for generic updates; fallback to status route if provided
      if (updates.status) {
        await this.updateOrderStatus(orderId, updates.status, updates.trackingNumber);
      }
      return;
    }

    try {
      const docRef = doc(ordersCollection, orderId);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      console.error('Error updating order:', error);
      throw new Error('Failed to update order');
    }
  },

  // Delete an order
  async deleteOrder(orderId: string): Promise<void> {
    if (!isFirebaseConfigured()) {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete order');
      return;
    }

    try {
      const docRef = doc(ordersCollection, orderId);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting order:', error);
      throw new Error('Failed to delete order');
    }
  },

  // Real-time orders listener
  subscribeToOrders(callback: (orders: Order[]) => void): () => void {
    if (!isFirebaseConfigured()) {
      // Poll server periodically when Firebase is not configured
      let cancelled = false;
      const fetchOnce = async () => {
        try {
          const res = await fetch('/api/orders');
          const json = await res.json();
          if (!cancelled) callback(Array.isArray(json) ? (json as Order[]) : []);
        } catch {
          if (!cancelled) callback([]);
        }
      };
      fetchOnce();
      const id = setInterval(fetchOnce, 5000);
      return () => {
        cancelled = true;
        clearInterval(id);
      };
    }

    try {
      const q = query(ordersCollection, orderBy('createdAt', 'desc'));
      
      return onSnapshot(q, (querySnapshot: QuerySnapshot<DocumentData>) => {
        const orders = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...(doc.data() as any)
        } as Order));
        callback(orders);
      }, (error) => {
        console.error('Error in orders subscription:', error);
        callback([]);
      });
    } catch (error) {
      console.error('Error setting up orders subscription:', error);
      setTimeout(() => callback([]), 100);
      return () => {};
    }
  },

  // Real-time user orders listener
  subscribeToUserOrders(userId: string, callback: (orders: Order[]) => void): () => void {
    if (!isFirebaseConfigured()) {
      // Poll server periodically when Firebase is not configured
      let cancelled = false;
      const fetchOnce = async () => {
        try {
          const res = await fetch(`/api/orders/mine?userId=${encodeURIComponent(userId)}`);
          const json = await res.json();
          if (!cancelled) callback(Array.isArray(json) ? (json as Order[]) : []);
        } catch {
          if (!cancelled) callback([]);
        }
      };
      fetchOnce();
      const id = setInterval(fetchOnce, 5000);
      return () => {
        cancelled = true;
        clearInterval(id);
      };
    }

    try {
      const q = query(
        ordersCollection,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );

      return onSnapshot(q, (querySnapshot: QuerySnapshot<DocumentData>) => {
        const orders = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...(doc.data() as any)
        } as Order));
        callback(orders);
      }, (error) => {
        console.error('Error in user orders subscription:', error);
        callback([]);
      });
    } catch (error) {
      console.error('Error setting up user orders subscription:', error);
      setTimeout(() => callback([]), 100);
      return () => {};
    }
  },

  // Admin function to update order status with tracking
  async updateOrderStatusWithTracking(orderId: string, status: Order['status'], trackingNumber?: string, adminNotes?: string): Promise<void> {
    if (!isFirebaseConfigured()) {
      // Update via server (MongoDB)
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, trackingNumber }),
      });
      if (!res.ok) throw new Error('Failed to update order status');

      // Fire status update email
      try {
        // Fetch order details to populate email
        const myOrdersRes = await fetch(`/api/orders`);
        const allOrders = (await myOrdersRes.json()) as any[];
        const order = allOrders.find(o => String(o.id) === String(orderId));
        if (order) {
          await fetch('/api/email/order-status-update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: orderId,
              customerName: order.userName,
              customerEmail: order.userEmail,
              status: status,
              trackingNumber: trackingNumber || null,
            }),
          });
        }
      } catch (emailError) {
        console.warn('Failed to send status update email:', emailError);
      }
      return;
    }

    try {
      const docRef = doc(ordersCollection, orderId);
      const updateData: any = {
        status,
        updatedAt: Timestamp.now(),
      };

      if (trackingNumber) {
        updateData.trackingNumber = trackingNumber;
      }

      if (adminNotes) {
        updateData.adminNotes = adminNotes;
      }

      await updateDoc(docRef, updateData);

      // Send email notification about status update
      try {
        const order = await this.getOrderById(orderId);
        if (order) {
          await fetch('/api/email/order-status-update', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              orderId: orderId,
              customerName: order.userName,
              customerEmail: order.userEmail,
              status: status,
              trackingNumber: trackingNumber || null,
            }),
          });
        }
      } catch (emailError) {
        console.error('Failed to send status update email:', emailError);
        // Don't throw error for email failure - order update should still succeed
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      throw new Error('Failed to update order status');
    }
  },

  // Get order statistics
  async getOrderStatistics(): Promise<{
    total: number;
    pending: number;
    processing: number;
    shipped: number;
    delivered: number;
    cancelled: number;
    totalRevenue: number;
  }> {
    if (!isFirebaseConfigured()) {
      return {
        total: 0,
        pending: 0,
        processing: 0,
        shipped: 0,
        delivered: 0,
        cancelled: 0,
        totalRevenue: 0,
      };
    }

    try {
      const orders = await this.getAllOrders();

      const stats = {
        total: orders.length,
        pending: orders.filter(o => o.status === 'pending').length,
        processing: orders.filter(o => o.status === 'processing').length,
        shipped: orders.filter(o => o.status === 'shipped').length,
        delivered: orders.filter(o => o.status === 'delivered').length,
        cancelled: orders.filter(o => o.status === 'cancelled').length,
        totalRevenue: orders
          .filter(o => o.status !== 'cancelled')
          .reduce((sum, order) => sum + order.total, 0),
      };

      return stats;
    } catch (error) {
      console.error('Error fetching order statistics:', error);
      return {
        total: 0,
        pending: 0,
        processing: 0,
        shipped: 0,
        delivered: 0,
        cancelled: 0,
        totalRevenue: 0,
      };
    }
  },
};

// Helper functions
export const dbHelpers = {
  // Initialize sample products
  async initializeSampleProducts(): Promise<void> {
    if (!isFirebaseConfigured()) {
      console.log('🔄 Firebase not configured - mock products will be used automatically');
      return;
    }

    try {
      // Check if products already exist
      const existingProducts = await productService.getAllProducts();
      if (existingProducts.length > 0) {
        console.log('✅ Products already exist in database (' + existingProducts.length + ' products)');
        return;
      }

      console.log('🔥 No products found, initializing sample products...');

      const sampleProducts: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] = mockProducts.map(product => ({
        name: product.name,
        description: product.description,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.image,
        category: product.category,
        stock: product.stock,
        rating: product.rating,
        reviews: product.reviews,
        isNew: product.isNew,
        isSale: product.isSale,
      }));

      for (const product of sampleProducts) {
        await productService.createProduct(product);
      }

      console.log('✅ Sample products initialized successfully (' + sampleProducts.length + ' products added)');
    } catch (error) {
      console.warn('⚠️ Could not initialize sample products:', error);
      console.log('💡 This is normal if Firestore authentication is not yet enabled.');
      console.log('📖 Mock products will be used instead.');
    }
  },
};

export default { productService, orderService, dbHelpers };
