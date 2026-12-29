// ============================================================================
//  LEGACY CHECKOUT MODULE
//  This code is running in production and customers are paying through it.
//  TASK: Refactor it. Behavior (including outputs and side effects) must not change.
//  If you think something is a BUG, do NOT silently fix it. Flag it.
// ============================================================================
// data clumps

import { Customer } from "./customer";
import { EmailNotifier } from "./notifier";





export type Item = {
  sku: string;
  name: string;
  price: number;
  qty: number;
  category: "electronics" | "books" | "other"
};

interface Coupon {
  type: "percent" | "fixed";
  value: number;
  isValid(customer: Customer): boolean;
}

const coupons: Record<string, Coupon | undefined> = {
  WELCOME10: {
    type: "percent",
    value: 10,
    isValid: (customer) => customer.orders.length === 0,
  },
  BLACKFRIDAY: {
    type: "fixed",
    value: 50,
    isValid: () => new Date().getMonth() === 10, // 10 = November
  },
};



export class OrderProcessor {
  public log: string[] = [];

  process(
    customer: Customer | null,
    items: Item[],
    couponCode: string | null,
    express: boolean,
    giftWrap: boolean,
    isTest: boolean,
  ): number {
    if (customer == null) {
      this.log.push("No customer");
      return -2;
    }
    if (items.length === 0) {
      this.log.push("No items");
      return -1;
    }

    let total = this.getSubtotal(items);
    // var rename to  discount and extract function
    let discount = this.getDiscount(customer, total);
    // coupon
    const couponDiscount = this.getCouponDiscount(
      couponCode ?? "",
      customer,
      total,
    );
    discount += couponDiscount;
    total = total - discount;

    // extract function and rename to shippingCost
    let shippingCost = this.getShippingCost(items, customer, express, total);
    if (giftWrap) {
      total = total + 25;
    }
    total = total + shippingCost;

    // tax
    let tax = (total * this.getVatPercent(customer.address.country)) / 100;
    total = total + tax;
    total = Math.round(total * 100) / 100;

    if (isTest) return total;

    customer.orders.push({
      items: items,
      total: total,
      date: new Date(),
    });
    customer.points = customer.points + Math.floor(total / 10);
      if (customer.type == "employee") customer.points = 0; // employees don't earn points
      const message =
        "Hi " +
        customer.name +
        ", your total is " +
        total +
        " EGP. Shipping to " +
          customer.getFormattedAddress();
        
      const notifier = new EmailNotifier();
      notifier.notify(customer, "Order confirmed", message);
      this.log.push("Order processed for " + customer.email + " total=" + total);

    return total;
  }

  printInvoice(customer: Customer, items: Item[], total: number): string {
    let out = "INVOICE\n";
    out += customer.name + "\n";
    out += customer.getFormattedAddress() + "\n";
    out += "----------------\n";
    let sub = this.getSubtotal(items);
    for (const i of items) {
      out += i.name + " x" + i.qty + " = " + this.getItemTotal(i) + "\n";
    }
    out += "Subtotal: " + sub + "\n";
    let tax = this.getVatPercent(customer.address.country);

    out += "VAT: " + tax + "%\n";
    out += "TOTAL: " + total + " EGP\n";
    return out;
  }
  // extract method
  getSubtotal(items: Item[]): number {
    const sub = items.reduce((acc, item) => acc + this.getItemTotal(item), 0);
    return sub;
  }

  getItemTotal(item: Item): number {
    return item.price * item.qty;
  }

  // extract method
  getVatPercent(country: string): number {
    //if customer outside these countries will get the order without tax
    //TODO (this is the bug)
    if (country == "EG") return 14;
    else if (country == "SA") return 15;
    else if (country == "AE") return 5;
    else return 0;
  }

  getDiscount(customer: Customer, total: number): number {
    let discount = 0;
    if (customer.type == "regular") {
      if (total > 500) discount = total * 0.02;
    } else if (customer.type == "gold") {
      discount = total * 0.05;
      if (customer.isLoyalCustomer()) discount = discount + total * 0.02;
    } else if (customer.type == "platinum") {
      discount = total * 0.1;
      if (customer.isLoyalCustomer()) discount = discount + total * 0.02;
    } else if (customer.type == "employee") {
      discount = total * 0.3;
    }
    return discount;
  }

  getCouponDiscount(
    couponCode: string,
    customer: Customer,
    total: number,
  ): number {
    if (!couponCode) return 0;

    const coupon = coupons[couponCode];

    if (!coupon || !coupon.isValid(customer)) {
      this.log.push("Invalid coupon " + couponCode);
      return 0;
    }

    if (coupon.type === "percent") {
      return (total * coupon.value) / 100;
    }
    return coupon.value;
  }
  getShippingCost(
    items: Item[],
    customer: Customer,
    express: boolean,
    total: number,
  ): number {
    if (total > 1000 && customer.type != "regular") return 0;
    let shippingCost = 0;
    if (customer.address.country == "EG") {
      if (express) {
        shippingCost = 80;
      } else {
        shippingCost = 40;
      }
      if (customer.address.city == "Cairo" || customer.address.city == "Giza")
        shippingCost = shippingCost - 10;
    } else if (
      customer.address.country == "SA" ||
      customer.address.country == "AE"
    ) {
      if (express) shippingCost = 250;
      else shippingCost = 150;
    } else {
      if (express) shippingCost = 400;
      else shippingCost = 300;
    }
    const weight = this.getTotalWeight(items);
    if (weight > 10) shippingCost += (weight - 10) * 5;

    return shippingCost;
  }

  getTotalWeight(items: Item[]): number {
    let weight = 0;
    for (const item of items) {
      if (item.category == "electronics") weight += 2 * item.qty;
      else if (item.category == "books") weight += 0.5 * item.qty;
      else weight += 1 * item.qty;
    }
    return weight;
  }


}



