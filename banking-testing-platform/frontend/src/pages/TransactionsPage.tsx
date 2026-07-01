import { FormEvent, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { api } from "../api/client";
import { Loading } from "../components/Loading";
import { Transaction } from "../types";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadTransactions() {
    setLoading(true);
    const response = await api.get<Transaction[]>("/api/transactions", {
      params: { status: status || undefined, search: search || undefined },
    });
    setTransactions(response.data);
    setLoading(false);
  }

  useEffect(() => {
    void loadTransactions();
  }, []);

  function handleFilter(event: FormEvent) {
    event.preventDefault();
    void loadTransactions();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Transaction History</h1>
        <p className="mt-1 text-sm text-slate-500">Search by reference and filter by status.</p>
      </div>
      <form className="card grid gap-4 p-5 md:grid-cols-[1fr_220px_auto]" onSubmit={handleFilter}>
        <input
          aria-label="Search reference"
          placeholder="Search reference number"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="SUCCESS">Success</option>
          <option value="FAILED">Failed</option>
        </select>
        <button className="btn-primary" type="submit">
          <Search className="h-4 w-4" aria-hidden="true" />
          Filter
        </button>
      </form>
      <section className="card overflow-hidden">
        {loading ? (
          <div className="p-5">
            <Loading />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Beneficiary</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Failure reason</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((transaction) => (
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
                    <td className="px-5 py-3 text-slate-600">{transaction.failure_reason ?? "-"}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {new Date(transaction.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
                {!transactions.length && (
                  <tr>
                    <td className="px-5 py-6 text-center text-slate-500" colSpan={6}>
                      No transactions match the current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
