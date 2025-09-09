import { useLogin } from "@/features/login/hooks/useLogin";
import { Navigate, Outlet } from "react-router-dom";

export const PublicRoutes = () => {
  //Hook
  const { isAuthenticated } = useLogin();

  //validation;
  if (isAuthenticated) {
    return <Navigate to={"/tasks"} />;
  }

  return <Outlet />;
};
