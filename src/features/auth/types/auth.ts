import type { auth } from "../config/auth";

export type Auth = typeof auth;
export type Session = Auth["$Infer"]["Session"]["session"];
export type User = Auth["$Infer"]["Session"]["user"];

export interface AuthResponse {
  user: User;
  session: Session;
}
