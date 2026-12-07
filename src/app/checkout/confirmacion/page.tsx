import type { Metadata } from "next";
import { ConfirmationPage } from "./ConfirmationPage";

export const metadata: Metadata = {
  title: "Confirmación de compra",
  description: "Confirma el estado de tu pedido.",
};

export default async function ConfirmacionRoute({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; order_id?: string; order?: string }>;
}) {
  return <ConfirmationPage searchParams={searchParams} />;
}
