const { HttpError } = require("http-errors");

module.exports = (err, req, res, next) => {
  console.error({ err });
  const statusCode = err.status || 500;
  const message = err.message || "Internal Server Error";
  if (err instanceof HttpError) {
    return res
      .status(err.status)
      .json({ error: err.name, message: err.message });
  }

  if (err.code === 11000) {
    return res
      .status(409)
      .json({ error: "ConflictError", message: "Email already in use." });
  }

  return res
    .status(statusCode)
    .json({ error: "InternalServerError", message, success: false });
};
