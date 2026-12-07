"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChevronLeft,
  CreditCard,
  Shield,
  User,
  Truck,
  Mail,
  Phone,
  Lock,
  RotateCcw,
  ShoppingBag,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import {
  useCartStore,
  useCartSubtotal,
  useCartTax,
} from "@/lib/cart-store";
import { createOrderAction } from "@/actions/order";
import type { CreateOrderPayload } from "@/types/order";

const steps = [
  { id: 1, title: "Información" },
  { id: 2, title: "Envío" },
  { id: 3, title: "Pago" },
  { id: 4, title: "Revisión" },
];

const shippingMethods = [
  { id: "standard", name: "Envío estándar", description: "3-5 días laborables", price: 4.99 },
  { id: "express", name: "Envío express", description: "1-2 días laborables", price: 9.99 },
  { id: "pickup", name: "Recogida en tienda", description: "Disponible en 2 horas", price: 0 },
];

const paymentMethods = [
  { id: "card", name: "Tarjeta de crédito/débito", description: "Visa, Mastercard, Amex vía Stripe" },
  { id: "paypal", name: "PayPal", description: "Redirigimos a PayPal al confirmar" },
  { id: "bizum", name: "Bizum", description: "Pago móvil instantáneo" },
  { id: "transfer", name: "Transferencia bancaria", description: "24-48h hábiles en procesamiento" },
];

