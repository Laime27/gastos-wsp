import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { createMemoryRouter, MemoryRouter, RouterProvider, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "@/features/auth/context/AuthContext";

interface ProviderOptions {
  route?: string;
  path?: string;
}

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
  });

export const LocationDisplay = () => {
  const location = useLocation();
  return <div data-testid="location">{`${location.pathname}${location.search}`}</div>;
};

const buildTree = (ui: ReactNode, { route = "/", path = "*" }: ProviderOptions) => {
  const queryClient = createTestQueryClient();
  const router = createMemoryRouter(
    [
      {
        path,
        element: (
          <>
            {ui}
            <LocationDisplay />
          </>
        ),
      },
      { path: "*", element: <LocationDisplay /> },
    ],
    { initialEntries: [route] },
  );

  return {
    queryClient,
    router,
    tree: (
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} />
          <Toaster />
        </AuthProvider>
      </QueryClientProvider>
    ),
  };
};

export const renderWithProviders = (ui: ReactNode, options: ProviderOptions = {}) => {
  const { tree, queryClient, router } = buildTree(ui, options);
  return { ...render(tree), queryClient, router };
};

export const renderHookWithProviders = <T,>(hook: () => T, { route = "/" }: ProviderOptions = {}) => {
  const queryClient = createTestQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
    </QueryClientProvider>
  );
  return { ...renderHook(hook, { wrapper }), queryClient };
};
