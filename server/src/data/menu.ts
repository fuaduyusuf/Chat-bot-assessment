import type { MenuItem } from "../types/menu";

export const MENU_ITEMS: readonly MenuItem[] = [
  {
    id: 1,
    name: "Jollof Rice",
    description: "Smoky party-style jollof with fried plantain",
    options: [
      { id: 1, label: "Regular", price: 2500 },
      { id: 2, label: "Large", price: 3500 },
    ],
  },
  {
    id: 2,
    name: "Fried Rice & Chicken",
    description: "Veggie fried rice with a juicy chicken thigh",
    options: [
      { id: 1, label: "Regular", price: 3000 },
      { id: 2, label: "Large", price: 4200 },
    ],
  },
  {
    id: 3,
    name: "Pounded Yam & Egusi",
    description: "Silky pounded yam with rich egusi soup",
    options: [
      { id: 1, label: "Assorted meat", price: 4000 },
      { id: 2, label: "Fish", price: 4500 },
    ],
  },
  {
    id: 4,
    name: "Suya Platter",
    description: "Spicy grilled beef suya with onions and tomatoes",
    options: [
      { id: 1, label: "Half portion", price: 2500 },
      { id: 2, label: "Full portion", price: 4500 },
    ],
  },
  {
    id: 5,
    name: "Grilled Chicken",
    description: "Charcoal-grilled chicken, peppery and tender",
    options: [
      { id: 1, label: "Quarter", price: 3000 },
      { id: 2, label: "Half", price: 5500 },
    ],
  },
  {
    id: 6,
    name: "Pepper Soup",
    description: "Hot, aromatic Nigerian pepper soup",
    options: [
      { id: 1, label: "Goat meat", price: 3000 },
      { id: 2, label: "Catfish", price: 3500 },
    ],
  },
  {
    id: 7,
    name: "Chapman",
    description: "Chilled fruity Nigerian cocktail (non-alcoholic)",
    options: [{ id: 1, label: "Standard", price: 1500 }],
  },
  {
    id: 8,
    name: "Bottled Water",
    description: "75cl still water",
    options: [{ id: 1, label: "Standard", price: 500 }],
  },
];
