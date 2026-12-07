import { Metadata } from "next";
import { CheckoutPage } from "./CheckoutPage";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Completa tu compra de forma segura.",
};

export default function CheckoutPageRoute() {
  return <CheckoutPage />;
}