import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CreditCard, Plus, ReceiptText, Send, Users } from "lucide-react";
import { api } from "../api/client";
import { Loading } from "../components/Loading";
import { useAuth } from "../state/AuthContext";
import { Account, Transaction } from "../types";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function DashboardPage() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [accountResponse, transactionResponse] = await Promise.all([
        api.get<Account[]>("/api/accounts"),
        api.get<Transaction[]>("/api/transactions"),
      ]);
      setAccounts(accountResponse.data);
      setTransactions(transactionResponse.data);
      setLoading(false);
    }
    void load();
  }, []);

  const totalBalance = useMemo(
    () => accounts.reduce((sum, account) => sum + Number(account.balance), 0),
    [accounts],
  );

  if (loading) return <Loading label="Loading dashboard" />;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="card p-5 md:col-span-2">
          <p className="text-sm font-medium text-blue-700">Welcome back</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-950">{user?.full_name}</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Review balances, initiate controlled fund transfers, and inspect audit evidence from one
            working banking dashboard.
          </p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Total balance</p>
            <CreditCard className="h-5 w-5 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-950">{money.format(totalBalance)}</p>
          <p className="mt-1 text-sm text-slate-500">{accounts.length} active account(s)</p>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-4">
        <Link className="card flex items-center gap-3 p-4 hover:border-blue-300" to="/accounts">
          <Plus className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <span className="text-sm font-semibold text-slate-800">Create account</span>
        </Link>
        <Link className="card flex items-center gap-3 p-4 hover:border-blue-300" to="/beneficiaries">
          <Users className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <span className="text-sm font-semibold text-slate-800">Add beneficiary</span>
        </Link>
        <Link className="card flex items-center gap-3 p-4 hover:border-blue-300" to="/transfer">
          <Send className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <span className="text-sm font-semibold text-slate-800">Transfer money</span>
        </Link>
        <Link className="card flex items-center gap-3 p-4 hover:border-blue-300" to="/transactions">
          <ReceiptText className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <span className="text-sm font-semibold text-slate-800">Transaction history</span>
        </Link>
      </section>
      <section className="card overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-950">Recent transactions</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Beneficiary</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.slice(0, 5).map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-5 py-3 font-medium text-slate-800">
                    {transaction.reference_number}
                  </td>
                  <td className="px-5 py-3 text-slate-600">
                    {transaction.beneficiary?.nickname ?? "Beneficiary"}
                  </td>
                  <td className="px-5 py-3 text-slate-600">
                    {money.format(Number(transaction.amount))}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-md px-2 py-1 text-xs font-semibold ${
                        transaction.status === "SUCCESS"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {transaction.status}
                    </span>
                  </td>
                </tr>
              ))}
              {!transactions.length && (
                <tr>
                  <td className="px-5 py-6 text-center text-slate-500" colSpan={4}>
                    No transactions recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
