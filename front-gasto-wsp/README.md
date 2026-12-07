# Gastos WSP — Frontend

Panel web para registrar gastos, ingresos y transferencias. Usa la misma API que el bot de WhatsApp (`back-gasto-wsp`).

## Stack

React 19 + TypeScript, Vite, Tailwind v4, shadcn/ui, React Query, react-hook-form + Zod, React Router, axios y sonner. Pruebas con Vitest, React Testing Library, user-event y MSW.

## Arrancar

```bash
npm install
npm run dev
```

La app abre en http://localhost:5173. En desarrollo, Vite manda `/api` a `http://localhost:3000`, donde corre el backend (`npm run start:dev` en `back-gasto-wsp`). Así no hace falta CORS.

Si el backend está en otro dominio, crea un `.env.local` con `VITE_API_URL=https://tu-api.com/api` y activa CORS en el backend.

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run test` | Pruebas (Vitest) |
| `npm run typecheck` | Revisión de tipos |
| `npm run lint` | Oxlint |
| `npm run build` | Build de producción en `dist/` |

## Estructura

```
src/
├── components/   componentes generales (paginación, confirmación, selects, buscador...)
├── components/ui shadcn/ui (no se modifica a mano)
├── hooks/        usePaginatedQuery, useUrlFilters, useSearchFilter, useModalState...
├── lib/          axios, token, errores, montos, fechas, createScreenContext
├── layouts/      layout del panel (menú lateral y menú móvil)
├── routes/       rutas, ProtectedRoute y PublicRoute
├── test/         setup, servidor MSW, renderWithProviders y factories
└── features/     auth, dashboard, transaction, account, category, profile
```

Los montos viajan en céntimos (`1550` = S/ 15.50). Los formularios usan soles y el service los convierte.
