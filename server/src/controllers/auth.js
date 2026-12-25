import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User, Category } from "../models/index.js";
import { fail } from "../middleware/index.js";
const opts = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};
const str = (v) => (typeof v === "string" ? v : "");
function send(res, user, status = 200) {
  res
    .cookie(
      "token",
      jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" }),
      { ...opts, maxAge: 7 * 864e5 },
    )
    .status(status)
    .json(user);
}
const defaults = {
  income: "Salary,Freelancing,Investments,Business,Gifts,Other",
  expense:
    "Food,Transportation,Shopping,Entertainment,Bills & Utilities,Healthcare,Education,Rent,Travel,Other",
};
const colors = [
  "#4f46e5",
  "#0891b2",
  "#d97706",
  "#db2777",
  "#7c3aed",
  "#059669",
  "#dc2626",
  "#2563eb",
  "#65a30d",
  "#64748b",
];
export async function register(req, res) {
  const password = str(req.body.password);
  if (
    !/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(password) ||
    Buffer.byteLength(password) > 72
  )
    throw fail(
      400,
      "Use 8 to 72 characters with an uppercase letter and a number",
    );
  const user = await User.create({
    name: str(req.body.name),
    email: str(req.body.email),
    password: await bcrypt.hash(password, 12),
  });
  await Category.insertMany(
    Object.entries(defaults).flatMap(([type, n]) =>
      n
        .split(",")
        .map((name, i) => ({ userId: user.id, type, name, color: colors[i] })),
    ),
  );
  send(res, user, 201);
}
export async function login(req, res) {
  const user = await User.findOne({
    email: str(req.body.email).toLowerCase().trim(),
  }).select("+password");
  if (!user || !(await bcrypt.compare(str(req.body.password), user.password)))
    throw fail(401, "Wrong email or password");
  send(res, user);
}
export const logout = (req, res) =>
  res.clearCookie("token", opts).status(204).end();
export async function me(req, res) {
  const user = await User.findById(req.userId);
  if (!user) throw fail(401, "Please log in");
  res.json(user);
}
export async function updateMe(req, res) {
  res.json(
    await User.findByIdAndUpdate(
      req.userId,
      Object.fromEntries(
        ["name", "email", "dob", "role", "phone", "location"].map((k) => [
          k,
          str(req.body[k]),
        ]),
      ),
      { new: true, runValidators: true },
    ),
  );
}
