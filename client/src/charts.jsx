import {
  ResponsiveContainer as R,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { useStore, money } from "./store";
import { Empty } from "./ui";
export const total = (l, type) =>
  l.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);
export function monthly(list) {
  const m = {};
  list.forEach((t) => {
    const k = t.date.slice(0, 7);
    m[k] ??= {
      k,
      month: new Date(k + "-01T00:00").toLocaleString("en", { month: "short" }),
      income: 0,
      expense: 0,
    };
    m[k][t.type] += t.amount;
  });
  return Object.values(m)
    .sort((a, b) => a.k.localeCompare(b.k))
    .map((r) => ({ ...r, savings: r.income - r.expense }));
}
const Box = ({ title, empty, children }) => (
  <section className="card">
    <h2 className="font-semibold mb-3">{title}</h2>
    {empty ? (
      <Empty text="No data for this period." />
    ) : (
      <R width="100%" height={260}>
        {children}
      </R>
    )}
  </section>
);
export const Bars = ({ list }) => {
  const d = monthly(list);
  return (
    <Box title="Income vs expenses" empty={!d.length}>
      <BarChart data={d}>
        <XAxis dataKey="month" />
        <YAxis width={45} tickFormatter={(v) => v / 1000 + "k"} />
        <Tooltip formatter={money} />
        <Legend />
        <Bar dataKey="income" name="Income" fill="#059669" />
        <Bar dataKey="expense" name="Expenses" fill="#f43f5e" />
      </BarChart>
    </Box>
  );
};
export const Savings = ({ list }) => {
  const d = monthly(list);
  return (
    <Box title="Savings trend" empty={!d.length}>
      <LineChart data={d}>
        <XAxis dataKey="month" />
        <YAxis width={45} tickFormatter={(v) => v / 1000 + "k"} />
        <Tooltip formatter={money} />
        <Line
          dataKey="savings"
          name="Savings"
          stroke="#4f46e5"
          strokeWidth={2}
        />
      </LineChart>
    </Box>
  );
};
export function Donut({ list, type = "expense" }) {
  const { categories } = useStore(),
    sum = total(list, type);
  const d = categories
    .filter((c) => c.type === type)
    .map((c) => ({
      ...c,
      value: list
        .filter((t) => t.categoryId === c.id)
        .reduce((s, t) => s + t.amount, 0),
    }))
    .filter((c) => c.value);
  return (
    <Box
      title={type === "expense" ? "Spending by category" : "Income by category"}
      empty={!d.length}
    >
      <PieChart>
        <Pie
          data={d}
          dataKey="value"
          nameKey="name"
          innerRadius={50}
          outerRadius={80}
        >
          {d.map((c) => (
            <Cell key={c.id} fill={c.color} />
          ))}
        </Pie>
        <Tooltip formatter={money} />
        <Legend
          formatter={(n, e) =>
            `${n} ${Math.round((e.payload.value / sum) * 100)}%`
          }
        />
      </PieChart>
    </Box>
  );
}
