import { useStore } from "../store";
import { Title } from "../ui";
const fields = [
  ["name", "Full name", "text", 60],
  ["email", "Email", "email", 100],
  ["dob", "Date of birth", "date"],
  ["role", "Working role", "text", 60],
  ["phone", "Phone", "tel", 20],
  ["location", "City", "text", 60],
];
export function Profile() {
  const { user, tx, updateProfile } = useStore();
  const stats = [
    [
      "Member since",
      user.createdAt
        ? new Date(user.createdAt).toLocaleDateString("en-IN", {
            month: "short",
            year: "numeric",
          })
        : "-",
    ],
    ["Transactions", tx.length],
    ["Working role", user.role || "Not added"],
  ];
  return (
    <div className="max-w-3xl mx-auto">
      <Title>Profile</Title>
      <section className="card !p-0 overflow-hidden mb-4">
        <div className="h-28 bg-linear-to-r from-indigo-600 to-violet-500" />
        <div className="px-6 pb-6 text-center">
          <div className="-mt-10 mx-auto size-20 rounded-full border-4 border-white bg-indigo-50 text-indigo-700 grid place-items-center text-2xl font-bold">
            {user.name
              .split(/\s+/)
              .map((w) => w[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </div>
          <h2 className="text-xl font-semibold mt-2">{user.name}</h2>
          <p className="text-sm text-slate-500 break-words">{user.email}</p>
          <dl className="grid sm:grid-cols-3 gap-3 mt-5">
            {stats.map(([k, v]) => (
              <div key={k} className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">{k}</dt>
                <dd className="font-semibold break-words">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          updateProfile(Object.fromEntries(new FormData(e.target)));
        }}
      >
        <h2 className="font-semibold mb-4">Personal details</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {fields.map(([k, l, type, max]) => (
            <label key={k} className="block text-sm font-medium">
              {l}
              <input
                className="inp mt-1 font-normal"
                name={k}
                type={type}
                maxLength={max}
                required={k === "name" || k === "email"}
                defaultValue={user[k] || ""}
              />
            </label>
          ))}
        </div>
        <div className="text-right mt-5">
          <button className="btn">Save changes</button>
        </div>
      </form>
    </div>
  );
}
