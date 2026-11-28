import type { Form } from "@/features/forms/utils/types";
import { BASIC_SECTION } from "./shared";

export const VISIT_PREP: Form = [
  {
    id: "visit-prep",
    title: "實地探訪督導–事前預備工作紙",
    sections: [
      BASIC_SECTION,
      {
        id: "content",
        questions: [
          {
            id: "skills-wish-to-learn",
            type: "textarea",
            label: "你想在督導中學習什麼技巧或方法？",
            hint: "e.g., 我想學習如何使用優勢評估來確定對案主有意義或重要的目標；我想學習如何使用個人充權計劃把目標分拆為小步驟；我想學習如何幫助案主處理追求目標中的猶豫不決",
            placeholder:
              "e.g., 我想學習如何使用優勢評估來確定對案主有意義或重要的目標；我想學習如何使用個人充權計劃把目標分拆為小步驟；我想學習如何幫助案主處理追求目標中的猶豫不決",
            required: true,
          },
          {
            id: "client-info",
            type: "textarea",
            label: "案主資料",
            hint: "哪位案主你是想和他/她一起練習這些技巧或方法？簡要說明。",
            placeholder:
              "哪位案主你是想和他/她一起練習這些技巧或方法？簡要說明。",
            required: true,
          },
          {
            id: "environment",
            type: "textarea",
            label: "環境舉行",
            hint: "哪個環境是最適合實地探訪督導 i.e., 案主家中、辦公室、社區?",
            placeholder:
              "哪個環境是最適合實地探訪督導 i.e., 案主家中、辦公室、社區?",
            required: true,
          },
          {
            id: "role",
            type: "checkbox",
            label: "你希望督導員在這次實地探訪督導中扮演什麼角色？",
            required: true,
            options: [
              {
                label: "我希望督導員可以示範這技巧，然後再進行討論。",
                value: "demonstration",
              },
              {
                label:
                  "我希望督導員與我進行角色扮演，以便我可以練習或觀察在接觸案主時如何運用這技巧。",
                value: "role-play",
              },
              {
                label: "我希望督導員觀察我在接觸案主時練習這技巧，然後再討論。",
                value: "observe",
              },
              {
                label:
                  "我希望自己主導接觸案主時使用這技巧的練習過程，但想督導員在過程中適時指導或作出提示。",
                value: "guidance",
              },
              { label: "其他角色", value: "others" },
            ],
          },
          {
            id: "other-role",
            label: "",
            type: "textarea",
            placeholder: "請描述…",
            required: true,
            showIf: {id: "role", value: "others"},
          },
          {
            id: "takeaway",
            type: "textarea",
            label: "這位案主如何從實地探訪督導中受益？",
            hint: "請描述如果案主和你一起參與這督導，他/她的實際得著…",
            placeholder: "請描述如果案主和你一起參與這督導，他/她的實際得著…",
            required: true,
          },
        ],
      },
    ],
  },
];
