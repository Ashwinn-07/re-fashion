# Routes

TanStack Start uses **file-based routing**. Every `.tsx` file in this directory
defines a route. Do **not** create `src/pages/`, `src/routes/_app/index.tsx`, or
`app/layout.tsx` uses the same conventions as Next.js and Remix. The only root layout
is `src/routes/__root.tsx`.

## Conventions

| File                     | URL                                                                   |
| ------------------------ | --------------------------------------------------------------------- |
| `index.tsx`              | `/`                                                                   |
| `about.tsx`              | `/about`                                                              |
| `users/index.tsx`        | `/users`                                                              |
| `users/$id.tsx`          | `/users/:id` (dynamic, using a bare `$` and no curly braces)          |
| `posts/{-$category}.tsx` | `/posts/:category?` (optional segment)                                |
| `files/$.tsx`            | `/files/*` (splat route, read via the `_splat` param rather than `*`) |
| `_layout.tsx`            | layout route (renders children via `<Outlet />`)                      |
| `__root.tsx`             | app shell that wraps every page; preserve `<Outlet />`                |

`routeTree.gen.ts` is auto-generated. Don't edit it by hand.
