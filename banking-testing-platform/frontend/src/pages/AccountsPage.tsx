import { FormEvent, useEffect, useState } from "react";
import { CreditCard, Plus } from "lucide-react";
import { api, getErrorMessage } from "../api/client";
import { Loading } from "../components/Loading";
import { Toast, ToastState } from "../components/Toast";
import { Account } from "../types";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [form, setForm] = useState({ account_type: "SAVINGS", opening_balance: "1000.00" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  async function loadAccounts() {
    const response = await api.get<Account[]>("/api/accounts");
    setAccounts(response.data);
    setLoading(false);
  }

  useEffect(() => {
    void loadAccounts();
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      await api.post("/api/accounts", {
        account_type: form.account_type,
        opening_balance: Number(form.opening_balance),
      });
      setToast({ type: "success", message: "Account created successfully." });
      setForm({ account_type: "SAVINGS", opening_balance: "1000.00" });
      await loadAccounts();
    } catch (error) {
      setToast({ type: "error", message: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <Toast toast={toast} />
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Accounts</h1>
        <p className="mt-1 text-sm text-slate-500">Create and review customer bank accounts.</p>
      </div>
      <section className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <form className="card space-y-4 p-5" onSubmit={handleSubmit}>
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <h2 className="font-semibold text-slate-950">Create account</h2>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="account_type">Account type</label>
            <select
              id="account_type"
              value={form.account_type}
              onChange={(event) => setForm({ ...form, account_type: event.target.value })}
            >
              <option value="SAVINGS">Savings</option>
              <option value="CURRENT">Current</option>
              <option value="SALARY">Salary</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="opening_balance">Opening balance</label>
            <input
              id="opening_balance"
              min="0"
              step="0.01"
              type="number"
              required
              value={form.opening_balance}
              onChange={(event) => setForm({ ...form, opening_balance: event.target.value })}
            />
          </div>
          <button className="btn-primary w-full" disabled={saving} type="submit">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {saving ? "Creating" : "Create account"}
          </button>
        </form>
        <div className="card overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-950">Account details</h2>
          </div>
          {loading ? (
            <div className="p-5">
              <Loading />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Account number</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Balance</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {accounts.map((account) => (
                    <tr key={account.id}>
                      <td className="px-5 py-3 font-medium text-slate-800">
                        {account.account_number}
                      </td>
                      <td className="px-5 py-3 text-slate-600">{account.account_type}</td>
                      <td className="px-5 py-3 text-slate-600">
                        {money.format(Number(account.balance))}
                      </td>
                      <td className="px-5 py-3">
                        <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                          {account.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!accounts.length && (
                    <tr>
                      <td className="px-5 py-6 text-center text-slate-500" colSpan={4}>
                        No accounts created yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
