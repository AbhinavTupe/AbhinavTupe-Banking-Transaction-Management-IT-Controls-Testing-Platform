import { FormEvent, useEffect, useState } from "react";
import { Send } from "lucide-react";
import { api, getErrorMessage } from "../api/client";
import { Loading } from "../components/Loading";
import { Toast, ToastState } from "../components/Toast";
import { Account, Beneficiary } from "../types";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function TransferPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [form, setForm] = useState({ account_id: "", beneficiary_id: "", amount: "", remarks: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  useEffect(() => {
    async function load() {
      const [accountResponse, beneficiaryResponse] = await Promise.all([
        api.get<Account[]>("/api/accounts"),
        api.get<Beneficiary[]>("/api/beneficiaries"),
      ]);
      setAccounts(accountResponse.data);
      setBeneficiaries(beneficiaryResponse.data);
      setLoading(false);
    }
    void load();
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      const response = await api.post("/api/transfers", {
        account_id: Number(form.account_id),
        beneficiary_id: Number(form.beneficiary_id),
        amount: Number(form.amount),
        remarks: form.remarks || null,
      });
      setToast({
        type: "success",
        message: `Transfer successful. Reference ${response.data.reference_number}.`,
      });
      setForm({ account_id: "", beneficiary_id: "", amount: "", remarks: "" });
    } catch (error) {
      setToast({ type: "error", message: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading label="Loading transfer data" />;

  return (
    <div className="space-y-6">
      <Toast toast={toast} />
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Fund Transfer</h1>
        <p className="mt-1 text-sm text-slate-500">
          Transfers validate balance and detect duplicate attempts within a short interval.
        </p>
      </div>
      <form className="card max-w-2xl space-y-5 p-5" onSubmit={handleSubmit}>
        <div className="flex items-center gap-2">
          <Send className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="font-semibold text-slate-950">Transfer money</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="account">From account</label>
            <select
              id="account"
              required
              value={form.account_id}
              onChange={(event) => setForm({ ...form, account_id: event.target.value })}
            >
              <option value="">Select account</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.account_number} - {money.format(Number(account.balance))}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="beneficiary">Beneficiary</label>
            <select
              id="beneficiary"
              required
              value={form.beneficiary_id}
              onChange={(event) => setForm({ ...form, beneficiary_id: event.target.value })}
            >
              <option value="">Select beneficiary</option>
              {beneficiaries.map((beneficiary) => (
                <option key={beneficiary.id} value={beneficiary.id}>
                  {beneficiary.nickname} - {beneficiary.beneficiary_account_number}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="amount">Amount</label>
            <input
              id="amount"
              min="0.01"
              step="0.01"
              type="number"
              required
              value={form.amount}
              onChange={(event) => setForm({ ...form, amount: event.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="remarks">Remarks</label>
            <input
              id="remarks"
              value={form.remarks}
              onChange={(event) => setForm({ ...form, remarks: event.target.value })}
            />
          </div>
        </div>
        <button className="btn-primary" disabled={saving || !accounts.length || !beneficiaries.length} type="submit">
          <Send className="h-4 w-4" aria-hidden="true" />
          {saving ? "Processing" : "Submit transfer"}
        </button>
      </form>
    </div>
  );
}
