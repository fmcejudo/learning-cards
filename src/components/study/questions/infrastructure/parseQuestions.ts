import { parseDocument } from "yaml";
import type { QuestionsResult } from "../application/QuestionsRepository";
import type {
  AnswerOption,
  ChoiceInteraction,
  Question,
} from "../domain/Question";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function parseInteraction(value: unknown): ChoiceInteraction | string {
  if (
    !isRecord(value) ||
    (value.type !== "single-choice" && value.type !== "multiple-choice") ||
    !Array.isArray(value.options) ||
    value.options.length < 2
  ) {
    return "needs a single-choice or multiple-choice interaction with at least two options";
  }

  const options: AnswerOption[] = [];
  const ids = new Set<string>();
  for (const [index, option] of value.options.entries()) {
    if (
      !isRecord(option) ||
      !nonEmpty(option.id) ||
      typeof option.correct !== "boolean"
    ) {
      return `option ${index + 1} needs a non-empty id and a boolean correct value`;
    }
    const id = option.id.trim();
    if (ids.has(id)) return `option id "${id}" is duplicated`;
    ids.add(id);

    if (option.type === "text" && nonEmpty(option.text)) {
      options.push({
        id,
        type: "text",
        text: option.text.trim(),
        correct: option.correct,
      });
    } else if (
      option.type === "image" &&
      nonEmpty(option.src) &&
      nonEmpty(option.alt)
    ) {
      const src = option.src.trim();
      if (!/^\/(?!\/)/.test(src) && !/^https:\/\//i.test(src)) {
        return `option ${index + 1} needs a public image path starting with / or an https URL`;
      }
      options.push({
        id,
        type: "image",
        src,
        alt: option.alt.trim(),
        correct: option.correct,
      });
    } else {
      return `option ${index + 1} needs type text with non-empty text or type image with non-empty src and alt`;
    }
  }

  const correctCount = options.filter((option) => option.correct).length;
  if (
    correctCount === 0 ||
    (value.type === "single-choice" && correctCount !== 1)
  ) {
    return value.type === "single-choice"
      ? "needs exactly one correct option"
      : "needs at least one correct option";
  }
  return { type: value.type, options };
}

export function parseQuestions(
  source: string,
  fileName: string,
): QuestionsResult {
  let content: unknown;
  try {
    const document = parseDocument(source);
    if (document.errors.length > 0) {
      return { error: `${fileName}: ${document.errors[0].message}` };
    }
    content = document.toJS({ maxAliasCount: 0 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid YAML.";
    return { error: `${fileName}: ${message}` };
  }

  if (!isRecord(content) || !Array.isArray(content.questions)) {
    return {
      error: `${fileName}: Add a questions list (use questions: [] if empty).`,
    };
  }

  const questions: Question[] = [];
  const ids = new Set<string>();
  for (const [index, item] of content.questions.entries()) {
    if (!isRecord(item) || !nonEmpty(item.id) || !nonEmpty(item.prompt)) {
      return {
        error: `${fileName}: Question ${index + 1} needs a non-empty id and prompt.`,
      };
    }
    const id = item.id.trim();
    if (ids.has(id))
      return { error: `${fileName}: Question id "${id}" is duplicated.` };
    ids.add(id);
    const question: Question = { id, prompt: item.prompt.trim() };
    if (item.interaction !== undefined) {
      const interaction = parseInteraction(item.interaction);
      if (typeof interaction === "string") {
        return { error: `${fileName}: Question ${index + 1} ${interaction}.` };
      }
      question.interaction = interaction;
    }
    questions.push(question);
  }
  return { questions };
}
