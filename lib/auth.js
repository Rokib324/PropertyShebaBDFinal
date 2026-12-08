import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import connectDB from "@/lib/config/db";
import AdminModel from "@/lib/models/AdminModel";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: (process.env.GOOGLE_CLIENT_ID || "").trim(),
      clientSecret: (process.env.GOOGLE_CLIENT_SECRET || "").trim(),
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const username = credentials?.username?.trim();
        const password = credentials?.password?.trim();

        if (!username || !password) {
          return null;
        }

        await connectDB();

        const admin = await AdminModel.findOne({
          $or: [
            { username: { $regex: new RegExp(`^${escapeRegex(username)}$`, "i") } },
            { email: username.toLowerCase() },
          ],
        });

        if (!admin || !admin.password) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(password, admin.password);
        if (!isPasswordValid) {
          return null;
        }

        if (!admin.isApproved) {
          throw new Error("PENDING_APPROVAL");
        }

        if (admin.isActive === false) {
          throw new Error("AccessRevoked");
        }

        return {
          id: admin._id.toString(),
          username: admin.username,
          name: admin.username,
          email: admin.email,
          role: admin.role,
          isActive: admin.isActive,
          isApproved: admin.isApproved,
        };
      },
    }),
  ],

  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") {
        return true;
      }

      const email = user?.email?.trim().toLowerCase();
      if (!email) {
        return "/admin/login?error=NotAuthorized";
      }

      try {
        await connectDB();

        let admin = await AdminModel.findOne({ email });
        const configuredSuperAdminEmail = (process.env.SUPER_ADMIN_EMAIL || "")
          .trim()
          .toLowerCase();

        if (!admin) {
          const existingSuperAdmin = await AdminModel.findOne({ role: "super_admin" });
          if (
            configuredSuperAdminEmail &&
            email === configuredSuperAdminEmail &&
            !existingSuperAdmin
          ) {
            admin = await AdminModel.create({
              username: user.name?.trim() || email.split("@")[0],
              email,
              role: "super_admin",
              isActive: true,
              isApproved: true,
              authProvider: "google",
              googleId: account.providerAccountId,
            });
          } else {
            return "/admin/login?error=NotSuperAdmin";
          }
        }

        if (admin.role !== "super_admin") {
          return "/admin/login?error=NotSuperAdmin";
        }

        if (admin.isActive === false || admin.isApproved === false) {
          return "/admin/login?error=AccessRevoked";
        }

        if (!admin.googleId && account.providerAccountId) {
          admin.googleId = account.providerAccountId;
          admin.authProvider = "google";
          await admin.save();
        }

        return true;
      } catch (error) {
        console.error("❌ Google signIn error:", error);
        return "/admin/login?error=ServerError";
      }
    },

    async jwt({ token, user }) {
      if (user) {
        token.id = user.id || token.sub;
        token.email = user.email?.toLowerCase() || token.email;
        token.username = user.username || user.name || token.username;
        token.role = user.role || token.role;
        token.isActive = user.isActive ?? token.isActive;
        token.isApproved = user.isApproved ?? token.isApproved;
      }

      if (token.email) {
        try {
          await connectDB();
          const dbAdmin = await AdminModel.findOne(
            { email: token.email.toLowerCase() },
            { password: 0 }
          );
          if (dbAdmin) {
            token.id = dbAdmin._id.toString();
            token.username = dbAdmin.username;
            token.role = dbAdmin.role;
            token.isActive = dbAdmin.isActive;
            token.isApproved = dbAdmin.isApproved;
          }
        } catch (error) {
          console.error("⚠️ JWT refresh failed:", error.message);
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id;
        session.user.username = token.username;
        session.user.role = token.role;
        session.user.isActive = token.isActive;
        session.user.isApproved = token.isApproved;
      }
      return session;
    },
  },

  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },

  session: {
    strategy: "jwt",
  },

  secret: (process.env.NEXTAUTH_SECRET || "").trim(),
};
