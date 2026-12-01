import { afterEach, describe, expect, it, vi } from "vitest";
import { httpQuestionsRepository } from "./HttpQuestionsRepository";

const options = [
  { id: "lion", type: "text", text: "lion", correct: true },
  { id: "dog", type: "text", text: "dog", correct: false },
  { id: "shark", type: "text", text: "shark", correct: true },
];

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HttpQuestionsRepository", () => {
  it("requests the quiz and maps choices and text questions to domain models", async () => {
    const fetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        questions: [
          {
            id: " wild ",
            prompt: " Which animals? ",
            type: "multiple-choice",
            options,
          },
          { id: "recall", prompt: "Recall", type: "text", options: [] },
        ],
      }),
    }));
    vi.stubGlobal("fetch", fetch);
    const result = await httpQuestionsRepository.getQuestions("quiz / 1");
    expect(fetch).toHaveBeenCalledWith("/api/quiz/quiz%20%2F%201");
    expect(result).toEqual({
      questions: [
        {
          id: "wild",
          prompt: "Which animals?",
          interaction: { type: "multiple-choice", options },
        },
        { id: "recall", prompt: "Recall" },
      ],
    });
  });

  it("supports single-choice image options", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          questions: [
            {
              id: "planet",
              prompt: "Pick a planet",
              type: "single-choice",
              options: [
                {
                  id: "mars",
                  type: "image",
                  src: "/mars.png",
                  alt: "Mars",
                  correct: true,
                },
                { id: "sun", type: "text", text: "Sun", correct: false },
              ],
            },
          ],
        }),
      })),
    );
    const result = await httpQuestionsRepository.getQuestions("planets");
    expect(result).toHaveProperty(
      "questions.0.interaction.type",
      "single-choice",
    );
    expect(result).toHaveProperty(
      "questions.0.interaction.options.0.alt",
      "Mars",
    );
  });

  it("reports network, HTTP and JSON errors", async () => {
    const fetch = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("network"))
      .mockResolvedValueOnce({ ok: false, status: 404 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => {
          throw new SyntaxError();
        },
      });
    vi.stubGlobal("fetch", fetch);
    expect(await httpQuestionsRepository.getQuestions("a")).toHaveProperty(
      "error",
      expect.stringContaining("connection"),
    );
    expect(await httpQuestionsRepository.getQuestions("a")).toHaveProperty(
      "error",
      expect.stringContaining("404"),
    );
    expect(await httpQuestionsRepository.getQuestions("a")).toHaveProperty(
      "error",
      expect.stringContaining("invalid JSON"),
    );
  });

  it.each([
    [null, "questions list"],
    [{ questions: "invalid" }, "questions list"],
    [{ questions: [null] }, "non-empty id and prompt"],
    [{ questions: [[]] }, "non-empty id and prompt"],
    [
      { questions: [{ id: "a", prompt: "A", type: "text" }] },
      "single-choice or multiple-choice",
    ],
    [
      { questions: [{ id: "a", prompt: "A", type: "unknown", options: [] }] },
      "single-choice or multiple-choice",
    ],
    [
      {
        questions: [
          {
            id: "a",
            prompt: "A",
            type: "multiple-choice",
            options: [options[0], options[0]],
          },
        ],
      },
      "duplicated",
    ],
    [
      { questions: [{ id: "a", prompt: "A", type: "single-choice", options }] },
      "exactly one correct",
    ],
    [
      {
        questions: [
          { id: "a", prompt: "A", type: "text", options: [options[0]] },
        ],
      },
      "single-choice or multiple-choice",
    ],
    [
      {
        questions: [
          { id: "a", prompt: "A", type: "text", options: [] },
          { id: "a", prompt: "B", type: "text", options: [] },
        ],
      },
      "duplicated",
    ],
  ])("rejects invalid responses", async (body, message) => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, json: async () => body })),
    );
    expect(await httpQuestionsRepository.getQuestions("a")).toHaveProperty(
      "error",
      expect.stringContaining(message),
    );
  });

  it("accepts an empty question list", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, json: async () => ({ questions: [] }) })),
    );
    expect(await httpQuestionsRepository.getQuestions("empty")).toEqual({
      questions: [],
    });
  });
});
