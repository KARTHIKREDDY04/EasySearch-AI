// src/pages/Dashboard/Profile.tsx
import { useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";

const fade = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

function maskToken(t?: string | null) {
  if (!t) return "N/A";
  if (t.length <= 18) return t;
  return `${t.slice(0, 10)}…${t.slice(-8)}`;
}

export default function Profile() {
  const nav = useNavigate();
  const { user, accessToken, logout } = useAuth();

  const initials = useMemo(() => {
    const email = (user?.email || "").trim();
    if (!email) return "U";
    return email.slice(0, 2).toUpperCase();
  }, [user?.email]);

  return (
    <motion.div
      variants={fade}
      initial="hidden"
      animate="show"
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-5"
    >
      {/* Header card */}
      <div className="glass rounded-[32px] p-6 md:p-7 glow-hover">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">
              Profile
            </h1>
            <p className="mt-2 text-white/70">
              Account details and session controls.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-white/8 border border-white/12 flex items-center justify-center font-black shadow">
              {initials}
            </div>
          </div>
        </div>
      </div>

      {/* Info grid */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="glass rounded-[28px] p-6 border border-white/10">
          <div className="text-sm text-white/60">User ID</div>
          <div className="mt-2 text-base font-semibold break-all">
            {user?.id || "N/A"}
          </div>

          <div className="mt-5 text-sm text-white/60">Email</div>
          <div className="mt-2 text-base font-semibold break-all">
            {user?.email || "N/A"}
          </div>
        </div>

        <div className="glass rounded-[28px] p-6 border border-white/10">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm text-white/60">Session Token</div>
              <div className="mt-2 text-base font-semibold break-all">
                {maskToken(accessToken)}
              </div>
            </div>

            {accessToken && (
              <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/20 text-emerald-200">
                Active
              </span>
            )}
          </div>

          <div className="mt-5 glass-soft rounded-[22px] p-4 border border-white/10">
            <div className="text-sm font-bold text-white">Security Tips</div>
            <ul className="mt-2 text-sm text-white/70 space-y-1 list-disc pl-5">
              <li>Do not share your access token.</li>
              <li>Logout if using public systems.</li>
              <li>Use strong password + reset often.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="glass rounded-[28px] p-6 border border-white/10">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div className="text-lg font-black">Actions</div>
            <div className="text-sm text-white/70 mt-1">
              Manage your session and navigation.
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <button
              className="btn-secondary w-full sm:w-auto"
              onClick={() => nav("/dashboard", { replace: true })}
            >
              Go to Dashboard
            </button>

            <button
              className="btn-secondary w-full sm:w-auto"
              onClick={() => window.location.reload()}
            >
              Refresh
            </button>

            <button
              className="btn-primary w-full sm:w-auto"
              onClick={() => {
                logout();
                nav("/login", { replace: true });
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
