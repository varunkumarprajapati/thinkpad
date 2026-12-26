import createHttpError from "http-errors";
import type { Request, Response } from "express";
import type { NoteService } from "./note.service.ts";
import type { ListNotesQuery, NoteBody } from "./note.schemas.ts";

type ValidatedRequest = {
  params?: { id: string };
  query?: ListNotesQuery;
  body?: NoteBody;
};

function getValidatedRequest(res: Response): ValidatedRequest {
  return (
    res.locals as {
      validatedRequest: ValidatedRequest;
    }
  ).validatedRequest;
}

function getUserId(req: Request): string {
  const userId = req.user?._id;
  if (!userId) throw createHttpError.Unauthorized("No Access Token Provided");
  return userId.toString();
}

export class NoteController {
  private readonly noteService: NoteService;

  constructor(noteService: NoteService) {
    this.noteService = noteService;
  }

  getNotes = async (req: Request, res: Response): Promise<void> => {
    const { query = {} } = getValidatedRequest(res);
    const notes = await this.noteService.getNotes(getUserId(req), query);
    res.json(notes);
  };

  createNote = async (req: Request, res: Response): Promise<void> => {
    const { body = {} } = getValidatedRequest(res);
    const note = await this.noteService.createNote(getUserId(req), body);
    res.status(201).json(note);
  };

  updateNote = async (req: Request, res: Response): Promise<void> => {
    const { params, body = {} } = getValidatedRequest(res);
    if (!params) throw createHttpError.BadRequest("Note id is required");
    await this.noteService.updateNote(params.id, body);
    res.status(204).json();
  };

  deleteNote = async (req: Request, res: Response): Promise<void> => {
    const { params } = getValidatedRequest(res);
    if (!params) throw createHttpError.BadRequest("Note id is required");
    await this.noteService.deleteNote(params.id);
    res.status(204).json();
  };

  getDistinctNoteColors = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const colors = await this.noteService.getDistinctColors(getUserId(req));
    res.json(colors);
  };
}
