/** Types for landing_page/master and related category / combo data */

export interface HeroSlide {
  /** Normalized image URL used by HeroSlider (desktop preferred) */
  image: string;
  /** Original desktop banner URL from Firestore */
  desktopImg?: string;
  /** Original mobile banner URL from Firestore */
  mobileImg?: string;
  /** Whether the slide is active (default true) */
  isActive?: boolean;
  btnName?: string;
  btnLink?: string;
  title?: string;
  subtitle?: string;
}

export interface HeroSlidesConfig {
  slides: HeroSlide[];
}

export interface LandingCategoryConfig {
  id: string;
  isVisible?: boolean;
  sortOrder?: number;
}

export interface LandingConfig {
  isHeroEnabled?: boolean;
  categories?: LandingCategoryConfig[];
  bestPickles?: string[]; // product ids for Top Selling
}

export interface PromoPopupConfig {
  isEnabled?: boolean;
  frequency?: "session" | "daily" | "always";
  delay?: number;
  image?: string;
  title?: string;
  message?: string;
  btnText?: string;
  btnLink?: string;
}

export interface LandingMaster {
  config?: LandingConfig;
  hero_slides?: HeroSlidesConfig;
  popup_config?: PromoPopupConfig;
  [key: string]: unknown;
}

export interface ProductVariant {
  weight?: string;
  price?: number;
  mrp?: number;
  [key: string]: unknown;
}

/** Product as stored under categories/{id}.products map */
export interface CategoryProduct {
  id: string;
  name: string;
  image?: string;
  badges?: string[];
  minPrice?: number;
  maxPrice?: number;
  sortOrder?: number;
  isavailable?: boolean;
  variants?: ProductVariant[];
  [key: string]: unknown;
}

export interface CategoryDoc {
  id: string;
  name: string;
  image?: string;
  isavailable?: boolean;
  products?: Record<string, CategoryProduct>;
  [key: string]: unknown;
}

export interface ComboItem {
  id: string;
  name: string;
  image?: string;
  price?: number;
  [key: string]: unknown;
}

export interface ComboDoc {
  id: string;
  name?: string;
  isActive?: boolean;
  items?: ComboItem[];
  maxItems?: number;
  price?: number;
  [key: string]: unknown;
}
