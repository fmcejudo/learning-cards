import type { Subject } from "../domain/Subject";

export type SubjectResult = { subjects: Subject[] } | { error: string };

export interface SubjectRepository {
  getSubjects(): SubjectResult;
}
