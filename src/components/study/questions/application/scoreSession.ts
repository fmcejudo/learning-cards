import type { Question } from "../domain/Question";

export type Selections = ReadonlyMap<string, readonly string[]>;

export function isCorrect(question: Question, selections: Selections): boolean {
  if (!question.interaction) return false;
  const selected = selections.get(question.id) ?? [];
  const correct = question.interaction.options.filter(
    (option) => option.correct,
  );
  return (
    selected.length === correct.length &&
    correct.every((option) => selected.includes(option.id))
  );
}

export function scoreSession(questions: Question[], selections: Selections) {
  const choices = questions.filter((question) => question.interaction);
  return {
    total: choices.length,
    correct: choices.filter((question) => isCorrect(question, selections))
      .length,
    unanswered: choices.filter(
      (question) => !selections.get(question.id)?.length,
    ),
  };
}
