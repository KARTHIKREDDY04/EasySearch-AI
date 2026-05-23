import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { KeyRound, Mail, Sparkles, Copy } from "lucide-react";

import { apiForgotPassword } from "../../api/auth.api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const canSubmit = useMemo(() => email.trim().length > 3, [email]);

  const copyToken = async () => {
    if (!token) return;
    try {
      await navigator.clipboard.writeText(token);
      setOk("Reset token copied ✅");
      setTimeout(() => setOk(null), 1200);
    } catch {
      // ignore
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setOk(null);
    setToken(null);

    if (!email.trim()) {
      setErr("Enter your email.");
      return;
    }

    try {
      setLoading(true);
      const res = await apiForgotPassword(email.trim());

      // backend may return reset_token or message
      if (res?.reset_token) {
        setToken(res.reset_token);
        setOk("Reset token generated successfully.");
      } else {
        setOk(res?.message || "If account exists, reset token was generated.");
      }
    } catch (error: any) {
      const msg =
        error?.response?.data?.detail || error?.message || "Request failed.";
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
                  Reset access to your workspace
                </div>
              </div>
            </div>

            <div className="mt-10">
              <div className="text-3xl font-black leading-tight">
                Forgot your password?
              </div>
              <p className="mt-3 text-white/70 max-w-md leading-relaxed">
                Enter your email. The backend will generate a reset token. You
                can paste it into the Reset Password page.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3">
              <div className="glass rounded-3xl p-4 border border-white/10">
                <div className="text-xs text-white/60">Secure</div>
                <div className="mt-1 font-extrabold">Token Reset</div>
                <div className="text-xs text-white/55 mt-1">
                  No external email required
                </div>
              </div>
              <div className="glass rounded-3xl p-4 border border-white/10">
                <div className="text-xs text-white/60">Fast</div>
                <div className="mt-1 font-extrabold">Instant</div>
                <div className="text-xs text-white/55 mt-1">
                  Reset immediately
                </div>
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
                <h1 className="text-3xl font-black tracking-tight">
                  Forgot Password
                </h1>
                <p className="mt-2 text-white/70 text-sm">
                  We will generate a reset token for your email.
                </p>
              </div>
              <div className="h-11 w-11 rounded-2xl bg-white/7 border border-white/10 flex items-center justify-center">
                <KeyRound className="h-5 w-5 text-emerald-200" />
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

              {err && (
                <div className="glass-soft border border-red-400/25 text-red-200 rounded-2xl p-3 text-sm">
                  {err}
                </div>
              )}

              {ok && (
                <div className="glass-soft border border-emerald-400/25 text-emerald-200 rounded-2xl p-3 text-sm whitespace-pre-wrap">
                  {ok}
                </div>
              )}

              {/* token output (premium) */}
              {token && (
                <div className="glass-soft border border-white/10 rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-bold text-white">
                      Reset Token
                    </div>
                    <button
                      type="button"
                      onClick={copyToken}
                      className="btn-secondary px-3 py-2 rounded-xl"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 p-3 rounded-2xl bg-black/25 border border-white/10 text-xs text-white/80 break-all">
                    {token}
                  </div>

                  <div className="mt-3 text-xs text-white/60">
                    Next: open{" "}
                    <Link
                      to="/reset-password"
                      className="text-emerald-200 hover:text-emerald-100 font-semibold"
                    >
                      Reset Password
                    </Link>{" "}
                    and paste this token.
                  </div>
                </div>
              )}

              <button
                className="btn-primary w-full"
                disabled={loading || !canSubmit}
              >
                {loading ? "Generating..." : "Generate Reset Token"}
              </button>

              <div className="pt-3 grid grid-cols-2 gap-2">
                <Link to="/login" className="btn-secondary w-full text-center">
                  Back to Login
                </Link>
                <Link to="/" className="btn-secondary w-full text-center">
                  Landing
                </Link>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
