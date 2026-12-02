import type { Form } from "@/features/forms/utils/types";
import { BASIC_SECTION } from "./shared";

export const EMPOWERMENT_PLAN: Form = [
  {
    id: "empowerment-plan",
    title: "我的個人充權計劃",
    sections: [
      BASIC_SECTION,
      {
        id: "content",
        questions: [
          {
            id: "main-resources",
            type: "textarea",
            label: "主要支援: 人物, 資源",
            placeholder: "人物, 資源...",
            required: true,
          },
          {
            id: "goal",
            type: "textarea",
            label: "我的目標(對我個人是重要和具有意義的)",
            placeholder: "提醒：一項目標一張紀錄紙",
            required: true,
          },
          {
            id: "reason",
            type: "textarea",
            label: "為什麼這目標對我那麼重要?",
            placeholder: "為什麼這目標對我那麼重要?",
            required: true,
          },
          { id:"info-text", type: "info", content: "從今天起我會做以下的事，以實現我的目標", width: "full"},
        ],
      },
      {
        id: "action",
        repeat: { itemTitle: "第{n}個行動", addLabel: "新增行動" },
        questions: [
          { id: "what", type: "textarea", label: "具體行動", placeholder: "可以量化及能逐步邁向目標的短期行動…", required: true },
          { id: "responsible-party", type: "textarea", label: "誰會行動", placeholder:"你、朋友…？", required: true },
          { id: "set-date", type: "date", label: "設定日期", required: true },
          { id: "start", type: "date", label: "可完成日期", width: "half" },
          { id: "end", type: "date", label: "完成日期", width: "half" },
          {
            id: "comment",
            type: "textarea",
            label: "意見",
            placeholder: "意見...",
            required: true,
          },
        ],
      },
    ],
  },
];
