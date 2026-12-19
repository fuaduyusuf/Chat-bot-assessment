import type { CartLine } from "../types/chat";
import type { MenuItem } from "../types/menu";
import type { OrderRecord, OrderStatus } from "../types/order";
import { totalOf } from "../utils/cart";
import { MAX_QUANTITY } from "../utils/constants";
import { formatNaira } from "../utils/format";

export const MAIN_MENU = [
  "Select 1 to Place an order",
  "Select 99 to Checkout order",
  "Select 98 to see order history",
  "Select 97 to see current order",
  "Select 0 to Cancel order",
].join("\n");

export const welcomeText = (): string =>
  `Welcome to our restaurant!\n\n${MAIN_MENU}`;

export const itemListText = (items: readonly MenuItem[]): string =>
  "Select an item:\n" +
  items.map((i) => `${i.id}. ${i.name} - ${i.description}`).join("\n");

export const optionsText = (item: MenuItem): string =>
  `${item.name}: choose an option\n` +
  item.options
    .map((o) => `${o.id}. ${o.label} - ${formatNaira(o.price)}`)
    .join("\n");

export const quantityPrompt = (): string =>
  `How many would you like? (1-${MAX_QUANTITY})`;

export const linesText = (lines: CartLine[]): string =>
  lines
    .map(
      (l) =>
        `${l.quantity} x ${l.name} (${l.optionLabel}) - ${formatNaira(l.unitPrice * l.quantity)}`,
    )
    .join("\n") + `\nTotal: ${formatNaira(totalOf(lines))}`;

const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Awaiting payment",
  paid: "Paid",
  cancelled: "Cancelled",
  expired: "Expired",
};

// Orders arrive newest first from the order service.
export const historyText = (orders: OrderRecord[]): string =>
  "Your orders:\n\n" +
  orders
    .map((order) => {
      const items = order.items
        .map((i) => `  ${i.quantity} x ${i.name} (${i.optionLabel})`)
        .join("\n");
      return `#${order.orderNumber} - ${formatNaira(order.total)} - ${STATUS_LABEL[order.status]}\n${items}`;
    })
    .join("\n\n");
