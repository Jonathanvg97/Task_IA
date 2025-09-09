import type { Roles } from "@/types/enumRoles";

export interface UserInterface {
  id: number;
  username: string;
  email: string;
  role: Roles;
}

export interface UserCreateInterface {
  username: string;
  email: string;
  password: string;
  role: Roles;
}
