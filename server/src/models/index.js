import mongoose from "mongoose";
const { Schema, model } = mongoose;
const toJSON = {
  transform: (_, r) => {
    r.id = r._id;
    delete r._id;
    delete r.__v;
    delete r.password;
    delete r.userId;
    if (r.dob) r.dob = r.dob.toISOString().slice(0, 10);
    if (r.date) r.date = r.date.toISOString().slice(0, 10);
    return r;
  },
};
const userId = {
  type: Schema.Types.ObjectId,
  ref: "User",
  required: true,
  index: true,
};
const type = { type: String, enum: ["income", "expense"], required: true };
export const User = model(
  "User",
  new Schema(
    {
      name: { type: String, required: true, trim: true, maxlength: 60 },
      email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^\S+@\S+\.\S+$/,
      },
      password: { type: String, required: true, select: false },
      dob: { type: Date, validate: (v) => !v || v <= new Date() },
      role: { type: String, trim: true, maxlength: 60 },
      phone: { type: String, trim: true, maxlength: 20 },
      location: { type: String, trim: true, maxlength: 60 },
    },
    { timestamps: true, toJSON },
  ),
);
const category = new Schema(
  {
    userId,
    type,
    name: { type: String, required: true, trim: true, maxlength: 40 },
    icon: { type: String, default: "tag", maxlength: 30 },
    color: { type: String, default: "#4f46e5", match: /^#[0-9a-f]{6}$/i },
  },
  { toJSON },
);
category.index(
  { userId: 1, type: 1, name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);
export const Category = model("Category", category);
const tx = new Schema(
  {
    userId,
    type,
    title: { type: String, required: true, trim: true, maxlength: 100 },
    amount: { type: Number, required: true, min: 0.01, max: 1e10 },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    date: { type: Date, required: true },
    notes: { type: String, maxlength: 500, default: "" },
  },
  { timestamps: true, toJSON },
);
tx.index({ userId: 1, date: -1 });
export const Transaction = model("Transaction", tx);
