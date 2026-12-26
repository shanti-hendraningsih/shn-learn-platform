export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  authSecret:
    process.env.AUTH_SECRET ?? "dev-fallback-secret-change-in-production-32chars",
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:3000",
};
