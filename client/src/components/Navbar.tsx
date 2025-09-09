import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, Users, ListTodo, Menu, User } from "lucide-react";
import { useLogin } from "@/features/login/hooks/useLogin";
import { useAuthUser } from "@/hooks/useAuthUser";
import { useState } from "react";
import { Roles } from "@/types/enumRoles";

export const Navbar = () => {
  const { logout } = useLogin();
  const { userData } = useAuthUser();
  const navigate = useNavigate();
  const { pathname } = useLocation(); // 👈 Saber ruta activa
  const [openMobile, setOpenMobile] = useState(false);

  const linkClass = (path: string) =>
    `flex items-center gap-2 transition-colors ${
      pathname === path
        ? "text-yellow-300 font-semibold border-b-2 border-yellow-300"
        : "text-white hover:text-yellow-300"
    }`;

  return (
    <nav className="bg-gradient-to-r from-purple-500 to-indigo-600 shadow-md">
      <div className="max-w-6xl mx-auto px-4 flex justify-between items-center h-14 text-white">
        {/* Logo */}
        <div
          onClick={() => navigate("/tasks")}
          className="font-bold text-xl cursor-pointer hover:scale-105 transition-transform"
        >
          TaskApp IA
        </div>

        {/* Links desktop */}
        <div className="hidden md:flex">
          <NavigationMenu>
            <NavigationMenuList className="flex gap-6">
              <NavigationMenuItem>
                <Link to="/tasks" className={linkClass("/tasks")}>
                  <ListTodo size={18} /> Tareas
                </Link>
              </NavigationMenuItem>
              {userData?.role === Roles.ADMIN && (
                <NavigationMenuItem>
                  <Link to="/users" className={linkClass("/users")}>
                    <Users size={18} /> Usuarios
                  </Link>
                </NavigationMenuItem>
              )}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Usuario + logout (desktop) */}
        <div className="hidden md:flex items-center gap-3">
          {userData && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="text-white hover:bg-purple-700 flex items-center gap-2 cursor-pointer"
                >
                  <User size={18} /> {userData.username}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-40">
                <DropdownMenuItem disabled>
                  Rol: {userData.role}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() =>
                    navigate(`/users/update?id=${userData.user_id}`)
                  }
                >
                  Actualizar Perfil
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={logout}
                  className="text-red-600 cursor-pointer"
                >
                  <LogOut size={18} className="mr-2" /> Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Botón Mobile */}
        <button
          className="md:hidden"
          onClick={() => setOpenMobile(!openMobile)}
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Mobile menu */}
      {openMobile && (
        <div className="md:hidden bg-white text-slate-700 shadow-md px-4 py-3 space-y-3">
          <Link
            to="/tasks"
            className={`flex items-center gap-2 ${
              pathname === "/tasks"
                ? "text-purple-600 font-semibold border-l-4 pl-2 border-purple-600"
                : "hover:text-purple-600"
            }`}
            onClick={() => setOpenMobile(false)}
          >
            <ListTodo size={18} /> Tareas
          </Link>
          <Link
            to="/users"
            className={`flex items-center gap-2 ${
              pathname === "/users"
                ? "text-purple-600 font-semibold border-l-4 pl-2 border-purple-600"
                : "hover:text-purple-600"
            }`}
            onClick={() => setOpenMobile(false)}
          >
            <Users size={18} /> Usuarios
          </Link>
          {userData && (
            <button
              onClick={logout}
              className="flex items-center gap-2 text-red-600 hover:text-red-800 transition-colors"
            >
              <LogOut size={18} /> Cerrar sesión
            </button>
          )}
        </div>
      )}
    </nav>
  );
};
