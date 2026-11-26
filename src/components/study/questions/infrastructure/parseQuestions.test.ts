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
