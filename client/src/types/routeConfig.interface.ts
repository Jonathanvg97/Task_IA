import type { ComponentType } from "react";
import type { Roles } from "./enumRoles";

export interface RouteConfigInterface {
  id: string;
  path: string;
  component: ComponentType; // acepta FC o class components
  exact?: boolean;
  allowedRoles: Roles[];
  private: boolean;
}

// Excluir `allowedRoles` solo en rutas públicas
export type PublicRouteInterface = Omit<RouteConfigInterface, "allowedRoles">;
