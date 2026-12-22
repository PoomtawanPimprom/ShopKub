import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      roleId?: string | null;
      storeId?: string | null;
    };
  }

  interface User {
    roleId?: string | null;
    storeId?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    roleId?: string | null;
    storeId?: string | null;
  }
}
