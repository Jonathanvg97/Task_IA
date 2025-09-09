import axiosInstance from "@/api/axiosInstance";
import {
  CREATE_TASK_ENDPOINT,
  DONE_TASK_ENDPOINT,
  GET_TASKS_ENDPOINT,
  SUGGEST_DESCRIPTION_ENDPOINT,
  UPDATE_TASK_ENDPOINT,
} from "@/api/path";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import type { TaskInterface } from "../types/task.interface";
import { useNavigate } from "react-router-dom";

export const useTasks = () => {
  //
  const navigate = useNavigate();
  //
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedTask, setSelectedTask] = useState<TaskInterface | null>(null);

  const handlerSelectedTask = (task: TaskInterface) => {
    setSelectedTask(task);
  };

  const getAllTasks = useCallback(
    async ({
      user,
      done,
    }: {
      user?: string;
      done?: boolean;
    }): Promise<TaskInterface[]> => {
      setIsLoading(true);
      try {
        const response = await axiosInstance.get(GET_TASKS_ENDPOINT, {
          params: {
            user,
            done,
          },
        });
        if (response.data.success) {
          return response.data.data as TaskInterface[];
        } else {
          toast.error("Error obteniendo tareas");
          return [];
        }
      } catch (error) {
        toast.error("Error obteniendo tareas");
        console.error("Error obteniendo tareas:", error);
        return [];
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const getTask = useCallback(
    async (id: number): Promise<TaskInterface | null> => {
      setIsLoading(true);
      try {
        const response = await axiosInstance.get(`${GET_TASKS_ENDPOINT}${id}/`);
        if (response.data.success) {
          setSelectedTask(response.data.data as TaskInterface);
          return response.data.data as TaskInterface;
        } else {
          toast.error("Error obteniendo tarea");
          navigate("/tasks");
          return null;
        }
      } catch (error) {
        toast.error("Error obteniendo tarea");
        console.error("Error obteniendo tarea:", error);
        navigate("/tasks");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [navigate]
  );

  const createOrUpdateTask = useCallback(
    async ({
      task,
      id,
      isCreate,
    }: {
      task: Omit<TaskInterface, "id" | "created_at">;
      id?: number;
      isCreate?: boolean;
    }) => {
      setIsLoading(true);
      try {
        const response = isCreate
          ? await axiosInstance.post(CREATE_TASK_ENDPOINT, task)
          : await axiosInstance.put(`${UPDATE_TASK_ENDPOINT}${id}/`, task);
        if (response.data.success) {
          toast.success(
            `Tarea ${isCreate ? "creada" : "actualizada"} con exito`
          );
          navigate("/tasks");
        } else {
          toast.error(
            `Error ${isCreate ? "creando" : "actualizando"} la tarea`
          );
        }
      } catch (error) {
        toast.error(`Error ${isCreate ? "creando" : "actualizando"} la tarea`);
        console.error(
          `Error ${isCreate ? "creando" : "actualizando"} la tarea:`,
          error
        );
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [navigate]
  );

  const deleteTask = async (id: number): Promise<boolean> => {
    setLoading(true);
    try {
      const response = await axiosInstance.delete(
        `${GET_TASKS_ENDPOINT}${id}/`
      );
      if (response.data.success) {
        toast.success("Tarea eliminada con exito");
        return true;
      } else {
        toast.error("Error eliminando tarea");
        return false;
      }
    } catch (error) {
      toast.error("Error eliminando tarea");
      console.error("Error eliminando tarea:", error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const doneTask = async (
    id: number,
    doneOrPending: boolean
  ): Promise<boolean> => {
    setLoading(true);
    try {
      const response = await axiosInstance.patch(
        `${DONE_TASK_ENDPOINT}${id}/`,
        {
          done: doneOrPending,
        }
      );
      if (response.data.success) {
        toast.success(
          `Tarea ${doneOrPending ? "completada con exito" : "pendiente"} `
        );
        return true;
      } else {
        toast.error("Error al realizar la accion");
        return false;
      }
    } catch (error) {
      toast.error("Error al realizar la accion");
      console.error("Error al realizar la accion:", error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const suggestDescription = async (description: string) => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.post(SUGGEST_DESCRIPTION_ENDPOINT, {
        message: description,
      });
      if (response.data.success) {
        return response.data.data;
      } else {
        toast.error("Error obteniendo sugerencias, intentelo mas tarde");
        return null;
      }
    } catch (error) {
      console.error(error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };
  return {
    getAllTasks,
    isLoading,
    deleteTask,
    loading,
    handlerSelectedTask,
    selectedTask,
    getTask,
    createOrUpdateTask,
    doneTask,
    suggestDescription,
  };
};
