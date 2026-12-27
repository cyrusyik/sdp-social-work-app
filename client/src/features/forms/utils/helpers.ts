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

const formatQuestionAnswer = (q: InputQuestion, value: unknown): string => {
  switch(q.type) {
    case "text":
    case "date":
    case "textarea":
      return typeof value === "string" && value.trim() ? value.trim() : "（未填寫）";
    case "checkbox": {
      const picked = Array.isArray(value) ? (value as string[]) : [];
      const labels = q.options.filter((o) => picked.includes(o.value)).map((o) => o.label);
      return labels.length > 0 ? labels.join("、") : "（未選擇）";
    }
    case "rating":
      return typeof value === "number" ? `${value} / 5` : "（未評分）";
    case "ranking": {
      const ids = Array.isArray(value) ? (value as string[]) : [];
      const labels = ids.map((id, i) => `${i+1}. ${q.items.find((x) => x.id === id)?.label ?? id}`);
      return labels.length > 0 ? labels.join("\n ") : "（未排序）";
    }
  }
};

export const formatRecordSummaryText = (
  form: Form,
  meta: {
    formTitle: string;
    clientName: string;
    status: "ongoing" | "closed";
    createdDate: string;
    updatedDate: string;
  },
  answers: FieldValues,
): string => {
  const lines: string[] = [
    `【${meta.formTitle}】`,
    `案主：${meta.clientName}`,
    `狀態：${meta.status === "closed" ? "已結案" : "跟進中"}`,
    `建立日期：${meta.createdDate}｜最後修改：${meta.updatedDate}`,
    "------------------------",
  ];

  for (const section of form.flatMap((p) => p.sections)) {
    const data = answers[section.id];
    if (section.repeat) {
      const items: Record<string, unknown>[] = Array.isArray(data) ? data : [];
      items.forEach((item, idx) => {
        lines.push(`\n[${section.repeat!.itemTitle.replace("{n}", chineseNumber(idx + 1))}]`);
        for (const q of section.questions.filter(isInputQuestion).filter((q) => isVisible(q, item))) {
          lines.push(`• ${q.label}：${formatQuestionAnswer(q, item[q.id])}`);
        }
      });
    } else {
      const values = (data ?? {}) as Record<string, unknown>;
      if (section.title) lines.push(`\n[${section.title}]`);
      for (const q of section.questions.filter(isInputQuestion).filter((q) => isVisible(q, values))){
        lines.push(`• ${q.label}：${formatQuestionAnswer(q, values[q.id])}`);
      }
    }
  }

  return lines.join("\n");
};