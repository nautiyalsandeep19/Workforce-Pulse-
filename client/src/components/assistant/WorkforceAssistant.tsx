import {
  useState
} from "react";

import {
  Bot,
  Send,
  Sparkles,
  User
} from "lucide-react";

import {
  askAssistant
} from "../../services/assistant.service";

import type {
  ChatMessage
} from "../../types/assistant.types";

import type {
  DashboardFilters
} from "../../types/dashboard.types";

interface Props {
  filters: DashboardFilters;
}

const suggestions = [
  "What's the highest-ROI automation?",
  "Who has the highest repetitive workload?",
  "Whose repetitive share increased week-over-week?"
];

export function WorkforceAssistant({
  filters
}: Props) {
  const [
    messages,
    setMessages
  ] =
    useState<ChatMessage[]>(
      []
    );

  const [input, setInput] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(
      null
    );

  async function submit(
    text: string
  ) {
    const question =
      text.trim();

    if (
      !question ||
      loading
    ) {
      return;
    }

    const userMessage:
      ChatMessage = {
        id:
          crypto.randomUUID(),

        role: "user",

        content:
          question
      };

    const history =
      [...messages];

    setMessages(
      current => [
        ...current,
        userMessage
      ]
    );

    setInput("");
    setError(null);
    setLoading(true);

    try {
      const result =
        await askAssistant(
          question,
          history,
          filters
        );

      const assistantMessage:
        ChatMessage = {
          id:
            crypto.randomUUID(),

          role:
            "assistant",

          content:
            result.answer,

          evidence:
            result.evidence
        };

      setMessages(
        current => [
          ...current,
          assistantMessage
        ]
      );
    } catch (error) {
      console.error(error);

      setError(
        "The assistant couldn't answer that question. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white">
            <Sparkles
              size={18}
            />
          </div>

          <div>
            <h2 className="font-semibold text-slate-950">
              Workforce Assistant
            </h2>

            <p className="text-sm text-slate-500">
              Ask questions about
              the normalized workforce
              dataset.
            </p>
          </div>
        </div>
      </div>

      <div className="max-h-[520px] min-h-[320px] space-y-5 overflow-y-auto p-5">
        {messages.length ===
          0 && (
          <div>
            <div className="mx-auto max-w-md py-8 text-center">
              <Bot
                size={28}
                className="mx-auto text-slate-400"
              />

              <h3 className="mt-4 font-medium text-slate-900">
                Ask Workforce Pulse
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Answers are grounded
                in the cleaned and
                joined dataset.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map(
                suggestion => (
                  <button
                    key={
                      suggestion
                    }
                    onClick={() =>
                      submit(
                        suggestion
                      )
                    }
                    className="rounded-full border border-slate-200 px-3 py-2 text-xs text-slate-600 transition hover:bg-slate-50"
                  >
                    {suggestion}
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {messages.map(
          message => (
            <Message
              key={message.id}
              message={message}
            />
          )
        )}

        {loading && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
              <Bot size={15} />
            </div>

            <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
              Analysing workforce
              data...
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
      </div>

      <form
        onSubmit={event => {
          event.preventDefault();

          submit(input);
        }}
        className="border-t border-slate-100 p-4"
      >
        <div className="flex items-end gap-2 rounded-xl border border-slate-200 bg-white p-2 focus-within:border-slate-400">
          <textarea
            value={input}
            onChange={event =>
              setInput(
                event.target.value
              )
            }
            onKeyDown={event => {
              if (
                event.key ===
                  "Enter" &&
                !event.shiftKey
              ) {
                event.preventDefault();

                submit(input);
              }
            }}
            placeholder="Ask about time, cost, employees or automation..."
            rows={2}
            className="max-h-32 flex-1 resize-none border-0 px-2 py-1 text-sm outline-none"
          />

          <button
            type="submit"
            disabled={
              loading ||
              !input.trim()
            }
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950 text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send
              size={15}
            />
          </button>
        </div>

        <p className="mt-2 text-center text-[11px] text-slate-400">
          Quantitative answers include
          evidence from the normalized
          dataset.
        </p>
      </form>
    </section>
  );
}

function Message({
  message
}: {
  message: ChatMessage;
}) {
  const assistant =
    message.role ===
    "assistant";

  return (
    <div
      className={`flex gap-3 ${
        assistant
          ? ""
          : "justify-end"
      }`}
    >
      {assistant && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
          <Bot size={15} />
        </div>
      )}

      <div
        className={`max-w-[85%] ${
          assistant
            ? ""
            : "order-first"
        }`}
      >
        <div
          className={`whitespace-pre-wrap rounded-xl px-4 py-3 text-sm leading-6 ${
            assistant
              ? "bg-slate-50 text-slate-700"
              : "bg-slate-950 text-white"
          }`}
        >
          {message.content}
        </div>

        {assistant &&
          message.evidence &&
          message.evidence.length >
            0 && (
            <div className="mt-2 space-y-1">
              {message.evidence.map(
                evidence => (
                  <details
                    key={
                      evidence.id
                    }
                    className="rounded-lg border border-slate-100 bg-white"
                  >
                    <summary className="cursor-pointer px-3 py-2 text-xs font-medium text-slate-600">
                      [{evidence.id}]{" "}
                      {
                        evidence.label
                      }
                    </summary>

                    <div className="border-t border-slate-100 px-3 py-2 text-xs leading-5 text-slate-500">
                      <strong>
                        {
                          evidence.value
                        }
                      </strong>

                      <p className="mt-1">
                        {
                          evidence.description
                        }
                      </p>
                    </div>
                  </details>
                )
              )}
            </div>
          )}
      </div>

      {!assistant && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white">
          <User size={14} />
        </div>
      )}
    </div>
  );
}