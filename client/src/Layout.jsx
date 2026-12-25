import { useState, Suspense } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Tags,
  ChartPie,
  User,
  Menu,
} from "lucide-react";
import { ThemeToggle } from "./ui";
import { useStore } from "./store";
const nav = [
  ["/", "Dashboard", LayoutDashboard],
  ["/transactions", "Transactions", ArrowLeftRight],
  ["/income", "Income", TrendingUp],
  ["/expenses", "Expenses", TrendingDown],
  ["/categories", "Categories", Tags],
  ["/analytics", "Analytics", ChartPie],
  ["/profile", "Profile", User],
];
export default function Layout() {
  const [open, setOpen] = useState(false),
    { user, logout } = useStore(),
    { pathname } = useLocation();
  return (
    <div className="lg:pl-60">
      <header className="sticky top-0 z-10 flex items-center gap-3 px-4 sm:px-8 py-3 bg-white/90 backdrop-blur border-b border-slate-200">
        <button
          className="lg:hidden"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu />
        </button>
        <b className="lg:invisible flex-1">Vaultly</b>
        <ThemeToggle />
      </header>
      {open && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-20 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 w-60 z-30 bg-white border-r border-slate-200 p-4 flex flex-col overflow-auto transition-all duration-300 lg:visible lg:translate-x-0 ${open ? "" : "invisible -translate-x-full"}`}
      >
        <b className="text-xl text-indigo-600 mb-6">Vaultly</b>
        <nav className="flex-1 space-y-1">
          {nav.map(([to, label, I]) => (
            <NavLink
              key={to}
              to={to}
              end
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex gap-3 items-center rounded-lg px-3 py-2 text-sm ${isActive ? "bg-indigo-50 text-indigo-700 font-medium" : "text-slate-600 hover:bg-slate-100"}`
              }
            >
              <I size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-200 pt-3 text-sm">
          <p className="font-medium">{user.name}</p>
          <p className="text-slate-500 truncate">{user.email}</p>
          <button className="text-indigo-600 mt-2" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>
      <main key={pathname} className="pop p-4 sm:p-8 max-w-6xl mx-auto">
        <Suspense
          fallback={
            <div className="card h-64 animate-pulse" role="status">
              Loading…
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
