export interface Product {
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  description?: string;
  images: string[];
  category: string;
  badges?: string[];
  stock?: number;
  unit?: string;
  [key: string]: unknown;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  /** Variant weight e.g. "250g" */
  weight?: string;
  /** productId_weight for matching cart lines */
  uniqueId?: string;
  note?: string;
  /** Set on combo lines: the pickles packed inside this one combo */
  comboItems?: { id: string; name: string }[];
}

/** Full product document from Firestore `products/{id}` */
export interface ProductDoc {
  id: string;
  name: string;
  longName?: string;
  image?: string;
  additionalImages?: string[];
  description?: string;
  badges?: string[];
  categoryId?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  isavailable?: boolean;
  variants?: Array<{
    weight?: string;
    price?: number;
    mrp?: number;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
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
