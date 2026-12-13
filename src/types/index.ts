export type Role = "attendee" | "organizer";
export const UserRoles = {
  ATTENDEE: "attendee",
  ORGANIZER: "organizer",
} as const;

export interface AuthUser {
  id: number;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
