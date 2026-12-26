import { z } from "zod";

const noteBodySchema = z
  .object({
    title: z.string().optional(),
    content: z.string().optional(),
    isArchive: z.boolean().optional(),
    isPinned: z.boolean().optional(),
    color: z.string().optional(),
    background: z.string().optional(),
    label: z.string().optional(),
    reminder: z.coerce.date().optional(),
  })
  .strict();

const noteIdParamsSchema = z.object({
  id: z.string().regex(/^[\da-f]{24}$/i, "Invalid note id"),
});

const listQuerySchema = z
  .object({
    isArchive: z.stringbool().optional(),
    isPinned: z.stringbool().optional(),
    color: z.string().optional(),
    label: z.string().optional(),
  })
  .strict();

export const getNotesRequestSchema = z.object({
  query: listQuerySchema,
});

export const createNoteRequestSchema = z.object({
  body: noteBodySchema,
});

export const updateNoteRequestSchema = z.object({
  params: noteIdParamsSchema,
  body: noteBodySchema.refine((data) => Object.keys(data).length > 0, {
    message: "At least one note field is required",
  }),
});

export const deleteNoteRequestSchema = z.object({
  params: noteIdParamsSchema,
});

export const distinctColorsRequestSchema = z.object({});

export type NoteBody = z.output<typeof noteBodySchema>;
export type ListNotesQuery = z.output<typeof listQuerySchema>;
