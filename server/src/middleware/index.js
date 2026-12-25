import jwt from "jsonwebtoken";
export const fail = (status, message) =>
  Object.assign(new Error(message), { status });
export function auth(req, res, next) {
  try {
    req.userId = jwt.verify(req.cookies.token, process.env.JWT_SECRET).id;
    next();
  } catch {
    next(fail(401, "Please log in"));
  }
}
export function errors(err, req, res, next) {
  let status = err.status || 500,
    message = err.message;
  if (err.name === "ValidationError" || err.name === "CastError") {
    status = 400;
    message = "Check the values you entered";
  }
  if (err.code === 11000) {
    status = 409;
    message = "That already exists";
  }
  if (status === 500) {
    console.error(err);
    message = "Something went wrong";
  }
  res.status(status).json({ message });
}
