export interface ProductReview {
  id: string;
  author: string;
  email: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  category: 'women' | 'men' | 'bag' | 'shoes' | 'watches';
  image: string;
  gallery: string[];
  description: string;
  shortDescription: string;
  colors: string[];
  sizes: string[];
  tags: string[];
  sku: string;
  weight: string;
  dimensions: string;
  materials: string;
  rating: number;
  popularity: number;
  isNew?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  isSale?: boolean;
}

export interface BlogComment {
  id: string;
  author: string;
  email: string;
  website?: string;
  content: string;
  date: string;
}

export interface BlogPost {
  id: number;
  title: string;
  image: string;
  day: string;
  monthYear: string;
  archiveKey: string;
  author: string;
  categories: string[];
  tags: string[];
  excerpt: string;
  paragraphs: string[];
  initialComments: BlogComment[];
}

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
  size: string;
  color: string;
}

export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Order {
  orderNumber: string;
  userId?: string;
  customerEmail?: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  paymentMethod: 'card' | 'cod' | 'bank';
  notes: string;
  shippingMethod: 'standard' | 'express';
  couponCode: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  status: 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered';
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  email: string;
  subscribedAt: string;
}

export interface CartItem {
  id: string;
  productId: number;
  name: string;
  price: number;
  image: string;
  qty: number;
  size: string;
  color: string;
}

export interface DatabaseSchema {
  users: User[];
  products: Product[];
  reviews: Record<number, ProductReview[]>;
  blogPosts: BlogPost[];
  blogComments: Record<number, BlogComment[]>;
  cartSessions: Record<string, CartItem[]>;
  wishlistSessions: Record<string, number[]>;
  /** Legacy global values retained for loading older database files. */
  cart: CartItem[];
  wishlist: number[];
  orders: Order[];
  contactMessages: ContactMessage[];
  newsletter: NewsletterSubscriber[];
}
