import { createContext, useContext, useState, useEffect, useRef } from "react";
const Ctx = createContext();
export const useStore = () => useContext(Ctx);
export const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(n);
export const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
async function api(path, method = "GET", body) {
  const r = await fetch("/api" + path, {
    method,
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok)
    throw Object.assign(new Error(data?.message || "Cannot reach the server"), {
      status: r.status,
    });
  return data;
}
export function Provider({ children }) {
  const [user, setUser] = useState(),
    [tx, setTx] = useState([]),
    [categories, setCategories] = useState([]),
    [ready, setReady] = useState(false),
    [msg, setMsg] = useState(null),
    busy = useRef(false);
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );
  const toggleTheme = () => {
    const d = !dark;
    document.documentElement.classList.toggle("dark", d);
    localStorage.theme = d ? "dark" : "light";
    setDark(d);
  };
  const toast = (text, error) => setMsg({ text, error });
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => setMsg(null), 3000);
      return () => clearTimeout(t);
    }
  }, [msg]);
  useEffect(() => {
    api("/auth/me")
      .then(setUser)
      .catch((e) => {
        setUser(null);
        if (e.status !== 401) toast(e.message, true);
      });
  }, []);
  const load = async () => {
    try {
      const [t, c] = await Promise.all([
        api("/transactions"),
        api("/categories"),
      ]);
      setTx(t);
      setCategories(c);
      setReady(true);
    } catch (e) {
      toast(e.message, true);
    }
  };
  useEffect(() => {
    setReady(false);
    setTx([]);
    setCategories([]);
    if (user?.id) load();
  }, [user?.id]);
  async function run(fn, ok) {
    if (busy.current) return false;
    busy.current = true;
    try {
      await fn();
      if (ok) toast(ok);
      return true;
    } catch (e) {
      if (e.status === 401 && user) setUser(null);
      toast(e.message, true);
      return false;
    } finally {
      busy.current = false;
    }
  }
  const upsert = (path, set, row, label) =>
    run(async () => {
      const d = await api(
        row.id ? `${path}/${row.id}` : path,
        row.id ? "PUT" : "POST",
        row,
      );
      set((l) => (row.id ? l.map((x) => (x.id === d.id ? d : x)) : [...l, d]));
    }, label + " saved");
  const drop = (path, set, id, label) =>
    run(async () => {
      await api(`${path}/${id}`, "DELETE");
      set((l) => l.filter((x) => x.id !== id));
    }, label + " deleted");
  const value = {
    user,
    ready,
    tx,
    categories,
    dark,
    toggleTheme,
    toast,
    load,
    cat: (id) =>
      categories.find((c) => c.id === id) || {
        name: "Unknown",
        color: "#94a3b8",
      },
    saveTx: (row) => upsert("/transactions", setTx, row, "Transaction"),
    deleteTx: (id) => drop("/transactions", setTx, id, "Transaction"),
    saveCategory: (row) =>
      upsert("/categories", setCategories, row, "Category"),
    deleteCategory: (id) => drop("/categories", setCategories, id, "Category"),
    login: (mode, body) =>
      run(async () => setUser(await api("/auth/" + mode, "POST", body))),
    logout: () =>
      run(async () => {
        await api("/auth/logout", "POST");
        setUser(null);
      }),
    updateProfile: (body) =>
      run(
        async () => setUser(await api("/auth/me", "PUT", body)),
        "Profile saved",
      ),
  };
  return (
    <Ctx.Provider value={value}>
      {children}
      {msg && (
        <div
          role="status"
          className={`pop fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm text-white ${msg.error ? "bg-rose-600" : "bg-emerald-600"}`}
        >
          {msg.text}
        </div>
      )}
    </Ctx.Provider>
  );
}
