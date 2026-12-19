import { MENU_ITEMS } from "../data/menu";
import type { MenuItem, MenuOption } from "../types/menu";

export const listItems = (): readonly MenuItem[] => MENU_ITEMS;

export const getItem = (id: number): MenuItem | null =>
  MENU_ITEMS.find((item) => item.id === id) ?? null;

export const getOption = (
  item: MenuItem | null,
  optionId: number,
): MenuOption | null =>
  item?.options.find((option) => option.id === optionId) ?? null;
