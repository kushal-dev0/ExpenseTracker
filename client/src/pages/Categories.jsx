import { useState } from "react";
import { useStore } from "../store";
import { Title, Modal } from "../ui";
export default function Categories() {
  const { categories, saveCategory, deleteCategory, tx, toast } = useStore(),
    [edit, setEdit] = useState(null),
    [del, setDel] = useState(null);
  const save = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    d.name = d.name.trim();
    if (
      !d.name ||
      categories.some(
        (c) =>
          c.id !== edit.id &&
          c.type === edit.type &&
          c.name.toLowerCase() === d.name.toLowerCase(),
      )
    )
      return toast("Enter a unique name", true);
    if (await saveCategory({ ...d, type: edit.type, id: edit.id }))
      setEdit(null);
  };
  const remove = (c) =>
    tx.some((t) => t.categoryId === c.id)
      ? toast("This category has transactions. Move them first.", true)
      : setDel(c);
  return (
    <>
      <Title>Categories</Title>
      <div className="grid md:grid-cols-2 gap-4">
        {["income", "expense"].map((type) => (
          <section key={type} className="card">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold">
                {type === "income" ? "Income" : "Expense"} categories
              </h2>
              <button
                className="ghost"
                onClick={() => setEdit({ type, name: "", color: "#4f46e5" })}
              >
                Add
              </button>
            </div>
            {categories
              .filter((c) => c.type === type)
              .map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 py-2 border-t border-slate-100 text-sm"
                >
                  <i
                    className="size-3 rounded-full"
                    style={{ background: c.color }}
                  />
                  <span className="flex-1">{c.name}</span>
                  <button
                    className="text-indigo-600"
                    onClick={() => setEdit(c)}
                  >
                    Edit
                  </button>
                  <button className="text-rose-600" onClick={() => remove(c)}>
                    Delete
                  </button>
                </div>
              ))}
          </section>
        ))}
      </div>
      {edit && (
        <Modal
          title={edit.id ? "Edit category" : "Add category"}
          onClose={() => setEdit(null)}
        >
          <form onSubmit={save} className="space-y-3">
            <input
              className="inp"
              name="name"
              placeholder="Name"
              defaultValue={edit.name}
              required
            />
            <label className="flex gap-3 text-sm items-center">
              Colour
              <input type="color" name="color" defaultValue={edit.color} />
            </label>
            <button className="btn w-full">Save category</button>
          </form>
        </Modal>
      )}
      {del && (
        <Modal title="Delete category?" onClose={() => setDel(null)}>
          <p className="text-sm mb-4">“{del.name}” will be removed.</p>
          <button
            className="btn"
            onClick={async () => {
              if (await deleteCategory(del.id)) setDel(null);
            }}
          >
            Delete
          </button>
        </Modal>
      )}
    </>
  );
}
