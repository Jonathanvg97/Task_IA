import type { Roles } from "./enumRoles";

export interface JwtPayloadInterface {
  user_id: string;
  username: string;
  email: string;
  role: Roles;
}
