import { Transaction, Category } from "../models/index.js";
import { fail } from "../middleware/index.js";
const pick = (b) =>
  Object.fromEntries(
    ["title", "amount", "type", "categoryId", "date", "notes"]
      .filter((k) => b[k] !== undefined)
      .map((k) => [k, b[k]]),
  );
  
async function save(doc) {
  await doc.validate();
  if (
    !(await Category.exists({
      _id: doc.categoryId,
      userId: doc.userId,
      type: doc.type,
    }))
  )
    throw fail(400, "Choose a valid category");
  return doc.save();
}
const own = async (req) => {
  const d = await Transaction.findOne({
    _id: req.params.id,
    userId: req.userId,
  });
  if (!d) throw fail(404, "Transaction not found");
  return d;
};
export async function list(req, res) {
  const { type, category, from, to } = req.query,
    q = { userId: req.userId };
  if (type) q.type = type;
  if (category) q.categoryId = category;
  if (from || to)
    q.date = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  res.json(await Transaction.find(q).sort({ date: -1 }));
}
export const get = async (req, res) => res.json(await own(req));
export const create = async (req, res) =>
  res
    .status(201)
    .json(
      await save(new Transaction({ ...pick(req.body), userId: req.userId })),
    );
export async function update(req, res) {
  const d = await own(req);
  d.set(pick(req.body));
  res.json(await save(d));
}
export async function remove(req, res) {
  await (await own(req)).deleteOne();
  res.status(204).end();
}
