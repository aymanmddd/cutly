import { UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/AuthContext";
import { AuthLayout } from "./AuthLayout";

// Signed in to Base44, but not a user of this app (invite-only apps).
export function UserNotRegistered() {
  const { logout } = useAuth();
  return (
    <AuthLayout icon={UserX} title="No tienes acceso" subtitle="Tu cuenta no está registrada en esta app.">
      <p className="mb-6 text-center text-sm text-foreground">Pide una invitación a quien gestiona la app, o entra con otra cuenta.</p>
      <Button variant="outline" className="h-12 w-full font-medium" onClick={logout}>
        Salir
      </Button>
    </AuthLayout>
  );
}