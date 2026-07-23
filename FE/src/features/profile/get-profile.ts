export type Profile = {
  id: string;
  displayName: string;
  createdAt: string;
  updatedAt: string;
};

type ProfileRow = {
  id: string;
  display_name: string;
  created_at: string;
  updated_at: string;
};

type ProfileResult = {
  data: ProfileRow | null;
  error: { message: string } | null;
};

export type ProfileQueryClient = {
  from(table: "profiles"): {
    select(columns: "id, display_name, created_at, updated_at"): {
      eq(column: "id", value: string): {
        maybeSingle(): PromiseLike<ProfileResult>;
      };
    };
  };
};

export type ProfileLoadResult =
  | { ok: true; profile: Profile }
  | { ok: false; reason: "missing" | "query" };

export async function getProfileForUser(
  client: ProfileQueryClient,
  userId: string,
): Promise<ProfileLoadResult> {
  const { data, error } = await client
    .from("profiles")
    .select("id, display_name, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    return { ok: false, reason: "query" };
  }

  if (!data) {
    return { ok: false, reason: "missing" };
  }

  return {
    ok: true,
    profile: {
      id: data.id,
      displayName: data.display_name,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    },
  };
}
