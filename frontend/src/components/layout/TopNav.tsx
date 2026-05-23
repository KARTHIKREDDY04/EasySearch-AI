import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import BackNextButtons from "../common/BackNextButtons";

export default function TopNav() {
  const nav = useNavigate();
  const { user, logout } = useAuth();

  return (
    <div className="sticky top-0 z-50 glass border-b border-white/10">
      <div className="container-xl flex items-center justify-between px-4 py-3">
        <div
          className="font-extrabold tracking-tight cursor-pointer"
          onClick={() => nav("/dashboard")}
        >
          Research Assistant
        </div>

        <div className="flex items-center gap-3">
          <BackNextButtons />

          <div className="text-sm text-white/70 hidden sm:block">
            {user?.email || "Logged in"}
          </div>

          <button
            className="btn-secondary"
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
  );
}
