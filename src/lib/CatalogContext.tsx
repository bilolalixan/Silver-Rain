"use client";

import { createContext, useContext } from "react";
import {
  STATIC_SERVICES, STATIC_PACKAGES, STATIC_REVIEWS,
  type ServiceItem, type PackageItem, type ReviewItem,
} from "@/lib/catalogMap";

type Catalog = { services: ServiceItem[]; packages: PackageItem[]; reviews: ReviewItem[] };

// Pages outside the site layout (e.g. not-found) get the static data.
const CatalogContext = createContext<Catalog>({
  services: STATIC_SERVICES,
  packages: STATIC_PACKAGES,
  reviews: STATIC_REVIEWS,
});

export function CatalogProvider({ value, children }: { value: Catalog; children: React.ReactNode }) {
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useServices = () => useContext(CatalogContext).services;
export const usePackages = () => useContext(CatalogContext).packages;
export const useReviews = () => useContext(CatalogContext).reviews;
