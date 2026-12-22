import type { DefaultSession, NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcrypt";
import prisma from "@/lib/prisma/db";
import { createRateLimiter } from "@/lib/rateLimit";

// Counted per user id: the database ignores case and accents in usernames, so
// one account can be reached with many spellings.
const loginAttempts = createRateLimiter(10, 15 * 60 * 1000);

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "username", type: "username" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials) return null;

        const user = await prisma.user.findUnique({
          where: { username: credentials.username },
        });
        if (user && !loginAttempts.allow(user.id)) {
          throw new Error("ลองเข้าสู่ระบบบ่อยเกินไป กรุณารอ 15 นาที");
        }
        const isValid =
          user && (await bcrypt.compare(credentials.password, user.password!));
        if (!isValid) {
          throw new Error("Username หรือ password ไม่ถูกต้อง กรุณากรอกใหม่");
        }

        loginAttempts.reset(user.id);

        const store = await prisma.store.findFirst({
          where: { userId: user.id },
        });
        return {
          id: user.id.toString(),
          name: user.name,
          email: user.email,
          roleId: user.roleId.toString(),
          storeId: store ? store.id.toString() : "",
        };
      },
    }),
  ],
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 5, // 5 hours
  },
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.id = user.id;
        token.roleId = user.roleId;
        token.storeId = user.storeId;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        session.user.id = token.id;
        session.user.roleId = token.roleId;
        session.user.storeId = token.storeId;
        delete (session.user as DefaultSession["user"])?.image;
      }
      return session;
    },
  },
};
