import type { Types } from "mongoose";

export interface NoteFields {
  title?: string | undefined;
  content?: string | undefined;
  isArchive: boolean;
  isPinned: boolean;
  color: string;
  background?: string | undefined;
  label?: string | undefined;
  reminder?: Date | undefined;
  userId: Types.ObjectId;
}
