import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";

import { apiLogin } from "../../api/auth.api";
import { useAuth } from "../../auth/useAuth";

export default function Login() {
  const nav = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return email.trim().length > 3 && password.trim().length >= 1;
  }, [email, password]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);

    if (!email.trim() || !password.trim()) {
      setErr("Email and password are required.");
      return;
    }

    try {
      setLoading(true);

      const data = await apiLogin({ email: email.trim(), password });

      // expected:
      // { access_token, user? }
      const token = (data as any).access_token || (data as any).accessToken;
      if (!token) throw new Error("Token missing in login response");

      // ✅ user optional
      login(token, (data as any).user ?? null);

      nav("/dashboard", { replace: true });
    } catch (error: any) {
      const msg =
        error?.response?.data?.detail ||
        error?.message ||
        "Login failed. Try again.";
      setErr(String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* premium background accents */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#28623a]/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-white/5 blur-3xl" />

      <div className="min-h-screen grid lg:grid-cols-2">
        {/* LEFT BRAND PANEL */}
        <div className="hidden lg:flex flex-col justify-between p-10">
          <div className="glass-soft rounded-[32px] p-7 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-white/8 border border-white/12 flex items-center justify-center">
                <Sparkles className="h-6 w-6 text-emerald-200" />
              </div>
              <div>
                <div className="text-xl font-black tracking-tight">
                  Research <span className="text-emerald-200">Assistant</span>
                </div>
                <div className="text-sm text-white/65">
                  Prediction • Papers • History
                </div>
              </div>
            </div>

            <div className="mt-10">
              <div className="text-3xl font-black leading-tight">
                Predict subjects,
                <br />
                fetch top research papers
              </div>
              <p className="mt-3 text-white/70 max-w-md leading-relaxed">
                Your ML model predicts the subject area. Then we fetch the best 10
                papers from multiple academic sources.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3">
              <div className="glass rounded-3xl p-4 border border-white/10">
                <div className="text-xs text-white/60">Pipeline</div>
                <div className="mt-1 font-extrabold">Model → Papers</div>
                <div className="text-xs text-white/55 mt-1">Fast & accurate</div>
              </div>
              <div className="glass rounded-3xl p-4 border border-white/10">
                <div className="text-xs text-white/60">Storage</div>
                <div className="mt-1 font-extrabold">MongoDB</div>
                <div className="text-xs text-white/55 mt-1">Saved history</div>
              </div>
            </div>
          </div>

          <div className="text-xs text-white/45 pl-2 pb-3">
            © {new Date().getFullYear()} Research Paper Assistant
          </div>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className="flex items-center justify-center p-6 md:p-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="w-full max-w-md glass rounded-[32px] p-7 md:p-8 border border-white/10"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black tracking-tight">Login</h1>
                <p className="mt-2 text-white/70 text-sm">
                  Enter your credentials to access dashboard.
                </p>
              </div>
              <div className="h-11 w-11 rounded-2xl bg-white/7 border border-white/10 flex items-center justify-center">
                <Lock className="h-5 w-5 text-emerald-200" />
              </div>
            </div>

            <form className="mt-7 space-y-4" onSubmit={onSubmit}>
              {/* Email */}
              <div>
                <label className="label">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                  <input
                    className="input pl-11"
                    type="email"
                    placeholder="you@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                  <input
                    className="input pl-11 pr-12"
                    type={show ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 btn-secondary px-3 py-2 rounded-xl"
                    onClick={() => setShow((v) => !v)}
                  >
                    {show ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Error */}
              {err && (
                <div className="glass-soft border border-red-400/25 text-red-200 rounded-2xl p-3 text-sm">
                  {err}
                </div>
              )}

              <button
                className="btn-primary w-full"
                disabled={loading || !canSubmit}
              >
                {loading ? "Logging in..." : "Login"}
              </button>

              <div className="flex items-center justify-between text-sm pt-2">
                <Link
                  to="/forgot-password"
                  className="text-white/70 hover:text-white transition"
                >
                  Forgot password?
                </Link>

                <Link
                  to="/register"
                  className="text-white/70 hover:text-white transition"
                >
                  Create account
                </Link>
              </div>

              <div className="pt-3">
                <Link to="/" className="btn-secondary w-full text-center">
                  Back to Landing
                </Link>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
