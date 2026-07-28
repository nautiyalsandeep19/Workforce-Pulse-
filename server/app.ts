import express from "express";
import cors from "cors";

import dashboardRoutes from "./src/routes/dashboard.routes";
import assistantRoutes from "./src/routes/assistant.routes";

const app = express();

app.use(cors());

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Workforce Pulse API running"
  });
});

app.use(
  "/api/dashboard",
  dashboardRoutes
);

app.use(
  "/api/assistant",
  assistantRoutes
);

export default app;