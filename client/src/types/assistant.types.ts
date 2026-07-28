export interface AssistantEvidence {
  id: string;
  label: string;
  value: string | number;
  description: string;
}

export interface ChatMessage {
  id: string;

  role:
    | "user"
    | "assistant";

  content: string;

  evidence?: AssistantEvidence[];
}

export interface AssistantResponse {
  answer: string;

  evidence:
    AssistantEvidence[];

  filters: {
    department:
      string | null;

    taskCategory:
      string | null;
  };
}