import { describe, expect, it } from "vitest";
import { yamlQuestionsRepository } from "./YamlQuestionsRepository";

describe("additional La Liga questions", () => {
  it("loads 20 different players with four clubs and one correct answer", () => {
    const result = yamlQuestionsRepository.getQuestions(
      "la-liga-player-teams-2",
    );
    const previous = yamlQuestionsRepository.getQuestions(
      "la-liga-player-teams",
    );
    const champions = yamlQuestionsRepository.getQuestions(
      "football-player-teams",
    );
    if (!("questions" in result)) throw new Error(result.error);
    if (!("questions" in previous)) throw new Error(previous.error);
    if (!("questions" in champions)) throw new Error(champions.error);

    const earlierIds = new Set(
      [...previous.questions, ...champions.questions].map(
        (question) => question.id,
      ),
    );
    const clubs = new Map([
      ["madrid", "Real Madrid"],
      ["barcelona", "Barcelona"],
      ["atletico", "Atlético Madrid"],
      ["athletic", "Athletic Club"],
      ["sociedad", "Real Sociedad"],
      ["villarreal", "Villarreal"],
      ["betis", "Real Betis"],
      ["sevilla", "Sevilla"],
      ["valencia", "Valencia"],
      ["celta", "Celta Vigo"],
    ]);

    expect(result.questions).toHaveLength(20);
    for (const question of result.questions) {
      expect(earlierIds.has(question.id)).toBe(false);
      expect(question.prompt).toContain("November 2026");
      expect(question.interaction?.type).toBe("single-choice");
      const options = question.interaction?.options ?? [];
      expect(options).toHaveLength(4);
      expect(options.filter((option) => option.correct)).toHaveLength(1);
      for (const option of options) {
        expect(option.type).toBe("text");
        if (option.type === "text")
          expect(option.text).toBe(clubs.get(option.id));
      }
    }
    expect(
      Object.fromEntries(
        result.questions.map((question) => [
          question.id,
          question.interaction?.options.find((option) => option.correct)?.id,
        ]),
      ),
    ).toEqual({
      "eduardo-camavinga": "madrid",
      "frenkie-de-jong": "barcelona",
      "alejandro-grimaldo": "atletico",
      "nico-williams": "athletic",
      "alex-remiro": "sociedad",
      "nicolas-pepe": "villarreal",
      "hector-bellerin": "betis",
      "gabriel-suazo": "sevilla",
      "cesar-tarrega": "valencia",
      "hugo-alvarez": "celta",
      "thibaut-courtois": "madrid",
      gavi: "barcelona",
      "jan-oblak": "atletico",
      "dani-vivian": "athletic",
      "ander-barrenetxea": "sociedad",
      "juan-foyth": "villarreal",
      "abde-ezzalzouli": "betis",
      "chidera-ejuke": "sevilla",
      "stole-dimitrievski": "valencia",
      "williot-swedberg": "celta",
    });
  });
});
