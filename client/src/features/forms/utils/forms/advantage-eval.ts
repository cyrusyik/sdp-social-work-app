import type { Form, Question, Section } from "@/features/forms/utils/types";
import { BASIC_SECTION } from "./shared";

const DOMAINS = [
  { id: "home", title: "家居/日常生活" },
  { id: "main-resources", title: "主要資產 – 收入、保險、電話、車、電腦等", short: "主要資產" },
  { id: "occupation", title: "就業/教育/專長" },
  { id: "networking", title: "人際支援網絡" },
  { id: "health", title: "身心健康" },
  { id: "entertainment", title: "閒暇娛樂" },
  { id: "culture", title: "信念/宗教信仰/文化" },
];

const DOMAIN_QUESTIONS: Question[] = [
  {
    id: "strengths", type: "textarea", label: "現有優勢", required: true,
    hint: "我現在有哪些優勢？（例如：才幹、技能、個人優勢和環境方面的優勢）",
    placeholder: "我現在有哪些優勢？（例如：才幹、技能、個人優勢和環境方面的優勢）",
  },
  { id: "wants", type: "textarea", label: "我的渴求、志向或抱負", placeholder: "我希望是怎樣的？", required: true },
  { id: "used-resources", type: "textarea", label: "過去資源：個人、社會及環境方面", placeholder: "過去我運用過的優勢和資源？", required: true },
];

const DOMAIN_SECTIONS: Section[] = DOMAINS.map((d) => ({
  id: d.id,
  title: d.title,
  questions: DOMAIN_QUESTIONS,
}));

const rating = (id: string, label: string): Question => ({
  id, type: "rating", label, required: true, defaultValue: 3,
});

export const ADVANTAGE_EVAL: Form = [
  {
    id: "domains",
    title: "優勢評估表",
    sections: [
      BASIC_SECTION,
      ...DOMAIN_SECTIONS,
      {
        id: "priority",
        questions: [
          {
            id: "order", type: "ranking", label: "我的優次排序",
            items: DOMAINS.map((d) => ({ id: d.id, label: d.short ?? d.title })),
          },
        ],
      },
    ],
  },
  {
    id: "evaluation",
    title: "優勢評估表",
    sections: [
      {
        id: "evaluation",
        repeat: { itemTitle: "第{n}次評估", addLabel: "新增評估" },
        questions: [
          { id: "important-things", type: "textarea", label: "關於我的重要事情", placeholder: "關於我的重要事情...", required: true },
          { id: "eval-date", type: "date", label: "評估日期", required: true },
          { id: "wish", type: "textarea", label: "我的渴求、志向或抱負", placeholder: "我希望是怎樣的？", required: true },
          rating("housing", "我目前的居住狀況"),
          rating("working", "我目前的工作狀況"),
          rating("education", "我目前的教育狀況"),
          rating("networking", "我目前的人際支援網絡"),
          rating("society", "我目前的社區參與程度"),
          rating("health", "我目前整體的身心健康"),
          { id: "remarks", type: "textarea", label: "一般備注", placeholder: "一般備注...", required: true },
        ],
      },
    ],
  },
];