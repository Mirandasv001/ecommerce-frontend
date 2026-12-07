import { Metadata } from "next";
import { CartPage } from "./CartPage";

export const metadata: Metadata = {
  title: "Carrito de compra",
  description: "Revisa los productos en tu carrito y procede al pago.",
};

export default function CartPageRoute() {
  return <CartPage />;
}