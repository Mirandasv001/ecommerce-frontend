"use client";

import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";

interface FooterLink {
  name: string;
  href: string;
  external?: boolean;
}

export function Footer() {
  const footerLinks: Record<string, FooterLink[]> = {
    "Atención al cliente": [
      { name: "Contacto", href: "/contact" },
      { name: "Preguntas frecuentes", href: "/faq" },
      { name: "Envíos y devoluciones", href: "/shipping-returns" },
      { name: "Guía de tallas", href: "/size-guide" },
      { name: "Rastrear pedido", href: "/track-order" },
    ],
    "Información": [
      { name: "Sobre nosotros", href: "/about" },
      { name: "Términos y condiciones", href: "/terms" },
      { name: "Política de privacidad", href: "/privacy" },
      { name: "Política de cookies", href: "/cookies" },
      { name: "Aviso legal", href: "/legal" },
    ],
    "Mi cuenta": [
      { name: "Mis pedidos", href: "/account/orders" },
      { name: "Mis direcciones", href: "/account/addresses" },
      { name: "Lista de deseos", href: "/wishlist" },
      { name: "Configuración", href: "/account/settings" },
    ],
    "Síguenos": [
      { name: "Instagram", href: "https://instagram.com", external: true },
      { name: "Facebook", href: "https://facebook.com", external: true },
      { name: "Twitter", href: "https://twitter.com", external: true },
      { name: "YouTube", href: "https://youtube.com", external: true },
      { name: "Newsletter", href: "/#newsletter" },
    ],
  };

  const paymentMethods = [
    { name: "Visa", icon: "💳" },
    { name: "Mastercard", icon: "💳" },
    { name: "PayPal", icon: "🅿️" },
    { name: "Bizum", icon: "📱" },
    { name: "Klarna", icon: "🇸🇪" },
  ];

  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4" aria-label="Ir al inicio">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white font-bold text-xl">
                E
              </div>
              <span className="font-heading text-xl font-bold text-gray-900">Ecommerce</span>
            </Link>
            <p className="text-sm text-gray-600 mb-4">
              Tu tienda online de confianza. Calidad, servicio y los mejores precios.
            </p>
            <div className="flex gap-4">
              {["instagram", "facebook", "twitter", "youtube"].map((social) => (
                <a
                  key={social}
                  href={`https://${social}.com`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-primary transition-colors"
                  aria-label={social.charAt(0).toUpperCase() + social.slice(1)}
                >
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    {/* Generic social icon placeholder */}
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Links columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
                {category}
              </h3>
              <ul className="space-y-3" role="list">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noopener noreferrer" : undefined}
                      className="text-sm text-gray-600 hover:text-primary transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Payment methods & Newsletter */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <p className="text-sm font-medium text-gray-900 mb-3">Métodos de pago seguros</p>
              <div className="flex flex-wrap gap-3">
                {paymentMethods.map((method) => (
                  <span
                    key={method.name}
                    className="inline-flex items-center gap-1 rounded bg-white px-3 py-1 text-xs font-medium text-gray-700 border border-gray-200"
                  >
                    <span>{method.icon}</span>
                    {method.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="w-full md:w-auto">
              <p className="text-sm font-medium text-gray-900 mb-2">Suscríbete a nuestra newsletter</p>
              <NewsletterForm />
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm text-gray-500">
            <p>© 2024 Ecommerce. Todos los derechos reservados.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/cookies" className="hover:text-primary transition-colors">Cookies</Link>
              <Link href="/privacy" className="hover:text-primary transition-colors">Privacidad</Link>
              <Link href="/terms" className="hover:text-primary transition-colors">Términos</Link>
              <span className="text-gray-300">|</span>
              <span>Hecho con Next.js 16 + TypeScript + Tailwind</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}