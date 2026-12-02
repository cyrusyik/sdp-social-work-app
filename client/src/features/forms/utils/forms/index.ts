import type { Form } from "@/features/forms/utils/types";
import { ADVANTAGE_EVAL } from "./advantage-eval";
import { EMPOWERMENT_PLAN } from "./empowerment-plan";
import { GROUP_TEMPLATE } from "./group-template";
import {VISIT_PREP} from "./visit-prep";

export const FORMS: Record<string, Form> = {
  "實地探訪督導–事前預備工作紙": VISIT_PREP,
  "優勢模式小組督導範本": GROUP_TEMPLATE,
  "我的個人充權計劃": EMPOWERMENT_PLAN,
  "優勢評估表": ADVANTAGE_EVAL,
};

export const getForm = (id?: string) => (id ? FORMS[id] : undefined);