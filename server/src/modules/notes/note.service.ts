import { Types } from "mongoose";
import type { Model } from "mongoose";
import type { NoteFields } from "./note.types.ts";
import type { ListNotesQuery, NoteBody } from "./note.schemas.ts";

export class NoteService {
  private readonly noteModel: Model<NoteFields>;

  constructor(noteModel: Model<NoteFields>) {
    this.noteModel = noteModel;
  }

  getNotes(userId: string, filters: ListNotesQuery) {
    const query = {
      userId: new Types.ObjectId(userId),
      ...(filters.isArchive !== undefined && {
        isArchive: filters.isArchive,
      }),
      ...(filters.isPinned !== undefined && { isPinned: filters.isPinned }),
      ...(filters.color !== undefined && { color: filters.color }),
      ...(filters.label !== undefined && { label: filters.label }),
    };

    return this.noteModel.find(query).sort({ updatedAt: -1 });
  }

  createNote(userId: string, data: NoteBody) {
    const note: Partial<NoteFields> = {
      userId: new Types.ObjectId(userId),
    };

    if (data.title !== undefined) note.title = data.title;
    if (data.content !== undefined) note.content = data.content;
    if (data.isArchive !== undefined) note.isArchive = data.isArchive;
    if (data.isPinned !== undefined) note.isPinned = data.isPinned;
    if (data.color !== undefined) note.color = data.color;
    if (data.background !== undefined) note.background = data.background;
    if (data.label !== undefined) note.label = data.label;
    if (data.reminder !== undefined) note.reminder = data.reminder;

    return this.noteModel.create(note);
  }

  async updateNote(id: string, data: NoteBody): Promise<void> {
    const updates = { ...data };
    if (updates.isArchive) updates.isPinned = false;
    if (updates.isPinned) updates.isArchive = false;

    await this.noteModel.updateOne({ _id: id }, updates);
  }

  async deleteNote(id: string): Promise<void> {
    await this.noteModel.deleteOne({ _id: id });
  }

  getDistinctColors(userId: string) {
    return this.noteModel.distinct("color", {
      userId: new Types.ObjectId(userId),
    });
  }
}
