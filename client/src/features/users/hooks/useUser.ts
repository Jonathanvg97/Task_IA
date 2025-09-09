import axiosInstance from "@/api/axiosInstance";
import {
  CREATE_USER_ENDPOINT,
  DELETE_USER_ENDPOINT,
  GET_USERS_ENDPOINT,
  UPDATE_USER_ENDPOINT,
} from "@/api/path";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Roles } from "@/types/enumRoles";
import { useAuthUser } from "@/hooks/useAuthUser";
import type {
  UserCreateInterface,
  UserInterface,
} from "../types/user.interface";
import { useNavigate } from "react-router-dom";

export const useUsers = () => {
  const navigate = useNavigate();
  const { userData } = useAuthUser();
  //
  //
  const [isLoadingUser, setIsLoadingUser] = useState<boolean>(false);
  const [users, setUsers] = useState<UserInterface[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserInterface | null>(null);

  const getAllUsers = useCallback(
    async (role: string): Promise<UserInterface[]> => {
      if (role !== Roles.ADMIN) return [];
      setIsLoadingUser(true);
      try {
        const response = await axiosInstance.get(GET_USERS_ENDPOINT);
        if (response.data.success) {
          return response.data.data as UserInterface[];
        } else {
          toast.error("Error obteniendo los usuarios");
          return [];
        }
      } catch (error) {
        toast.error("Error obteniendo los usuarios");
        console.error("Error obteniendo los usuarios:", error);
        return [];
      } finally {
        setIsLoadingUser(false);
      }
    },
    []
  );

  const createOrUpdateUser = useCallback(
    async ({
      user,
      id,
      isCreate,
    }: {
      user: UserCreateInterface;
      id?: number;
      isCreate?: boolean;
    }) => {
      setIsLoadingUser(true);
      try {
        const response = isCreate
          ? await axiosInstance.post(CREATE_USER_ENDPOINT, user)
          : await axiosInstance.put(`${UPDATE_USER_ENDPOINT}${id}/`, user);
        if (response.data.success) {
          toast.success(
            `Usuario ${isCreate ? "creado" : "actualizado"} con exito`
          );

          navigate("/users");
        } else {
          toast.error(
            `Error ${isCreate ? "creando" : "actualizando"} el usuario`
          );
        }
      } catch (error) {
        toast.error(
          `Error ${isCreate ? "creando" : "actualizando"} el usuario`
        );
        console.error(
          `Error ${isCreate ? "creando" : "actualizando"} el usuario`,
          error
        );
        return false;
      } finally {
        setIsLoadingUser(false);
      }
    },
    [navigate]
  );

  const getUser = useCallback(
    async (id: number): Promise<UserInterface | null> => {
      setIsLoadingUser(true);
      try {
        const response = await axiosInstance.get(`${GET_USERS_ENDPOINT}${id}/`);
        if (response.data.success) {
          setSelectedUser(response.data.data as UserInterface);
          return response.data.data as UserInterface;
        } else {
          toast.error("Error obteniendo usuario");
          navigate("/tasks");
          return null;
        }
      } catch (error) {
        toast.error("Error obteniendo usuario");
        console.error("Error obteniendo usuario:", error);
        navigate("/tasks");
        return null;
      } finally {
        setIsLoadingUser(false);
      }
    },
    [navigate]
  );

  const handlerSelectedUser = (user: UserInterface) => {
    setSelectedUser(user);
  };

  const deleteUser = async (id: number): Promise<boolean> => {
    setIsLoadingUser(true);
    try {
      const response = await axiosInstance.delete(
        `${DELETE_USER_ENDPOINT}${id}/`
      );
      if (response.data.success) {
        toast.success("Usuario eliminado con exito");
        return true;
      } else {
        toast.error("Error eliminando el usuario");
        return false;
      }
    } catch (error) {
      toast.error("Error eliminando el usuario");
      console.error("Error eliminando el usuario:", error);
      return false;
    } finally {
      setIsLoadingUser(false);
    }
  };
  //
  useEffect(() => {
    const fetchUsers = async () => {
      const res = await getAllUsers(userData?.role || "");
      setUsers(res || []);
    };

    fetchUsers();
  }, [getAllUsers, userData?.role]);

  return {
    getAllUsers,
    users,
    isLoadingUser,
    createOrUpdateUser,
    getUser,
    selectedUser,
    handlerSelectedUser,
    deleteUser,
  };
};
