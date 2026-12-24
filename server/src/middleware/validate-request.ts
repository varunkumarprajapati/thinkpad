import type { Request, RequestHandler, Response } from "express";
import type { z } from "zod";
import { requestValidationError } from "./validation-error.ts";

export type ValidatedRequestLocals<T> = {
  validatedRequest: z.output<T>;
};

export function validateRequest<T extends z.ZodType>(schema: T): RequestHandler {
  return async (
    req: Request,
    res: Response,
    next,
  ) => {
    const result = await schema.safeParseAsync({
      params: req.params,
      query: req.query,
      body: req.body ?? {},
    });

    if (!result.success) {
      throw requestValidationError(result.error);
    }

    res.locals.validatedRequest = result.data;
    next();
  };
}
