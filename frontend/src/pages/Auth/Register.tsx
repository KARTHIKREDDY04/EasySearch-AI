import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Sparkles, UserRound, Lock } from "lucide-react";

import { apiRegister } from "../../api/auth.api";

export default function Register() {
  const nav = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [show, setShow] = useState(false);

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return (
      name.trim().length >= 2 &&
      email.trim().length > 3 &&
      password.trim().length >= 6
    );
  }, [name, email, password]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setOk(null);

    if (!name.trim() || !email.trim() || !password.trim()) {
      setErr("Name, email, password are required.");
      return;
    }

    if (password.length < 6) {
      setErr("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      await apiRegister({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      setOk("Account created successfully. Redirecting to login...");
      setTimeout(() => nav("/login", { replace: true }), 900);
    } catch (error: any) {
      const msg =
        error?.response?.data?.detail ||
        error?.message ||
        "Registration failed.";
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
                  Create account to start querying
                </div>
              </div>
            </div>

            <div className="mt-10">
              <div className="text-3xl font-black leading-tight">
                Join the premium
                <br />
                research workspace
              </div>
              <p className="mt-3 text-white/70 max-w-md leading-relaxed">
                Create your account and access the dashboard to run text/file
                queries and fetch top 10 research papers from multiple sources.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3">
              <div className="glass rounded-3xl p-4 border border-white/10">
                <div className="text-xs text-white/60">Secure</div>
                <div className="mt-1 font-extrabold">JWT Auth</div>
                <div className="text-xs text-white/55 mt-1">Protected routes</div>
              </div>
              <div className="glass rounded-3xl p-4 border border-white/10">
                <div className="text-xs text-white/60">Free Papers</div>
                <div className="mt-1 font-extrabold">Top 10</div>
                <div className="text-xs text-white/55 mt-1">
                  Multi-source fetch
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
                <h1 className="text-3xl font-black tracking-tight">Register</h1>
                <p className="mt-2 text-white/70 text-sm">
                  Create your account and start using the assistant.
                </p>
              </div>
              <div className="h-11 w-11 rounded-2xl bg-white/7 border border-white/10 flex items-center justify-center">
                <UserRound className="h-5 w-5 text-emerald-200" />
              </div>
            </div>

            <form className="mt-7 space-y-4" onSubmit={onSubmit}>
              {/* Name */}
              <div>
                <label className="label">Full Name</label>
                <div className="relative">
                  <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                  <input
                    className="input pl-11"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                </div>
              </div>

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
                    autoComplete="new-password"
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

                <div className="mt-2 text-xs text-white/55">
                  Minimum 6 characters.
                </div>
              </div>

              {/* Alerts */}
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
                {loading ? "Creating..." : "Create Account"}
              </button>

              <div className="flex items-center justify-between text-sm pt-2">
                <Link to="/login" className="text-white/70 hover:text-white">
                  Already have account?
                </Link>
                <Link to="/" className="text-white/70 hover:text-white">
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
