import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migrationDirectory = resolve(process.cwd(), "../BE/supabase/migrations");
const expectedMigrations = [
  "20260723131000_extensions_and_status_enums.sql",
  "20260723131100_core_schema.sql",
  "20260723131200_profile_and_updated_at_triggers.sql",
  "20260723131300_initial_rls_policies.sql",
];

function migration(name: string) {
  return readFileSync(resolve(migrationDirectory, name), "utf8").toLowerCase();
}

describe("Phase 2 migrations", () => {
  it("contains only the approved timestamped Phase 2 SQL migrations", () => {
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
});
