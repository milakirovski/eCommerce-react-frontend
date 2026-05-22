# eCommerce React Frontend

React + TypeScript SPA that consumes the Django REST API backend. Serves as the user-facing layer of the eCommerce infrastructure stack.

## Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| React | 19 | UI library |
| TypeScript | 6 | Type safety |
| Vite | 8 | Dev server, bundler |
| React Router | 7 | Client-side routing |
| Axios | 1 | HTTP client |

## Prerequisites

- Node.js 20+
- npm 10+
- Django backend running on `http://127.0.0.1:8000` (for local dev)

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (proxies /api/* to Django on port 8000)
npm run dev

# Type-check
npx tsc --noEmit

# Production build
npm run build

# Preview the production build locally
npm run preview
```

The dev server starts on `http://localhost:5173` and proxies all `/api/*` requests to the Django backend automatically — no CORS configuration needed during development.

## Project Structure

```
src/
├── api/                    # Axios API service layer
│   ├── client.ts           # Axios instance + CSRF token injection
│   ├── auth.ts             # Login, register, logout, current user
│   ├── products.ts         # Product list, featured, detail
│   ├── cart.ts             # Get cart, add/remove items
│   ├── orders.ts           # Order list, detail, checkout
│   └── addresses.ts        # Address list, create, update
├── context/
│   ├── AuthContext.tsx     # Global auth state (user, login, logout)
│   └── CartContext.tsx     # Global cart state (items, add, remove)
├── components/
│   ├── Navbar.tsx          # Sticky nav bar with cart badge
│   ├── Footer.tsx
│   ├── ProductCard.tsx     # Reusable product card with add-to-cart
│   ├── Spinner.tsx         # Loading indicator
│   └── ProtectedRoute.tsx  # Redirects unauthenticated users to /login
├── pages/
│   ├── HomePage.tsx        # Hero + featured + all products
│   ├── ProductListPage.tsx # Full product catalogue
│   ├── ProductDetailPage.tsx
│   ├── CartPage.tsx        # Cart items + order summary
│   ├── CheckoutPage.tsx    # 3-step checkout wizard
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── AccountPage.tsx     # Profile management
│   ├── OrderListPage.tsx
│   ├── OrderDetailPage.tsx
│   ├── LibraryPage.tsx     # Purchased digital products
│   ├── SearchPage.tsx
│   └── NotFoundPage.tsx
├── types/
│   └── index.ts            # TypeScript interfaces for all models
├── App.tsx                 # Route declarations + provider tree
├── App.css                 # Shared page-level styles (.page-container, etc.)
└── index.css               # Global reset and base styles
```

## Routing

| Path | Page | Auth Required |
|------|------|:---:|
| `/` | Home — hero + featured + all products | |
| `/products` | Product catalogue | |
| `/products/:slug` | Product detail | |
| `/search` | Search | |
| `/cart` | Shopping cart | |
| `/login` | Login | |
| `/register` | Register | |
| `/checkout` | Checkout wizard | Yes |
| `/account` | Profile edit | Yes |
| `/orders` | Order history | Yes |
| `/orders/:orderId` | Order detail | Yes |
| `/library` | Digital product downloads | Yes |
| `*` | 404 | |

Protected routes redirect to `/login` and restore the intended destination after authentication.

## State Management

State is managed with React Context — no external state library needed at this scale.

### AuthContext

Provided at the app root. Fetches the current user on mount via `GET /api/auth/me/`.

```tsx
const { user, loading, login, logout } = useAuth();
```

| Value | Type | Description |
|-------|------|-------------|
| `user` | `User \| null` | `null` when not authenticated |
| `loading` | `boolean` | `true` during initial session check |
| `login(email, password)` | `Promise<void>` | Sets user on success, throws on failure |
| `logout()` | `Promise<void>` | Clears user and session |

### CartContext

Provided at the app root. Fetches the cart on mount via `GET /api/cart/`.

```tsx
const { cart, itemCount, addToCart, removeFromCart, refresh } = useCart();
```

| Value | Type | Description |
|-------|------|-------------|
| `cart` | `Cart \| null` | Full cart object including products, subtotal, total |
| `itemCount` | `number` | Number of products in cart (shown in navbar badge) |
| `addToCart(productId)` | `Promise<void>` | Optimistically updates cart from response |
| `removeFromCart(productId)` | `Promise<void>` | Optimistically updates cart from response |
| `refresh()` | `Promise<void>` | Re-fetches cart (called after checkout) |

## API Layer

All HTTP calls go through `src/api/client.ts`, which:

- Sets `baseURL` to `/api`
- Sends cookies with every request (`withCredentials: true`)
- Reads the `csrftoken` cookie and injects it as the `X-CSRFToken` header on every mutating request

### Expected Backend Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/auth/me/` | Return current user |
| `PATCH` | `/api/auth/me/` | Update current user profile |
| `POST` | `/api/auth/login/` | Session login |
| `POST` | `/api/auth/register/` | Create account |
| `POST` | `/api/auth/logout/` | End session |
| `GET` | `/api/products/` | List active products. Accepts `?q=` for search |
| `GET` | `/api/products/featured/` | List featured products |
| `GET` | `/api/products/:slug/` | Product detail |
| `GET` | `/api/cart/` | Current cart |
| `POST` | `/api/cart/update/` | `{ product_id, action: "add"\|"remove" }` |
| `GET` | `/api/orders/` | Order list for current user |
| `GET` | `/api/orders/:order_id/` | Order detail |
| `POST` | `/api/orders/checkout/` | Place order `{ shipping_address_id?, billing_address_id? }` |
| `GET` | `/api/addresses/` | Address list |
| `POST` | `/api/addresses/` | Create address |
| `PUT` | `/api/addresses/:id/` | Update address |
| `GET` | `/api/library/` | Purchased digital products |

### Response shapes

All responses mirror the Django model structure defined in `src/types/index.ts`:

```ts
Product  { id, title, slug, description, price, image, featured, active, is_digital, timestamp }
Cart     { id, products: Product[], subtotal, total }
User     { email, full_name }
Address  { id, name, nickname, address_type, address_line_1, address_line_2, city, state, postal_code, country }
Order    { id, order_id, status, total, shipping_total, timestamp, updated, shipping_address, billing_address, cart }
```

## Authentication Flow

1. On app load, `AuthContext` calls `GET /api/auth/me/`
2. If the session cookie is valid → `user` is set
3. If it returns 401/403 → `user` stays `null`, no redirect (only protected routes redirect)
4. Login calls `POST /api/auth/login/` then sets the returned user object
5. Logout calls `POST /api/auth/logout/` then clears user state

CSRF protection: Django sets a `csrftoken` cookie on the first GET request. The Axios client reads this cookie and includes `X-CSRFToken` on all POST/PUT/PATCH/DELETE requests.

## Production Build

The production build outputs to `dist/`. In the deployed infrastructure, Nginx serves this `dist/` folder as static files and forwards all non-asset requests to `index.html` (for client-side routing to work):

```nginx
server {
    root /var/www/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

The Nginx load balancer proxies `/api/*` to the Django + Gunicorn backend, so the SPA never needs to know the backend's address at runtime — it always calls relative `/api/*` paths.

## Environment Variables

No `.env` file is required. The API base URL is always `/api` — the proxy handles routing in development and Nginx handles it in production.

If you need to override the backend URL during development (e.g., point to a staging server), create `.env.local`:

```
VITE_API_BASE_URL=http://staging.example.com
```

Then update `src/api/client.ts`:
```ts
baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
```

## Infrastructure Context

This frontend is part of a larger local infrastructure stack:

```
Browser
  └── Nginx (Load Balancer) — SSL termination, port 443
        ├── /api/*  →  Gunicorn (Django backend)  →  PostgreSQL + Redis
        └── /*      →  Nginx (Frontend)  →  dist/ (this build)
```

See the backend (`../eCommerce/`) and infrastructure configuration for the full deployment setup.
