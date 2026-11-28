import type { Form } from "@/features/forms/utils/types";
import { BASIC_SECTION } from "./shared";

export const GROUP_TEMPLATE: Form = [
  {
    id: "group-template",
    title: "優勢模式小組督導範本",
    sections: [
      BASIC_SECTION,
      {
        id: "content",
        questions: [
          {
            id: "client-goal",
            type: "textarea",
            label: "案主的目標？",
            placeholder: "輸入案主目標...",
            required: true,
          },
          {
            id: "assisted-date",
            type: "textarea",
            label: "何時開始獲得 SMCM 支援？",
            placeholder: "YYYY/MM/DD",
            required: true,
          },
          {
            id: "mention-date",
            type: "textarea",
            label: "在過去什麼時候已經提出過這個案例？（如果適用）",
            placeholder: "如果適用",
          },
          {
            id: "expectation",
            type: "textarea",
            label: "工作員期望從小組中獲得怎樣的幫助？",
            placeholder: "請具體說明...",
            required: true,
          },
          {
            id: "attempt",
            type: "textarea",
            label: "簡述工作員曾作出的嘗試",
            placeholder: "簡述工作員曾作出的嘗試...",
            required: true,
          },
          {
            id: "suggestion",
            type: "textarea",
            label: "小組建議",
            placeholder: "小組建議...",
            required: true,
          },
          {
            id: "next-step",
            type: "textarea",
            label:
              "基於小組的建議，下一步工作員與案主會在什麼時候和什麼情境下見面？事前會做什麼準備？",
            placeholder: "什麼時候和什麼情境下見面？事前會做什麼準備？…",
            required: true,
          },
        ],
      },
    ],
  },
];
