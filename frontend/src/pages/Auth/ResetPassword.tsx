import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, KeyRound, Lock, Sparkles } from "lucide-react";

import { apiResetPassword } from "../../api/auth.api";

export default function ResetPassword() {
  const nav = useNavigate();

  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const strength = useMemo(() => {
    const p = newPassword || "";
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score; // 0..4
  }, [newPassword]);

  const strengthText = useMemo(() => {
    if (!newPassword) return "—";
    if (strength <= 1) return "Weak";
    if (strength === 2) return "Medium";
    if (strength === 3) return "Strong";
    return "Very strong";
  }, [strength, newPassword]);

  const canSubmit = useMemo(() => {
    return token.trim().length > 10 && newPassword.trim().length >= 6;
  }, [token, newPassword]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setOk(null);

    if (!token.trim() || !newPassword.trim()) {
      setErr("Token and new password are required.");
      return;
    }

    if (newPassword.trim().length < 6) {
      setErr("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      await apiResetPassword(token.trim(), newPassword.trim());
      setOk("Password reset successful. Redirecting to login...");
      setTimeout(() => nav("/login", { replace: true }), 900);
    } catch (error: any) {
      const msg = error?.response?.data?.detail || error?.message || "Reset failed.";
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
                  Reset your password securely
                </div>
              </div>
            </div>

            <div className="mt-10">
              <div className="text-3xl font-black leading-tight">
                Reset Access
              </div>
              <p className="mt-3 text-white/70 max-w-md leading-relaxed">
                Paste your reset token (from Forgot Password) and create a new
                password. After successful reset, you will be redirected to login.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3">
              <div className="glass rounded-3xl p-4 border border-white/10">
                <div className="text-xs text-white/60">Security</div>
                <div className="mt-1 font-extrabold">JWT Accounts</div>
                <div className="text-xs text-white/55 mt-1">Safe sessions</div>
              </div>
              <div className="glass rounded-3xl p-4 border border-white/10">
                <div className="text-xs text-white/60">Password</div>
                <div className="mt-1 font-extrabold">Strength Check</div>
                <div className="text-xs text-white/55 mt-1">Better safety</div>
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
                  Reset Password
                </h1>
                <p className="mt-2 text-white/70 text-sm">
                  Paste token and set a new password.
                </p>
              </div>
              <div className="h-11 w-11 rounded-2xl bg-white/7 border border-white/10 flex items-center justify-center">
                <KeyRound className="h-5 w-5 text-emerald-200" />
              </div>
            </div>

            <form className="mt-7 space-y-4" onSubmit={onSubmit}>
              {/* Token */}
              <div>
                <label className="label">Reset Token</label>
                <input
                  className="input"
                  placeholder="paste token here"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                />
                <div className="mt-2 text-xs text-white/55">
                  Tip: Copy token from Forgot Password page and paste here.
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="label">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                  <input
                    className="input pl-11 pr-12"
                    type={show ? "text" : "password"}
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 btn-secondary px-3 py-2 rounded-xl"
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {/* strength bar */}
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between text-xs text-white/60">
                    <span>Password strength</span>
                    <span className="text-white/80 font-semibold">{strengthText}</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden border border-white/10">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${(Math.min(strength, 4) / 4) * 100}%`,
                        background:
                          strength <= 1
                            ? "rgba(255,92,92,0.85)"
                            : strength === 2
                            ? "rgba(255,206,71,0.85)"
                            : "rgba(52,211,153,0.85)",
                      }}
                    />
                  </div>
                </div>
              </div>

              {err && (
                <div className="glass-soft border border-red-400/25 text-red-200 rounded-2xl p-3 text-sm">
                  {err}
                </div>
              )}
              {ok && (
                <div className="glass-soft border border-emerald-400/25 text-emerald-200 rounded-2xl p-3 text-sm">
                  {ok}
                </div>
              )}

              <button
                className="btn-primary w-full"
                disabled={loading || !canSubmit}
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>

              <div className="pt-3 grid grid-cols-2 gap-2">
                <Link to="/forgot-password" className="btn-secondary w-full text-center">
                  Back
                </Link>
                <Link to="/login" className="btn-secondary w-full text-center">
                  Login
                </Link>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
