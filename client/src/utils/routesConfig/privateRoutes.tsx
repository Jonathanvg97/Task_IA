import { MainLayout } from "@/components/ui/layouts/mainLayout/MainLayout";
import { useLogin } from "@/features/login/hooks/useLogin";
import type { Roles } from "@/types/enumRoles";
import { jwtDecode } from "jwt-decode";
import { Navigate, Outlet } from "react-router-dom";

interface JwtPayload {
  id: number;
  role: Roles;
  username: string;
  email: string;
}
export const PrivateRoutes = ({ allowedRoles }: { allowedRoles: Roles[] }) => {
  //Hook
  const { isAuthenticated } = useLogin();

  // validation
  if (!isAuthenticated) {
    return <Navigate to={"/"} />;
  }

  const token = sessionStorage.getItem("token");
  if (!token) {
    return <Navigate to="/" replace />;
  }

  let userData: JwtPayload | null = null;
  try {
    userData = jwtDecode<JwtPayload>(token);
  } catch (error) {
    console.error("Error decoding token:", error);
    return <Navigate to="/" replace />;
  }

  // validation if the role is not allowed
  if (!userData || !allowedRoles.includes(userData.role)) {
    return <Navigate to="/tasks" replace />;
  }

  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
};
