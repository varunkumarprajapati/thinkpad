import { z } from "zod";

const updateUserBodySchema = z
  .object({
    username: z.string().trim().min(1).optional(),
    avatar: z.string().trim().min(1).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one profile field is required",
  });

export const getUserRequestSchema = z.object({});
export const updateUserRequestSchema = z.object({
  body: updateUserBodySchema,
});
export const deleteUserRequestSchema = z.object({});

export type UpdateUserBody = z.output<typeof updateUserBodySchema>;
