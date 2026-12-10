import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "./prisma";
import NextAuth, { type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

function normalizeRole(value: unknown) {
  return String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/[\s_-]/g, "");
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({
          where: { email },
          include: { role: true },
        });

        if (!user || !user.isActive || normalizeRole(user.role?.name) !== "ADMIN") {
          return null;
        }

        // Fail closed if a seed or manual DB edit stored a plaintext password.
        if (typeof user.password !== "string" || !/^\$2[aby]\$/.test(user.password)) {
          return null;
        }

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: "ADMIN",
          isActive: user.isActive,
        } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const authenticatedUser = user as typeof user & {
          role?: string;
          isActive?: boolean;
        };
        token.role = authenticatedUser.role;
        token.isActive = authenticatedUser.isActive === true;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const sessionUser = session.user as typeof session.user & {
          id?: string;
          role?: string;
          isActive?: boolean;
        };
        if (typeof token.sub !== "string" || token.sub.length === 0) {
  throw new Error("JWT token tidak memiliki ID pengguna.");
}

sessionUser.id = token.sub;
sessionUser.role = typeof token.role === "string" ? token.role : "";
sessionUser.isActive = token.isActive === true;
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
