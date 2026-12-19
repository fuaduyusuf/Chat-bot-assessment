import type { BotReply, Flow } from "../types/chat";
import {
  EMAIL_REGEX,
  MAX_QUANTITY,
  POSITIVE_INTEGER,
  COMMANDS,
} from "../utils/constants";
import { AppError } from "../utils/createError";
import {
  backToMain,
  invalid,
  promptFor,
  selectedItem,
  selectedOption,
} from "../utils/chat.utils";
import { addToCart, getCart } from "./cart.service";
import { MAIN_MENU, linesText, welcomeText } from "./chat.messages";
import { createPaymentReply } from "./chat.commands";
import * as menuService from "./menu.service";
import { getLatestUnpaidOrder } from "./order.service";

// Handles the MAIN conversation state.
export const onMain = (flow: Flow, input: string): BotReply => {
  if (input === COMMANDS.PLACE_ORDER) {
    flow.state = "SELECT_ITEM";
    return { text: promptFor(flow) };
  }

  return { text: welcomeText() };
};

// Handles item selection.
export const onSelectItem = (flow: Flow, input: string): BotReply => {
  if (!POSITIVE_INTEGER.test(input)) return invalid(flow);

  const item = menuService.getItem(Number(input));
  if (!item) return invalid(flow);
  flow.itemId = item.id;
  if (item.options.length === 1) {
    flow.optionId = item.options[0].id;
    flow.state = "ENTER_QUANTITY";
  } else {
    flow.state = "SELECT_OPTION";
  }

  return { text: promptFor(flow) };
};

// Handles option selection.
export const onSelectOption = (flow: Flow, input: string): BotReply => {
  const item = selectedItem(flow);

  if (!item) {
    backToMain(flow);
    return { text: MAIN_MENU };
  }

  if (!POSITIVE_INTEGER.test(input)) return invalid(flow);
  const option = menuService.getOption(item, Number(input));
  if (!option) return invalid(flow);
  flow.optionId = option.id;
  flow.state = "ENTER_QUANTITY";

  return { text: promptFor(flow) };
};

// Handles quantity entry.
export const onEnterQuantity = async (
  deviceId: string,
  flow: Flow,
  input: string,
): Promise<BotReply> => {
  const item = selectedItem(flow);
  const option = selectedOption(flow);

  if (!item || !option) {
    backToMain(flow);
    return { text: MAIN_MENU };
  }

  const quantity = Number(input);
  if (!POSITIVE_INTEGER.test(input) || quantity > MAX_QUANTITY) {
    return invalid(flow);
  }

  try {
    await addToCart(deviceId, {
      itemId: item.id,
      optionId: option.id,
      name: item.name,
      optionLabel: option.label,
      unitPrice: option.price,
      quantity,
    });
  } catch (error) {
    // Explain customer-facing cart validation errors.
    if (error instanceof AppError && error.statusCode === 400) {
      return { text: `${error.message}\n\n${promptFor(flow)}` };
    }

    throw error;
  }
  backToMain(flow);
  const cart = await getCart(deviceId);

  return {
    text:
      `Added ${quantity} x ${item.name} (${option.label}).\n\n` +
      `${linesText(cart)}\n\n${MAIN_MENU}`,
  };
};

// Handles email entry before payment initialization.
export const onEnterEmail = async (
  deviceId: string,
  flow: Flow,
  input: string,
): Promise<BotReply> => {
  const email = input.trim().toLowerCase();

  if (!EMAIL_REGEX.test(email)) {
    return {
      text: "That email address is invalid. Please enter a valid email address.",
    };
  }

  flow.email = email;
  const order = await getLatestUnpaidOrder(deviceId);
  if (!order) {
    backToMain(flow);
    return {
      text: "No unpaid order was found. Select 1 to place a new order.",
    };
  }

  try {
    const reply = await createPaymentReply(deviceId, order, email);
    backToMain(flow);
    return reply;
  } catch (error) {
    // Preserve the email so the customer can retry with 99.
    backToMain(flow);

    if (error instanceof AppError) {
      return {
        text: `${error.message}\n\nSend 99 to retry payment.`,
      };
    }

    throw error;
  }
};
