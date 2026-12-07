import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

export const apiUrl = (path: string) => `*/api${path}`;

export const server = setupServer(
  http.get(apiUrl("/users/me"), () =>
    HttpResponse.json({
      id: 1,
      name: "Ana Pérez",
      phone: "51987654321",
      email: "ana@example.com",
      isActive: true,
      createdAt: "2026-11-01T10:00:00.000Z",
      updatedAt: "2026-11-01T10:00:00.000Z",
    }),
  ),
);
