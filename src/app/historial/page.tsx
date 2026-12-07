import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Package,
  ReceiptText,
  ShoppingCart,
  Clock,
  Loader2,
  Truck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import { AUTH_COOKIE_NAME } from "@/types/auth";
import { getUserOrders } from "@/lib/orders";
import type { Order, OrderStatus } from "@/types/order";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Historial de compras",
  description: "Consulta el estado y los detalles de todos tus pedidos.",
};

interface StatusPresentation {
  label: string;
  className: string;
  icon: typeof Clock;
}

const statusConfig: Record<OrderStatus, StatusPresentation> = {
  pending: { label: "Pendiente", className: "bg-gray-100 text-gray-700", icon: Clock },
  processing: { label: "Procesando", className: "bg-blue-100 text-blue-700", icon: Loader2 },
  paid: { label: "Pagado", className: "bg-green-100 text-green-700", icon: CheckCircle2 },
  shipped: { label: "Enviado", className: "bg-indigo-100 text-indigo-700", icon: Truck },
  delivered: { label: "Entregado", className: "bg-green-100 text-green-700", icon: CheckCircle2 },
  cancelled: { label: "Cancelado", className: "bg-gray-200 text-gray-600", icon: XCircle },
  refunded: { label: "Reembolsado", className: "bg-amber-100 text-amber-700", icon: RotateCcw },
  failed: { label: "Fallido", className: "bg-red-100 text-red-700", icon: AlertTriangle },
};

function StatusBadge({ status }: { status: OrderStatus }) {
  const config = statusConfig[status] ?? statusConfig.pending;
  const Icon = config.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        config.className
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {config.label}
    </span>
  );
}

/**
 * Historial de compras (Server Component protegido).
 *
 * 1. Verifica la cookie httpOnly del token antes de hacer fetch.
 *    (El middleware ya redirige en el edge; esta comprobación es la defensa
 *    en profundidad en el propio servidor.)
 * 2. Consulta `GET /orders` siempre fresco (cache: 'no-store').
 * 3. 401/419 → sesión expirada → /login. Cualquier otro error → error.tsx.
 */
export default async function HistorialPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    redirect("/login?callbackUrl=/historial");
  }

  let orders: Order[];
  try {
    orders = await getUserOrders(token);
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status === 401 || status === 419) {
      redirect("/login?callbackUrl=/historial");
    }
    throw error; // → src/app/historial/error.tsx con botón "Reintentar"
  }

  const totalSpent = orders
    .filter((o) => o.status !== "cancelled" && o.status !== "failed" && o.status !== "refunded")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="py-8 lg:py-12">
      <div className="container">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">
              Historial de compras
            </h1>
            <p className="text-gray-600 mt-1">
              {orders.length > 0
                ? `${orders.length} pedido${orders.length !== 1 ? "s" : ""} · ${formatCurrency(totalSpent)} gastados`
                : "Consulta el estado de todos tus pedidos"}
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
          >
            Seguir comprando
          </Link>
        </div>

        {orders.length === 0 ? (
          /* ---------------- Empty state ---------------- */
          <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 mb-4">
              <ReceiptText className="h-8 w-8 text-gray-400" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Todavía no tienes pedidos
            </h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Cuando realices tu primera compra aparecerá aquí con su estado y sus detalles.
            </p>
            <Link href="/products">
              <span className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity">
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                Empezar a comprar
              </span>
            </Link>
          </div>
        ) : (
          /* ---------------- Orders table ---------------- */
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Lista de tus pedidos</caption>
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    <th scope="col" className="px-6 py-3.5">
                      Pedido
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Fecha
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Estado
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-center">
                      Artículos
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-gray-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Package className="h-4.5 w-4.5" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{order.number}</p>
                            <p className="text-xs text-gray-500">#{order.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 whitespace-nowrap">
                        {order.createdAt ? formatDate(order.createdAt) : "—"}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-6 py-4 text-center text-gray-700">
                        {order.itemCount || "—"}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-gray-900 whitespace-nowrap">
                        {formatCurrency(order.total, order.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50 border-t border-gray-200">
                  <tr>
                    <td colSpan={4} className="px-6 py-3.5 text-sm font-medium text-gray-600">
                      Total gastado
                    </td>
                    <td className="px-6 py-3.5 text-right text-base font-bold text-gray-900">
                      {formatCurrency(totalSpent)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
