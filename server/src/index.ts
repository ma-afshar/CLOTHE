import cors from "@elysia/cors";
import { Elysia } from "elysia";
import { adminRoutes } from "./routes/admin";
import { authRoutes } from "./routes/auth";
import { storeRoutes } from "./routes/store";

const app = new Elysia()
  .use(cors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
      : [/^https?:\/\/localhost(?::\d+)?$/, /^https?:\/\/127\.0\.0\.1(?::\d+)?$/],
  }))
  .get("/", () => ({ name: "Madar Style API", status: "ok" }))
  .get("/health", () => ({ status: "healthy", timestamp: new Date().toISOString() }))
  .onError(({ code, error, set }) => {
    console.error(error);
    if (code === "VALIDATION") {
      set.status = 422;
      const paths = ((error as { all?: Array<{ path?: string }> }).all ?? []).map((issue) => issue.path);
      if (paths.some((path) => path === "/password" || path === "/newPassword")) return { error: "Password must be between 8 and 200 characters." };
      return { error: "Invalid request data." };
    }
    if ((error as { code?: string }).code === "P2002") {
      set.status = 409;
      return { error: "This value already exists." };
    }
    if (code === "NOT_FOUND") {
      set.status = 404;
      return { error: "Route not found." };
    }
    set.status = set.status === 200 ? 500 : set.status;
    return { error: "The request could not be completed." };
  })
  .use(authRoutes)
  .use(storeRoutes)
  .use(adminRoutes)
  .listen(3000);

console.log(`Madar Style API is running at http://${app.server?.hostname}:${app.server?.port}`);
