import type { QuestionsRepository } from "../application/QuestionsRepository";
import { parseQuestions } from "./parseQuestions";

const topicFiles = import.meta.glob<string>(
  ["../../*.yml", "!../../study.yml"],
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
);

export function createYamlQuestionsRepository(
  files: Record<string, string>,
): QuestionsRepository {
  return {
    getQuestions(subjectId) {
      const fileName = `${subjectId}.yml`;
      const source = files[`../../${fileName}`];
      if (source === undefined) {
        return { error: `Couldn’t find ${fileName} in src/components/study.` };
      }
      return parseQuestions(source, fileName);
    },
  };
}

export const yamlQuestionsRepository =
  createYamlQuestionsRepository(topicFiles);
