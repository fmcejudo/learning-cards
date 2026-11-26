import { describe, expect, it } from "vitest";
import { createYamlSubjectRepository } from "./YamlSubjectRepository";

describe("YamlSubjectRepository", () => {
  it("returns parsed subjects through the repository", () => {
    const repository = createYamlSubjectRepository(
      "topics:\n  - { id: words, title: Words, description: Vocabulary }",
    );

    expect(repository.getSubjects()).toEqual({
      subjects: [{ id: "words", title: "Words", description: "Vocabulary" }],
    });
  });

  it("returns validation errors through the repository", () => {
    const result = createYamlSubjectRepository("topics: invalid").getSubjects();
    expect(result).toHaveProperty("error");
    if ("error" in result) expect(result.error).toContain("Add a topics list");
  });
});
