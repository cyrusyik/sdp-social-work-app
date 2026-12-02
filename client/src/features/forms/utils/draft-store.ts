// features/forms/utils/draft-store.ts
import type { FieldValues } from "react-hook-form";
import type { Client } from "./types";

export type Draft = { formId: string; client: Client; answers: FieldValues };

let draft: Draft | null = null;
let submitted = false;

// FormScreen calls this when the user presses 確認 on the last page
export const saveDraft = (next: Draft) => {
  draft = next;
  submitted = false;
};

// review.tsx reads the answers with this
export const getDraft = () => draft;

// review.tsx calls this after the answers are really saved, so the form screen's
// "leave without saving?" prompt stays quiet when the user leaves for good
export const markSubmitted = () => {
  submitted = true;
};
export const isSubmitted = () => submitted;

export const clearDraft = () => {
  draft = null;
  submitted = false;
};
