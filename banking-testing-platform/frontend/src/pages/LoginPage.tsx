import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LockKeyhole, LogIn } from "lucide-react";
import { getErrorMessage } from "../api/client";
import { Toast, ToastState } from "../components/Toast";
import { useAuth } from "../state/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setToast(null);
    try {
      await login(email, password);
      navigate("/");
    } catch (error) {
      setToast({ type: "error", message: getErrorMessage(error) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <Toast toast={toast} />
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-lg bg-blue-600 text-white">
            <LockKeyhole className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-slate-950">Banking Controls Login</h1>
          <p className="mt-2 text-sm text-slate-500">Access banking workflows and audit evidence.</p>
        </div>
        <form className="card space-y-4 p-6" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <button className="btn-primary w-full" disabled={loading} type="submit">
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {loading ? "Signing in" : "Sign in"}
          </button>
          <p className="text-center text-sm text-slate-500">
            Need an account?{" "}
            <Link className="font-semibold text-blue-700" to="/register">
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
