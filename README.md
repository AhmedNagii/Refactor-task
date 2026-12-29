# Order Processor Refactor

`original.ts` is the untouched original code. The refactored version is in `Refactor/`.

## Structure

| File | Responsibility |
| --- | --- |
| `Refactor/orderProcessor.ts` | Processes an order: discounts, shipping, tax, and recording the order |
| `Refactor/customer.ts` | Customer data, address formatting, and the loyalty check |
| `Refactor/pricingUtil.ts` | Shared price helpers: item total, subtotal, VAT percent |
| `Refactor/invoiceGenerator.ts` | Builds the invoice text |
| `Refactor/notifier.ts` | `Notifier` interface and its email implementation |
| `test/cases.ts` | Sample orders used by both tests |
| `test/testOriginal.ts` | Runs the sample orders through the original code |
| `test/testNew.ts` | Runs the same orders through the refactored code |

## How to test

Run these from the project root, one at a time:

```bash
npx tsx test/testOriginal.ts > old.txt
npx tsx test/testNew.ts > new.txt
git diff --no-index old.txt new.txt
```

If the last command shows no differences, both versions give the same totals and invoices. 

The tests run with `isTest = true`, so they do not cover saving the order, points, or the email.

## AI use

I used AI (Claude) as a sounding board during this task. It also wrote some of the code from my direction 
( notifier ) and the tests. 
The structure and refactoring decisions were mine, and I can explain each of them.