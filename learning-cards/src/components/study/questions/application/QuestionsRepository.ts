import type { Question } from "../domain/Question";

export type QuestionsResult = { questions: Question[] } | { error: string };

export interface QuestionsRepository {
  getQuestions(subjectId: string): Promise<QuestionsResult>;
}
