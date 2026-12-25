import { Category, Transaction } from "../models/index.js";
import { fail } from "../middleware/index.js";
const pick = (b) =>
  Object.fromEntries(
    ["name", "icon", "color"]
      .filter((k) => b[k] !== undefined)
      .map((k) => [k, b[k]]),
  );
export const list = async (req, res) =>
  res.json(await Category.find({ userId: req.userId }));
export const create = async (req, res) =>
  res
    .status(201)
    .json(
      await Category.create({
        ...pick(req.body),
        type: req.body.type,
        userId: req.userId,
      }),
    );
export async function update(req, res) {
  const c = await Category.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    pick(req.body),
    { new: true, runValidators: true },
  );
  if (!c) throw fail(404, "Category not found");
  res.json(c);
}
export async function remove(req, res) {
  const q = { _id: req.params.id, userId: req.userId };
  if (
    await Transaction.exists({ userId: req.userId, categoryId: req.params.id })
  )
    throw fail(409, "This category has transactions. Move them first.");
  if (!(await Category.findOneAndDelete(q)))
    throw fail(404, "Category not found");
  res.status(204).end();
}
