import { parseDocument } from "yaml";
import type { SubjectResult } from "../application/SubjectRepository";
import type { Subject } from "../domain/Subject";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseSubjects(source: string): SubjectResult {
  let content: unknown;

  try {
    const document = parseDocument(source);
    if (document.errors.length > 0) {
      return { error: `study.yml: ${document.errors[0].message}` };
    }
    content = document.toJS({ maxAliasCount: 0 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid YAML.";
    return { error: `study.yml: ${message}` };
  }

  if (!isRecord(content) || !Array.isArray(content.topics)) {
    return { error: "study.yml: Add a topics list (use topics: [] if empty)." };
  }

  const topics: Subject[] = [];
  const ids = new Set<string>();

  for (const [index, topic] of content.topics.entries()) {
    if (!isRecord(topic)) {
      return { error: `study.yml: Topic ${index + 1} must be an object.` };
    }

    const { id, title, description } = topic;
    if (
      typeof id !== "string" ||
      !id.trim() ||
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return {
        error: `study.yml: Topic ${index + 1} needs a non-empty id, title, and description.`,
      };
    }

    const topicId = id.trim();
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(topicId) || topicId === "study") {
      return {
        error: `study.yml: Topic ${index + 1} needs an id using letters, numbers, hyphens, or underscores; "study" is reserved.`,
      };
    }
    if (ids.has(topicId)) {
      return { error: `study.yml: Topic id "${topicId}" is duplicated.` };
    }
    ids.add(topicId);
    topics.push({
      id: topicId,
      title: title.trim(),
      description: description.trim(),
    });
  }

  return { subjects: topics };
}
