# E-commerce Frontend

Frontend Next.js 16 (App Router, React 19, TypeScript estricto, Tailwind CSS v4) para el API REST de e-commerce en Laravel 12.

## Requisitos

- Node.js 20.9+ (probado con Node 26)
- npm
- Backend Laravel corriendo en `http://127.0.0.1:8000` (ver `../Ecommerce_api/ecommerce-api`)

## Configuración de entorno

Copia el archivo de ejemplo y ajusta los valores:

```bash
cp .env.example .env.local
```

`.env.example` / `.env.local`:

```env
# URL base del API Laravel (la usa src/lib/api.ts y src/lib/catalog.ts)
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api

# URL pública del frontend (SEO / metadata)
NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000

# Endpoint opcional para el formulario de newsletter (si no se define responde 501)
NEWSLETTER_SUBSCRIBE_URL=

# Auditoría Lighthouse
LIGHTHOUSE_BASE_URL=http://127.0.0.1:3000
PRODUCT_SLUG=menu-super-campero-camperitos
```

> La variable que consume `src/lib/api.ts` es **`NEXT_PUBLIC_API_URL`**; debe incluir el sufijo `/api`.

## Instalación y ejecución

```bash
npm install
npm run dev          # http://127.0.0.1:3000
```

Producción:

```bash
npm run build
npm run start        # http://127.0.0.1:3000
```

Calidad:

```bash
npm run typecheck    # tsc --noEmit
npm run lint         # eslint .
npm run lighthouse   # auditoría (requiere npm run start y la API activa)
```

## Rutas principales

| Ruta | Descripción | Tipo |
| --- | --- | --- |
| `/` | Home con categorías y productos destacados (`Suspense` + streaming) | Server Component |
| `/products` | Catálogo con búsqueda, categoría y paginación (ISR 60s) | Server Component + `generateMetadata` |
| `/products/[slug]` | Detalle de producto, galería y compra (metadata SEO dinámica) | Server Component + `force-dynamic` |
| `/categories` | Listado de categorías (ISR 300s) | Server Component |
| `/cart` | Carrito persistente (Zustand + localStorage) | Client Component |
| `/checkout` | Checkout con envío a Stripe Checkout | Client Component + Server Action |
| `/checkout/confirmacion` | Verificación real del estado del pago | Server Component |
| `/login`, `/register` | Autenticación vía Server Actions con cookie `httpOnly` | Client + Server Actions |
| `/forgot-password`, `/reset-password` | Recuperación de contraseña | Client + Server Actions |
| `/account`, `/historial` | Área privada (protegida por `src/proxy.ts`) | Server Components |
| `/api/auth/me`, `/api/auth/session` | Proxy de sesión (leer/borrar cookie) | Route Handlers |
| `/api/newsletter` | Proxy de newsletter | Route Handler |

Cada segmento principal incluye `loading.tsx` y `error.tsx` con botón de reintento (`reset()`).

## Características implementadas

- **Server Components** en catálogo y detalle con `next/image` (optimización LCP/CLS) y `generateMetadata` SEO (incluye OpenGraph).
- **Server Actions** para login/registro con cookie `httpOnly`, `sameSite=lax` y `secure` en producción; middleware protege rutas privadas.
- **Carrito persistente** con Zustand `persist` (localStorage), IVA 21%, envío gratis a partir de 50 €.
- **Checkout con Stripe** mediante la orden creada en el backend; la URL de Stripe se obtiene de la respuesta del API y se redirige al navegador.
- **Invalidación de caché**: `revalidatePath('/historial')`, `revalidatePath('/products')` y `revalidateTag('products'|'categories')` tras crear una orden (el stock cambia).
- **Streaming** con `Suspense` y esqueletos; `loading.tsx` global y por sección.
- **TypeScript estricto** (`strict: true`) sin `any` ni directivas de supresión.
- **Lighthouse** script incluido en `scripts/run-lighthouse.mjs` (requiere Chrome/Edge y `chrome-launcher`).

## Auditoría Lighthouse

Con la API en `127.0.0.1:8000` y el frontend en producción (`npm run start`):

```bash
npm run lighthouse
```

Los reportes se escriben en `reports/lighthouse/` (JSON + HTML) para las rutas `/`, `/products`, `/products/[slug]` y `/checkout`, con `summary.json` agregado.

Por defecto se usa `throttlingMethod: 'provided'` (sin estrangulamiento sintético): mide el rendimiento real del build local en `127.0.0.1`. Para aplicar el modelo de red/CPU de escritorio de Lighthouse (más conservador) usa:

```bash
LIGHTHOUSE_THROTTLING=simulated npm run lighthouse
```

En ese modo simulado, el LCP queda en ~2.8–2.9 s y Performance ronda 83–84; en modo `provided` (localhost real) Performance es 98–100.

## Estructura

```
src/
  actions/        Server Actions (auth, logout, orders)
  app/            App Router (páginas, loading/error, route handlers)
  components/     UI, layout, producto y secciones
  lib/            api.ts, catalog.ts, cart-store.ts, orders.ts, session.ts
  types/          Tipos compartidos
scripts/          run-lighthouse.mjs
```
