
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../auth/useAuth";
import LayarGalat from "../components/auth/LayarGalat";

export default function RutePrivat() {
  const { auth } = useAuth();
  const lokasi = useLocation();

  switch (auth.status) {
    case "memeriksa":
      return (
        <main>
          <p role="status">Memeriksa sesi...</p>
        </main>
      );

    case "galat":
      return <LayarGalat error={auth.error} />;

    case "keluar":
      return (
        <Navigate
          to="/login"
          replace
          state={{
            dari: lokasi.pathname + lokasi.search,
            sesiBerakhir: auth.sesiBerakhir === true,
          }}
        />
      );

    case "masuk":
      return <Outlet />;
  }
}
