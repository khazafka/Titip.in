import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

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
});
