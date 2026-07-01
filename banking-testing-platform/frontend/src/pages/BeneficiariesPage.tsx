import { FormEvent, useEffect, useState } from "react";
import { Plus, Users } from "lucide-react";
import { api, getErrorMessage } from "../api/client";
import { Loading } from "../components/Loading";
import { Toast, ToastState } from "../components/Toast";
import { Beneficiary } from "../types";

const initialForm = {
  nickname: "",
  beneficiary_name: "",
  beneficiary_bank_name: "",
  beneficiary_account_number: "",
  ifsc_code: "",
};

export function BeneficiariesPage() {
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  async function loadBeneficiaries() {
    const response = await api.get<Beneficiary[]>("/api/beneficiaries");
    setBeneficiaries(response.data);
    setLoading(false);
  }

  useEffect(() => {
    void loadBeneficiaries();
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      await api.post("/api/beneficiaries", form);
      setToast({ type: "success", message: "Beneficiary added successfully." });
      setForm(initialForm);
      await loadBeneficiaries();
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
        <h1 className="text-2xl font-bold text-slate-950">Beneficiaries</h1>
        <p className="mt-1 text-sm text-slate-500">Maintain payee records with duplicate protection.</p>
      </div>
      <section className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form className="card space-y-4 p-5" onSubmit={handleSubmit}>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <h2 className="font-semibold text-slate-950">Add beneficiary</h2>
          </div>
          {[
            ["nickname", "Nickname"],
            ["beneficiary_name", "Beneficiary name"],
            ["beneficiary_bank_name", "Bank name"],
            ["beneficiary_account_number", "Account number"],
            ["ifsc_code", "IFSC code"],
          ].map(([key, label]) => (
            <div className="space-y-1.5" key={key}>
              <label htmlFor={key}>{label}</label>
              <input
                id={key}
                required
                value={form[key as keyof typeof form]}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
              />
            </div>
          ))}
          <button className="btn-primary w-full" disabled={saving} type="submit">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {saving ? "Adding" : "Add beneficiary"}
          </button>
        </form>
        <div className="card overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-950">Saved beneficiaries</h2>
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
                    <th className="px-5 py-3">Nickname</th>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Bank</th>
                    <th className="px-5 py-3">Account</th>
                    <th className="px-5 py-3">IFSC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {beneficiaries.map((beneficiary) => (
                    <tr key={beneficiary.id}>
                      <td className="px-5 py-3 font-medium text-slate-800">
                        {beneficiary.nickname}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {beneficiary.beneficiary_name}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {beneficiary.beneficiary_bank_name}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {beneficiary.beneficiary_account_number}
                      </td>
                      <td className="px-5 py-3 text-slate-600">{beneficiary.ifsc_code}</td>
                    </tr>
                  ))}
                  {!beneficiaries.length && (
                    <tr>
                      <td className="px-5 py-6 text-center text-slate-500" colSpan={5}>
                        No beneficiaries added yet.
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
