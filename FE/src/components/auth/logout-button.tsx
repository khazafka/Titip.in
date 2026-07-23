"use client";

import { useFormStatus } from "react-dom";

import { logoutAction } from "@/features/auth/actions";

function LogoutSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      className="secondary-button logout-button"
      disabled={pending}
      type="submit"
    >
      {pending ? "Keluar…" : "Keluar"}
    </button>
  );
}

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <LogoutSubmitButton />
    </form>
  );
}
