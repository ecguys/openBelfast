import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const MOCK_USERS = [
  { id: "1", name: "Resident User", email: "resident@belfast.gov.uk" },
  { id: "2", name: "Business Owner", email: "business@example.com" },
  { id: "3", name: "Council Officer", email: "officer@belfastcc.gov.uk" },
];

const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Belfast Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "user@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;
        if (credentials.password !== "belfast123") return null;
        return MOCK_USERS.find((u) => u.email === credentials.email) ?? null;
      },
    }),
  ],
  pages: { signIn: "/" },
  secret: process.env.NEXTAUTH_SECRET || "open-belfast-dev-secret",
  session: { strategy: "jwt" },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
