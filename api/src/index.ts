import "dotenv/config";
import * as Sentry from "@sentry/node";
import { OpenAPIHono } from "@hono/zod-openapi";
import { swaggerUI } from "@hono/swagger-ui";
import linksRoutes from "./links/routes.js";
import authRoutes from "./auth/routes.js";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV ?? "development",
});

const app = new OpenAPIHono();

app.doc("/openapi.json", {
  openapi: "3.0.0",
  info: {
    title: "Pokemon Party Portal API",
    version: "0.1.0",
  },
});

app.get("/docs", swaggerUI({ url: "/openapi.json" }));

app.get("/health", (c) => c.json({ status: "ok" }));

app.route("/links", linksRoutes);
app.route("/auth", authRoutes);

export default app;
