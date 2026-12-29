
type Address = {
  street: string;
  city: string;
  country: string;
  zip: string;
};

type CustomerType = "regular" | "gold" | "platinum" | "employee";

export class Customer {
  public name: string;
  public type: CustomerType;
  public email: string;
  public address: Address;
  public joinedYear: number;
  public orders: any[] = [];
  public points: number = 0;

  constructor(
    name: string,
    type: CustomerType,
    email: string,
    street: string,
    city: string,
    country: string,
    zip: string,
    joinedYear: number,
  ) {
    this.name = name;
    this.type = type;
    this.email = email;
    this.address = { street, city, country, zip };
    this.joinedYear = joinedYear;
  }
  // move function
  getFormattedAddress(): string {
    return (
      this.address.street +
      ", " +
      this.address.city +
      ", " +
      this.address.zip +
      ", " +
      this.address.country
    );
  }

  // move function
  isLoyalCustomer(): boolean {
    return new Date().getFullYear() - this.joinedYear > 5;
  }
}
