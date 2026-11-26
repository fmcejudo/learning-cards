import studySource from "../../study.yml?raw";
import type { SubjectRepository } from "../application/SubjectRepository";
import { parseSubjects } from "./parseSubjects";

export function createYamlSubjectRepository(source: string): SubjectRepository {
  const result = parseSubjects(source);
  return { getSubjects: () => result };
}

export const yamlSubjectRepository = createYamlSubjectRepository(studySource);
