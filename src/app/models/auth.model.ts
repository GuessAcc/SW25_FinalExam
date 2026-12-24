export type UserRole = 'customer' | 'admin';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
  size: string;
  color: string;
}

export type OrderStatus = 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered';

export interface OrderRecord {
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
  status: OrderStatus;
  createdAt: string;
}
