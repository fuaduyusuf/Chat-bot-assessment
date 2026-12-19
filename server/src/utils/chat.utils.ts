import type { Flow, BotReply } from "../types/chat";
import type { MenuItem, MenuOption } from "../types/menu";
import {
  MAIN_MENU,
  itemListText,
  optionsText,
  quantityPrompt,
} from "../services/chat.messages";
import * as menuService from "../services/menu.service";

//Resets the conversation flow to its initial state.
export const backToMain = (flow: Flow): void => {
  flow.state = "MAIN";
  flow.itemId = null;
  flow.optionId = null;
};

// Gets the menu item currently selected by the customer.
export const selectedItem = (flow: Flow): MenuItem | null =>
  flow.itemId === null ? null : menuService.getItem(flow.itemId);

// Gets the selected option belonging to the current item.
export const selectedOption = (flow: Flow): MenuOption | null =>
  flow.optionId === null
    ? null
    : menuService.getOption(selectedItem(flow), flow.optionId);

//Returns the appropriate prompt for the current conversation state.
export const promptFor = (flow: Flow): string => {
  switch (flow.state) {
    case "SELECT_ITEM":
      return itemListText(menuService.listItems());
    case "SELECT_OPTION": {
      const item = selectedItem(flow);
      if (item) return optionsText(item);
      backToMain(flow);
      return MAIN_MENU;
    }
    case "ENTER_QUANTITY":
      return quantityPrompt();
    case "ENTER_EMAIL":
      return "Please enter your email address to continue with payment.";
    default:
      return MAIN_MENU;
  }
};

// Returns an invalid-input response with the appropriate prompt.
export const invalid = (flow: Flow): BotReply => ({
  text: `Sorry, that is not a valid option. Please try again.\n\n${promptFor(flow)}`,
});
