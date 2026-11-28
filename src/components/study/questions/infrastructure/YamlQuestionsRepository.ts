import type { QuestionsRepository } from "../application/QuestionsRepository";
import { parseQuestions } from "./parseQuestions";

const topicFiles = import.meta.glob<string>(
  ["../../*.yml", "../../*.yaml", "!../../study.yml", "!../../study.yaml"],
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
      for (const extension of ["yml", "yaml"]) {
        const fileName = `${subjectId}.${extension}`;
        const source = files[`../../${fileName}`];
        if (source !== undefined) return parseQuestions(source, fileName);
      }
      return {
        error: `Couldn’t find ${subjectId}.yml or ${subjectId}.yaml in src/components/study.`,
      };
    },
  };
}

export const yamlQuestionsRepository =
  createYamlQuestionsRepository(topicFiles);
