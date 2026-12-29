import { Customer, OrderProcessor } from "../original";
import { cases } from "./cases";

for (const c of cases) {
  const customer = new Customer(
    "Ahmed",
    c.type,
    "a@test.com",
    "1 Street",
    c.city,
    c.country,
    "11111",
    c.year,
  );
  const processor = new OrderProcessor();
  const total = processor.process(
    customer,
    c.items,
    c.coupon,
    c.express,
    c.gift,
    true,
  );

  console.log("=== " + c.label);
  console.log("total: " + total);
  console.log(processor.printInvoice(customer, c.items, total));
}
