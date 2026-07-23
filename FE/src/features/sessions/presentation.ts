import type {
  ItemStatus,
  OrderStatus,
  SessionStatus,
} from "./types";

export const sessionStatusLabel: Record<SessionStatus, string> = {
  OPEN: "Terbuka",
  CLOSED: "Ditutup",
  SHOPPING: "Sedang belanja",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

export const orderStatusLabel: Record<OrderStatus, string> = {
  REQUESTED: "Dipesan",
  PARTIALLY_PURCHASED: "Dibeli sebagian",
  PURCHASED: "Dibeli",
  UNAVAILABLE: "Tidak tersedia",
  DELIVERED: "Diserahkan",
  CANCELLED: "Dibatalkan",
};

export const itemStatusLabel: Record<ItemStatus, string> = {
  REQUESTED: "Dipesan",
  PURCHASED: "Dibeli",
  UNAVAILABLE: "Tidak tersedia",
  DELIVERED: "Diserahkan",
  CANCELLED: "Dibatalkan",
};

export const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

export const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
