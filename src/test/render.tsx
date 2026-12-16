
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { MemoryRouter } from "react-router";

export function renderDenganProvider(
  ui: ReactElement,
  { rute = "/" }: { rute?: string } = {},
) {
  // QueryClient baru untuk setiap tes agar cache tidak bocor.
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return {
    user: userEvent.setup(),
    client,
    ...render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[rute]}>
          {ui}
        </MemoryRouter>
      </QueryClientProvider>,
    ),
  };
}
