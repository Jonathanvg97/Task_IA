import { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import type { JwtPayloadInterface } from "@/types/jwtPayload.interface";

export const useAuthUser = () => {
  const [userData, setUserData] = useState<JwtPayloadInterface | null>(null);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (token) {
      try {
        const decoded: JwtPayloadInterface = jwtDecode(token);
        setUserData(decoded);
      } catch (err) {
        console.error("Error al decodificar token:", err);
        setUserData(null);
      }
    }
  }, []);

  return { userData };
};
