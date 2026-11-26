import { describe, expect, it } from "vitest";
import { parseSubjects } from "./parseSubjects";

describe("parseSubjects", () => {
  it("reads topics and trims their fields", () => {
    expect(
      parseSubjects(`
        topics:
          - id: " vocabulary "
            title: " Words "
            description: " Learn words. "
        `),
    ).toEqual({
      subjects: [
        { id: "vocabulary", title: "Words", description: "Learn words." },
      ],
    });
  });

  it("accepts an empty topics list", () => {
    expect(parseSubjects("topics: []")).toEqual({ subjects: [] });
  });

  it.each([
    ["topics: [", "study.yml:"],
    ["topics: words", "Add a topics list"],
    ["topics: [words]", "Topic 1 must be an object"],
    ["topics:\n  - id: one\n    title: Words", "needs a non-empty"],
    [
      "topics:\n  - { id: ../unsafe, title: First, description: One }",
      "needs an id using letters",
    ],
    [
      "topics:\n  - { id: study, title: First, description: One }",
      '"study" is reserved',
    ],
    [
      "topics:\n  - { id: one, title: First, description: One }\n  - { id: one, title: Second, description: Two }",
      'Topic id "one" is duplicated',
    ],
    [
      "topics:\n  - { id: one, title: First, description: One }\n  - { id: ' one ', title: Second, description: Two }",
      'Topic id "one" is duplicated',
    ],
  ])("reports an actionable error for invalid content", (source, message) => {
    const result = parseSubjects(source);
    expect(result).toHaveProperty("error");
    if ("error" in result) expect(result.error).toContain(message);
  });
});
