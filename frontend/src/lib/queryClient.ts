
import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "../api/errors";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,

      retry: (jumlahGagal, error) => {
        // Error 4xx tidak perlu dicoba ulang
        if (
          error instanceof ApiError &&
          error.status >= 400 &&
          error.status < 500
        ) {
          return false;
        }

        // Error jaringan atau 5xx dicoba ulang maksimal 2 kali
        return jumlahGagal < 2;
      },
    },
  },
});
