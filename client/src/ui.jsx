import { useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { useStore, money } from "./store";
export function ThemeToggle() {
  const { dark, toggleTheme } = useStore();
  return (
    <button
      type="button"
      className="ghost"
      onClick={toggleTheme}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="pop fixed inset-0 z-40 bg-slate-900/40 grid place-items-center p-4">
      <div
        role="dialog"
        aria-label={title}
        className="card w-full max-w-md max-h-full overflow-auto"
      >
        <div className="flex justify-between mb-4">
          <h2 className="font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
export const Title = ({ children, action }) => (
  <div className="flex justify-between items-center gap-3 mb-5">
    <h1 className="text-2xl font-semibold">{children}</h1>
    {action}
  </div>
);
export const Empty = ({
  text = "No transactions yet. Add one to get started.",
}) => <p className="text-sm text-slate-500 py-10 text-center">{text}</p>;
export function TxCard({ t }) {
  const { cat } = useStore(),
    day = (d) =>
      new Date(d).toLocaleDateString("en-IN", { dateStyle: "medium" });
  const rows = [
    ["Type", t.type === "income" ? "Income" : "Expense"],
    ["Category", cat(t.categoryId).name],
    ["Date", day(t.date + "T00:00")],
    ["Added", t.createdAt ? day(t.createdAt) : "Just now"],
    ["Notes", t.notes || "None"],
  ];
  return (
    <div
      role="tooltip"
      className="card pointer-events-none absolute left-2 top-full z-30 w-72 !shadow-xl invisible opacity-0 transition-all group-hover:visible group-hover:opacity-100 group-focus:visible group-focus:opacity-100"
    >
      <p className="font-semibold text-slate-900 break-words">{t.title}</p>
      <p
        className={`text-xl font-semibold mb-2 ${t.type === "income" ? "text-emerald-600" : "text-rose-600"}`}
      >
        {money(t.amount)}
      </p>
      <dl className="text-xs space-y-1">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-slate-500">{k}</dt>
            <dd className="text-right text-slate-900 break-words min-w-0">
              {v}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
