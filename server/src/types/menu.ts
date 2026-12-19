export interface MenuOption {
  id: number;
  label: string;
  price: number;
}

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  options: MenuOption[];
}
