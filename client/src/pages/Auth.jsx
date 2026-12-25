import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Check, Circle, LoaderCircle } from "lucide-react";
import { useStore } from "../store";
import { ThemeToggle } from "../ui";
export default function Auth({ register }) {
  const { login } = useStore();
  const [f, setF] = useState({
      name: "",
      email: "",
      password: "",
      confirm: "",
    }),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false);
  const rules = [
    ["At least 8 characters", f.password.length >= 8],
    ["One uppercase letter", /[A-Z]/.test(f.password)],
    ["One number", /\d/.test(f.password)],
    ["Passwords match", !!f.confirm && f.password === f.confirm],
  ];
  const score = rules.slice(0, 3).filter((r) => r[1]).length;
  const ready = !register || rules.every((r) => r[1]);
  const submit = (e) => {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    login(register ? "register" : "login", f).then(() => setBusy(false));
  };
  const field = (k, label, type, auto) => (
    <label className="block text-sm font-medium">
      {label}
      <span className="relative block mt-1">
        <input
          className="inp font-normal"
          type={type === "password" && show ? "text" : type}
          autoComplete={auto}
          required
          value={f[k]}
          onChange={(e) => setF({ ...f, [k]: e.target.value })}
        />
        {k === "password" && (
          <button
            type="button"
            className="absolute right-3 top-3 text-slate-500"
            onClick={() => setShow(!show)}
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </span>
    </label>
  );
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <aside className="hidden lg:flex flex-col justify-center gap-8 p-16 bg-linear-to-br from-[#131a3a] to-[#312a78] text-white">
        <b className="text-2xl">Vaultly</b>
        <h2 className="text-4xl font-semibold leading-tight">
          See where your money goes.
        </h2>
        <div className="max-w-sm rounded-2xl bg-white/10 border border-white/15 p-6">
          <p className="text-sm text-indigo-200">Sample month</p>
          <p className="text-3xl font-semibold my-2">₹56,050 saved</p>
          {[
            ["Rent", 80, "bg-indigo-400"],
            ["Food", 35, "bg-emerald-400"],
            ["Shopping", 22, "bg-rose-400"],
          ].map(([n, w, c]) => (
            <div key={n} className="mt-3 text-xs">
              {n}
              <div className="h-2 rounded bg-white/10 mt-1">
                <div
                  className={`h-2 rounded ${c}`}
                  style={{ width: w + "%" }}
                />
              </div>
            </div>
          ))}
        </div>
      </aside>
      <main className="relative grid place-items-center p-5 py-16">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <form
          key={register ? "r" : "l"}
          onSubmit={submit}
          className="pop w-full max-w-sm space-y-4"
        >
          <h1 className="text-2xl font-semibold">
            {register ? "Create your account" : "Welcome back"}
          </h1>
          <nav className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 text-sm text-center">
            {[
              ["/login", "Log in", !register],
              ["/register", "Sign up", register],
            ].map(([to, l, on]) => (
              <Link
                key={to}
                to={to}
                className={`rounded-lg py-2 ${on ? "bg-white shadow-sm font-medium" : "text-slate-500"}`}
              >
                {l}
              </Link>
            ))}
          </nav>
          {register && field("name", "Full name", "text", "name")}
          {field("email", "Email", "email", "email")}
          {field(
            "password",
            "Password",
            "password",
            register ? "new-password" : "current-password",
          )}
          {register && (
            <>
              <div className="flex gap-1" aria-hidden="true">
                {[1, 2, 3].map((i) => (
                  <i
                    key={i}
                    className={`h-1.5 flex-1 rounded transition-colors ${score >= i ? ["bg-rose-500", "bg-amber-500", "bg-emerald-500"][score - 1] : "bg-slate-200"}`}
                  />
                ))}
              </div>
              {field("confirm", "Confirm password", "password", "new-password")}
              <ul className="space-y-1 text-xs">
                {rules.map(([t, ok]) => (
                  <li
                    key={t}
                    className={`flex items-center gap-2 ${ok ? "text-emerald-600" : "text-slate-500"}`}
                  >
                    {ok ? <Check size={14} /> : <Circle size={14} />}
                    {t}
                  </li>
                ))}
              </ul>
            </>
          )}
          <button
            className="btn w-full flex justify-center gap-2 py-2.5"
            disabled={busy || !ready}
          >
            {busy && <LoaderCircle size={18} className="animate-spin" />}
            {register ? "Create account" : "Log in"}
          </button>
          <p className="text-xs text-slate-500">
            Your password is stored only as a secure hash.
          </p>
        </form>
      </main>
    </div>
  );
}
