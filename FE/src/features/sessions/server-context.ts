import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function getWorkflowServerContext() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId =
    !error && typeof data?.claims.sub === "string"
      ? data.claims.sub
      : null;

  return {
    supabase,
    userId,
    email:
      typeof data?.claims.email === "string"
        ? data.claims.email
        : "Email akun",
  };
}
