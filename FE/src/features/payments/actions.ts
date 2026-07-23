"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import {
  handlePaymentProofUrl,
  handlePaymentReview,
  handleProofUpload,
  type PaymentActionState,
} from "./action-handlers";

type HandlerClient = Parameters<typeof handleProofUpload>[0];

export async function uploadPaymentProofAction(
  _previousState: PaymentActionState,
  formData: FormData,
): Promise<PaymentActionState> {
  const supabase = await createClient();
  const result = await handleProofUpload(
    supabase as unknown as HandlerClient,
    formData,
  );

  if (result.status === "success") {
    revalidatePath("/sessions", "layout");
  }

  return result;
}

export async function reviewPaymentProofAction(
  _previousState: PaymentActionState,
  formData: FormData,
): Promise<PaymentActionState> {
  const supabase = await createClient();
  const result = await handlePaymentReview(
    supabase as unknown as HandlerClient,
    formData,
  );

  if (result.status === "success") {
    revalidatePath("/sessions", "layout");
  }

  return result;
}

export async function getPaymentProofUrlAction(orderId: string) {
  const supabase = await createClient();
  return handlePaymentProofUrl(
    supabase as unknown as HandlerClient,
    orderId,
  );
}
