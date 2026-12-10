import { withAuth } from "next-auth/middleware";

function normalizeRole(value: unknown) {
  return String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/[\s_-]/g, "");
}

export default withAuth({
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized: ({ token }) =>
      Boolean(token && normalizeRole(token.role) === "ADMIN" && token.isActive === true),
  },
});

export const config = {
  matcher: ["/dashboard/:path*"],
};
