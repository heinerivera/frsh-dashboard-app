import { Router } from "express";
import { getAuth, clerkClient } from "@clerk/express";
import { clerkEnabled } from "../lib/env";

export const authRouter = Router();

// Returns the signed-in user's profile + role from Clerk publicMetadata.
// Returns 401 when Clerk is enabled and no valid token is attached.
// Returns a dev sentinel when Clerk is disabled so the UI can render.
authRouter.get("/me", async (req, res, next) => {
  try {
    if (!clerkEnabled) {
      res.json({
        auth: "disabled",
        user: {
          id: "dev-user",
          email: null,
          name: process.env.VITE_USER_NAME ?? "Dev User",
          role: "admin",
          imageUrl: null,
        },
      });
      return;
    }

    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "unauthenticated" });
      return;
    }

    const user = await clerkClient.users.getUser(userId);
    const email = user.primaryEmailAddress?.emailAddress ?? null;
    const role =
      (user.publicMetadata?.role as "admin" | "viewer" | undefined) ?? "viewer";

    res.json({
      auth: "clerk",
      user: {
        id: user.id,
        email,
        name:
          [user.firstName, user.lastName].filter(Boolean).join(" ") || email,
        role,
        imageUrl: user.imageUrl ?? null,
      },
    });
  } catch (err) {
    next(err);
  }
});
