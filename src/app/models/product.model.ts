export type ProductCategory = 'women' | 'men' | 'bag' | 'shoes' | 'watches';

export type SortOption =
  | 'default'
  | 'popularity'
  | 'rating'
  | 'newness'
  | 'price-asc'
  | 'price-desc';

export type PriceRange = 'all' | '0-50' | '50-100' | '100-150' | '150-200' | '200+';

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
  category: ProductCategory;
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

export interface ProductFilter {
  category: ProductCategory | 'all';
  sort: SortOption;
  priceRange: PriceRange;
  color: string;
  tag: string;
  search: string;
}

export interface HeroSlide {
  image: string;
  subtitle: string;
  title: string;
  buttonText: string;
  buttonLink: string;
  category?: ProductCategory | 'all';
}

export interface BannerItem {
  image: string;
  title: string;
  subtitle: string;
  category: ProductCategory | 'all';
  cta: string;
}

export interface CheckoutInfo {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  paymentMethod: 'card' | 'cod' | 'bank';
  notes: string;
}
