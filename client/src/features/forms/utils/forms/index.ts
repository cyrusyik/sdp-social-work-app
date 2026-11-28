import type { Form } from "@/features/forms/utils/types";
import { ADVANTAGE_EVAL } from "./advantage-eval";
import { EMPOWERMENT_PLAN } from "./empowerment-plan";
import { GROUP_TEMPLATE } from "./group-template";
import {VISIT_PREP} from "./visit-prep";

export const FORMS: Record<string, Form> = {
  "visit-prep": VISIT_PREP,
  "group-template": GROUP_TEMPLATE,
  "empowerment-plan": EMPOWERMENT_PLAN,
  "advantage-eval": ADVANTAGE_EVAL,
};

export const getForm = (id?: string) => (id ? FORMS[id] : undefined);