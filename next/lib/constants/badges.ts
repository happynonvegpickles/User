export interface BadgeDef {
  key: string;
  label: string;
  icon: string;
  cls: string;
}

/** Matches original index.html BADGES array */
export const BADGES: BadgeDef[] = [
  { key: "bestseller", label: "Best Seller", icon: "🔥", cls: "badge-bestseller" },
  { key: "recommended", label: "Recommended", icon: "⭐", cls: "badge-recommended" },
  { key: "spicy", label: "Spicy", icon: "🌶️", cls: "badge-spicy" },
  { key: "new", label: "New Arrival", icon: "✨", cls: "badge-new" },
  { key: "trending", label: "Trending", icon: "📈", cls: "badge-trending" },
  { key: "limited", label: "Limited Stock", icon: "⏳", cls: "badge-limited" },
  { key: "mild", label: "Mild & Tangy", icon: "🍋", cls: "badge-mild" },
  { key: "premium", label: "Premium", icon: "💎", cls: "badge-premium" },
  { key: "gift", label: "Gift Pick", icon: "🎁", cls: "badge-gift" },
  { key: "seasonal", label: "Seasonal", icon: "🌿", cls: "badge-seasonal" },
  { key: "homemade", label: "Homemade Style", icon: "🏠", cls: "badge-homemade" },
  { key: "glutenfree", label: "Gluten Free", icon: "🌾", cls: "badge-glutenfree" },
];

export function getBadge(key: string): BadgeDef | undefined {
  return BADGES.find((b) => b.key === key);
}
