export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AssistantRequest {
  message: string;
  history?: ChatMessage[];

  filters?: {
    department?: string;
    taskCategory?: string;
  };
}

export interface EvidenceItem {
  id: string;
  label: string;
  value: string | number;
  description: string;
}

export interface AssistantResponse {
  answer: string;

  evidence: EvidenceItem[];

  filters: {
    department: string | null;
    taskCategory: string | null;
  };
}