import { Customer } from "./customer";



interface Notifier {
  notify(customer: Customer, subject: string, message: string): void;
}

class EmailNotifier implements Notifier {
  notify(customer: Customer, subject: string, message: string): void {
      console.log("EMAIL to=" + customer.email + " subject=" + subject + " body=" + message);
  }

}

export { Notifier, EmailNotifier };