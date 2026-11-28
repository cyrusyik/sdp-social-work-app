import type { Section } from "@/features/forms/utils/types";

export const BASIC_SECTION: Section = {
  id: "basic",
  questions: [
    { id: "worker", type: "text", label: "工作員姓名", required: true },
    { id: "date", type: "date", label: "日期", required: true },
  ],
};