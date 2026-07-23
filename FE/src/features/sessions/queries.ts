import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";
import {
  calculatePaymentReconciliation,
  getPaymentProofSummary,
  type PaymentQueryClient,
} from "@/features/payments/queries";

import type {
  ItemStatus,
  OrderItem,
  SessionDetail,
  SessionOrder,
  SessionStatus,
  SessionSummary,
} from "./types";

type SummaryRow = {
  id: string;
  buyer_id: string;
  destination: string;
  description: string | null;
  order_deadline: string;
  estimated_departure_at: string | null;
  status: SessionStatus;
  payment_provider_snapshot: string;
  payment_account_number_snapshot: string;
  profiles: { display_name: string } | null;
};

type ItemTotalInput = {
  status: ItemStatus;
  quantity: number;
  finalUnitPrice: number | null;
};

export function maskAccountNumber(accountNumber: string): string {
  const suffix = accountNumber.slice(-4);
  return `•••• ${suffix}`;
}

export function calculateOrderTotal(items: ItemTotalInput[]): number {
  return items.reduce((total, item) => {
    if (
      item.status !== "PURCHASED" &&
      item.status !== "DELIVERED"
    ) {
      return total;
    }

    return total + item.quantity * (item.finalUnitPrice ?? 0);
  }, 0);
}

export function isActiveSession(
  session: Pick<SessionSummary, "status" | "orderDeadline">,
  now = new Date(),
): boolean {
  return (
    session.status === "OPEN" &&
    new Date(session.orderDeadline).getTime() > now.getTime()
  );
}

export function mapSessionSummary(
  row: SummaryRow,
  currentUserId: string,
): SessionSummary {
  return {
    id: row.id,
    destination: row.destination,
    description: row.description,
    buyerName: row.profiles?.display_name ?? "Pembeli",
    buyerId: row.buyer_id,
    orderDeadline: row.order_deadline,
    estimatedDepartureAt: row.estimated_departure_at,
    status: row.status,
    isOwned: row.buyer_id === currentUserId,
    maskedAccount: `${row.payment_provider_snapshot} ${maskAccountNumber(
      row.payment_account_number_snapshot,
    )}`,
  };
}

export type SessionListResult =
  | { ok: true; sessions: SessionSummary[] }
  | { ok: false; reason: "query" };

export async function getActiveSessions(
  client: SupabaseClient<Database>,
  currentUserId: string,
  now = new Date(),
): Promise<SessionListResult> {
  const { data, error } = await client
    .from("titip_sessions")
    .select(
      "id, buyer_id, destination, description, order_deadline, estimated_departure_at, status, payment_provider_snapshot, payment_account_number_snapshot, profiles!titip_sessions_buyer_id_fkey(display_name)",
    )
    .eq("status", "OPEN")
    .gt("order_deadline", now.toISOString())
    .order("order_deadline", { ascending: true });

  if (error) {
    return { ok: false, reason: "query" };
  }

  return {
    ok: true,
    sessions: (data ?? []).map((row) =>
      mapSessionSummary(row as SummaryRow, currentUserId),
    ),
  };
}

type OrderRow = {
  id: string;
  requester_id: string;
  status: SessionOrder["status"];
  payment_status: SessionOrder["paymentStatus"];
  payment_rejection_reason: string | null;
  payment_confirmed_at: string | null;
  profiles: { display_name: string } | null;
  order_items: Array<{
    id: string;
    name: string;
    quantity: number;
    notes: string | null;
    estimated_unit_price: number | null;
    final_unit_price: number | null;
    status: ItemStatus;
  }>;
};

function mapOrder(row: OrderRow): SessionOrder {
  const items: OrderItem[] = row.order_items.map((item) => ({
    id: item.id,
    name: item.name,
    quantity: item.quantity,
    notes: item.notes,
    estimatedUnitPrice: item.estimated_unit_price,
    finalUnitPrice: item.final_unit_price,
    status: item.status,
    lineTotal:
      item.status === "PURCHASED" || item.status === "DELIVERED"
        ? item.quantity * (item.final_unit_price ?? 0)
        : 0,
  }));

  return {
    id: row.id,
    requesterId: row.requester_id,
    requesterName: row.profiles?.display_name ?? "Pemesan",
    status: row.status,
    paymentStatus: row.payment_status,
    paymentRejectionReason: row.payment_rejection_reason,
    paymentConfirmedAt: row.payment_confirmed_at,
    proof: null,
    items,
    total: calculateOrderTotal(items),
  };
}

export type SessionDetailResult =
  | { ok: true; session: SessionDetail }
  | { ok: false; reason: "missing" | "query" };

export async function getSessionDetail(
  client: SupabaseClient<Database>,
  currentUserId: string,
  sessionId: string,
): Promise<SessionDetailResult> {
  const sessionResponse = await client
    .from("titip_sessions")
    .select(
      "id, buyer_id, destination, description, order_deadline, estimated_departure_at, status, payment_provider_snapshot, payment_account_number_snapshot, payment_account_holder_snapshot, profiles!titip_sessions_buyer_id_fkey(display_name)",
    )
    .eq("id", sessionId)
    .maybeSingle();

  if (sessionResponse.error) {
    return { ok: false, reason: "query" };
  }
  if (!sessionResponse.data) {
    return { ok: false, reason: "missing" };
  }

  const ordersResponse = await client
    .from("orders")
    .select(
      "id, requester_id, status, payment_status, payment_rejection_reason, payment_confirmed_at, profiles!orders_requester_id_fkey(display_name), order_items(id, name, quantity, notes, estimated_unit_price, final_unit_price, status)",
    )
    .eq("session_id", sessionId)
    .order("created_at", { ascending: true });

  if (ordersResponse.error) {
    return { ok: false, reason: "query" };
  }

  const summary = mapSessionSummary(
    sessionResponse.data as SummaryRow,
    currentUserId,
  );
  const mappedOrders = (ordersResponse.data ?? []).map((row) =>
    mapOrder(row as OrderRow),
  );
  const orders = await Promise.all(
    mappedOrders.map(async (order) => {
      const proofResult = await getPaymentProofSummary(
        client as unknown as PaymentQueryClient,
        order.id,
      );

      if (!proofResult.ok) {
        return null;
      }

      return { ...order, proof: proofResult.proof };
    }),
  );

  if (orders.some((order) => order === null)) {
    return { ok: false, reason: "query" };
  }

  const authorizedOrders = orders.filter(
    (order): order is SessionOrder => order !== null,
  );

  return {
    ok: true,
    session: {
      ...summary,
      paymentProvider: sessionResponse.data.payment_provider_snapshot,
      paymentAccountNumber:
        sessionResponse.data.payment_account_number_snapshot,
      paymentAccountHolder:
        sessionResponse.data.payment_account_holder_snapshot,
      orders: authorizedOrders,
      currentUserOrder:
        authorizedOrders.find(
          (order) => order.requesterId === currentUserId,
        ) ?? null,
      grandTotal: authorizedOrders.reduce(
        (total, order) => total + order.total,
        0,
      ),
      reconciliation: calculatePaymentReconciliation(authorizedOrders),
    },
  };
}
