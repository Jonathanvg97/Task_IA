import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TaskSkeleton } from "./TaskSkeleton";
import { AnimatePresence, motion } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  Circle,
  MoreVertical,
  Calendar,
  Clock,
  User,
  Inbox,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getPriorityVariant } from "@/features/tasks/utils/getPriorityVariant";
import { getPriorityText } from "@/features/tasks/utils/getPriorityText";
import { formatDate } from "@/utils/formatDate";
import type { TaskInterface } from "@/features/tasks/types/task.interface";
import { useTasks } from "../hooks/useTasks";
import { DeleteTaskDialog } from "./DeleteTaskDialog";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const TaskCard = ({
  selectedUser,
  filter,
}: {
  selectedUser: string;
  filter: string;
}) => {
  //
  const navigate = useNavigate();
  const {
    deleteTask,
    loading,
    handlerSelectedTask,
    selectedTask,
    doneTask,
    isLoading,
    getAllTasks,
  } = useTasks();
  //
  const [isOpenModalDelete, setIsOpenModalDelete] = useState<boolean>(false);
  const [tasks, setTasks] = useState<TaskInterface[]>([]);
  //

  const fetchTasks = async () => {
    const done =
      filter === "pending" ? false : filter === "completed" ? true : undefined;

    const res = await getAllTasks({
      done,
      user: selectedUser === "all" ? undefined : selectedUser,
    });

    setTasks(res || []);
  };

  useEffect(() => {
    fetchTasks();
  }, [filter, selectedUser]);

  //
  if (isLoading) {
    return <TaskSkeleton />;
  }
  //
  return (
    <>
      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardDescription>Total</CardDescription>
            <CardTitle className="text-3xl">{tasks.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardDescription>Pendientes</CardDescription>
            <CardTitle className="text-3xl text-yellow-600">
              {tasks.filter((t) => !t.done).length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardDescription>Completadas</CardDescription>
            <CardTitle className="text-3xl text-green-600">
              {tasks.filter((t) => t.done).length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Lista de tareas */}
      <div className="space-y-4 h-[60vh] overflow-y-auto">
        <AnimatePresence>
          {tasks?.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <Inbox className="mx-auto h-14 w-14 text-slate-300 mb-4" />
                    <h3 className="text-lg font-medium text-slate-600">
                      No hay tareas
                    </h3>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            tasks?.map((task) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Card
                  className={`hover:shadow-md transition-shadow ${
                    task.done ? "opacity-75" : ""
                  }`}
                >
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start">
                      <div className="flex items-start space-x-3">
                        <div className="mt-1">
                          {task.done ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                          ) : (
                            <Circle className="h-5 w-5 text-slate-300" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3
                              className={`font-medium ${
                                task.done
                                  ? "line-through text-slate-500"
                                  : "text-slate-800"
                              }`}
                            >
                              {task.title}
                            </h3>
                            <Badge
                              variant={task.done ? "secondary" : "default"}
                            >
                              {task.done ? "Completada" : "Pendiente"}
                            </Badge>
                          </div>
                          {task.description && (
                            <p className="text-slate-600 text-sm mt-1">
                              {task.description}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-2 mt-3">
                            <Badge variant={getPriorityVariant(task.priority)}>
                              {getPriorityText(task.priority)}
                            </Badge>
                            <div className="flex items-center text-slate-500 text-xs">
                              <Calendar className="h-3 w-3 mr-1" />
                              Creada: {formatDate(task?.created_at)}
                            </div>
                            {task.due_date && (
                              <div className="flex items-center text-slate-500 text-xs">
                                <Clock className="h-3 w-3 mr-1" />
                                Vence: {formatDate(task.due_date)}
                              </div>
                            )}
                            <div className="flex items-center text-slate-500 text-xs">
                              <User className="h-3 w-3 mr-1" />
                              Usuario: {task.user}
                            </div>
                          </div>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="cursor-pointer"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={async () => {
                              const success = await doneTask(
                                Number(task.id),
                                !task.done
                              );
                              if (success) fetchTasks();
                            }}
                          >
                            {task.done
                              ? "Marcar como pendiente"
                              : "Marcar como completada"}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              navigate(`/tasks/update?id=${task.id}`);
                            }}
                          >
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => {
                              handlerSelectedTask(task);
                              setIsOpenModalDelete(true);
                            }}
                          >
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
      <DeleteTaskDialog
        taskName={selectedTask?.title || ""}
        onConfirm={async () => {
          const success = await deleteTask(selectedTask?.id as number);
          if (success) fetchTasks();
        }}
        open={isOpenModalDelete}
        onClose={() => {
          setIsOpenModalDelete(false);
        }}
        disabled={loading}
      />
    </>
  );
};
