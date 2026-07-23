"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import {
  createSessionWithClient,
  transitionSessionWithClient,
  type WorkflowActionState,
  type WorkflowRpcClient,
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

export async function createSessionAction(
  _previousState: WorkflowActionState,
  formData: FormData,
): Promise<WorkflowActionState> {
  const { client, userId } = await authenticatedWorkflowClient();
  const result = await createSessionWithClient(client, userId, formData);

  if (result.state.status === "success" && result.sessionId) {
    revalidatePath("/dashboard");
    revalidatePath("/sessions");
    redirect(`/sessions/${result.sessionId}?created=1`);
  }

  return result.state;
}

export async function transitionSessionAction(
  _previousState: WorkflowActionState,
  formData: FormData,
): Promise<WorkflowActionState> {
  const { client, userId } = await authenticatedWorkflowClient();
  const result = await transitionSessionWithClient(client, userId, formData);

  if (result.state.status === "success" && result.sessionId) {
    revalidatePath("/dashboard");
    revalidatePath("/sessions");
    revalidatePath(`/sessions/${result.sessionId}`);
    revalidatePath(`/sessions/${result.sessionId}/manage`);
  }

  return result.state;
}
