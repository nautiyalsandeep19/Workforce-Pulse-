import axios from "axios";

import type {
  DashboardData,
  DashboardFilters
} from "../types/dashboard.types";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ??
    "http://localhost:8000/api"
});

export async function getDashboardData(
  filters: DashboardFilters = {}
): Promise<DashboardData> {
  const response =
    await api.get<DashboardData>(
      "/dashboard/analytics",
      {
        params: {
          department:
            filters.department ||
            undefined,

          taskCategory:
            filters.taskCategory ||
            undefined
        }
      }
    );

  return response.data;
}