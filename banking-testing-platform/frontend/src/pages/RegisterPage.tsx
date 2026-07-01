import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { getErrorMessage } from "../api/client";
import { Toast, ToastState } from "../components/Toast";
import { useAuth } from "../state/AuthContext";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "CUSTOMER" as "CUSTOMER" | "ADMIN",
  });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setToast(null);
    try {
      await register(form);
      navigate("/");
    } catch (error) {
      setToast({ type: "error", message: getErrorMessage(error) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 py-8">
      <Toast toast={toast} />
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-lg bg-blue-600 text-white">
            <UserPlus className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-slate-950">Create Banking User</h1>
          <p className="mt-2 text-sm text-slate-500">Use a strong password for validation coverage.</p>
        </div>
        <form className="card space-y-4 p-6" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <label htmlFor="full_name">Full name</label>
            <input
              id="full_name"
              required
              value={form.full_name}
              onChange={(event) => setForm({ ...form, full_name: event.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="Example: Audit@123"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="role">Role</label>
            <select
              id="role"
              value={form.role}
              onChange={(event) =>
                setForm({ ...form, role: event.target.value as "CUSTOMER" | "ADMIN" })
              }
            >
              <option value="CUSTOMER">Customer</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <button className="btn-primary w-full" disabled={loading} type="submit">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {loading ? "Creating account" : "Register"}
          </button>
          <p className="text-center text-sm text-slate-500">
            Already registered?{" "}
            <Link className="font-semibold text-blue-700" to="/login">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
