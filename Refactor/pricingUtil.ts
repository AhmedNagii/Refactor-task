import { Item } from "./orderProcessor";

export function getItemTotal(item: Item): number {
  return item.price * item.qty;
}

export function getSubtotal(items: Item[]): number {
  return items.reduce((acc, item) => acc + getItemTotal(item), 0);
}

export function getVatPercent(country: string): number {
  if (country == "EG") return 14;
  else if (country == "SA") return 15;
  else if (country == "AE") return 5;
  else return 0;
}
