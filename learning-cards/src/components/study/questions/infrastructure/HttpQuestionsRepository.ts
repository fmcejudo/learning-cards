import type { QuestionsRepository } from "../application/QuestionsRepository";
import { validateQuestions } from "./validateQuestions";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mapQuestion(question: unknown): unknown {
  if (!isRecord(question)) return question;

  const { id, prompt, type, options } = question;
  if (type === "text" && Array.isArray(options) && options.length === 0) {
    return { id, prompt };
  }
  return { id, prompt, interaction: { type, options } };
}

export const httpQuestionsRepository: QuestionsRepository = {
  async getQuestions(subjectId) {
    let response: Response;
    try {
      response = await fetch(`/api/quiz/${encodeURIComponent(subjectId)}`);
    } catch {
      return {
        error: "Couldn’t load questions. Check your connection and try again.",
      };
    }

    if (!response.ok) {
      return { error: `Couldn’t load questions (HTTP ${response.status}).` };
    }

    let content: unknown;
    try {
      content = await response.json();
    } catch {
      return {
        error: "Couldn’t load questions: the server returned invalid JSON.",
      };
    }

    if (isRecord(content) && Array.isArray(content.questions)) {
      content = { questions: content.questions.map(mapQuestion) };
    }
    return validateQuestions(content, "Quiz response");
  },
};
