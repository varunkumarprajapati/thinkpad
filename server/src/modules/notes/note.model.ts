import { model, Schema } from "mongoose";
import type { NoteFields } from "./note.types.ts";

const noteSchema = new Schema<NoteFields>(
  {
    title: String,
    content: String,
    isArchive: {
      type: Boolean,
      default: false,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    color: {
      type: String,
      default: "Default",
    },
    background: String,
    label: String,
    reminder: {
      type: Date,
      default: Date.now,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

noteSchema.methods.toJSON = function () {
  const note = this.toObject();
  delete note.__v;
  delete note.userId;
  delete note.createdAt;
  delete note.updatedAt;
  return note;
};

const Note = model<NoteFields>("Note", noteSchema);

export default Note;
