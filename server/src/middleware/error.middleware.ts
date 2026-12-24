import type { ErrorRequestHandler } from "express";
import createHttpError from "http-errors";

function isDuplicateKeyError(
  error: unknown,
): error is { code: number } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);

  console.error({ err: error });

  if (createHttpError.isHttpError(error)) {
    return res
      .status(error.statusCode)
      .json({ error: error.name, message: error.message });
  }

  if (isDuplicateKeyError(error)) {
    return res
      .status(409)
      .json({ error: "ConflictError", message: "Email already in use." });
  }

  const message =
    error instanceof Error ? error.message : "Internal Server Error";

  return res
    .status(500)
    .json({ error: "InternalServerError", message, success: false });
};

export default errorHandler;
