import { LoginPage } from "@/pages/LoginPage";
import type {
  PublicRouteInterface,
  RouteConfigInterface,
} from "@/types/routeConfig.interface";
import { TasksPage } from "./pages/TasksPage";
import { Roles } from "./types/enumRoles";
import { TaskFormPage } from "./pages/TaskFormPage";
import { UserPage } from "./pages/UserPage";
import { userFormPage } from "./pages/userFormPage";

export const routesPublicConfig: PublicRouteInterface[] = [
  {
    id: "1",
    path: "/",
    component: LoginPage,
    exact: true,
    private: false,
  },
];

export const routesPrivateConfig: RouteConfigInterface[] = [
  {
    id: "2",
    path: "/tasks",
    component: TasksPage,
    exact: true,
    private: true,
    allowedRoles: [Roles.ADMIN, Roles.USER],
  },
  {
    id: "3",
    path: "/tasks/create",
    component: TaskFormPage,
    exact: true,
    private: true,
    allowedRoles: [Roles.ADMIN, Roles.USER],
  },
  {
    id: "4",
    path: "/tasks/update",
    component: TaskFormPage,
    exact: true,
    private: true,
    allowedRoles: [Roles.ADMIN, Roles.USER],
  },
  {
    id: "5",
    path: "/users",
    component: UserPage,
    exact: true,
    private: true,
    allowedRoles: [Roles.ADMIN],
  },
  {
    id: "5",
    path: "/users/create",
    component: userFormPage,
    exact: true,
    private: true,
    allowedRoles: [Roles.ADMIN, Roles.USER],
  },
  {
    id: "5",
    path: "/users/update",
    component: userFormPage,
    exact: true,
    private: true,
    allowedRoles: [Roles.ADMIN, Roles.USER],
  },
];
