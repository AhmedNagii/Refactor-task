import { Customer } from "./customer";
import { getItemTotal, getSubtotal, getVatPercent } from "./pricingUtil";
import { Item } from "./orderProcessor";


export class InvoiceGenerator {
  generate(customer: Customer, items: Item[], total: number): string {
    let out = "INVOICE\n";
    out += customer.name + "\n";
    out += customer.getFormattedAddress() + "\n";
    out += "----------------\n";
    for (const item of items) {
      out += item.name + " x" + item.qty + " = " + getItemTotal(item) + "\n";
    }
    out += "Subtotal: " + getSubtotal(items) + "\n";
    out += "VAT: " + getVatPercent(customer.address.country) + "%\n";
    out += "TOTAL: " + total + " EGP\n";
    return out;
  }
}
