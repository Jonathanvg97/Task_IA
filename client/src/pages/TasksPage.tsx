import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useTasks } from "@/features/tasks/hooks/useTasks";
import { TaskCard } from "@/features/tasks/components/TaskCard";
import { useAuthUser } from "@/hooks/useAuthUser";
import { Roles } from "@/types/enumRoles";
import { useNavigate } from "react-router-dom";
import { useUsers } from "@/features/users/hooks/useUser";

export function TasksPage() {
  //
  const { isLoading } = useTasks();

  const { users } = useUsers();
  const { userData } = useAuthUser();
  const navigate = useNavigate();
  //
  const [selectedUser, setSelectedUser] = useState<string>("all");
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  //
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Mis Tareas</h1>
            <p className="text-slate-500">
              Gestiona tus tareas pendientes y completadas
            </p>
          </div>
          <Button
            className="bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 hover:opacity-90 text-white font-bold py-2 rounded-xl shadow-lg transition-all duration-300 cursor-pointer"
            onClick={() => navigate("/tasks/create")}
          >
            <Plus className="mr-2 h-4 w-4" />
            Nueva Tarea
          </Button>
        </div>

        {/* Filtros */}
        <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 md:flex md:flex-wrap gap-2">
          {["all", "pending", "completed"].map((f) => (
            <Button
              disabled={isLoading}
              key={f}
              variant={filter === f ? "default" : "outline"}
              onClick={() => setFilter(f as "all" | "pending" | "completed")}
              className={
                filter === f ? "bg-purple-600 text-white " : "cursor-pointer"
              }
            >
              {f === "all"
                ? "Todas"
                : f === "pending"
                ? "Pendientes"
                : "Completadas"}
            </Button>
          ))}

          {/* Select de usuarios */}
          {userData?.role === Roles.ADMIN && (
            <Select
              value={selectedUser}
              onValueChange={(value) => setSelectedUser(value)}
            >
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filtrar por usuario" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los usuarios</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={String(user.id)}>
                    {user.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <TaskCard selectedUser={selectedUser} filter={filter} />
      </div>

      {/* Botón flotante para móvil */}
      <Button
        className="fixed bottom-6 right-6 rounded-full h-14 w-14 bg-purple-600 hover:bg-purple-700 shadow-lg md:hidden"
        onClick={() => navigate("/tasks/create")}
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}
