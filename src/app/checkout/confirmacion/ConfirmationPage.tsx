import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Clock3, XCircle, Home, Package, ShoppingBag } from "lucide-react";
import { getOrderStatus } from "@/lib/orders";

/**
 * Post-purchase confirmation (Server Component).
 * The order state is read from the API using the session_id appended by Stripe
 * to the success URL (or an explicit order id). No client-side storage is used
 * to assume success.
 */
export async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; order_id?: string; order?: string }>;
}) {
  const params = await searchParams;
  const identifier = params.session_id || params.order_id || params.order || null;

  const result = identifier ? await getOrderStatus(identifier) : null;

  const isPaid = result?.status === 'paid' || result?.payment_status === 'succeeded';
  const isPending = result?.status === 'pending' && !isPaid;
  const isFailed = !!result && !isPaid && !isPending;
  const unknown = !result;

  const Icon = isPaid ? CheckCircle2 : isPending ? Clock3 : isFailed ? XCircle : Clock3;
  const title = isPaid
    ? "¡Compra confirmada!"
    : isPending
      ? "Pago en procesamiento"
      : isFailed
        ? "El pago no se completó"
        : "No pudimos verificar el pedido";
  const message = isPaid
    ? "Gracias por tu compra. Tu pedido ha sido pagado y ya puedes consultarlo en tu historial."
    : isPending
      ? "Tu pedido se ha creado correctamente. El pago se está procesando en Stripe; la confirmación aparecerá en cuanto se complete."
      : isFailed
        ? "El pago no se ha completado. Puedes revisar el estado de tu pedido en el historial."
        : "No encontramos el pedido o aún no hay información disponible. Revisa tu historial en unos minutos.";

  const iconClass = isPaid
    ? "bg-green-100 text-green-600"
    : isFailed
      ? "bg-red-100 text-red-600"
      : "bg-amber-100 text-amber-600";

  return (
    <div className="min-h-[60vh] bg-gray-50 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-xl">
        <Card className="text-center">
          <CardHeader className="pb-2">
            <div className={`mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full ${iconClass}`}>
              <Icon className="h-8 w-8" aria-hidden="true" />
            </div>
            <CardTitle className="text-2xl">{title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-gray-600">{message}</p>

            {result && (
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <p className="text-xs uppercase tracking-wide text-gray-500">
                  Número de pedido
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-gray-900">
                  {result.number}
                </p>
                {(isPending || unknown) && (
                  <p className="mt-2 text-xs text-gray-500">
                    Estado actual: <span className="font-medium">{result.status}</span>
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link href="/historial">
                <Button className="w-full gap-2 sm:w-auto">
                  <Package className="h-4 w-4" aria-hidden="true" />
                  Ver mis pedidos
                </Button>
              </Link>
              <Link href="/products">
                <Button variant="outline" className="w-full gap-2 sm:w-auto">
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  Seguir comprando
                </Button>
              </Link>
              <Link href="/">
                <Button variant="ghost" className="w-full gap-2 sm:w-auto">
                  <Home className="h-4 w-4" aria-hidden="true" />
                  Inicio
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
