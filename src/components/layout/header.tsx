"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Menu, X, Search, User, Heart, LogOut, ChevronDown, Package, MapPin, Settings, ShoppingCart } from "lucide-react";
import { useCartStore, useCartItemCount } from "@/lib/cart-store";
import { logoutAction } from "@/actions/logout";

interface User {
  id: string | number;
  email: string;
  name: string;
}

export function Header() {
  const pathname = usePathname();
  const itemCount = useCartItemCount();
  const { toggleCart } = useCartStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const navigation = [
    { name: "Inicio", href: "/" },
    { name: "Productos", href: "/products" },
    { name: "Categor\u00edas", href: "/categories" },
    { name: "Ofertas", href: "/sale" },
  ];

  // Fetch user on mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUser();
  }, []);

  const handleLogout = async () => {
    await logoutAction();
    setUser(null);
    setIsUserMenuOpen(false);
  };

  const userInitials = user?.name
    ? user.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      {/* Top bar */}
      <div className="hidden md:flex h-10 items-center justify-between border-b border-gray-100 px-4 text-sm text-gray-500">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Env\u00edo gratis en pedidos {'>'} 50\u20ac
          </span>
          <span className="flex items-center gap-1">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Devoluciones en 30 d\u00edas
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span>Soporte: +34 900 123 456</span>
          <span>lunes-viernes 9:00-18:00</span>
        </div>
      </div>

      {/* Main header */}
      <div className="flex h-16 md:h-20 items-center justify-between px-4">
        {/* Logo */}
        <div className="flex items-center">
          <Link href="/" className="flex items-center gap-2" aria-label="Ir al inicio">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white font-bold text-xl">
              E
            </div>
            <span className="hidden md:block font-heading text-xl font-bold text-gray-900">
              Ecommerce
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex md:items-center md:gap-6">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === item.href ? "text-primary" : "text-gray-700"
              )}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          {/* Search */}
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar productos..."
              className="h-9 w-64 rounded-md border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
              aria-label="Buscar productos"
            />
          </div>

          {/* Wishlist */}
          <Link href="/wishlist" className="relative p-2 text-gray-600 hover:text-primary transition-colors" aria-label="Lista de deseos">
            <Heart className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-white text-xs">3</span>
          </Link>

          {/* Cart */}
          <button
            onClick={toggleCart}
            className="relative p-2 text-gray-600 hover:text-primary transition-colors"
            aria-label={`Carrito${itemCount > 0 ? `, ${itemCount} art\u00edculos` : ', vac\u00edo'}`}
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-xs font-medium">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </button>

          {/* User Menu */}
          {!isLoading && (
            <div className="relative hidden md:block">
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 p-2 text-gray-600 hover:text-primary transition-colors"
                    aria-expanded={isUserMenuOpen}
                    aria-haspopup="true"
                  >
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm">
                      {userInitials}
                    </div>
                    <span className="hidden sm:block text-sm font-medium">{user.name}</span>
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                  </button>

                  {isUserMenuOpen && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setIsUserMenuOpen(false)}
                        aria-hidden="true"
                      />
                      <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none animate-slide-down z-50">
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-sm font-medium text-gray-900">{user.name}</p>
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                        <Link
                          href="/account"
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <Package className="h-5 w-5" />
                          Mis pedidos
                        </Link>
                        <Link
                          href="/account#addresses"
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <MapPin className="h-5 w-5" />
                          Direcciones
                        </Link>
                        <Link
                          href="/account#settings"
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <Settings className="h-5 w-5" />
                          Configuraci\u00f3n
                        </Link>
                        <hr className="my-1 border-gray-100" />
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 w-full px-4 py-2 text-sm text-destructive hover:bg-gray-50"
                        >
                          <LogOut className="h-5 w-5" />
                          Cerrar sesi\u00f3n
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <Link href="/login" className="flex items-center gap-2 p-2 text-gray-600 hover:text-primary transition-colors">
                  <User className="h-5 w-5" />
                  <span className="hidden sm:block text-sm font-medium">Iniciar sesi\u00f3n</span>
                </Link>
              )}
            </div>
          )}

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-gray-600 hover:text-primary"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? "Cerrar men\u00fa" : "Abrir men\u00fa"}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div id="mobile-menu" className="md:hidden border-t border-gray-100 bg-white py-4 px-4 animate-slide-down">
          <nav className="flex flex-col gap-2">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "px-3 py-2 rounded-md text-base font-medium transition-colors",
                  pathname === item.href
                    ? "bg-primary text-white"
                    : "text-gray-700 hover:bg-gray-100"
                )}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
          </nav>
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
            <Link href="/wishlist" className="flex items-center gap-2 text-gray-600 hover:text-primary" onClick={() => setIsMenuOpen(false)}>
              <Heart className="h-5 w-5" /> Lista de deseos
            </Link>
            <button
              onClick={() => { toggleCart(); setIsMenuOpen(false); }}
              className="flex items-center gap-2 text-gray-600 hover:text-primary w-full text-left"
            >
              <ShoppingCart className="h-5 w-5" /> Carrito ({itemCount})
            </button>
            {user ? (
              <>
                <Link href="/account" className="flex items-center gap-2 text-gray-600 hover:text-primary" onClick={() => setIsMenuOpen(false)}>
                  <Package className="h-5 w-5" /> Mis pedidos
                </Link>
                <Link href="/account#addresses" className="flex items-center gap-2 text-gray-600 hover:text-primary" onClick={() => setIsMenuOpen(false)}>
                  <MapPin className="h-5 w-5" /> Direcciones
                </Link>
                <Link href="/account#settings" className="flex items-center gap-2 text-gray-600 hover:text-primary" onClick={() => setIsMenuOpen(false)}>
                  <Settings className="h-5 w-5" /> Configuraci\u00f3n
                </Link>
                <hr className="border-gray-100" />
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-destructive hover:text-destructive w-full text-left"
                >
                  <LogOut className="h-5 w-5" /> Cerrar sesi\u00f3n
                </button>
              </>
            ) : (
              <Link href="/login" className="flex items-center gap-2 text-gray-600 hover:text-primary" onClick={() => setIsMenuOpen(false)}>
                <User className="h-5 w-5" /> Iniciar sesi\u00f3n
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}