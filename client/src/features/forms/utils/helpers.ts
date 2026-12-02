import type { FieldValues } from "react-hook-form";
import type { Form, InputQuestion, Question, Section } from "./types";
import type { Client } from "./types";

export const isInputQuestion = (q: Question): q is InputQuestion => q.type !== "info";

export const defaultValueFor = (
  q: Question,
): string | string[] | number | null => {
  switch (q.type) {
    case "checkbox":
      return [];
    case "ranking":
      return q.items.map((item) => item.id);
    case "rating":
      return null;
    default:
      return "";
  }
};

export const buildItem = (section: Section) =>
  Object.fromEntries(section.questions.map((q) => [q.id, defaultValueFor(q)]));

export const buildDefaultValues = (form: Form): FieldValues =>
  Object.fromEntries(
    form
      .flatMap((page) => page.sections)
      .map((s) => [s.id, s.repeat ? [buildItem(s)] : buildItem(s)]),
  );

export const groupIntoRows = (questions: Question[]): Question[][] => {
  const rows: Question[][] = [];
  for (const q of questions) {
    const last = rows[rows.length - 1];
    if (q.width === "half" && last?.length === 1 && last[0].width === "half") {
      last.push(q);
    } else {
      rows.push([q]);
    }
  }
  return rows;
}

export const chineseNumber = (n:number) =>
  ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"][n] ?? String(n);

export const isVisible = (q: Question, sectionValues?: Record<string, unknown>) => {
  if (!q.showIf) return true;

  const watched = sectionValues?.[q.showIf.id];
  // checkbox answers are arrays, everything else is a single value
  return Array.isArray(watched)
    ? watched.includes(q.showIf.value)
    : watched === q.showIf.value;
};

// features/forms/utils/helpers.ts  (add)
export const stripHiddenAnswers = (form: Form, data: FieldValues): FieldValues => {
  const result: FieldValues = {};

  for (const section of form.flatMap((page) => page.sections)) {
    // drop every answer whose showIf rule is false
    const clean = (values: Record<string, unknown> = {}) =>
      Object.fromEntries(
        Object.entries(values).filter(([id]) => {
          const question = section.questions.find((q) => q.id === id);
          return !question || isVisible(question, values);
        })
      );

    result[section.id] = section.repeat
      ? ((data[section.id] ?? []) as Record<string, unknown>[]).map((item) => clean(item))
      : clean(data[section.id]);
  }

  return result;
};

export const clientDisplayName = (c: Client) => `${c.nameZh} ${c.nameEn}`.trim();