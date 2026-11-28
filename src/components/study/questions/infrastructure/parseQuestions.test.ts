import { describe, expect, it } from "vitest";
import { parseQuestions } from "./parseQuestions";

describe("parseQuestions", () => {
  it("reads questions and trims fields", () => {
    expect(
      parseQuestions(
        'questions:\n  - { id: " one ", prompt: " Why? " }',
        "topic.yml",
      ),
    ).toEqual({ questions: [{ id: "one", prompt: "Why?" }] });
  });

  it("accepts an empty list", () => {
    expect(parseQuestions("questions: []", "topic.yml")).toEqual({
      questions: [],
    });
  });

  it("parses text and image choices while trimming their fields", () => {
    expect(
      parseQuestions(
        `
questions:
  - id: planets
    prompt: Pick a planet
    interaction:
      type: single-choice
      options:
        - { id: ' mars ', type: image, src: ' /images/mars.jpg ', alt: ' Red planet ', correct: true }
        - { id: sun, type: text, text: ' The Sun ', correct: false }
`,
        "topic.yml",
      ),
    ).toEqual({
      questions: [
        {
          id: "planets",
          prompt: "Pick a planet",
          interaction: {
            type: "single-choice",
            options: [
              {
                id: "mars",
                type: "image",
                src: "/images/mars.jpg",
                alt: "Red planet",
                correct: true,
              },
              { id: "sun", type: "text", text: "The Sun", correct: false },
            ],
          },
        },
      ],
    });
  });

  it.each([
    ["type: unknown\n      options: []", "single-choice or multiple-choice"],
    ["type: single-choice\n      options: []", "at least two options"],
    [
      "type: single-choice\n      options:\n        - { id: a, type: text, text: A, correct: true }\n        - { id: ' a ', type: text, text: B, correct: false }",
      "duplicated",
    ],
    [
      "type: single-choice\n      options:\n        - { id: a, type: text, text: A, correct: true }\n        - { id: b, type: text, text: B, correct: true }",
      "exactly one correct",
    ],
    [
      "type: multiple-choice\n      options:\n        - { id: a, type: text, text: A, correct: false }\n        - { id: b, type: text, text: B, correct: false }",
      "at least one correct",
    ],
    [
      "type: single-choice\n      options:\n        - { id: a, type: image, src: /a.png, alt: ' ', correct: true }\n        - { id: b, type: text, text: B, correct: false }",
      "non-empty src and alt",
    ],
    [
      "type: single-choice\n      options:\n        - { id: a, type: image, src: 'javascript:alert(1)', alt: Image, correct: true }\n        - { id: b, type: text, text: B, correct: false }",
      "public image path",
    ],
    [
      "type: single-choice\n      options:\n        - { id: a, type: text, text: A, correct: yes }\n        - { id: b, type: text, text: B, correct: false }",
      "boolean correct",
    ],
  ])("rejects invalid interactions", (interaction, message) => {
    const result = parseQuestions(
      `questions:\n  - id: q\n    prompt: Question?\n    interaction:\n      ${interaction}`,
      "topic.yml",
    );
    expect(result).toHaveProperty("error");
    if ("error" in result) expect(result.error).toContain(message);
  });

  it.each([
    ["questions: [", "topic.yml:"],
    ["questions: nope", "Add a questions list"],
    ["questions: [hello]", "Question 1 needs a non-empty id and prompt"],
    [
      "questions:\n  - { id: one, prompt: ' ' }",
      "Question 1 needs a non-empty id and prompt",
    ],
    [
      "questions:\n  - { id: one, prompt: First }\n  - { id: ' one ', prompt: Second }",
      'Question id "one" is duplicated',
    ],
  ])("reports an error for invalid content", (source, message) => {
    const result = parseQuestions(source, "topic.yml");
    expect(result).toHaveProperty("error");
    if ("error" in result) expect(result.error).toContain(message);
  });
});
