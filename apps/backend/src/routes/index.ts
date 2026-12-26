import { Router } from "express";
import { auditLogsRouter } from "./audit-logs.routes";
import { authRouter } from "./auth.routes";
import { dashboardRouter } from "./dashboard.routes";
import { healthRouter } from "./health.routes";
import { itemsRouter } from "./items.routes";
import { permissionsRouter } from "./permissions.routes";
import { profileRouter } from "./profile.routes";
import { rolesRouter } from "./roles.routes";
import { settingsRouter } from "./settings.routes";
import { usersRouter } from "./users.routes";
import { bimbelRouter } from "./bimbel.routes";
import { attendanceRouter } from "./attendance.routes";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/profile", profileRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/roles", rolesRouter);
apiRouter.use("/permissions", permissionsRouter);
apiRouter.use("/items", itemsRouter);
apiRouter.use("/settings", settingsRouter);
apiRouter.use("/audit-logs", auditLogsRouter);
apiRouter.use("/bimbel", bimbelRouter);
apiRouter.use("/bimbel/attendance", attendanceRouter);
