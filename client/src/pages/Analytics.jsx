import { useState } from "react";
import { useStore, money, iso } from "../store";
import { Bars, Donut, Savings, total } from "../charts";
import { Title } from "../ui";
export default function Analytics() {
  const { tx } = useStore(),
    [p, setP] = useState("This year"),
    [c, setC] = useState({ from: "", to: "" });
  const n = new Date(),
    y = n.getFullYear(),
    m = n.getMonth(),
    today = iso(n);
  const ranges = {
    "This week": [
      iso(new Date(y, m, n.getDate() - ((n.getDay() + 6) % 7))),
      today,
    ],
    "This month": [iso(new Date(y, m, 1)), today],
    "Last month": [iso(new Date(y, m - 1, 1)), iso(new Date(y, m, 0))],
    "Last 3 months": [iso(new Date(y, m - 2, 1)), today],
    "This year": [y + "-01-01", today],
    Custom: [c.from, c.to || "9999"],
  };
  const [a, b] = ranges[p],
    list = tx.filter((t) => t.date >= a && t.date <= b);
  return (
    <>
      <Title>Analytics</Title>
      <div className="flex flex-wrap gap-2 mb-4">
        {Object.keys(ranges).map((k) => (
          <button
            key={k}
            aria-pressed={p === k}
            className={p === k ? "btn" : "ghost"}
            onClick={() => setP(k)}
          >
            {k}
          </button>
        ))}
        {p === "Custom" &&
          ["from", "to"].map((k) => (
            <input
              key={k}
              type="date"
              aria-label={k}
              className="inp !w-auto"
              value={c[k]}
              onChange={(e) => setC({ ...c, [k]: e.target.value })}
            />
          ))}
      </div>
      <p className="mb-4 text-sm">
        Income{" "}
        <b className="text-emerald-600">{money(total(list, "income"))}</b>,
        expenses{" "}
        <b className="text-rose-600">{money(total(list, "expense"))}</b>
      </p>
      <div className="grid lg:grid-cols-2 gap-4">
        <Bars list={list} />
        <Savings list={list} />
        <Donut list={list} />
        <Donut list={list} type="income" />
      </div>
    </>
  );
}
