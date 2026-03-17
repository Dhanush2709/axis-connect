import "next-auth";
import "next-auth/jwt";

import type { UserRole } from "./api.types";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      userId: string;
      role: UserRole;
      isActive: boolean;
      internalRole?: "OPS_MANAGER" | "SALES" | "SUPPORT";
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }

  interface User {
    id: string;
    role: UserRole;
    isActive: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    role?: UserRole;
    isActive?: boolean;
    internalRole?: "OPS_MANAGER" | "SALES" | "SUPPORT";
  }
}