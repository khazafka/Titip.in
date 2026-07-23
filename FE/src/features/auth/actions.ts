"use server";

import { redirect } from "next/navigation";

import { getPublicEnvironment } from "@/lib/env/public";
import { createClient } from "@/lib/supabase/server";

import {
  handleLogin,
  handleRegistration,
  type AuthActionState,
} from "./action-handlers";

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const supabase = await createClient();
  const result = await handleLogin(supabase, formData);

  if (result.redirectTo) {
    redirect(result.redirectTo);
  }

  return result.state;
}

export async function registerAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const supabase = await createClient();
  const environment = getPublicEnvironment();
  const emailRedirectTo = new URL(
    "/auth/callback",
    environment.NEXT_PUBLIC_APP_URL,
  ).toString();
  const result = await handleRegistration(
    supabase,
    formData,
    emailRedirectTo,
  );

  if (result.redirectTo) {
    redirect(result.redirectTo);
  }

  return result.state;
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    redirect("/dashboard?logout=error");
  }

  redirect("/login?logout=success");
}
