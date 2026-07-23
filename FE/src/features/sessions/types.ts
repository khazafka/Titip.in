import type { Database } from "@/lib/supabase/database.types";
import type {
  PaymentProofSummary,
  PaymentReconciliation,
} from "@/features/payments/types";

export type SessionStatus =
  Database["public"]["Enums"]["session_status"];
export type OrderStatus = Database["public"]["Enums"]["order_status"];
export type ItemStatus = Database["public"]["Enums"]["item_status"];

export type SessionSummary = {
  id: string;
  destination: string;
  description: string | null;
  buyerName: string;
  buyerId: string;
  orderDeadline: string;
  estimatedDepartureAt: string | null;
  status: SessionStatus;
  isOwned: boolean;
  maskedAccount: string;
};

export type OrderItem = {
  id: string;
  name: string;
  quantity: number;
  notes: string | null;
  estimatedUnitPrice: number | null;
  finalUnitPrice: number | null;
  status: ItemStatus;
  lineTotal: number;
};

export type SessionOrder = {
  id: string;
  requesterId: string;
  requesterName: string;
  status: OrderStatus;
  paymentStatus: Database["public"]["Enums"]["payment_status"];
  paymentRejectionReason: string | null;
  paymentConfirmedAt: string | null;
  proof: PaymentProofSummary | null;
  items: OrderItem[];
  total: number;
};

export type SessionDetail = SessionSummary & {
  paymentProvider: string;
  paymentAccountNumber: string;
  paymentAccountHolder: string;
  orders: SessionOrder[];
  currentUserOrder: SessionOrder | null;
  grandTotal: number;
  reconciliation: PaymentReconciliation;
};
