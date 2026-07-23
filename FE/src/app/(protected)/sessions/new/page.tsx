import Link from "next/link";

import {
  SessionForm,
  type PaymentAccountOption,
} from "@/components/sessions/session-form";
import { createSessionAction } from "@/features/sessions/actions";
import { getWorkflowServerContext } from "@/features/sessions/server-context";

export default async function NewSessionPage() {
  const { supabase, userId } = await getWorkflowServerContext();

  if (!userId) {
    return null;
  }

  const { data, error } = await supabase
    .from("payment_accounts")
    .select(
      "id, provider, account_number, account_holder_name, is_default",
    )
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: true });
  const accounts: PaymentAccountOption[] = (data ?? []).map((account) => ({
    id: account.id,
    provider: account.provider,
    accountNumber: account.account_number,
    accountHolder: account.account_holder_name,
    isDefault: account.is_default,
  }));

  return (
    <main className="app-main narrow-main">
      <Link className="back-link" href="/sessions">
        ← Kembali ke sesi aktif
      </Link>
      <section className="form-page-card">
        <div className="form-page-heading">
          <p className="eyebrow">Sesi baru</p>
          <h1>Buka titip untuk rekan kerja</h1>
          <p>
            Tetapkan batas pesanan dan instruksi pembayaran. Detail rekening
            disalin sebagai snapshot yang tidak dapat diubah setelah sesi
            dibuat.
          </p>
        </div>
        {error ? (
          <div className="form-alert form-alert-error" role="alert">
            Rekening tersimpan belum dapat dimuat. Anda tetap dapat memakai
            detail khusus sesi.
          </div>
        ) : null}
        <SessionForm accounts={accounts} action={createSessionAction} />
      </section>
    </main>
  );
}
