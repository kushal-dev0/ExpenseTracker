import express from "express";
import cookies from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { fileURLToPath } from "node:url";
import routes from "./routes/index.js";
import { errors } from "./middleware/index.js";
const app = express();
app.set("trust proxy", 1);
app.use(
  ["/api/auth/login", "/api/auth/register"],
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: { message: "Too many attempts. Try again in 15 minutes." },
  }),
);

app.use(express.json({ limit: "20kb" }), cookies());
app.use("/api", routes);
const dist = fileURLToPath(new URL("../../client/dist", import.meta.url));
app.use(express.static(dist));
app.use((req, res, next) =>
  req.method === "GET" && !req.path.startsWith("/api")
    ? res.sendFile("index.html", { root: dist })
    : next(),
);
app.use(errors);
export default app;
