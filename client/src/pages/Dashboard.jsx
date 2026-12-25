import { Link } from "react-router-dom";
import { useState } from "react";
import { Wallet, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";
import { useStore, money, iso } from "../store";
import { Bars, Donut, Savings, monthly, total } from "../charts";
import { Title, Empty, TxCard } from "../ui";
export default function Dashboard() {
  const { tx, cat } = useStore(),
    now = new Date(),
    [year, setYear] = useState(String(now.getFullYear()));
  const years = [
    ...new Set([
      String(now.getFullYear()),
      ...tx.map((t) => t.date.slice(0, 4)),
    ]),
  ]
    .sort()
    .reverse();
  const inYear = tx.filter((t) => t.date.startsWith(year)),
    yi = total(inYear, "income"),
    ye = total(inYear, "expense");
  const key = (n) =>
    iso(new Date(now.getFullYear(), now.getMonth() - n, 1)).slice(0, 7);
  const inMonth = (n) => tx.filter((t) => t.date.startsWith(key(n)));
  const stats = (l) => {
    const i = total(l, "income"),
      e = total(l, "expense");
    return [i - e, i, e, i ? ((i - e) / i) * 100 : 0];
  };
  const cur = stats(inMonth(0)),
    prev = stats(inMonth(1)),
    balance = total(tx, "income") - total(tx, "expense");
  const cards = [
    ["Total balance", balance, balance - cur[0], Wallet],
    ["Income this month", cur[1], prev[1], TrendingUp],
    ["Expenses this month", cur[2], prev[2], TrendingDown],
    ["Savings this month", cur[0], prev[0], PiggyBank],
  ];
  const recent = [...tx]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);
  const six = tx.filter((t) => t.date >= key(5));
  return (
    <>
      <Title>Dashboard</Title>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
        {cards.map(([l, v, p, I], i) => {
          const ch = p ? ((v - p) / Math.abs(p)) * 100 : null,
            good = i === 2 ? ch <= 0 : ch >= 0;
          return (
            <div key={l} className="card">
              <div className="flex justify-between text-sm text-slate-500">
                {l}
                <span className="rounded-lg bg-indigo-50 text-indigo-600 p-2">
                  <I size={18} />
                </span>
              </div>
              <p className="text-2xl font-semibold my-2">{money(v)}</p>
              <p
                className={`text-xs ${good ? "text-emerald-600" : "text-rose-600"}`}
              >
                {ch === null
                  ? "No earlier data"
                  : `${ch >= 0 ? "▲" : "▼"} ${Math.abs(ch).toFixed(1)}% vs last month`}
              </p>
            </div>
          );
        })}
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <Bars list={six} />
        <Donut list={inMonth(0)} />
        <section className="card">
          <div className="flex justify-between mb-2">
            <h2 className="font-semibold">Recent transactions</h2>
            <Link className="text-sm text-indigo-600" to="/transactions">
              View all
            </Link>
          </div>
          {!recent.length && <Empty />}
          {recent.map((t) => (
            <div
              key={t.id}
              tabIndex={0}
              className="group relative flex justify-between gap-3 py-2 border-t border-slate-100 text-sm"
            >
              <div>
                <p>{t.title}</p>
                <p className="text-xs text-slate-500">
                  {cat(t.categoryId).name}, {t.date}
                </p>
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
            </div>
          ))}
        </section>
        <Savings list={six} />
      </div>
      <section className="card mt-4 max-w-3xl mx-auto">
        <div className="flex justify-between items-center gap-3 mb-4">
          <h2 className="font-semibold">Monthly summary</h2>
          <select
            aria-label="Year"
            className="inp !w-auto"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          >
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </div>
        {!inYear.length ? (
          <Empty text="No transactions in this year." />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm text-center whitespace-nowrap">
              <thead className="bg-indigo-50 text-indigo-700">
                <tr>
                  {["Month", "Income", "Expenses", "Savings"].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthly(inYear).map((r) => (
                  <tr
                    key={r.k}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 font-medium">{r.month}</td>
                    <td className="text-emerald-600">{money(r.income)}</td>
                    <td className="text-rose-600">{money(r.expense)}</td>
                    <td className="font-medium">{money(r.savings)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-100 font-bold border-t-2 border-slate-300">
                <tr>
                  <td className="px-4 py-3">Total {year}</td>
                  <td className="text-emerald-600">{money(yi)}</td>
                  <td className="text-rose-600">{money(ye)}</td>
                  <td>{money(yi - ye)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
