import { useState } from "react";
import type { Question } from "../domain/Question";

export function useAnswers() {
  const [answers, setAnswers] = useState<Map<string, string[]>>(
    () => new Map(),
  );

  function selectAnswer(
    question: Question,
    optionId: string,
    checked: boolean,
  ) {
    setAnswers((current) => {
      const next = new Map(current);
      const previous = current.get(question.id) ?? [];

      let selectedValues: string[];
      if(question.interaction?.type === "single-choice") {
        selectedValues = [optionId];
      } else if(checked){
        selectedValues = [...previous, optionId];
      } else {
        selectedValues = previous.filter((id) => id !== optionId);
      }
      
      next.set(
        question.id,
        selectedValues
      );
      return next;
    });
  }

  return { answers, selectAnswer };
}
