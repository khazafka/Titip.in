import { z } from "zod";

import { getSafeRedirectPath } from "@/lib/auth/redirect";

import { mapAuthError, type AuthErrorLike } from "./messages";
import { loginSchema, registrationSchema } from "./schemas";

type AuthResponse = Promise<{
  data: { session: object | null };
  error: AuthErrorLike | null;
}>;

export type AuthClient = {
  auth: {
    signInWithPassword(input: {
      email: string;
      password: string;
    }): AuthResponse;
    signUp(input: {
      email: string;
      password: string;
      options: {
        data: { display_name: string };
        emailRedirectTo: string;
      };
    }): AuthResponse;
  };
};

export type AuthActionState = {
  status: "idle" | "error" | "success";
  message: string | null;
  fieldErrors: Record<string, string[]>;
};

export type AuthHandlerResult = {
  state: AuthActionState;
  redirectTo?: string;
};

export const INITIAL_AUTH_STATE: AuthActionState = {
  status: "idle",
  message: null,
  fieldErrors: {},
};

function zodFieldErrors(error: z.ZodError): Record<string, string[]> {
  const flattened = z.flattenError(error).fieldErrors;

  return Object.fromEntries(
    Object.entries(flattened).filter(
      (entry): entry is [string, string[]] => entry[1] !== undefined,
    ),
  );
}

function validationFailure(error: z.ZodError): AuthHandlerResult {
  return {
    state: {
      status: "error",
      message: "Periksa kembali data yang Anda masukkan.",
      fieldErrors: zodFieldErrors(error),
    },
  };
}

function authFailure(error?: AuthErrorLike): AuthHandlerResult {
  return {
    state: {
      status: "error",
      message: mapAuthError(error ?? {}),
      fieldErrors: {},
    },
  };
}

export async function handleLogin(
  client: AuthClient,
  formData: FormData,
): Promise<AuthHandlerResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") || undefined,
  });

  if (!parsed.success) {
    return validationFailure(parsed.error);
  }

  const { data, error } = await client.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.session) {
    return authFailure(error ?? undefined);
  }

  return {
    state: INITIAL_AUTH_STATE,
    redirectTo: getSafeRedirectPath(parsed.data.next ?? null),
  };
}

export async function handleRegistration(
  client: AuthClient,
  formData: FormData,
  emailRedirectTo: string,
): Promise<AuthHandlerResult> {
  const parsed = registrationSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return validationFailure(parsed.error);
  }

  const { data, error } = await client.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        display_name: parsed.data.displayName,
      },
      emailRedirectTo,
    },
  });

  if (error) {
    return authFailure(error);
  }

  if (!data.session) {
    return {
      state: {
        status: "success",
        message:
          "Akun dibuat. Periksa email Anda untuk mengonfirmasi pendaftaran.",
        fieldErrors: {},
      },
    };
  }

  return {
    state: INITIAL_AUTH_STATE,
    redirectTo: "/dashboard",
  };
}
