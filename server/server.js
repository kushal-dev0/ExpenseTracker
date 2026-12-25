import mongoose from "mongoose";
import app from "./src/app.js";
const { MONGODB_URI, JWT_SECRET, PORT = 4000 } = process.env;
if (!MONGODB_URI || !JWT_SECRET || JWT_SECRET.length < 32)
  throw new Error("Set MONGODB_URI and a JWT_SECRET of 32+ characters in .env");
await mongoose.connect(MONGODB_URI);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
