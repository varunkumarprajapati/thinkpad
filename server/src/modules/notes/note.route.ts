import express from "express";
import auth from "../../middleware/auth.middleware.ts";
import { validateRequest } from "../../middleware/validate-request.ts";
import Note from "./note.model.ts";
import { NoteController } from "./note.controller.ts";
import { NoteService } from "./note.service.ts";
import {
  createNoteRequestSchema,
  deleteNoteRequestSchema,
  distinctColorsRequestSchema,
  getNotesRequestSchema,
  updateNoteRequestSchema,
} from "./note.schemas.ts";

const router = express.Router();
const noteService = new NoteService(Note);
const noteController = new NoteController(noteService);

router.use(auth);
router.get(
  "/",
  validateRequest(getNotesRequestSchema),
  noteController.getNotes,
);
router.post(
  "/create",
  validateRequest(createNoteRequestSchema),
  noteController.createNote,
);
router.patch(
  "/update/:id",
  validateRequest(updateNoteRequestSchema),
  noteController.updateNote,
);
router.delete(
  "/delete/:id",
  validateRequest(deleteNoteRequestSchema),
  noteController.deleteNote,
);
router.get(
  "/distinct/colors",
  validateRequest(distinctColorsRequestSchema),
  noteController.getDistinctNoteColors,
);

export default router;
