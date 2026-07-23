import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { calculatePaymentReconciliation } from "@/features/payments/queries";
import type { Database } from "@/lib/supabase/database.types";

const runIntegration = process.env.RUN_SUPABASE_INTEGRATION === "1";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
let clientSequence = 0;

function localClient(key = supabaseAnonKey) {
  if (!supabaseUrl || !key) {
    throw new Error(
      "Local Supabase URL and requested API key are required for integration tests.",
    );
  }

  return createClient<Database>(supabaseUrl, key, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
      storageKey: `titiptin-integration-${clientSequence++}`,
    },
  });
}

describe.skipIf(!runIntegration)("local Supabase auth and RLS", () => {
  it(
    "creates safe profiles and enforces anonymous, owner, cross-user, and deferred-mutation boundaries",
    async () => {
      const anonymous = localClient();
      const anonymousRead = await anonymous.from("profiles").select("id");

      expect(anonymousRead.data).toBeNull();
      expect(anonymousRead.error).not.toBeNull();

      const unique = Date.now().toString(36);
      const firstEmail = `phase2-${unique}-owner@example.com`;
      const secondEmail = `phase2-${unique}-peer@example.com`;
      const password = `Local-P0-${unique}-safe`;
      const first = localClient();
      const second = localClient();
      const outsider = localClient();
      const admin = localClient(supabaseServiceRoleKey);

      const firstSignup = await first.auth.signUp({
        email: firstEmail,
        password,
        options: { data: { display_name: "  Pemilik Aman  " } },
      });

      expect(firstSignup.error).toBeNull();
      expect(firstSignup.data.session).not.toBeNull();
      expect(firstSignup.data.user).not.toBeNull();

      const firstUserId = firstSignup.data.user?.id;
      expect(firstUserId).toBeTruthy();

      const firstProfile = await first
        .from("profiles")
        .select("id, display_name")
        .eq("id", firstUserId!)
        .single();

      expect(firstProfile.error).toBeNull();
      expect(firstProfile.data).toEqual({
        id: firstUserId,
        display_name: "Pemilik Aman",
      });

      const secondSignup = await second.auth.signUp({
        email: secondEmail,
        password,
        options: { data: { display_name: "x".repeat(101) } },
      });

      expect(secondSignup.error).toBeNull();
      expect(secondSignup.data.session).not.toBeNull();
      expect(secondSignup.data.user).not.toBeNull();

      const secondUserId = secondSignup.data.user?.id;
      const secondProfile = await second
        .from("profiles")
        .select("display_name")
        .eq("id", secondUserId!)
        .single();

      expect(secondProfile.error).toBeNull();
      expect(secondProfile.data?.display_name).toBe(
        secondEmail.split("@")[0],
      );

      const outsiderSignup = await outsider.auth.signUp({
        email: `phase2-${unique}-outsider@example.com`,
        password,
        options: { data: { display_name: "Pengguna Luar" } },
      });

      expect(outsiderSignup.error).toBeNull();
      expect(outsiderSignup.data.user).not.toBeNull();

      const crossUserRead = await first
        .from("profiles")
        .select("id")
        .eq("id", secondUserId!);

      expect(crossUserRead.error).toBeNull();
      expect(crossUserRead.data).toEqual([]);

      const crossUserUpdate = await first
        .from("profiles")
        .update({ display_name: "Tidak Boleh" })
        .eq("id", secondUserId!)
        .select("id");

      expect(crossUserUpdate.error).toBeNull();
      expect(crossUserUpdate.data).toEqual([]);

      const ownUpdate = await first
        .from("profiles")
        .update({ display_name: "Pemilik Diperbarui" })
        .eq("id", firstUserId!)
        .select("display_name")
        .single();

      expect(ownUpdate.error).toBeNull();
      expect(ownUpdate.data?.display_name).toBe("Pemilik Diperbarui");

      const ownAccount = await first
        .from("payment_accounts")
        .insert({
          user_id: firstUserId!,
          provider: "Bank Uji",
          account_number: "1234567890",
          account_holder_name: "Pemilik Diperbarui",
          is_default: true,
        })
        .select("id")
        .single();

      expect(ownAccount.error).toBeNull();
      expect(ownAccount.data?.id).toBeTruthy();

      const peerAccountRead = await second
        .from("payment_accounts")
        .select("id")
        .eq("user_id", firstUserId!);

      expect(peerAccountRead.error).toBeNull();
      expect(peerAccountRead.data).toEqual([]);

      const crossUserAccountInsert = await second
        .from("payment_accounts")
        .insert({
          user_id: firstUserId!,
          provider: "Bank Terlarang",
          account_number: "000",
          account_holder_name: "Peer",
        });

      expect(crossUserAccountInsert.data).toBeNull();
      expect(crossUserAccountInsert.error).not.toBeNull();

      const prematureSessionInsert = await first
        .from("titip_sessions")
        .insert({
          buyer_id: firstUserId!,
          destination: "Belum diizinkan",
          order_deadline: new Date(Date.now() + 3_600_000).toISOString(),
          payment_provider_snapshot: "Bank Uji",
          payment_account_number_snapshot: "1234567890",
          payment_account_holder_snapshot: "Pemilik Diperbarui",
        });

      expect(prematureSessionInsert.data).toBeNull();
      expect(prematureSessionInsert.error).not.toBeNull();

      const seededSession = await admin
        .from("titip_sessions")
        .insert({
          buyer_id: firstUserId!,
          destination: "Warung Kebijakan",
          order_deadline: new Date(Date.now() + 3_600_000).toISOString(),
          payment_provider_snapshot: "Bank Uji",
          payment_account_number_snapshot: "1234567890",
          payment_account_holder_snapshot: "Pemilik Diperbarui",
        })
        .select("id")
        .single();

      expect(seededSession.error).toBeNull();

      const seededOrder = await admin
        .from("orders")
        .insert({
          session_id: seededSession.data!.id,
          requester_id: secondUserId!,
        })
        .select("id")
        .single();

      expect(seededOrder.error).toBeNull();

      const seededItem = await admin
        .from("order_items")
        .insert({
          order_id: seededOrder.data!.id,
          name: "Item kebijakan",
          quantity: 1,
        })
        .select("id")
        .single();

      expect(seededItem.error).toBeNull();

      const requesterItems = await second
        .from("order_items")
        .select("id")
        .eq("id", seededItem.data!.id);
      const buyerItems = await first
        .from("order_items")
        .select("id")
        .eq("id", seededItem.data!.id);
      const outsiderItems = await outsider
        .from("order_items")
        .select("id")
        .eq("id", seededItem.data!.id);

      expect(requesterItems.error).toBeNull();
      expect(requesterItems.data).toEqual([{ id: seededItem.data!.id }]);
      expect(buyerItems.error).toBeNull();
      expect(buyerItems.data).toEqual([{ id: seededItem.data!.id }]);
      expect(outsiderItems.error).toBeNull();
      expect(outsiderItems.data).toEqual([]);

      const signOut = await first.auth.signOut();
      const signedOutSession = await first.auth.getSession();

      expect(signOut.error).toBeNull();
      expect(signedOutSession.data.session).toBeNull();
    },
    30_000,
  );

  it(
    "enforces the complete Phase 3 session, order, buyer, deadline, and participant workflow",
    async () => {
      const unique = `${Date.now().toString(36)}-phase3`;
      const password = `Local-P3-${unique}-safe`;
      const buyer = localClient();
      const requester = localClient();
      const outsider = localClient();
      const admin = localClient(supabaseServiceRoleKey);

      const buyerSignup = await buyer.auth.signUp({
        email: `buyer-${unique}@example.com`,
        password,
        options: { data: { display_name: "Buyer Phase Tiga" } },
      });
      const requesterSignup = await requester.auth.signUp({
        email: `requester-${unique}@example.com`,
        password,
        options: { data: { display_name: "Requester Phase Tiga" } },
      });
      const outsiderSignup = await outsider.auth.signUp({
        email: `outsider-${unique}@example.com`,
        password,
        options: { data: { display_name: "Outsider Phase Tiga" } },
      });

      expect(buyerSignup.error).toBeNull();
      expect(requesterSignup.error).toBeNull();
      expect(outsiderSignup.error).toBeNull();

      const buyerId = buyerSignup.data.user!.id;
      const requesterId = requesterSignup.data.user!.id;
      const futureDeadline = new Date(Date.now() + 3_600_000).toISOString();

      const created = await buyer.rpc("create_titip_session", {
        p_destination: "  Kantin Selatan  ",
        p_description: "  Makan siang tim  ",
        p_order_deadline: futureDeadline,
        p_estimated_departure_at: null,
        p_payment_account_id: null,
        p_payment_provider: "BCA",
        p_payment_account_number: "1234567890",
        p_payment_account_holder: "Buyer Phase Tiga",
      });

      expect(created.error).toBeNull();
      expect(created.data).toEqual(expect.any(String));
      const sessionId = created.data!;

      const snapshot = await buyer
        .from("titip_sessions")
        .select(
          "buyer_id, destination, description, status, payment_provider_snapshot, payment_account_number_snapshot",
        )
        .eq("id", sessionId)
        .single();

      expect(snapshot.error).toBeNull();
      expect(snapshot.data).toEqual({
        buyer_id: buyerId,
        destination: "Kantin Selatan",
        description: "Makan siang tim",
        status: "OPEN",
        payment_provider_snapshot: "BCA",
        payment_account_number_snapshot: "1234567890",
      });

      for (const client of [requester, outsider]) {
        const activeRead = await client
          .from("titip_sessions")
          .select("id")
          .eq("id", sessionId);
        expect(activeRead.error).toBeNull();
        expect(activeRead.data).toEqual([{ id: sessionId }]);
      }

      const visibleBuyerProfile = await requester
        .from("profiles")
        .select("display_name")
        .eq("id", buyerId)
        .single();
      expect(visibleBuyerProfile.error).toBeNull();
      expect(visibleBuyerProfile.data?.display_name).toBe("Buyer Phase Tiga");

      const directSessionUpdate = await buyer
        .from("titip_sessions")
        .update({ destination: "Tidak boleh langsung" })
        .eq("id", sessionId);
      expect(directSessionUpdate.error).not.toBeNull();

      const firstOrder = await requester.rpc("upsert_titip_order", {
        p_session_id: sessionId,
        p_items: [
          {
            name: "Nasi ayam",
            quantity: 2,
            notes: "Tidak pedas",
            estimatedUnitPrice: 15000,
          },
          {
            name: "Es teh",
            quantity: 1,
            notes: null,
            estimatedUnitPrice: null,
          },
        ],
      });
      expect(firstOrder.error).toBeNull();
      expect(firstOrder.data).toEqual(expect.any(String));
      const orderId = firstOrder.data!;

      const editedOrder = await requester.rpc("upsert_titip_order", {
        p_session_id: sessionId,
        p_items: [
          {
            name: "Nasi ayam",
            quantity: 1,
            notes: "Sambal terpisah",
            estimatedUnitPrice: 15000,
          },
          {
            name: "Jus alpukat",
            quantity: 2,
            notes: "",
            estimatedUnitPrice: 12000,
          },
        ],
      });
      expect(editedOrder.error).toBeNull();
      expect(editedOrder.data).toBe(orderId);

      const editedItems = await requester
        .from("order_items")
        .select("id, name, quantity, notes, status")
        .eq("order_id", orderId)
        .order("name");
      expect(editedItems.error).toBeNull();
      expect(editedItems.data).toHaveLength(2);
      expect(editedItems.data?.map(({ name, quantity, notes }) => ({
        name,
        quantity,
        notes,
      }))).toEqual([
        { name: "Jus alpukat", quantity: 2, notes: null },
        { name: "Nasi ayam", quantity: 1, notes: "Sambal terpisah" },
      ]);

      const outsiderCancel = await outsider.rpc("cancel_titip_order", {
        p_order_id: orderId,
      });
      expect(outsiderCancel.error?.message).toContain("FORBIDDEN");

      const outsiderClose = await outsider.rpc("transition_titip_session", {
        p_session_id: sessionId,
        p_target_status: "CLOSED",
      });
      expect(outsiderClose.error?.message).toContain("FORBIDDEN");

      const close = await buyer.rpc("transition_titip_session", {
        p_session_id: sessionId,
        p_target_status: "CLOSED",
      });
      expect(close.error).toBeNull();

      const lockedEdit = await requester.rpc("upsert_titip_order", {
        p_session_id: sessionId,
        p_items: [{ name: "Terlambat", quantity: 1 }],
      });
      expect(lockedEdit.error?.message).toContain("SESSION_NOT_OPEN");

      const startShopping = await buyer.rpc("transition_titip_session", {
        p_session_id: sessionId,
        p_target_status: "SHOPPING",
      });
      expect(startShopping.error).toBeNull();

      const itemRows = editedItems.data!;
      const juice = itemRows.find((item) => item.name === "Jus alpukat")!;
      const rice = itemRows.find((item) => item.name === "Nasi ayam")!;

      const requesterItemMutation = await requester.rpc("update_titip_item", {
        p_item_id: rice.id,
        p_target_status: "PURCHASED",
        p_final_unit_price: 18000,
      });
      expect(requesterItemMutation.error?.message).toContain("FORBIDDEN");

      const purchased = await buyer.rpc("update_titip_item", {
        p_item_id: rice.id,
        p_target_status: "PURCHASED",
        p_final_unit_price: 18000,
      });
      const unavailable = await buyer.rpc("update_titip_item", {
        p_item_id: juice.id,
        p_target_status: "UNAVAILABLE",
        p_final_unit_price: null,
      });
      expect(purchased.error).toBeNull();
      expect(unavailable.error).toBeNull();

      const partialOrder = await buyer
        .from("orders")
        .select("status")
        .eq("id", orderId)
        .single();
      expect(partialOrder.data?.status).toBe("PARTIALLY_PURCHASED");

      const delivered = await buyer.rpc("update_titip_item", {
        p_item_id: rice.id,
        p_target_status: "DELIVERED",
        p_final_unit_price: 18000,
      });
      expect(delivered.error).toBeNull();

      const deliveredRows = await requester
        .from("order_items")
        .select("quantity, final_unit_price, status")
        .eq("order_id", orderId);
      expect(deliveredRows.error).toBeNull();
      expect(
        deliveredRows.data!.reduce(
          (total, item) =>
            item.status === "PURCHASED" || item.status === "DELIVERED"
              ? total + item.quantity * (item.final_unit_price ?? 0)
              : total,
          0,
        ),
      ).toBe(18000);

      const complete = await buyer.rpc("transition_titip_session", {
        p_session_id: sessionId,
        p_target_status: "COMPLETED",
      });
      expect(complete.error).toBeNull();

      const participantHistoryRead = await requester
        .from("titip_sessions")
        .select("id, status")
        .eq("id", sessionId);
      const outsiderHistoryRead = await outsider
        .from("titip_sessions")
        .select("id")
        .eq("id", sessionId);
      expect(participantHistoryRead.data).toEqual([
        { id: sessionId, status: "COMPLETED" },
      ]);
      expect(outsiderHistoryRead.data).toEqual([]);

      const expiredSession = await admin
        .from("titip_sessions")
        .insert({
          buyer_id: buyerId,
          destination: "Sesi kedaluwarsa",
          order_deadline: new Date(Date.now() - 60_000).toISOString(),
          payment_provider_snapshot: "BCA",
          payment_account_number_snapshot: "1234567890",
          payment_account_holder_snapshot: "Buyer Phase Tiga",
        })
        .select("id")
        .single();
      expect(expiredSession.error).toBeNull();

      const lateOrder = await requester.rpc("upsert_titip_order", {
        p_session_id: expiredSession.data!.id,
        p_items: [{ name: "Pesanan telat", quantity: 1 }],
      });
      expect(lateOrder.error?.message).toContain("DEADLINE_PASSED");

      const cancelSession = await buyer.rpc("create_titip_session", {
        p_destination: "Warung pembatalan",
        p_description: null,
        p_order_deadline: futureDeadline,
        p_estimated_departure_at: null,
        p_payment_account_id: null,
        p_payment_provider: "BCA",
        p_payment_account_number: "1234567890",
        p_payment_account_holder: "Buyer Phase Tiga",
      });
      const cancellableOrder = await requester.rpc("upsert_titip_order", {
        p_session_id: cancelSession.data!,
        p_items: [{ name: "Batal dipesan", quantity: 1 }],
      });
      const cancelOwnOrder = await requester.rpc("cancel_titip_order", {
        p_order_id: cancellableOrder.data!,
      });
      expect(cancelOwnOrder.error).toBeNull();

      const cancelledState = await requester
        .from("orders")
        .select("status, order_items(status)")
        .eq("id", cancellableOrder.data!)
        .single();
      expect(cancelledState.data?.status).toBe("CANCELLED");
      expect(cancelledState.data?.order_items).toEqual([
        { status: "CANCELLED" },
      ]);

      expect(requesterId).toBeTruthy();
    },
    30_000,
  );

  it(
    "enforces private proof upload, buyer review, replacement, signed access, and reconciliation",
    async () => {
      const unique = `${Date.now().toString(36)}-phase4`;
      const password = `Local-P4-${unique}-safe`;
      const buyer = localClient();
      const requester = localClient();
      const otherRequester = localClient();
      const otherBuyer = localClient();
      const admin = localClient(supabaseServiceRoleKey);

      const signups = await Promise.all([
        buyer.auth.signUp({
          email: `buyer-${unique}@example.com`,
          password,
          options: { data: { display_name: "Buyer Phase Empat" } },
        }),
        requester.auth.signUp({
          email: `requester-${unique}@example.com`,
          password,
          options: { data: { display_name: "Requester Phase Empat" } },
        }),
        otherRequester.auth.signUp({
          email: `other-requester-${unique}@example.com`,
          password,
          options: { data: { display_name: "Requester Lain" } },
        }),
        otherBuyer.auth.signUp({
          email: `other-buyer-${unique}@example.com`,
          password,
          options: { data: { display_name: "Buyer Lain" } },
        }),
      ]);
      for (const signup of signups) {
        expect(signup.error).toBeNull();
      }

      const session = await buyer.rpc("create_titip_session", {
        p_destination: "Kantin Pembayaran",
        p_description: "Uji bukti privat",
        p_order_deadline: new Date(Date.now() + 3_600_000).toISOString(),
        p_estimated_departure_at: null,
        p_payment_account_id: null,
        p_payment_provider: "BCA",
        p_payment_account_number: "1234567890",
        p_payment_account_holder: "Buyer Phase Empat",
      });
      expect(session.error).toBeNull();

      const requesterOrder = await requester.rpc("upsert_titip_order", {
        p_session_id: session.data!,
        p_items: [{ name: "Nasi pembayaran", quantity: 1 }],
      });
      const otherOrder = await otherRequester.rpc("upsert_titip_order", {
        p_session_id: session.data!,
        p_items: [{ name: "Minum pembayaran", quantity: 1 }],
      });
      expect(requesterOrder.error).toBeNull();
      expect(otherOrder.error).toBeNull();

      await buyer.rpc("transition_titip_session", {
        p_session_id: session.data!,
        p_target_status: "CLOSED",
      });
      await buyer.rpc("transition_titip_session", {
        p_session_id: session.data!,
        p_target_status: "SHOPPING",
      });

      const sessionItems = await buyer
        .from("order_items")
        .select("id, order_id")
        .in("order_id", [requesterOrder.data!, otherOrder.data!]);
      expect(sessionItems.error).toBeNull();
      const requesterItemId = sessionItems.data?.find(
        (item) => item.order_id === requesterOrder.data,
      )?.id;
      expect(requesterItemId).toBeTruthy();

      for (const item of sessionItems.data ?? []) {
        const price = item.order_id === requesterOrder.data ? 25_000 : 15_000;
        const purchased = await buyer.rpc("update_titip_item", {
          p_item_id: item.id,
          p_target_status: "PURCHASED",
          p_final_unit_price: price,
        });
        const delivered = await buyer.rpc("update_titip_item", {
          p_item_id: item.id,
          p_target_status: "DELIVERED",
          p_final_unit_price: price,
        });
        expect(purchased.error).toBeNull();
        expect(delivered.error).toBeNull();
      }

      const invalidMime = await requester.rpc("prepare_payment_proof", {
        p_mime_type: "application/pdf",
        p_order_id: requesterOrder.data!,
        p_size_bytes: 4,
      });
      const oversized = await requester.rpc("prepare_payment_proof", {
        p_mime_type: "image/jpeg",
        p_order_id: requesterOrder.data!,
        p_size_bytes: 5 * 1024 * 1024 + 1,
      });
      const anotherOrderUpload = await otherRequester.rpc(
        "prepare_payment_proof",
        {
          p_mime_type: "image/jpeg",
          p_order_id: requesterOrder.data!,
          p_size_bytes: 4,
        },
      );
      expect(invalidMime.error?.message).toContain("INVALID_PROOF_MIME");
      expect(oversized.error?.message).toContain("INVALID_PROOF_SIZE");
      expect(anotherOrderUpload.error?.message).toContain("FORBIDDEN");

      const mismatched = await otherRequester.rpc(
        "prepare_payment_proof",
        {
          p_mime_type: "image/jpeg",
          p_order_id: otherOrder.data!,
          p_size_bytes: 4,
        },
      );
      expect(mismatched.error).toBeNull();
      const mismatchedProof = mismatched.data![0];
      const mismatchedUpload = await otherRequester.storage
        .from("payment-proofs")
        .upload(
          mismatchedProof.object_path,
          new Uint8Array([
            0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
          ]),
          { contentType: "image/png", upsert: false },
        );
      expect(mismatchedUpload.error).toBeNull();
      const mismatchedFinalize = await otherRequester.rpc(
        "finalize_payment_proof",
        { p_proof_id: mismatchedProof.proof_id },
      );
      expect(mismatchedFinalize.error?.message).toContain(
        "PROOF_OBJECT_METADATA_MISMATCH",
      );
      await otherRequester.storage
        .from("payment-proofs")
        .remove([mismatchedProof.object_path]);
      await otherRequester.rpc("discard_payment_proof", {
        p_proof_id: mismatchedProof.proof_id,
      });

      const prepared = await requester.rpc("prepare_payment_proof", {
        p_mime_type: "image/jpeg",
        p_order_id: requesterOrder.data!,
        p_size_bytes: 4,
      });
      expect(prepared.error).toBeNull();
      const firstProof = prepared.data![0];
      expect(firstProof.object_path).toMatch(
        new RegExp(`^${requesterOrder.data}/[0-9a-f-]+\\.jpg$`),
      );

      const firstUpload = await requester.storage
        .from("payment-proofs")
        .upload(
          firstProof.object_path,
          new Uint8Array([0xff, 0xd8, 0xff, 0x00]),
          { contentType: "image/jpeg", upsert: false },
        );
      expect(firstUpload.error).toBeNull();

      const finalize = await requester.rpc("finalize_payment_proof", {
        p_proof_id: firstProof.proof_id,
      });
      expect(finalize.error).toBeNull();

      const submittedOrder = await requester
        .from("orders")
        .select("payment_status, payment_confirmed_at")
        .eq("id", requesterOrder.data!)
        .single();
      expect(submittedOrder.data).toMatchObject({
        payment_status: "PROOF_SUBMITTED",
        payment_confirmed_at: null,
      });

      const rawPathRead = await requester
        .from("payment_proofs")
        .select("storage_path")
        .eq("id", firstProof.proof_id);
      expect(rawPathRead.error).not.toBeNull();

      const requesterUrl = await requester.storage
        .from("payment-proofs")
        .createSignedUrl(firstProof.object_path, 1);
      const buyerUrl = await buyer.storage
        .from("payment-proofs")
        .createSignedUrl(firstProof.object_path, 60);
      const unrelatedUrl = await otherRequester.storage
        .from("payment-proofs")
        .createSignedUrl(firstProof.object_path, 60);
      const unrelatedBuyerUrl = await otherBuyer.storage
        .from("payment-proofs")
        .createSignedUrl(firstProof.object_path, 60);

      expect(requesterUrl.error).toBeNull();
      expect(buyerUrl.error).toBeNull();
      expect(unrelatedUrl.error).not.toBeNull();
      expect(unrelatedBuyerUrl.error).not.toBeNull();

      const signedFetch = await fetch(requesterUrl.data!.signedUrl);
      expect(signedFetch.ok).toBe(true);
      await new Promise((resolve) => setTimeout(resolve, 1_500));
      const expiredFetch = await fetch(requesterUrl.data!.signedUrl);
      expect(expiredFetch.ok).toBe(false);

      const publicUrl = requester.storage
        .from("payment-proofs")
        .getPublicUrl(firstProof.object_path);
      const publicFetch = await fetch(publicUrl.data.publicUrl);
      expect(publicFetch.ok).toBe(false);

      const requesterReview = await requester.rpc("review_payment_proof", {
        p_decision: "CONFIRM",
        p_order_id: requesterOrder.data!,
        p_rejection_reason: null,
      });
      const unrelatedReview = await otherBuyer.rpc("review_payment_proof", {
        p_decision: "CONFIRM",
        p_order_id: requesterOrder.data!,
        p_rejection_reason: null,
      });
      expect(requesterReview.error?.message).toContain("FORBIDDEN");
      expect(unrelatedReview.error?.message).toContain("FORBIDDEN");

      const rejected = await buyer.rpc("review_payment_proof", {
        p_decision: "REJECT",
        p_order_id: requesterOrder.data!,
        p_rejection_reason: "Nominal belum sesuai",
      });
      expect(rejected.error).toBeNull();

      const rejectedState = await requester
        .from("orders")
        .select("payment_status, payment_rejection_reason")
        .eq("id", requesterOrder.data!)
        .single();
      expect(rejectedState.data).toEqual({
        payment_status: "PROOF_REJECTED",
        payment_rejection_reason: "Nominal belum sesuai",
      });

      const replacement = await requester.rpc("prepare_payment_proof", {
        p_mime_type: "image/png",
        p_order_id: requesterOrder.data!,
        p_size_bytes: 8,
      });
      expect(replacement.error).toBeNull();
      const replacementProof = replacement.data![0];

      const replacementUpload = await requester.storage
        .from("payment-proofs")
        .upload(
          replacementProof.object_path,
          new Uint8Array([
            0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
          ]),
          { contentType: "image/png", upsert: false },
        );
      expect(replacementUpload.error).toBeNull();
      const replacementFinalize = await requester.rpc(
        "finalize_payment_proof",
        { p_proof_id: replacementProof.proof_id },
      );
      expect(replacementFinalize.error).toBeNull();

      const proofRows = await admin
        .from("payment_proofs")
        .select("id, is_active, submitted_at, rejected_at")
        .eq("order_id", requesterOrder.data!)
        .order("submitted_at");
      expect(proofRows.error).toBeNull();
      expect(proofRows.data).toHaveLength(2);
      expect(
        proofRows.data?.find((proof) => proof.id === firstProof.proof_id),
      ).toMatchObject({ is_active: false });
      expect(
        proofRows.data?.find(
          (proof) => proof.id === replacementProof.proof_id,
        ),
      ).toMatchObject({ is_active: true, rejected_at: null });

      const confirmed = await buyer.rpc("review_payment_proof", {
        p_decision: "CONFIRM",
        p_order_id: requesterOrder.data!,
        p_rejection_reason: null,
      });
      expect(confirmed.error).toBeNull();

      const paidAmountMutation = await buyer.rpc("update_titip_item", {
        p_item_id: requesterItemId!,
        p_target_status: "DELIVERED",
        p_final_unit_price: 40_000,
      });
      expect(paidAmountMutation.error?.message).toContain(
        "PAYMENT_AMOUNT_LOCKED",
      );

      const finalOrders = await buyer
        .from("orders")
        .select(
          "id, payment_status, payment_confirmed_at, order_items(quantity, final_unit_price, status)",
        )
        .eq("session_id", session.data!);
      expect(finalOrders.error).toBeNull();
      const reconciliation = calculatePaymentReconciliation(
        (finalOrders.data ?? []).map((order) => ({
          paymentStatus: order.payment_status,
          total: order.order_items.reduce(
            (total, item) =>
              item.status === "PURCHASED" || item.status === "DELIVERED"
                ? total + item.quantity * (item.final_unit_price ?? 0)
                : total,
            0,
          ),
        })),
      );
      expect(reconciliation).toMatchObject({
        purchasedTotal: 40_000,
        paidTotal: 25_000,
        outstandingBalance: 15_000,
        counts: { PAID: 1, UNPAID: 1 },
      });
      expect(
        finalOrders.data?.find(
          (order) => order.id === requesterOrder.data,
        )?.payment_confirmed_at,
      ).not.toBeNull();

      const selfSession = await buyer.rpc("create_titip_session", {
        p_destination: "Pembayaran sendiri",
        p_description: null,
        p_order_deadline: new Date(Date.now() + 3_600_000).toISOString(),
        p_estimated_departure_at: null,
        p_payment_account_id: null,
        p_payment_provider: "BCA",
        p_payment_account_number: "1234567890",
        p_payment_account_holder: "Buyer Phase Empat",
      });
      const selfOrder = await buyer.rpc("upsert_titip_order", {
        p_session_id: selfSession.data!,
        p_items: [{ name: "Pesanan sendiri", quantity: 1 }],
      });
      await buyer.rpc("transition_titip_session", {
        p_session_id: selfSession.data!,
        p_target_status: "CLOSED",
      });
      await buyer.rpc("transition_titip_session", {
        p_session_id: selfSession.data!,
        p_target_status: "SHOPPING",
      });
      const selfItem = await buyer
        .from("order_items")
        .select("id")
        .eq("order_id", selfOrder.data!)
        .single();
      await buyer.rpc("update_titip_item", {
        p_item_id: selfItem.data!.id,
        p_target_status: "PURCHASED",
        p_final_unit_price: 10_000,
      });
      const selfPrepared = await buyer.rpc("prepare_payment_proof", {
        p_mime_type: "image/jpeg",
        p_order_id: selfOrder.data!,
        p_size_bytes: 4,
      });
      await buyer.storage
        .from("payment-proofs")
        .upload(
          selfPrepared.data![0].object_path,
          new Uint8Array([0xff, 0xd8, 0xff, 0x00]),
          { contentType: "image/jpeg", upsert: false },
        );
      await buyer.rpc("finalize_payment_proof", {
        p_proof_id: selfPrepared.data![0].proof_id,
      });
      const lockedAmountDelivery = await buyer.rpc("update_titip_item", {
        p_item_id: selfItem.data!.id,
        p_target_status: "DELIVERED",
        p_final_unit_price: 10_000,
      });
      expect(lockedAmountDelivery.error).toBeNull();
      const selfReview = await buyer.rpc("review_payment_proof", {
        p_decision: "CONFIRM",
        p_order_id: selfOrder.data!,
        p_rejection_reason: null,
      });
      expect(selfReview.error?.message).toContain(
        "SELF_PAYMENT_REVIEW_FORBIDDEN",
      );
    },
    60_000,
  );
});
