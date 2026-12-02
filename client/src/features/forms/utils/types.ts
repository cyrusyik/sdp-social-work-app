export type Option = { label: string; value: string };

export type ShowIf = { id: string; value: string };
type Conditional = { showIf?: ShowIf };

type BaseQuestion = Conditional & {
  id: string;
  label: string;
  required?: boolean;
  width?: "full" | "half";
};

export type TextQuestion = BaseQuestion & { type: "text"; placeholder?: string };
export type DateQuestion = BaseQuestion & { type: "date"; placeholder?: string };
export type TextAreaQuestion = BaseQuestion & {
  type: "textarea"; placeholder?: string; hint?: string; minRows?: number;
};
export type CheckboxQuestion = BaseQuestion & { type: "checkbox"; options: Option[]; textBox?: TextQuestion};
export type RatingQuestion = BaseQuestion & {type: "rating", defaultValue?: number | null};
export type RankingQuestion = BaseQuestion & {
  type: "ranking"; items: {id: string; label: string}[];
};

export type InfoQuestion = Conditional & {id: string; type: "info"; content: string; width?: "full" | "half"; required?: boolean;}

export type InputQuestion = | TextQuestion | DateQuestion | TextAreaQuestion | CheckboxQuestion | RatingQuestion | RankingQuestion ;

export type Question = InputQuestion | InfoQuestion;

export type RepeatConfig = { itemTitle: string; addLabel: string};

export type Section = {
  id: string;
  title?: string;
  questions: Question[];
  repeat?: RepeatConfig;
};

export type Client =
  | { kind: "existing"; id: string; nameZh: string; nameEn: string }
  | { kind: "new"; nameZh: string; nameEn: string };


export type ExistingClient = Extract<Client, { kind: "existing" }>;
export type NewClient = Extract<Client, { kind: "new" }>;

export type FormPage = { id: string; title: string; sections: Section[] };

export type Form = FormPage[];


