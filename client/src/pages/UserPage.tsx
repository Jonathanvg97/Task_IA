import { useUsers } from "@/features/users/hooks/useUser";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DeleteUserDialog } from "@/features/users/components/DeleteUserDialog";
import { useState } from "react";
import { useAuthUser } from "@/hooks/useAuthUser";

export const UserPage = () => {
  //
  const navigate = useNavigate();
  const { userData } = useAuthUser();
  const {
    users,
    handlerSelectedUser,
    deleteUser,
    selectedUser,
    getAllUsers,
    isLoadingUser,
  } = useUsers();
  //
  const [isOpenModalDelete, setIsOpenModalDelete] = useState<boolean>(false);
  //

  const handleEdit = (id: number) => {
    navigate(`/users/update?id=${id}`);
  };

  return (
    <>
      {" "}
      <div className="min-h-screen bg-slate-50 p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 w-full max-w-5xl mx-auto">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Lista de Usuarios
            </h1>
            <p className="text-slate-500">Gestiona tus usuarios</p>
          </div>
          <Button
            className="bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 hover:opacity-90 text-white font-bold py-2 rounded-xl shadow-lg transition-all duration-300 cursor-pointer"
            onClick={() => navigate("/users/create")}
          >
            <Plus className="mr-2 h-4 w-4" />
            Crear usuario
          </Button>
        </div>
        <Card className="w-full max-w-5xl mx-auto p-6 bg-white/10 backdrop-blur-md border border-white/20 text-black rounded-2xl shadow-2xl">
          <div className="rounded-lg border border-white/20">
            <Table>
              <TableHeader>
                <TableRow className="bg-white/10">
                  <TableHead className="font-semibold">Nombre</TableHead>
                  <TableHead className="font-semibold">Email</TableHead>
                  <TableHead className="font-semibold">Rol</TableHead>
                  <TableHead className="font-semibold text-right">
                    Acciones
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users?.map((user) => (
                  <TableRow
                    key={user.id}
                    className="hover:bg-white/10 transition-colors"
                  >
                    <TableCell className="font-medium">
                      {user.username}
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          user.role === "admin"
                            ? "bg-red-200/30 text-red-300"
                            : "bg-blue-200/30 text-blue-300"
                        }`}
                      >
                        {user.role}
                      </span>
                    </TableCell>
                    <TableCell className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(user.id)}
                        className="flex items-center gap-1 border-amber-300 text-amber-200 hover:bg-amber-300/20 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" /> Editar
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          handlerSelectedUser(user);
                          setIsOpenModalDelete(true);
                        }}
                        className="flex items-center gap-1 bg-red-500 hover:bg-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" /> Eliminar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
      <DeleteUserDialog
        userName={selectedUser?.username || ""}
        onConfirm={async () => {
          const success = await deleteUser(selectedUser?.id as number);
          if (success) getAllUsers(userData?.role || "");
        }}
        open={isOpenModalDelete}
        onClose={() => {
          setIsOpenModalDelete(false);
        }}
        disabled={isLoadingUser}
      />
    </>
  );
};
