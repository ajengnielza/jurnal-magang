
import { Navigate, Outlet } from "react-router";
import type { Peran } from "../auth/context";
import { useAuth } from "../auth/useAuth";

interface RuteRoleProps {
  peran: readonly Peran[];
}

export default function RuteRole({ peran }: RuteRoleProps) {
  const { auth } = useAuth();

  // RutePrivat sudah memastikan status "masuk"
  if (auth.status !== "masuk") return null;

  if (!peran.includes(auth.pengguna.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
