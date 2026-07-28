import { Router } from "express";

import { loadActivities ,loadEmployees,loadWorkforceDataset} from "../services/workforce.service.js";
import {
  filterActivities,
  getAutomationRanking,
  getHeadlineMetrics,
  getTimeSinks,
  getWeeklyTrend,
  getEmployeeAnalytics,
  getAnomalies
} from "../services/analytics.service.js";


const router = Router();

router.get("/data-quality", (_req, res) => {
  const result = loadActivities();

  res.json({
    quality: result.quality,

    sample: result.activities.slice(0, 10)
  });
});

router.get("/employees", (_req, res) => {
  const result = loadEmployees();

  res.json(result);
});

router.get(
  "/workforce",
  (_req, res) => {
    const result =
      loadWorkforceDataset();

    res.json({
      dataQuality:
        result.dataQuality,

      employees:
        result.employees,

      sample:
        result.activities.slice(
          0,
          20
        )
    });
  }
);

router.get(
  "/analytics",
  (req, res) => {
    const data =
      loadWorkforceDataset();

    const department =
      typeof req.query.department ===
      "string"
        ? req.query.department
        : undefined;

    const taskCategory =
      typeof req.query.taskCategory ===
      "string"
        ? req.query.taskCategory
        : undefined;

    const activities =
      filterActivities(
        data.activities,
        {
          department,
          taskCategory
        }
      );

    const headline =
      getHeadlineMetrics(
        activities
      );

    const automation =
      getAutomationRanking(
        activities
      );

    const timeByTask =
      getTimeSinks(
        activities,
        "task"
      );

    const timeByApp =
      getTimeSinks(
        activities,
        "app"
      );

    const timeByDepartment =
      getTimeSinks(
        activities,
        "department"
      );

    const weeklyTrend =
      getWeeklyTrend(
        activities
      );

      const employees =
  getEmployeeAnalytics(
    activities,
    data.employees
  );

const anomalies =
  getAnomalies(
    activities,
    data.employees
  );

    res.json({
  filters: {
    department:
      department ?? null,

    taskCategory:
      taskCategory ?? null
  },

  headline,

  automation,

  timeSinks: {
    task:
      timeByTask,

    app:
      timeByApp,

    department:
      timeByDepartment
  },

  weeklyTrend,

  employees,

  anomalies,

  dataQuality:
    data.dataQuality
});
  }
);


export default router;