import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { useStore, money, iso } from "../store";
import { Title, Modal, Empty, TxCard } from "../ui";
export default function Transactions({ type }) {
  const { tx, categories, cat, toast, saveTx, deleteTx } = useStore();
  const [f, setF] = useState({
    q: "",
    type: type || "",
    cat: "",
    from: "",
    to: "",
    sort: "new",
  });
  const [edit, setEdit] = useState(null),
    [del, setDel] = useState(null);
  const bind = (k) => ({
    className: "inp",
    "aria-label": k,
    value: f[k],
    onChange: (e) =>
      setF({ ...f, [k]: e.target.value, ...(k === "type" && { cat: "" }) }),
  });
  const sorts = {
    new: (a, b) => b.date.localeCompare(a.date),
    old: (a, b) => a.date.localeCompare(b.date),
    high: (a, b) => b.amount - a.amount,
    low: (a, b) => a.amount - b.amount,
  };
  const list = tx
    .filter(
      (t) =>
        (!f.type || t.type === f.type) &&
        (!f.cat || t.categoryId === f.cat) &&
        (!f.from || t.date >= f.from) &&
        (!f.to || t.date <= f.to) &&
        (t.title + t.notes).toLowerCase().includes(f.q.toLowerCase()),
    )
    .sort(sorts[f.sort]);
  const opts = (ty) =>
    categories
      .filter((c) => !ty || c.type === ty)
      .map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
          {!ty && ` (${c.type})`}
        </option>
      ));
  const save = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    d.amount = +d.amount;
    d.title = d.title.trim();
    if (!d.title) return toast("Enter a title", true);
    if (await saveTx({ ...d, id: edit.id })) setEdit(null);
  };
  const blank = (ty) => ({
    type: ty,
    title: "",
    amount: "",
    categoryId: "",
    date: iso(new Date()),
    notes: "",
  });
  return (
    <>
      <Title
        action={
          <button
            className="btn"
            onClick={() => setEdit(blank(type || "expense"))}
          >
            Add {type || "transaction"}
          </button>
        }
      >
        {type === "income" ? "Income" : type ? "Expenses" : "Transactions"}
      </Title>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
        <input placeholder="Search" {...bind("q")} />
        {!type && (
          <select {...bind("type")}>
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>
        )}
        <select {...bind("cat")}>
          <option value="">All categories</option>
          {opts(f.type)}
        </select>
        <input type="date" {...bind("from")} />
        <input type="date" {...bind("to")} />
        <select {...bind("sort")}>
          <option value="new">Newest first</option>
          <option value="old">Oldest first</option>
          <option value="high">Highest amount</option>
          <option value="low">Lowest amount</option>
        </select>
      </div>
      <div className="card">
        {!list.length && <Empty text="No matching transactions." />}
        {list.map((t) => (
          <div
            key={t.id}
            tabIndex={0}
            className="group relative flex items-center gap-3 py-3 px-2 rounded-lg border-b border-slate-100 text-sm hover:bg-slate-50"
          >
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{t.title}</p>
              <p className="text-xs text-slate-500">
                {t.type === "income" ? "Income" : "Expense"},{" "}
                {cat(t.categoryId).name}, {t.date}
              </p>
              {t.notes && (
                <p className="text-xs text-slate-500 break-words">{t.notes}</p>
              )}
            </div>
            <b
              className={
                t.type === "income" ? "text-emerald-600" : "text-rose-600"
              }
            >
              {t.type === "income" ? "+" : "−"}
              {money(t.amount)}
            </b>
            <TxCard t={t} />
            <button aria-label="Edit" onClick={() => setEdit(t)}>
              <Pencil size={16} />
            </button>
            <button aria-label="Delete" onClick={() => setDel(t)}>
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
      {edit && (
        <Modal
          title={edit.id ? "Edit transaction" : "Add transaction"}
          onClose={() => setEdit(null)}
        >
          <form onSubmit={save} className="space-y-3">
            {!type && (
              <select
                name="type"
                className="inp"
                aria-label="Type"
                value={edit.type}
                onChange={(e) =>
                  setEdit({ ...edit, type: e.target.value, categoryId: "" })
                }
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            )}
            {type && <input type="hidden" name="type" value={edit.type} />}
            <input
              className="inp"
              name="title"
              placeholder="Title"
              defaultValue={edit.title}
              required
            />
            <input
              className="inp"
              name="amount"
              type="number"
              min="1"
              step="0.01"
              placeholder="Amount (₹)"
              defaultValue={edit.amount}
              required
            />
            <select
              key={edit.type}
              className="inp"
              name="categoryId"
              aria-label="Category"
              defaultValue={edit.categoryId}
              required
            >
              <option value="">Select category</option>
              {opts(edit.type)}
            </select>
            <input
              className="inp"
              name="date"
              type="date"
              aria-label="Date"
              defaultValue={edit.date}
              required
            />
            <textarea
              className="inp"
              name="notes"
              placeholder="Notes (optional)"
              defaultValue={edit.notes}
            />
            <button className="btn w-full">Save transaction</button>
          </form>
        </Modal>
      )}
      {del && (
        <Modal title="Delete transaction?" onClose={() => setDel(null)}>
          <p className="text-sm mb-4">“{del.title}” will be removed.</p>
          <button
            className="btn"
            onClick={async () => {
              if (await deleteTx(del.id)) setDel(null);
            }}
          >
            Delete
          </button>
        </Modal>
      )}
    </>
  );
}
