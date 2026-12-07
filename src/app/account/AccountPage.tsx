"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Package,
  User,
  MapPin,
  Heart,
  Settings,
  LogOut,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate } from "@/lib/utils";
import { logoutAction } from "@/actions/logout";
import type { User as UserType } from "@/types/auth";
import type { Order } from "@/types/order";

interface AccountPageProps {
  initialUser: UserType | null;
  initialOrders: Order[];
}

export function AccountPage({ initialUser, initialOrders }: AccountPageProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserType | null>(initialUser);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const statusLabels: Record<string, { label: string; className: string }> = {
    pending: { label: "Pendiente", className: "bg-yellow-100 text-yellow-800" },
    confirmed: { label: "Confirmado", className: "bg-blue-100 text-blue-800" },
    processing: { label: "Procesando", className: "bg-purple-100 text-purple-800" },
    shipped: { label: "Enviado", className: "bg-indigo-100 text-indigo-800" },
    delivered: { label: "Entregado", className: "bg-green-100 text-green-800" },
    cancelled: { label: "Cancelado", className: "bg-red-100 text-red-800" },
    refunded: { label: "Reembolsado", className: "bg-gray-100 text-gray-800" },
    paid: { label: "Pagado", className: "bg-green-100 text-green-800" },
    failed: { label: "Fallido", className: "bg-red-100 text-red-800" },
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
      }
    } catch {
      // Ignorar errores de refresh
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleLogout = async () => {
    await logoutAction();
    router.push("/");
  };

  const totalSpent = initialOrders
    .filter(
      (o) =>
        o.status !== "cancelled" &&
        o.status !== "failed" &&
        o.status !== "refunded"
    )
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  return (
    <div className="py-8 lg:py-12">
      <div className="container">
        {/* Page Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">
              Mi cuenta
            </h1>
            <p className="text-gray-600 mt-1">
              Gestiona tu perfil, pedidos y preferencias
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isRefreshing ? (
              <RefreshCw className="h-5 w-5 animate-spin" />
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Actualizar
              </Button>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                    {user ? (
                      <div className="h-7 w-7 text-primary font-medium">
                        {user.name?.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() || "U"}
                      </div>
                    ) : (
                      <User className="h-7 w-7 text-primary" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {user ? user.name : "Usuario"}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {user?.email || ""}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-1">
                <nav className="flex flex-col gap-1" role="navigation" aria-label="Navegación de cuenta">
                  <button
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left w-full bg-primary text-primary-foreground"
                  >
                    <Package className="h-5 w-5 shrink-0" />
                    Mis pedidos
                  </button>
                  <button
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left w-full text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  >
                    <MapPin className="h-5 w-5 shrink-0" />
                    Direcciones
                  </button>
                  <button
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left w-full text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  >
                    <Heart className="h-5 w-5 shrink-0" />
                    Lista de deseos
                  </button>
                  <button
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left w-full text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  >
                    <Settings className="h-5 w-5 shrink-0" />
                    Configuración
                  </button>
                </nav>
                <div className="pt-4 border-t border-gray-200">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-destructive hover:bg-destructive/10"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-5 w-5 mr-2" />
                    Cerrar sesión
                  </Button>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Content */}
          <main className="lg:col-span-3 space-y-6">
            {/* Orders Tab */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Mis pedidos</CardTitle>
              </CardHeader>
              <CardContent>
                {initialOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-1">
                      No tienes pedidos aún
                    </h3>
                    <p className="text-gray-500 mb-4">
                      Cuando realices tu primera compra, aparecerá aquí.
                    </p>
                    <Link href="/products">
                      <Button>Empezar a comprar</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {initialOrders.map((order: Order) => (
                      <div
                        key={order.id}
                        className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                      >
                        <div className="p-4 md:p-6">
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div className="p-3 bg-gray-100 rounded-lg">
                                <Package className="h-6 w-6 text-gray-600" />
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900">
                                  {order.number || `#${order.id}`}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {order.createdAt
                                    ? formatDate(order.createdAt)
                                    : "—"}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <span
                                className={cn(
                                  "px-3 py-1 rounded-full text-xs font-medium",
                                  statusLabels[order.status]?.className
                                )}
                              >
                                {statusLabels[order.status]?.label || order.status}
                              </span>
                              <span className="font-semibold text-gray-900">
                                {formatCurrency(
                                  Number(order.total || 0),
                                  order.currency || "EUR"
                                )}
                              </span>
                              <Link
                                href={`/historial?order=${order.id}`}
                                className="text-primary hover:underline text-sm font-medium"
                              >
                                Ver detalles{" "}
                                <ChevronRight className="h-4 w-4 inline" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="border-t border-gray-200 pt-6 mt-4">
                  <div className="flex justify-between text-lg font-bold text-gray-900">
                    <span>Total gastado</span>
                    <span>{formatCurrency(totalSpent)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </div>
  );
}

