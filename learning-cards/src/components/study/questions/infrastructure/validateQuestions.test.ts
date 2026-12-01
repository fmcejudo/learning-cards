import { describe, expect, it } from "vitest";
import { validateQuestions } from "./validateQuestions";

describe("validateQuestions", () => {
  it("trims questions and text and image choices", () => {
    expect(
      validateQuestions(
        {
          questions: [
            { id: " one ", prompt: " Why? " },
            {
              id: "planets",
              prompt: "Pick a planet",
              interaction: {
                type: "single-choice",
                options: [
                  {
                    id: " mars ",
                    type: "image",
                    src: " /mars.jpg ",
                    alt: " Mars ",
                    correct: true,
                  },
                  { id: "sun", type: "text", text: " Sun ", correct: false },
                ],
              },
            },
          ],
        },
        "Quiz response",
      ),
    ).toEqual({
      questions: [
        { id: "one", prompt: "Why?" },
        {
          id: "planets",
          prompt: "Pick a planet",
          interaction: {
            type: "single-choice",
            options: [
              {
                id: "mars",
                type: "image",
                src: "/mars.jpg",
                alt: "Mars",
                correct: true,
              },
              { id: "sun", type: "text", text: "Sun", correct: false },
            ],
          },
        },
      ],
    });
  });

  const textOption = { id: "a", type: "text", text: "A", correct: true };
  const otherOption = { id: "b", type: "text", text: "B", correct: false };

  it.each([
    [{ type: "unknown", options: [] }, "single-choice or multiple-choice"],
    [{ type: "single-choice", options: [] }, "at least two options"],
    [
      {
        type: "single-choice",
        options: [textOption, { ...otherOption, id: " a " }],
      },
      "duplicated",
    ],
    [
      {
        type: "single-choice",
        options: [textOption, { ...otherOption, correct: true }],
      },
      "exactly one correct",
    ],
    [
      {
        type: "multiple-choice",
        options: [{ ...textOption, correct: false }, otherOption],
      },
      "at least one correct",
    ],
    [
      {
        type: "single-choice",
        options: [
          { id: "a", type: "image", src: "/a.png", alt: " ", correct: true },
          otherOption,
        ],
      },
      "non-empty src and alt",
    ],
    [
      {
        type: "single-choice",
        options: [
          {
            id: "a",
            type: "image",
            src: "javascript:alert(1)",
            alt: "Image",
            correct: true,
          },
          otherOption,
        ],
      },
      "public image path",
    ],
    [
      {
        type: "single-choice",
        options: [{ ...textOption, correct: "yes" }, otherOption],
      },
      "boolean correct",
    ],
  ])("rejects invalid interactions", (interaction, message) => {
    expect(
      validateQuestions(
        { questions: [{ id: "q", prompt: "Question?", interaction }] },
        "Quiz response",
      ),
    ).toHaveProperty("error", expect.stringContaining(message));
  });

  it.each([
    [{ questions: "nope" }, "Add a questions list"],
    [{ questions: ["hello"] }, "Question 1 needs a non-empty id and prompt"],
    [
      { questions: [{ id: "one", prompt: " " }] },
      "Question 1 needs a non-empty id and prompt",
    ],
    [
      {
        questions: [
          { id: "one", prompt: "First" },
          { id: " one ", prompt: "Second" },
        ],
      },
      'Question id "one" is duplicated',
    ],
  ])("reports an error for invalid content", (content, message) => {
    expect(validateQuestions(content, "Quiz response")).toHaveProperty(
      "error",
      expect.stringContaining(message),
    );
  });
});
