
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "./useAuth";
import LayarGalat from "../components/auth/LayarGalat";

export default function RutePrivat() {
  const { auth } = useAuth();
  const lokasi = useLocation();

  if (auth.status === "memeriksa") {
    return (
      <main>
        <p role="status">Memeriksa sesi...</p>
      </main>
    );
  }

  if (auth.status === "galat") {
    return <LayarGalat error={auth.error} />;
  }

  if (auth.status === "keluar") {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          dari: `${lokasi.pathname}${lokasi.search}`,
        }}
      />
    );
  }

  return <Outlet />;
}
