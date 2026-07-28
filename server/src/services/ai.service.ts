import OpenAI from "openai";

import type {
  ChatMessage,
  EvidenceItem
} from "../types/assistant.types.js";

const openai =
  new OpenAI({
    apiKey:
      process.env.OPENAI_API_KEY
  });

interface GenerateAnswerInput {
  question: string;

  history: ChatMessage[];

  context: unknown;
}

export async function generateGroundedAnswer({
  question,
  history,
  context
}: GenerateAnswerInput) {
  const model =
    process.env.OPENAI_MODEL ??
    "gpt-4.1-mini";

  const completion =
    await openai.chat.completions.create({
      model,

      temperature: 0.1,

      messages: [
        {
          role: "system",

          content: `
You are the Workforce Pulse analytics assistant.

You answer questions for company leadership using ONLY the supplied WORKFORCE_CONTEXT.

Critical rules:

1. Never invent numbers, employees, dates, departments, task categories, costs, percentages, trends, or rankings.

2. Every quantitative claim MUST cite an evidence ID using square brackets, for example:
"E005 spent 6.2 hours on Email Triage [E1]."

3. If the supplied context cannot support the answer, explicitly say that the available dataset does not support the claim.

4. Do not calculate compensation or labour cost from scratch. Use the supplied values.

5. INR represents labour-cost estimates from HRMS compensation, not guaranteed cash savings.

6. "Recoverable" values are scenario estimates, not observed savings.

7. Preserve conversational context from previous turns.

8. Be concise and useful to a COO. Lead with the conclusion.

9. If comparing employees, distinguish missing HR metadata or compensation from zero.

10. Never cite an evidence ID that was not supplied.

Return valid JSON only:

{
  "answer": "string",
  "usedEvidenceIds": ["E1", "E2"]
}
          `.trim()
        },

        ...history
          .slice(-6)
          .map(message => ({
            role:
              message.role,

            content:
              message.content
          })),

        {
          role: "user",

          content: `
QUESTION:
${question}

WORKFORCE_CONTEXT:
${JSON.stringify(
  context,
  null,
  2
)}
          `.trim()
        }
      ],

      response_format: {
        type: "json_object"
      }
    });

  const content =
    completion.choices[0]
      ?.message?.content;

  if (!content) {
    throw new Error(
      "AI returned an empty response."
    );
  }

  const parsed =
    JSON.parse(content);

  return {
    answer:
      String(
        parsed.answer ?? ""
      ),

    usedEvidenceIds:
      Array.isArray(
        parsed.usedEvidenceIds
      )
        ? parsed.usedEvidenceIds
        : []
  };
}