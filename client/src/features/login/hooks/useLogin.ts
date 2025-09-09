import { LOGIN_ENDPOINT } from "@/api/path";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export const useLogin = () => {
  const navigate = useNavigate();

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post(LOGIN_ENDPOINT, { email, password });
      const { success, data } = response.data;

      if (success) {
        const { access, refresh } = data;
        // Guarda los tokens en sessionStorage
        sessionStorage.setItem("token", access);
        sessionStorage.setItem("refreshToken", refresh);

        toast.success("Inicio de sesión exitoso");
        navigate("/tasks");
        return data;
      } else {
        throw new Error("Credenciales inválidas");
      }
    } catch (error) {
      console.error(error);
      toast.error("Credenciales inválidas");
      return null;
    }
  };

  const logout = () => {
    sessionStorage.clear();
    toast.info("Sesión cerrada");
    navigate("/");
  };

  const isAuthenticated = !!sessionStorage.getItem("token");

  return {
    login,
    logout,
    isAuthenticated,
  };
};
