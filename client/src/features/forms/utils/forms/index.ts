import type { Form } from "@/features/forms/utils/types";
import { ADVANTAGE_EVAL } from "./advantage-eval";
import { EMPOWERMENT_PLAN } from "./empowerment-plan";
import { GROUP_TEMPLATE } from "./group-template";
import {VISIT_PREP} from "./visit-prep";
import { SelectFormDropdownSheetOption } from "@/components/ui/molecules/SelectFormDropdownSheet";

const FORM_LIST: { id: string; title: string; form: Form }[] = [
  { id: "visit-prep", title: "實地探訪督導–事前預備工作紙", form: VISIT_PREP},
  { id: "group-template", title: "優勢模式小組督導範本", form: GROUP_TEMPLATE},
  {id: "empowerment-plan", title: "我的個人充權計劃", form: EMPOWERMENT_PLAN},
  {id: "advantage-eval", title: "優勢評估表", form: ADVANTAGE_EVAL},
];

export const FORMS: Record<string, Form> = Object.fromEntries(
  FORM_LIST.map((f) => [f.title, f.form])
);

export const FORM_BY_SLUG: Record<string, Form> = Object.fromEntries(
  FORM_LIST.map((f) => [f.id, f.form])
);

export const FORM_OPTIONS: SelectFormDropdownSheetOption<string>[] = FORM_LIST.map(
  (f) => ({label: f.title, value: f.id})
);

export const getForm = (id?: string) => (id ? FORMS[id] ?? FORM_BY_SLUG[id] : undefined);