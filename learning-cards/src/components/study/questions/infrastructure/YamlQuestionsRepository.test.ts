import { describe, expect, it } from "vitest";
import { createYamlQuestionsRepository } from "./YamlQuestionsRepository";

describe("YamlQuestionsRepository", () => {
  it("reads the file for the requested subject", () => {
    const repository = createYamlQuestionsRepository({
      "../../words.yml": "questions:\n  - { id: one, prompt: What is a word? }",
      "../../other.yml":
        "questions:\n  - { id: two, prompt: Another question? }",
      "../../football.yaml":
        "questions:\n  - { id: three, prompt: Which team? }",
    });

    expect(repository.getQuestions("words")).toEqual({
      questions: [{ id: "one", prompt: "What is a word?" }],
    });
    expect(repository.getQuestions("other")).toEqual({
      questions: [{ id: "two", prompt: "Another question?" }],
    });
    expect(repository.getQuestions("football")).toEqual({
      questions: [{ id: "three", prompt: "Which team?" }],
    });
  });

  it("prefers the yml file when both extensions exist", () => {
    const repository = createYamlQuestionsRepository({
      "../../words.yml": "questions: []",
      "../../words.yaml": "questions: invalid",
    });
    expect(repository.getQuestions("words")).toEqual({ questions: [] });
  });

  it("returns a useful error when a subject file is missing", () => {
    const result = createYamlQuestionsRepository({}).getQuestions("missing");
    expect(result).toEqual({
      error:
        "Couldn’t find missing.yml or missing.yaml in src/components/study.",
    });
  });

  it("returns file validation errors", () => {
    const repository = createYamlQuestionsRepository({
      "../../words.yml": "questions: invalid",
    });
    const result = repository.getQuestions("words");
    console.log(result);
    expect(result).toHaveProperty("error");
    if ("error" in result) expect(result.error).toContain("words.yml");
  });

  it("reports validation errors using the yaml filename", () => {
    const repository = createYamlQuestionsRepository({
      "../../words.yaml": "questions: invalid",
    });
    const result = repository.getQuestions("words");
    expect(result).toHaveProperty("error");
    if ("error" in result) expect(result.error).toContain("words.yaml");
  });
});
