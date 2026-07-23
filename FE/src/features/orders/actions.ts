"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type {
  WorkflowActionState,
  WorkflowRpcClient,
} from "@/features/sessions/action-handlers";
import { createClient } from "@/lib/supabase/server";

import {
  cancelOrderWithClient,
  saveOrderWithClient,
  updateItemWithClient,
} from "./action-handlers";

async function authenticatedWorkflowClient() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId =
    !error && typeof data?.claims.sub === "string"
      ? data.claims.sub
      : null;

  return {
    client: supabase as unknown as WorkflowRpcClient,
    userId,
  };
}

function revalidateSession(sessionId: string) {
  revalidatePath("/dashboard");
  revalidatePath("/sessions");
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath(`/sessions/${sessionId}/order`);
  revalidatePath(`/sessions/${sessionId}/manage`);
}

export async function saveOrderAction(
  _previousState: WorkflowActionState,
  formData: FormData,
): Promise<WorkflowActionState> {
  const { client, userId } = await authenticatedWorkflowClient();
  const result = await saveOrderWithClient(client, userId, formData);

  if (result.state.status === "success" && result.sessionId) {
    revalidateSession(result.sessionId);
    redirect(`/sessions/${result.sessionId}?order=saved`);
  }

  return result.state;
}

export async function cancelOrderAction(
  _previousState: WorkflowActionState,
  formData: FormData,
): Promise<WorkflowActionState> {
  const { client, userId } = await authenticatedWorkflowClient();
  const result = await cancelOrderWithClient(client, userId, formData);

  if (result.state.status === "success" && result.sessionId) {
    revalidateSession(result.sessionId);
    redirect(`/sessions/${result.sessionId}?order=cancelled`);
  }

  return result.state;
}

export async function updateItemAction(
  _previousState: WorkflowActionState,
  formData: FormData,
): Promise<WorkflowActionState> {
  const { client, userId } = await authenticatedWorkflowClient();
  const result = await updateItemWithClient(client, userId, formData);

  if (result.state.status === "success" && result.sessionId) {
    revalidateSession(result.sessionId);
  }

  return result.state;
}
