// features/forms/utils/client-store.ts
import type { Client } from "./types";

let selected: Client | null = null;
let flowActive = false;

export const startFlow = () => {      // picker: 新增紀錄 pressed
  flowActive = true;
  selected = null;
};
export const endFlow = () => {        // success page
  flowActive = false;
  selected = null;
};
export const isFlowActive = () => flowActive;

export const setSelectedClient = (client: Client) => {
  selected = client;
};
export const getSelectedClient = () => selected;