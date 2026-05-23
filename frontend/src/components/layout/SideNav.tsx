import { NavLink } from "react-router-dom";

const linkClass =
  "block px-4 py-3 rounded-2xl text-white/80 hover:text-white hover:bg-white/10";

export default function SideNav() {
  return (
    <aside className="w-[260px] p-4 hidden md:block">
      <div className="glass rounded-3xl p-4 space-y-2">
        <NavLink
          to="/dashboard"
          end
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-white/10 text-white" : ""}`
          }
        >
          Home
        </NavLink>

        <NavLink
          to="/dashboard/query-text"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-white/10 text-white" : ""}`
          }
        >
          Query Text
        </NavLink>

        <NavLink
          to="/dashboard/query-file"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-white/10 text-white" : ""}`
          }
        >
          Query File
        </NavLink>

        <NavLink
          to="/dashboard/history"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-white/10 text-white" : ""}`
          }
        >
          History
        </NavLink>
      </div>
    </aside>
  );
}
