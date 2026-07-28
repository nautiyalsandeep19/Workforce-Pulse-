import axios from "axios";

import type {
  AssistantResponse,
  ChatMessage
} from "../types/assistant.types";

import type {
  DashboardFilters
} from "../types/dashboard.types";

const api =
  axios.create({
    baseURL:
      import.meta.env
        .VITE_API_URL ??
      "http://localhost:8000/api"
  });

export async function askAssistant(
  message: string,
  history: ChatMessage[],
  filters: DashboardFilters
): Promise<AssistantResponse> {
  const response =
    await api.post<AssistantResponse>(
      "/assistant/chat",
      {
        message,

        history:
          history.map(item => ({
            role:
              item.role,

            content:
              item.content
          })),

        filters
      }
    );

  return response.data;
}