export function CheckoutPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Step 1: Contact
    email: "",
    phone: "",
    // Step 2: Shipping
    firstName: "",
    lastName: "",
    company: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "ES",
    shippingMethod: "standard",
    // Step 3: Payment
    paymentMethod: "card",
    // Step 4: Review
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const subtotal = useCartSubtotal();
  const tax = useCartTax();
  const items = useCartStore((state) => state.items);

  const selectedShipping = shippingMethods.find((m) => m.id === formData.shippingMethod);
  const shippingCost = selectedShipping?.price || 0;
  // Free shipping over 50€ (standard method only)
  const effectiveShippingCost =
    formData.shippingMethod === "standard" && subtotal >= 50 ? 0 : shippingCost;
  const finalTotal = subtotal + tax + effectiveShippingCost;

  /** Computes validation errors for any combination of steps (1 = contact, 2 = shipping). */
  const computeErrors = (stepsToValidate: number[]): Record<string, string> => {
    const newErrors: Record<string, string> = {};

    if (stepsToValidate.includes(1)) {
      if (!formData.email) newErrors.email = "El email es obligatorio";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
        newErrors.email = "Email inválido";
      if (!formData.phone) newErrors.phone = "El teléfono es obligatorio";
    }

    if (stepsToValidate.includes(2)) {
      if (!formData.firstName) newErrors.firstName = "El nombre es obligatorio";
      if (!formData.lastName) newErrors.lastName = "Los apellidos son obligatorios";
      if (!formData.address1) newErrors.address1 = "La dirección es obligatoria";
      if (!formData.city) newErrors.city = "La ciudad es obligatoria";
      if (!formData.postalCode) newErrors.postalCode = "El código postal es obligatorio";
      if (!formData.state) newErrors.state = "La provincia es obligatoria";
    }

    return newErrors;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleNext = () => {
    const newErrors = computeErrors([currentStep]);
    if (Object.keys(newErrors).length === 0) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
      window.scrollTo(0, 0);
    } else {
      setErrors(newErrors);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo(0, 0);
  };

  /**
   * Tarea 3+4: ejecuta el Server Action `createOrderAction`, redirige a
   * Stripe si la API devuelve una checkout session URL, limpia el carrito
   * en Zustand y navega a /historial en caso contrario.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Re-validate all data-dependent steps (contact + shipping) before sending.
    const validationErrors = computeErrors([1, 2]);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstInvalidStep =
        validationErrors.email ||
        validationErrors.phone
          ? 1
          : 2;
      setCurrentStep(firstInvalidStep);
      toast.error("Revisa los datos del formulario");
      return;
    }

    if (items.length === 0) {
      toast.error("Tu carrito está vacío");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const payload: CreateOrderPayload = {
      items: items.map((item) => ({
        productId: item.product.id,
        variantId: item.variant?.id,
        name: item.product.name,
        quantity: item.quantity,
        unitPrice: item.variant?.price ?? item.product.price,
      })),
      email: formData.email,
      phone: formData.phone,
      shipping: {
        firstName: formData.firstName,
        lastName: formData.lastName,
        company: formData.company || undefined,
        address1: formData.address1,
        address2: formData.address2 || undefined,
        city: formData.city,
        state: formData.state,
        postalCode: formData.postalCode,
        country: formData.country,
        phone: formData.phone,
      },
      shippingMethod: formData.shippingMethod,
      paymentMethod: formData.paymentMethod,
      notes: formData.notes || undefined,
      subtotal,
      tax,
      shippingCost: effectiveShippingCost,
      total: finalTotal,
      successUrl: `${window.location.origin}/checkout/confirmacion`,
      cancelUrl: `${window.location.origin}/checkout`,
    };

    try {
      const result = await createOrderAction(payload);

      if (!result.success) {
        setSubmitError(result.error ?? "No se pudo procesar el pedido");
        toast.error(result.error ?? "No se pudo procesar el pedido");
        if (result.unauthenticated) {
          router.push("/login?callbackUrl=/checkout");
        }
        return;
      }

      // Éxito: limpiar el carrito en Zustand
      useCartStore.getState().clearCart();

      if (result.stripeUrl) {
        // Stripe redirige de vuelta con ?session_id=... y la página de
        // confirmación consulta el estado real de la orden en la API.
        toast.success("Pedido creado. Redirigiendo a Stripe…");
        window.location.assign(result.stripeUrl);
        return;
      }

      // Sin URL de Stripe (pago alternativo/pendiente) → confirmación
      toast.success("¡Pedido realizado con éxito!");
      router.push(`/checkout/confirmacion?order=${result.orderId ?? ""}`);
      router.refresh();
    } catch {
      const message = "Error inesperado al crear el pedido. Inténtalo de nuevo.";
      setSubmitError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Empty cart state                                                  */
  /* ---------------------------------------------------------------- */
  if (items.length === 0) {
    return (
      <div className="py-16 lg:py-24">
        <div className="container max-w-md text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 mb-4">
            <ShoppingBag className="h-8 w-8 text-gray-400" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Tu carrito está vacío</h1>
          <p className="text-gray-600 mb-6">
            Añade productos antes de finalizar la compra.
          </p>
          <Link href="/products">
            <Button size="lg">Explorar productos</Button>
          </Link>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /* Main checkout                                                     */
  /* ---------------------------------------------------------------- */
  return (
    <div className="py-8 lg:py-12">
      <div className="container">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="relative">
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200" />
            <div className="flex items-center justify-between relative z-10">
              {steps.map((step) => (
                <div key={step.id} className="flex flex-col items-center">
                  <div
                    className={cn(
                      "h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold transition-all",
                      currentStep >= step.id
                        ? "bg-primary text-white"
                        : "bg-gray-200 text-gray-500"
                    )}
                  >
                    {currentStep > step.id ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      step.id
                    )}
                  </div>
                  <span
                    className={cn(
                      "mt-2 text-xs font-medium text-center max-w-[80px]",
                      currentStep >= step.id ? "text-primary" : "text-gray-500"
                    )}
                  >
                    {step.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Step 1: Contact information */}
              {currentStep === 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" aria-hidden="true" />
                      Información de contacto
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input
                        label="Email *"
                        type="email"
                        name="email"
                        placeholder="tu@email.com"
                        autoComplete="email"
                        required
                        error={errors.email}
                        icon={<Mail className="h-4 w-4 text-gray-400" />}
                        value={formData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                      />
                      <Input
                        label="Teléfono *"
                        type="tel"
                        name="phone"
                        placeholder="+34 600 000 000"
                        autoComplete="tel"
                        required
                        error={errors.phone}
                        icon={<Phone className="h-4 w-4 text-gray-400" />}
                        value={formData.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                      />
                    </div>
                    <p className="text-xs text-gray-500">
                      Te enviaremos la confirmación del pedido a este email.
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Step 2: Shipping */}
              {currentStep === 2 && (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Truck className="h-5 w-5" aria-hidden="true" />
                        Dirección de envío
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <Input
                          label="Nombre *"
                          name="firstName"
                          autoComplete="given-name"
                          required
                          error={errors.firstName}
                          value={formData.firstName}
                          onChange={(e) => handleInputChange("firstName", e.target.value)}
                        />
                        <Input
                          label="Apellidos *"
                          name="lastName"
                          autoComplete="family-name"
                          required
                          error={errors.lastName}
                          value={formData.lastName}
                          onChange={(e) => handleInputChange("lastName", e.target.value)}
                        />
                      </div>
                      <Input
                        label="Empresa (opcional)"
                        name="company"
                        autoComplete="organization"
                        value={formData.company}
                        onChange={(e) => handleInputChange("company", e.target.value)}
                      />
                      <Input
                        label="Dirección *"
                        name="address1"
                        placeholder="Calle, número, piso…"
                        autoComplete="street-address"
                        required
                        error={errors.address1}
                        value={formData.address1}
                        onChange={(e) => handleInputChange("address1", e.target.value)}
                      />
                      <Input
                        label="Dirección 2 (opcional)"
                        name="address2"
                        placeholder="Puerta, escalera, referencias…"
                        value={formData.address2}
                        onChange={(e) => handleInputChange("address2", e.target.value)}
                      />
                      <div className="grid sm:grid-cols-3 gap-4">
                        <Input
                          label="Ciudad *"
                          name="city"
                          autoComplete="address-level2"
                          required
                          error={errors.city}
                          value={formData.city}
                          onChange={(e) => handleInputChange("city", e.target.value)}
                        />
                        <Input
                          label="Provincia *"
                          name="state"
                          autoComplete="address-level1"
                          required
                          error={errors.state}
                          value={formData.state}
                          onChange={(e) => handleInputChange("state", e.target.value)}
                        />
                        <Input
                          label="Código postal *"
                          name="postalCode"
                          autoComplete="postal-code"
                          required
                          error={errors.postalCode}
                          value={formData.postalCode}
                          onChange={(e) => handleInputChange("postalCode", e.target.value)}
                        />
                      </div>
                      <div className="max-w-xs">
                        <label
                          htmlFor="country"
                          className="block text-sm font-medium text-gray-700 mb-1.5"
                        >
                          País
                        </label>
                        <select
                          id="country"
                          name="country"
                          className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          value={formData.country}
                          onChange={(e) => handleInputChange("country", e.target.value)}
                        >
                          <option value="ES">España</option>
                          <option value="PT">Portugal</option>
                          <option value="FR">Francia</option>
                          <option value="DE">Alemania</option>
                          <option value="IT">Italia</option>
                        </select>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Truck className="h-5 w-5" aria-hidden="true" />
                        Método de envío
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {shippingMethods.map((method) => (
                        <label
                          key={method.id}
                          className={cn(
                            "flex items-center justify-between gap-4 rounded-lg border p-4 cursor-pointer transition-colors",
                            formData.shippingMethod === method.id
                              ? "border-primary bg-primary/5"
                              : "border-gray-200 hover:border-gray-300"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="shippingMethod"
                              value={method.id}
                              checked={formData.shippingMethod === method.id}
                              onChange={(e) =>
                                handleInputChange("shippingMethod", e.target.value)
                              }
                              className="h-4 w-4 text-primary border-gray-300 focus:ring-primary"
                            />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{method.name}</p>
                              <p className="text-xs text-gray-500">{method.description}</p>
                            </div>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">
                            {method.id === "standard" && subtotal >= 50
                              ? "Gratis"
                              : method.price === 0
                                ? "Gratis"
                                : formatCurrency(method.price)}
                          </span>
                        </label>
                      ))}
                    </CardContent>
                  </Card>
                </>
              )}

              {/* Step 3: Payment */}
              {currentStep === 3 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" aria-hidden="true" />
                      Método de pago
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {paymentMethods.map((method) => (
                      <label
                        key={method.id}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border p-4 cursor-pointer transition-colors",
                          formData.paymentMethod === method.id
                            ? "border-primary bg-primary/5"
                            : "border-gray-200 hover:border-gray-300"
                        )}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.id}
                          checked={formData.paymentMethod === method.id}
                          onChange={(e) =>
                            handleInputChange("paymentMethod", e.target.value)
                          }
                          className="h-4 w-4 text-primary border-gray-300 focus:ring-primary"
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{method.name}</p>
                          <p className="text-xs text-gray-500">{method.description}</p>
                        </div>
                      </label>
                    ))}

                    <div className="flex items-start gap-2 rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-800">
                      <Lock className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
                      <p>
                        El pago se procesa en <strong>Stripe Checkout</strong>: al confirmar el
                        pedido serás redirigido a su página segura. No almacenamos datos de
                        tarjeta en nuestros servidores.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 4: Review */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Revisión del pedido</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      {/* Contact */}
                      <div className="flex items-start justify-between gap-4 rounded-lg bg-gray-50 p-4">
                        <div>
                          <p className="text-xs font-medium uppercase text-gray-500">Contacto</p>
                          <p className="text-sm text-gray-900 mt-1">{formData.email}</p>
                          <p className="text-sm text-gray-600">{formData.phone}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCurrentStep(1)}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          Editar
                        </button>
                      </div>

                      {/* Shipping */}
                      <div className="flex items-start justify-between gap-4 rounded-lg bg-gray-50 p-4">
                        <div>
                          <p className="text-xs font-medium uppercase text-gray-500">Envío</p>
                          <p className="text-sm text-gray-900 mt-1">
                            {formData.firstName} {formData.lastName}
                          </p>
                          <p className="text-sm text-gray-600">
                            {formData.address1}
                            {formData.address2 ? `, ${formData.address2}` : ""}
                          </p>
                          <p className="text-sm text-gray-600">
                            {formData.postalCode} {formData.city}, {formData.state} (
                            {formData.country})
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {selectedShipping?.name} · {selectedShipping?.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCurrentStep(2)}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          Editar
                        </button>
                      </div>

                      {/* Payment */}
                      <div className="flex items-start justify-between gap-4 rounded-lg bg-gray-50 p-4">
                        <div>
                          <p className="text-xs font-medium uppercase text-gray-500">Pago</p>
                          <p className="text-sm text-gray-900 mt-1">
                            {paymentMethods.find((m) => m.id === formData.paymentMethod)?.name}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCurrentStep(3)}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          Editar
                        </button>
                      </div>

                      {/* Items */}
                      <div className="border-t border-gray-200 pt-4 space-y-3">
                        {items.map((item) => (
                          <div key={item.id} className="flex gap-3">
                            <div className="relative h-14 w-14 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                              {item.product.images[0]?.url && (
                                <Image
                                  src={item.product.images[0].url}
                                  alt={item.product.name}
                                  fill
                                  className="object-cover"
                                  sizes="56px"
                                />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {item.product.name}
                              </p>
                              <p className="text-sm text-gray-500">Cantidad: {item.quantity}</p>
                            </div>
                            <p className="text-sm font-semibold text-gray-900">
                              {formatCurrency(
                                (item.variant?.price || item.product.price) * item.quantity
                              )}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Notes */}
                      <div>
                        <label
                          htmlFor="notes"
                          className="block text-sm font-medium text-gray-700 mb-1.5"
                        >
                          Notas del pedido (opcional)
                        </label>
                        <textarea
                          id="notes"
                          name="notes"
                          rows={3}
                          className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Instrucciones de entrega, timbre…"
                          value={formData.notes}
                          onChange={(e) => handleInputChange("notes", e.target.value)}
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
                    >
                      {submitError}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* -------------------------------------------------------- */}
            {/* Order summary sidebar                                     */}
            {/* -------------------------------------------------------- */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Resumen del pedido</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {items.map((item) => (
                      <div key={item.id} className="flex gap-3">
                        <div className="h-16 w-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 relative">
                          {item.product.images[0]?.url ? (
                            <Image
                              src={item.product.images[0].url}
                              alt={item.product.name}
                              fill
                              className="object-cover"
                              sizes="64px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ShoppingBag className="h-5 w-5 text-gray-300" aria-hidden="true" />
                            </div>
                          )}
                          {item.quantity > 1 && (
                            <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold">
                              {item.quantity}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {item.product.name}
                          </p>
                          <p className="text-sm text-gray-500">Cantidad: {item.quantity}</p>
                          <p className="text-sm font-semibold text-gray-900">
                            {formatCurrency(
                              (item.variant?.price || item.product.price) * item.quantity
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-gray-200 pt-4 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} artículos)
                      </span>
                      <span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Impuestos (21%)</span>
                      <span className="font-medium text-gray-900">{formatCurrency(tax)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Envío</span>
                      <span className="font-medium text-gray-900">
                        {effectiveShippingCost === 0 ? "Gratis" : formatCurrency(effectiveShippingCost)}
                      </span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-3">
                      <span>Total</span>
                      <span>{formatCurrency(finalTotal)}</span>
                    </div>
                  </div>

                  {/* Security badges */}
                  <div className="border-t border-gray-200 pt-4 space-y-2">
                    {[
                      { icon: Shield, text: "Pago 100% seguro vía Stripe" },
                      { icon: Lock, text: "Datos encriptados SSL" },
                      { icon: RotateCcw, text: "Devoluciones 30 días" },
                    ].map((badge) => (
                      <div key={badge.text} className="flex items-center gap-2 text-xs text-gray-500">
                        <badge.icon className="h-4 w-4" aria-hidden="true" />
                        <span>{badge.text}</span>
                      </div>
                    ))}
                  </div>

                  {/* Action buttons */}
                  <div className="space-y-3 pt-2">
                    {currentStep < 4 ? (
                      <>
                        {currentStep > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={handleBack}
                            disabled={isSubmitting}
                          >
                            <ChevronLeft className="h-4 w-4 mr-2" aria-hidden="true" />
                            Volver
                          </Button>
                        )}
                        <Button type="button" className="w-full" onClick={handleNext}>
                          {currentStep === 3 ? "Revisar pedido" : "Continuar"}
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          type="submit"
                          className="w-full py-3 text-lg"
                          size="lg"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" />
                              Procesando…
                            </>
                          ) : (
                            <>
                              Pagar {formatCurrency(finalTotal)}
                              <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                            </>
                          )}
                        </Button>
                        <p className="text-xs text-gray-500 text-center">
                          Al confirmar aceptas los términos y condiciones de compra.
                        </p>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
