import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migrationDirectory = resolve(process.cwd(), "../BE/supabase/migrations");
const expectedMigrations = [
  "20260723131000_extensions_and_status_enums.sql",
  "20260723131100_core_schema.sql",
  "20260723131200_profile_and_updated_at_triggers.sql",
  "20260723131300_initial_rls_policies.sql",
  "20260723144500_phase3_core_workflow.sql",
  "20260723160000_phase4_payment_workflow.sql",
  "20260723170000_phase4_payment_hardening.sql",
];

function migration(name: string) {
  return readFileSync(resolve(migrationDirectory, name), "utf8").toLowerCase();
}

describe("TitipTin migrations", () => {
  it("contains only the approved timestamped migrations through Phase 4", () => {
    expect(
      readdirSync(migrationDirectory)
        .filter((name) => name.endsWith(".sql"))
        .sort(),
    ).toEqual(expectedMigrations);
  });

  it("creates the four approved enums and seven approved tables", () => {
    const enums = migration(expectedMigrations[0]);
    const schema = migration(expectedMigrations[1]);

    for (const name of [
      "session_status",
      "order_status",
      "item_status",
      "payment_status",
    ]) {
      expect(enums).toContain(`create type public.${name}`);
    }

    for (const table of [
      "profiles",
      "payment_accounts",
      "titip_sessions",
      "session_participants",
      "orders",
      "order_items",
      "payment_proofs",
    ]) {
      expect(schema).toContain(`create table public.${table}`);
    }

    expect(schema).not.toContain("create table public.reminders");
  });

  it("hardens the profile trigger and every table with RLS", () => {
    const triggers = migration(expectedMigrations[2]);
    const rls = migration(expectedMigrations[3]);

    expect(triggers).toContain("security definer");
    expect(triggers).toContain("set search_path = ''");
    expect(triggers).toContain("raw_user_meta_data ->> 'display_name'");
    expect(triggers).toContain("else 'pengguna'");

    for (const table of [
      "profiles",
      "payment_accounts",
      "titip_sessions",
      "session_participants",
      "orders",
      "order_items",
      "payment_proofs",
    ]) {
      expect(rls).toContain(
        `alter table public.${table} enable row level security`,
      );
    }

    expect(rls).toContain("revoke all");
    expect(rls).toMatch(/from public,\s*anon,\s*authenticated/);

    for (const table of [
      "titip_sessions",
      "session_participants",
      "orders",
      "order_items",
      "payment_proofs",
    ]) {
      expect(rls).not.toMatch(
        new RegExp(
          `on public\\.${table}\\s+for (insert|update|delete)`,
          "i",
        ),
      );
    }
  });

  it("exposes only hardened Phase 3 workflow functions for mutations", () => {
    const workflow = migration(expectedMigrations[4]);

    for (const functionName of [
      "create_titip_session",
      "upsert_titip_order",
      "cancel_titip_order",
      "transition_titip_session",
      "update_titip_item",
    ]) {
      expect(workflow).toContain(
        `create or replace function public.${functionName}`,
      );
      expect(workflow).toMatch(
        new RegExp(
          `revoke all on function public\\.${functionName}\\([\\s\\S]*?from public, anon, authenticated`,
        ),
      );
      expect(workflow).toMatch(
        new RegExp(
          `grant execute on function public\\.${functionName}\\([\\s\\S]*?to authenticated`,
        ),
      );
    }

    expect(workflow.match(/security definer\s+set search_path = ''/g)).toHaveLength(
      10,
    );
    expect(workflow).toContain("status = 'open'::public.session_status");
    expect(workflow).toMatch(/order_deadline\s*<= now\(\)/);
    expect(workflow).toContain("public.can_access_titip_session");
    expect(workflow).not.toMatch(
      /can_access_titip_session\s*\(\s*p_session_id uuid,\s*p_user_id uuid/i,
    );
    expect(workflow).not.toMatch(
      /can_view_workflow_profile\s*\(\s*p_profile_id uuid,\s*p_viewer_id uuid/i,
    );
    expect(workflow).not.toMatch(
      /can_read_titip_order\s*\(\s*p_order_id uuid,\s*p_user_id uuid/i,
    );
    expect(workflow).not.toMatch(
      /grant\s+(insert|update|delete)[\s\S]*?public\.(titip_sessions|session_participants|orders|order_items)/,
    );
  });

  it("creates a private, policy-protected payment proof workflow", () => {
    const payment = migration(expectedMigrations[5]);

    expect(payment).toContain("insert into storage.buckets");
    expect(payment).toContain("'payment-proofs'");
    expect(payment).toContain("public = false");
    expect(payment).toContain("file_size_limit = 5242880");
    expect(payment).toContain(
      "allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']",
    );
    expect(payment).toContain(
      "revoke select on table public.payment_proofs from authenticated",
    );
    expect(payment).not.toContain("create public url");

    for (const policyName of [
      "payment_proof_objects_insert_prepared",
      "payment_proof_objects_select_involved",
      "payment_proof_objects_delete_inactive",
    ]) {
      expect(payment).toContain(`create policy ${policyName}`);
    }

    for (const functionName of [
      "prepare_payment_proof",
      "discard_payment_proof",
      "finalize_payment_proof",
      "review_payment_proof",
      "get_payment_proof_summary",
    ]) {
      expect(payment).toContain(
        `create or replace function public.${functionName}`,
      );
      expect(payment).toMatch(
        new RegExp(
          `create or replace function public\\.${functionName}[\\s\\S]*?security definer\\s+set search_path = ''`,
        ),
      );
      expect(payment).toMatch(
        new RegExp(
          `revoke all on function public\\.${functionName}\\([\\s\\S]*?from public, anon, authenticated`,
        ),
      );
      expect(payment).toMatch(
        new RegExp(
          `grant execute on function public\\.${functionName}\\([\\s\\S]*?to authenticated`,
        ),
      );
    }

    expect(payment).toContain("auth.uid()");
    expect(payment).toContain("'proof_submitted'::public.payment_status");
    expect(payment).toContain("'proof_rejected'::public.payment_status");
    expect(payment).toContain("'paid'::public.payment_status");
    expect(payment).toContain("is_active = false");
    expect(payment).toContain("message = 'self_payment_review_forbidden'");
  });

  it("rechecks stored proof metadata and freezes reconciled amounts", () => {
    const hardening = migration(expectedMigrations[6]);

    expect(hardening).toContain("proof_object_metadata_mismatch");
    expect(hardening).toContain("object.metadata ->> 'mimetype'");
    expect(hardening).toContain("object.metadata ->> 'size'");
    expect(hardening).toContain(
      "create trigger prevent_locked_payment_order_item_changes",
    );
    expect(hardening).toContain("'proof_submitted'::public.payment_status");
    expect(hardening).toContain("'paid'::public.payment_status");
    expect(hardening).toContain("payment_amount_locked");
  });
});
