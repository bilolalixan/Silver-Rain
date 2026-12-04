"use client";

/**
 * Demo shop state kept in the browser (localStorage). It stands in for the
 * server API until the database, sign-in and payments are connected, so the
 * whole flow — cart, checkout, payment page, orders, addresses — can be tried.
 */
import { useSyncExternalStore } from "react";
import { findProduct, DELIVERY_FEE, FREE_FROM } from "./data";

export type CartLine = { slug: string; variantId: string; qty: number };
export type Address = { id: string; line: string; apt: string; entrance: string; isDefault: boolean };
export type PayMethod = "cash" | "payme" | "click" | "uzum";
export type OrderStatus = "new" | "awaiting" | "paid";
export type Order = {
  id: string;
  createdAt: number;
  lines: (CartLine & { price: number })[];
  subtotal: number;
  delivery: number;
  total: number;
  method: "courier" | "pickup";
  branchId?: string;
  address?: string;
  day: "today" | "tomorrow";
  payment: PayMethod;
  status: OrderStatus;
  name: string;
  phone: string;
  comment: string;
};
export type User = { phone: string; name: string };

type State = {
  cart: CartLine[];
  drawer: boolean;
  user: User | null;
  addresses: Address[];
  orders: Order[];
  lastAdded: number; // timestamp, drives the cart badge pulse
};

const KEY = "sr-store-demo";
const EMPTY: State = { cart: [], drawer: false, user: null, addresses: [], orders: [], lastAdded: 0 };

let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...EMPTY, ...JSON.parse(raw), drawer: false };
  } catch {
    /* storage unavailable: start empty */
  }
}

function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  load();
  state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
  try {
    const { drawer: _drawer, ...persist } = state;
    void _drawer;
    localStorage.setItem(KEY, JSON.stringify(persist));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore(): State {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return state;
    },
    () => EMPTY,
  );
}

// ─── Cart ────────────────────────────────────────────────────
export function addToCart(slug: string, variantId: string, qty = 1, open = true) {
  set((s) => {
    const i = s.cart.findIndex((l) => l.slug === slug && l.variantId === variantId);
    const cart = [...s.cart];
    if (i >= 0) cart[i] = { ...cart[i], qty: cart[i].qty + qty };
    else cart.push({ slug, variantId, qty });
    return { cart, drawer: open || s.drawer, lastAdded: Date.now() };
  });
}

export function setQty(slug: string, variantId: string, qty: number) {
  set((s) => ({
    cart: qty <= 0
      ? s.cart.filter((l) => !(l.slug === slug && l.variantId === variantId))
      : s.cart.map((l) => (l.slug === slug && l.variantId === variantId ? { ...l, qty } : l)),
  }));
}

export const openCart = () => set({ drawer: true });
export const closeCart = () => set({ drawer: false });

export function lineInfo(l: CartLine) {
  const p = findProduct(l.slug);
  const variant = p?.variants.find((x) => x.id === l.variantId);
  return p && variant ? { product: p, variant, sum: variant.price * l.qty } : null;
}

export function totals(cart: CartLine[], method: "courier" | "pickup" = "courier") {
  const subtotal = cart.reduce((a, l) => a + (lineInfo(l)?.sum ?? 0), 0);
  const delivery = method === "pickup" || subtotal === 0 || subtotal >= FREE_FROM ? 0 : DELIVERY_FEE;
  const count = cart.reduce((a, l) => a + l.qty, 0);
  return { subtotal, delivery, total: subtotal + delivery, count };
}

// ─── Account ─────────────────────────────────────────────────
export const signIn = (phone: string) => set((s) => ({ user: { phone, name: s.user?.name ?? "" } }));
export const signOut = () => set({ user: null });
export const updateName = (name: string) => set((s) => ({ user: s.user ? { ...s.user, name } : s.user }));

export function addAddress(a: Omit<Address, "id" | "isDefault">) {
  const id = Math.random().toString(36).slice(2, 9);
  set((s) => ({ addresses: [...s.addresses, { ...a, id, isDefault: s.addresses.length === 0 }] }));
  return id;
}
export const removeAddress = (id: string) =>
  set((s) => {
    const rest = s.addresses.filter((a) => a.id !== id);
    if (rest.length && !rest.some((a) => a.isDefault)) rest[0] = { ...rest[0], isDefault: true };
    return { addresses: rest };
  });
export const makeDefault = (id: string) =>
  set((s) => ({ addresses: s.addresses.map((a) => ({ ...a, isDefault: a.id === id })) }));

// ─── Orders ──────────────────────────────────────────────────
export function placeOrder(o: Omit<Order, "id" | "createdAt" | "lines" | "subtotal" | "delivery" | "total" | "status">): Order {
  const t = totals(state.cart, o.method);
  const order: Order = {
    ...o,
    id: String(Math.floor(100000 + Math.random() * 900000)),
    createdAt: Date.now(),
    lines: state.cart.map((l) => ({ ...l, price: lineInfo(l)?.variant.price ?? 0 })),
    subtotal: t.subtotal,
    delivery: t.delivery,
    total: t.total,
    status: o.payment === "cash" ? "new" : "awaiting",
  };
  set((s) => ({ orders: [order, ...s.orders], cart: [] }));
  return order;
}

export const setOrderStatus = (id: string, status: OrderStatus) =>
  set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) }));
