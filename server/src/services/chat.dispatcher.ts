import type { BotReply, Flow } from "../types/chat";
import { COMMANDS } from "../utils/constants";
import { cancel, checkout, currentOrder, history } from "./chat.commands";
import {
  onMain,
  onSelectItem,
  onSelectOption,
  onEnterQuantity,
  onEnterEmail,
} from "./chat.handlers";

export const dispatchChatInput = async (
  deviceId: string,
  flow: Flow,
  input: string,
): Promise<BotReply> => {
  // Global commands work regardless of the current state.
  switch (input) {
    case COMMANDS.CHECKOUT:
      return checkout(deviceId, flow);
    case COMMANDS.HISTORY:
      return history(deviceId);
    case COMMANDS.CURRENT_ORDER:
      return currentOrder(deviceId);
    case COMMANDS.CANCEL:
      return cancel(deviceId, flow);
  }

  // Other inputs are interpreted according to the current state.
  switch (flow.state) {
    case "SELECT_ITEM":
      return onSelectItem(flow, input);
    case "SELECT_OPTION":
      return onSelectOption(flow, input);
    case "ENTER_QUANTITY":
      return onEnterQuantity(deviceId, flow, input);
    case "ENTER_EMAIL":
      return onEnterEmail(deviceId, flow, input);
    default:
      return onMain(flow, input);
  }
};
