"use client";

import { useEffect, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
} from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import type {
  LandingMaster,
  CategoryDoc,
  CategoryProduct,
  ComboDoc,
  HeroSlide,
  PromoPopupConfig,
} from "@/lib/types/landing";

export interface LandingData {
  heroSlides: HeroSlide[];
  heroEnabled: boolean;
  topSelling: CategoryProduct[];
  categories: CategoryDoc[];
  categoryOrder: string[];
  activeCombo: ComboDoc | null;
  promo: PromoPopupConfig | null;
  productsMap: Record<string, CategoryProduct>;
}

const EMPTY: LandingData = {
  heroSlides: [],
  heroEnabled: false,
  topSelling: [],
  categories: [],
  categoryOrder: [],
  activeCombo: null,
  promo: null,
  productsMap: {},
};

let cached: LandingData | null = null;
let fetchPromise: Promise<LandingData> | null = null;

function normalizeSlide(raw: Record<string, unknown>): HeroSlide | null {
  if (raw.isActive === false) return null;
  const desktopImg = (raw.desktopImg as string) || undefined;
  const mobileImg = (raw.mobileImg as string) || undefined;
  const image =
    (raw.image as string) || desktopImg || mobileImg || "";
  if (!image) return null;
  return {
    image,
    desktopImg,
    mobileImg,
    isActive: raw.isActive !== false,
    btnName: (raw.btnName as string) || undefined,
    btnLink: (raw.btnLink as string) || undefined,
    title: (raw.title as string) || undefined,
    subtitle: (raw.subtitle as string) || undefined,
  };
}

async function fetchLanding(): Promise<LandingData> {
  if (cached) return cached;
  if (fetchPromise) return fetchPromise;

  fetchPromise = (async () => {
    const db = getClientDb();
    const masterRef = doc(db, "landing_page", "master");

    const [mSnap, combosSnap] = await Promise.all([
      getDoc(masterRef),
      getDocs(collection(db, "combos")),
    ]);

    if (!mSnap.exists()) {
      cached = EMPTY;
      return EMPTY;
    }

    const md = mSnap.data() as LandingMaster;
    const cfg = md.config ?? {};

    const rawSlides = (md.hero_slides?.slides ?? []) as unknown as Record<string, unknown>[];
    const heroSlides = rawSlides
      .map((s) => normalizeSlide(s))
      .filter((s): s is HeroSlide => !!s);
    const heroEnabled = cfg.isHeroEnabled !== false && heroSlides.length > 0;

    const visibleCats = (cfg.categories ?? []).filter(
      (c) => c.isVisible !== false
    );
    const catIds = visibleCats.map((c) => c.id);

    const catDocs = await Promise.all(
      catIds.map((id) => getDoc(doc(db, "categories", id)))
    );

    const productsMap: Record<string, CategoryProduct> = {};
    const categories: CategoryDoc[] = [];

    catDocs.forEach((snap) => {
      if (!snap.exists()) return;
      const cd = { id: snap.id, ...snap.data() } as CategoryDoc;
      if (cd.isavailable === false) return;

      const pm: Record<string, CategoryProduct> = {};
      if (cd.products) {
        Object.values(cd.products).forEach((p) => {
          if (p.isavailable === false) return;
          const product: CategoryProduct = { ...p, id: p.id };
          pm[p.id] = product;
          productsMap[p.id] = product;
        });
      }
      categories.push({ ...cd, products: pm });
    });

    const topIds = cfg.bestPickles ?? [];
    const topSelling = topIds
      .map((id) => productsMap[id])
      .filter(Boolean) as CategoryProduct[];

    const activeCombo =
      combosSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }) as ComboDoc)
        .find((c) => c.isActive === true) ?? null;

    const promo =
      md.popup_config?.isEnabled === true ? md.popup_config : null;

    const result: LandingData = {
      heroSlides,
      heroEnabled,
      topSelling,
      categories,
      categoryOrder: catIds,
      activeCombo,
      promo,
      productsMap,
    };
    cached = result;
    return result;
  })();

  try {
    return await fetchPromise;
  } finally {
    fetchPromise = null;
  }
}

export function useLanding() {
  const [data, setData] = useState<LandingData>(cached ?? EMPTY);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cached) {
      setData(cached);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetchLanding()
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("[useLanding]", err);
          setError(err?.message ?? "Failed to load landing data");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    data,
    loading,
    error,
    refresh: () => {
      cached = null;
      return fetchLanding().then(setData);
    },
  };
}
