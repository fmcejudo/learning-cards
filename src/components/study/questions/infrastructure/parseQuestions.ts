import { parseDocument } from "yaml";
import type { QuestionsResult } from "../application/QuestionsRepository";
import type { Question } from "../domain/Question";

type QuestionDocument = {
  questions: Question[];
}

export function parseQuestions(
  source: string,
  fileName: string,
): QuestionsResult {

  try {
    const document: QuestionDocument = parseDocument(source).toJS({ maxAliasCount: 0 });
    const questions = document?.questions || [];
    if(!Array.isArray(questions)) {
      return { error: `${fileName}: questions should be an array.` };
    }
    return { questions: questions };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid YAML.";
    return { error: `${fileName}: ${message}` };
  }

}
