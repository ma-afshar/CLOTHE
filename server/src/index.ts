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
  .use(authRoutes)
  .use(storeRoutes)
  .use(adminRoutes)
  .onError(({ code, error, set }) => {
    console.error(error);
    if (code === "VALIDATION") {
      set.status = 422;
      return { error: "Invalid request data." };
    }
    if (code === "NOT_FOUND") {
      set.status = 404;
      return { error: "Route not found." };
    }
    set.status = set.status === 200 ? 500 : set.status;
    return { error: "The request could not be completed." };
  })
  .listen(3000);

console.log(`Madar Style API is running at http://${app.server?.hostname}:${app.server?.port}`);
