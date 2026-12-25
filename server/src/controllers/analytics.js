import mongoose from "mongoose";
import { Transaction } from "../models/index.js";
export async function summary(req, res) {
  const { from, to } = req.query,
    match = { userId: new mongoose.Types.ObjectId(req.userId) };
  if (from || to)
    match.date = {
      ...(from && { $gte: new Date(from) }),
      ...(to && { $lte: new Date(to) }),
    };
  const sum = (t) => ({
      $sum: { $cond: [{ $eq: ["$type", t] }, "$amount", 0] },
    }),
    sums = { income: sum("income"), expense: sum("expense") };
  const [r] = await Transaction.aggregate([
    { $match: match },
    {
      $facet: {
        totals: [{ $group: { _id: null, ...sums } }],
        monthly: [
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m", date: "$date" } },
              ...sums,
            },
          },
          { $addFields: { savings: { $subtract: ["$income", "$expense"] } } },
          { $sort: { _id: 1 } },
        ],
        categories: [
          {
            $group: {
              _id: { categoryId: "$categoryId", type: "$type" },
              total: { $sum: "$amount" },
            },
          },
          { $sort: { total: -1 } },
        ],
      },
    },
  ]);
  const { income = 0, expense = 0 } = r.totals[0] || {};
  res.json({
    income,
    expense,
    balance: income - expense,
    savings: income - expense,
    monthly: r.monthly,
    expenseByCategory: r.categories.filter((c) => c._id.type === "expense"),
    incomeByCategory: r.categories.filter((c) => c._id.type === "income"),
  });
}
