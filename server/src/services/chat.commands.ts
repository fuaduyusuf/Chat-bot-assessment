import type { BotReply, Flow } from "../types/chat";
import { backToMain } from "../utils/chat.utils";
import { clearCart, getCart } from "./cart.service";
import { MAIN_MENU, historyText, linesText } from "./chat.messages";
import {
  getOrderHistory,
  getLatestUnpaidOrder,
  placeOrder,
  cancelOrder,
} from "./order.service";
import { initializeOrderPayment } from "./payment.service";

// Initializes payment for an order and creates the corresponding bot reply
export const createPaymentReply = async (
  deviceId: string,
  order: {
    orderNumber: string;
    total: number;
  },
  email: string,
): Promise<BotReply> => {
  const payment = await initializeOrderPayment(
    deviceId,
    order.orderNumber,
    email,
  );

  return {
    text:
      `Payment initialized for order #${payment.orderNumber}.\n` +
      `Total: ₦${order.total.toLocaleString()}\n\n` +
      "Click the payment link to complete your order.",
    paymentUrl: payment.authorizationUrl,
    orderNumber: payment.orderNumber,
  };
};

// Handles command 99: checkout.
export const checkout = async (
  deviceId: string,
  flow: Flow,
): Promise<BotReply> => {
  const existingOrder = await getLatestUnpaidOrder(deviceId);

  if (!existingOrder && (await getCart(deviceId)).length === 0) {
    return {
      text: "No order to place.\nSelect 1 to Place a new order",
    };
  }

  const order = existingOrder ?? (await placeOrder(deviceId));
  if (!flow.email) {
    backToMain(flow);
    flow.state = "ENTER_EMAIL";

    return {
      text:
        `Order placed: #${order.orderNumber} (awaiting payment).\n` +
        `Total: ₦${order.total.toLocaleString()}\n\n` +
        "Please enter your email address to continue with payment.",
    };
  }
  const reply = await createPaymentReply(deviceId, order, flow.email);
  backToMain(flow);
  return reply;
};

// Handles command 98: order history.
export const history = async (deviceId: string): Promise<BotReply> => {
  const orders = await getOrderHistory(deviceId);

  if (orders.length === 0) {
    return {
      text: "No order history yet.\nSelect 1 to Place a new order",
    };
  }
  return { text: historyText(orders) };
};

// Handles command 97: current order.
export const currentOrder = async (deviceId: string): Promise<BotReply> => {
  const cart = await getCart(deviceId);

  if (cart.length > 0) {
    return { text: `Current order:\n${linesText(cart)}` };
  }

  const unpaid = await getLatestUnpaidOrder(deviceId);
  if (unpaid) {
    return {
      text: `Order #${unpaid.orderNumber} (awaiting payment):\n${linesText(unpaid.items)}`,
    };
  }

  return {
    text: "You have no current order.\nSelect 1 to Place an order",
  };
};

// Handles command 0: cancel the current cart or unpaid order.
export const cancel = async (
  deviceId: string,
  flow: Flow,
): Promise<BotReply> => {
  backToMain(flow);

  const cart = await getCart(deviceId);
  if (cart.length > 0) {
    await clearCart(deviceId);
    return {
      text: `Your order has been cancelled.\n\n${MAIN_MENU}`,
    };
  }

  const unpaid = await getLatestUnpaidOrder(deviceId);
  if (unpaid) {
    const cancelled = await cancelOrder(deviceId, unpaid._id);
    if (cancelled) {
      return {
        text: `Order #${unpaid.orderNumber} has been cancelled.\n\n${MAIN_MENU}`,
      };
    }
    return {
      text: `That order can no longer be cancelled (it may have just been paid).\n\n${MAIN_MENU}`,
    };
  }
  return {
    text: `There is no order to cancel.\n\n${MAIN_MENU}`,
  };
};
