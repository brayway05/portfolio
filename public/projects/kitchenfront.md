# KitchenFront (Startup MVP)

Marketplace MVP for discovering and ordering from home-run kitchens in your neighborhood. Consumers browse nearby vendors on a map, place orders, and save favorites; sellers manage menus, orders, and analytics from a dedicated dashboard.

## What it does

- **Consumer experience** — Discover kitchens on an interactive map, browse vendor menus, place orders, track order history, and save favorite kitchens.
- **Seller experience** — Kitchen dashboard with revenue analytics, order management, menu CRUD, and kitchen profile settings.
- **Auth** — Email/password and Google OAuth via Supabase Auth with cookie-based sessions (`@supabase/ssr`), route protection in middleware, and separate consumer vs. seller user types.
- **Demo data** — Seeded demo kitchens and credentials for local exploration without creating accounts from scratch.

## Architecture

```mermaid
flowchart TB
  subgraph clients["Clients"]
    CONSUMER["Consumer browser\n/discover, /orders, /favorites"]
    SELLER["Seller browser\n/seller/dashboard, /seller/menu"]
  end

  subgraph vercel["Vercel"]
    APP["Next.js 13 App Router\nServer Components + API routes\nmiddleware session refresh"]
  end

  subgraph supabase["Supabase"]
    AUTH["Auth (GoTrue)\nemail + Google OAuth"]
    DB[("Postgres\nusers, sellers, menus\norders, favorites\nRLS on all tables")]
  end

  CONSUMER --> APP
  SELLER --> APP
  APP --> AUTH
  APP --> DB
  AUTH --- DB
```

**Data flow**

1. User signs in → Supabase Auth issues a session stored in HTTP cookies via `@supabase/ssr`.
2. `middleware.ts` refreshes the session on every request and enforces route access (seller routes require `user_type = seller`).
3. Server Components and API routes read/write app data through Supabase with RLS — users only see their own orders, sellers only manage their own menus and orders.
4. A `handle_new_user` trigger creates `public.users` and default `user_settings` rows when someone signs up.

## Data model (high level)

| Table | Purpose |
|-------|---------|
| `users` | App profile linked to `auth.users` (consumer or seller) |
| `sellers` | Kitchen/vendor profile with location, hours, ratings |
| `menus` | Menu items with price, category, availability |
| `orders` / `order_items` | Consumer orders with status workflow (pending → completed) |
| `user_favorites` | Saved kitchens per consumer |
| `user_settings` | Notification, privacy, and appearance preferences |

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 13, React 18, Tailwind CSS, shadcn/ui, Recharts |
| Auth & DB | Supabase Auth + Postgres with RLS |
| Maps | Google Maps API (`@react-google-maps/api`) |
| Hosting | Vercel (with Speed Insights) |

## Status

This is an MVP / startup prototype — core marketplace flows are in place (discover, order, seller dashboard) with room to grow into payments, delivery logistics, and vendor verification.
