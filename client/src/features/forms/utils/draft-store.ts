import type { FieldValues } from "react-hook-form";
import type { Client } from "./types";

export type Draft = { formId: string; client: Client; answers: FieldValues };

let draft: Draft | null = null;
let submitted = false;

export const saveDraft = (next: Draft) => {
  draft = next;
  submitted = false;
};

export const getDraft = () => draft;

export const markSubmitted = () => {
  submitted = true;
};
export const isSubmitted = () => submitted;

export const clearDraft = () => {
  draft = null;
  submitted = false;
};
