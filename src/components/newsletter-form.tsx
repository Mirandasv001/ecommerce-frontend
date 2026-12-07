"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/** Client newsletter form: submits via fetch to our Route Handler. */
export function NewsletterForm() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    setIsLoading(true);

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        toast.error(data.error ?? "No se pudo completar la suscripción");
        return;
      }

      toast.success("¡Gracias! Te has suscrito a nuestra newsletter.");
      event.currentTarget.reset();
    } catch {
      toast.error("No se pudo conectar. Inténtalo de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
    >
      <label htmlFor="newsletter-email" className="sr-only">
        Email
      </label>
      <input
        type="email"
        id="newsletter-email"
        name="email"
        placeholder="tu@email.com"
        className="flex-1 rounded-lg bg-gray-800 border border-gray-700 px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        required
      />
      <Button type="submit" className="whitespace-nowrap" disabled={isLoading}>
        {isLoading ? "Suscribiendo…" : "Suscribirme"}
      </Button>
    </form>
  );
}
