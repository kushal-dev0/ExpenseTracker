import { Router } from "express";
import { auth } from "../middleware/index.js";
import * as a from "../controllers/auth.js";
import * as t from "../controllers/transactions.js";
import * as c from "../controllers/categories.js";
import { summary } from "../controllers/analytics.js";
const r = Router();
r.post("/auth/register", a.register)
  .post("/auth/login", a.login)
  .post("/auth/logout", a.logout);
r.use(auth);
r.route("/auth/me").get(a.me).put(a.updateMe);
r.route("/transactions").get(t.list).post(t.create);
r.route("/transactions/:id").get(t.get).put(t.update).delete(t.remove);
r.route("/categories").get(c.list).post(c.create);
r.route("/categories/:id").put(c.update).delete(c.remove);
r.get("/analytics/summary", summary);
export default r;
