import { describe, expect, it } from "vitest";
import type { Question } from "../domain/Question";
import { scoreSession } from "./scoreSession";

const questions: Question[] = [
  { id: "recall", prompt: "Recall" },
  {
    id: "choice",
    prompt: "Choose",
    interaction: {
      type: "multiple-choice",
      options: [
        { id: "a", type: "text", text: "A", correct: true },
        { id: "b", type: "text", text: "B", correct: true },
        { id: "c", type: "text", text: "C", correct: false },
      ],
    },
  },
];

describe("scoreSession", () => {
  it("requires all and only the correct options, independent of order", () => {
    expect(
      scoreSession(questions, new Map([["choice", ["b", "a"]]])),
    ).toMatchObject({ correct: 1, total: 1, unanswered: [] });
    expect(scoreSession(questions, new Map([["choice", ["a"]]]))).toMatchObject(
      { correct: 0, total: 1, unanswered: [] },
    );
    expect(
      scoreSession(questions, new Map([["choice", ["a", "b", "c"]]])),
    ).toMatchObject({ correct: 0, total: 1, unanswered: [] });
  });

  it("excludes recall questions and identifies unanswered choices", () => {
    expect(
      scoreSession(questions, new Map()).unanswered.map(
        (question) => question.id,
      ),
    ).toEqual(["choice"]);
    expect(scoreSession(questions.slice(0, 1), new Map())).toEqual({
      correct: 0,
      total: 0,
      unanswered: [],
    });
  });
});
