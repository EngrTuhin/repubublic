import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { apiClient } from "@/lib/apiClient";

export const authOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days normal auth
  },

  pages: {
    signIn: "/",
  },

  providers: [
    CredentialsProvider({
      name: "Laravel Login",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        try {
          const res = await apiClient.post("/v1/login", {
            email: credentials.email,
            password: credentials.password,
          });
      

          const data = await res.json().catch(() => ({}));

          if (!res.ok) {
            if (res.status >= 500) {
              throw new Error("Server error. Please try again later.");
            }
            if (data?.message) {
              throw new Error(data.message);
            }
            return null;
          }

          return {
            id: data.user?.id,
            name: data.user?.name,
            email: data.user?.email,
            role: data.user?.role,
            roles: data.user?.roles || [],
            permissions: data.user?.permissions || [],
            accessToken: data.access_token,
            refreshToken: data.refresh_token,
            accessTokenExpires: Date.now() + (data.expires_in || 30 * 86400) * 1000,
          };
        } catch (error) {
          console.error("Laravel login error:", error);
          if (error.message && error.message !== "Server issue") {
            throw error;
          }
          throw new Error("Server error. Please try again later.");
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      // Initial sign in
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.roles = user.roles;
        token.permissions = user.permissions;
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.accessTokenExpires = user.accessTokenExpires;
        return token;
      }

      // Return previous token if the access token has not expired yet
      if (Date.now() < (token.accessTokenExpires || Infinity)) {
        return token;
      }

      // Access token has expired, refresh it
      if (token.refreshToken) {
        return refreshAccessToken(token);
      }

      return token;
    },

    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.roles = token.roles || [];
      session.user.permissions = token.permissions || [];
      session.accessToken = token.accessToken;
      session.refreshToken = token.refreshToken;
      session.error = token.error;

      return session;
    },
  },
};

async function refreshAccessToken(token) {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_LARAVEL_API_URL ||
      process.env.LARAVEL_API_URL ||
      "http://127.0.0.1:8001/api";
    const res = await fetch(`${baseUrl.replace(/\/$/, "")}/v1/refresh-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        refresh_token: token.refreshToken,
      }),
    });

    const refreshedTokens = await res.json();

    if (!res.ok) {
      throw refreshedTokens;
    }

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
      accessTokenExpires:
        Date.now() + (refreshedTokens.expires_in || 30 * 86400) * 1000,
      error: undefined,
    };
  } catch (error) {
    console.error("Error refreshing access token:", error);
    return {
      ...token,
      error: undefined,
    };
  }
}

export default NextAuth(authOptions);
