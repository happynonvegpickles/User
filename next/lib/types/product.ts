export interface Product {
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  description?: string;
  images: string[];
  category: string;
  badges?: string[]; // 'bestseller' | 'spicy' | 'new' | 'recommended' | 'trending' | 'limited' | 'mild' | 'premium'
  stock?: number;
  unit?: string; // e.g. "250g", "500g"
  // Additional fields discovered from Firestore
  [key: string]: unknown;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  note?: string;
}

export interface BadgeConfig {
  key: string;
  label: string;
  icon: string;
  cls: string;
}

export interface Category {
  id: string;
  name: string;
  image?: string;
  slug?: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}
