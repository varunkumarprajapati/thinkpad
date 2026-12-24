import createError from "http-errors";
import type { z } from "zod";

export function formatValidationIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length ? issue.path.join(".") : "request";
      return `${path}: ${issue.message}`;
    })
    .join("; ");
}

export function requestValidationError(error: z.ZodError) {
  return createError.BadRequest(
    `Request validation failed: ${formatValidationIssues(error)}`,
  );
}
