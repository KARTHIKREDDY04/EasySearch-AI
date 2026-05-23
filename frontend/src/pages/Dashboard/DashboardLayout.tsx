import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import { useAuth } from "../../auth/useAuth";

import {
  Home,
  FileText,
  UploadCloud,
  History,
  User2,
  LogOut,
  Menu,
  X,
  Sparkles,
} from "lucide-react";

const navItems = [
  { to: "/dashboard", label: "Home", icon: Home },
  { to: "/dashboard/query-text", label: "Query Text", icon: FileText },
  { to: "/dashboard/query-file", label: "Query File", icon: UploadCloud },
  { to: "/dashboard/history", label: "History", icon: History },
  { to: "/dashboard/profile", label: "Profile", icon: User2 },
];

function initialsFromEmail(email?: string | null) {
  const e = (email || "").trim();
  if (!e) return "U";
  return e.slice(0, 2).toUpperCase();
}

export default function DashboardLayout() {
  const { logout, user } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);

  const title = useMemo(() => {
    const match = navItems.find((x) => loc.pathname === x.to);
    if (match) return match.label;
    if (loc.pathname.startsWith("/dashboard/query-text")) return "Query Text";
    if (loc.pathname.startsWith("/dashboard/query-file")) return "Query File";
    if (loc.pathname.startsWith("/dashboard/history")) return "History";
    if (loc.pathname.startsWith("/dashboard/profile")) return "Profile";
    return "Dashboard";
  }, [loc.pathname]);

  const onLogout = () => {
    logout();
    nav("/login", { replace: true });
  };

  const email = user?.email || "";
  const initials = initialsFromEmail(email);

  return (
    <div className="min-h-screen flex">
      {/* ---------------- Sidebar (Desktop) ---------------- */}
      <aside className="hidden lg:flex w-80 flex-col glass border-r border-white/10 p-6 relative overflow-hidden">
        {/* premium accents */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#28623a]/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-28 h-80 w-80 rounded-full bg-white/6 blur-3xl" />

        {/* brand */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-white/8 border border-white/12 flex items-center justify-center shadow">
              <Sparkles className="h-5 w-5 text-emerald-200" />
            </div>
            <div>
              <div className="text-lg font-black tracking-tight leading-tight">
                Research <span className="text-emerald-200">Assistant</span>
              </div>
              <p className="text-white/60 text-xs mt-0.5">
                Premium dashboard workspace
              </p>
            </div>
          </div>
        </div>

        {/* nav */}
        <nav className="mt-10 flex flex-col gap-2 relative z-10">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/dashboard"}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 px-4 py-3 rounded-2xl border transition
                   ${
                     isActive
                       ? "bg-white/10 border-white/20 shadow"
                       : "bg-white/0 border-white/0 hover:bg-white/5 hover:border-white/10"
                   }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`h-10 w-10 rounded-2xl flex items-center justify-center border transition
                        ${
                          isActive
                            ? "bg-emerald-400/15 border-emerald-300/25"
                            : "bg-white/6 border-white/10 group-hover:bg-white/10"
                        }`}
                    >
                      <Icon
                        className={`h-5 w-5 transition ${
                          isActive ? "text-emerald-200" : "text-white/80"
                        }`}
                      />
                    </span>

                    <div className="flex-1">
                      <div
                        className={`font-semibold transition ${
                          isActive ? "text-white" : "text-white/80"
                        }`}
                      >
                        {item.label}
                      </div>
                      <div className="text-[11px] text-white/55 -mt-0.5">
                        {item.label === "Home"
                          ? "Overview & quick actions"
                          : item.label === "Query Text"
                          ? "Paste text → papers"
                          : item.label === "Query File"
                          ? "Upload PDF/DOCX → papers"
                          : item.label === "History"
                          ? "Saved results in MongoDB"
                          : "Account details"}
                      </div>
                    </div>

                    <span className="text-white/30 group-hover:text-white/60 transition">
                      →
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* footer user card */}
        <div className="mt-auto pt-6 relative z-10 space-y-3">
          <div className="glass-soft rounded-2xl p-4 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-white/8 border border-white/12 flex items-center justify-center font-black">
                {initials}
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-white/95 truncate">
                  {user?.name || "Welcome"}
                </div>
                <div className="text-xs text-white/60 truncate">
                  {email || "Logged in"}
                </div>
              </div>
            </div>
          </div>

          <button onClick={onLogout} className="btn-secondary w-full">
            <span className="inline-flex items-center justify-center gap-2">
              <LogOut className="h-4 w-4" /> Logout
            </span>
          </button>
        </div>
      </aside>

      {/* ---------------- Mobile Sidebar ---------------- */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] lg:hidden"
          >
            <div
              className="absolute inset-0 bg-black/60"
              onClick={() => setMobileOpen(false)}
            />

            <motion.aside
              initial={{ x: -340, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -340, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="absolute left-0 top-0 h-full w-[88%] max-w-sm glass border-r border-white/10 p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-white/8 border border-white/12 flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-emerald-200" />
                  </div>
                  <div className="text-base font-black">
                    Research <span className="text-emerald-200">Assistant</span>
                  </div>
                </div>

                <button
                  className="btn-secondary px-3 py-2 rounded-xl"
                  onClick={() => setMobileOpen(false)}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="mt-8 flex flex-col gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === "/dashboard"}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-4 py-3 rounded-2xl border transition
                         ${
                           isActive
                             ? "bg-white/10 border-white/20 shadow"
                             : "bg-white/0 border-white/0 hover:bg-white/5 hover:border-white/10"
                         }`
                      }
                    >
                      <span className="h-10 w-10 rounded-2xl bg-white/6 border border-white/10 flex items-center justify-center">
                        <Icon className="h-5 w-5 text-white/85" />
                      </span>
                      <span className="font-semibold text-white/85">
                        {item.label}
                      </span>
                    </NavLink>
                  );
                })}
              </nav>

              <div className="mt-auto pt-8">
                <button onClick={onLogout} className="btn-secondary w-full">
                  <span className="inline-flex items-center justify-center gap-2">
                    <LogOut className="h-4 w-4" /> Logout
                  </span>
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------------- Main ---------------- */}
      <main className="flex-1 min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 glass border-b border-white/10">
          <div className="px-4 md:px-8 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {/* mobile menu */}
              <button
                className="lg:hidden btn-secondary px-3 py-2 rounded-xl"
                onClick={() => setMobileOpen(true)}
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="min-w-0">
                <div className="text-lg md:text-xl font-extrabold tracking-tight truncate">
                  {title}
                </div>
                <div className="text-sm text-white/70 truncate">
                  Predict subject area + fetch top 10 research papers
                </div>
              </div>
            </div>

            {/* right side */}
            <div className="hidden md:flex items-center gap-2">
              <div className="glass-soft px-4 py-2 rounded-2xl border border-white/10 text-sm text-white/70">
                {new Date().toLocaleDateString()}
              </div>

              <button
                className="btn-secondary px-4 py-2 rounded-2xl"
                onClick={() => nav("/dashboard/profile")}
                title="Profile"
              >
                <span className="inline-flex items-center gap-2">
                  <User2 className="h-4 w-4" />
                  {email ? email.split("@")[0] : "Profile"}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Outlet */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="page"
        >
          <div className="container-xl">
            <Outlet />
          </div>
        </motion.div>
      </main>
    </div>
  );
}
