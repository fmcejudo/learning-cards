import { useEffect, useRef } from "react";
import { scoreSession, type Selections } from "../application/scoreSession";
import type { Question } from "../domain/Question";
import { OptionContent } from "./QuestionCard";

export function SessionResults({
  questions,
  selections,
}: {
  questions: Question[];
  selections: Selections;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const score = scoreSession(questions, selections);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="session-results">
      <h2 ref={headingRef} tabIndex={-1}>
        Session complete
      </h2>
      <p>
        Score: {score.correct} of {score.total} correct
      </p>
      <p>{Math.round((score.correct / score.total) * 10)} / 10</p>
      <h3>Review your answers</h3>
      {questions
        .filter((question) => question.interaction)
        .map((question) => (
          <article className="review-question" key={question.id}>
            <h4>{question.prompt}</h4>
            <p>Your selection:</p>
            <ul>
              {question.interaction?.options
                .filter((option) =>
                  selections.get(question.id)?.includes(option.id),
                )
                .map((option) => (
                  <li key={option.id}>
                    <OptionContent option={option} />
                  </li>
                ))}
            </ul>
            <details>
              <summary>Show correct answer</summary>
              <ul>
                {question.interaction?.options
                  .filter((option) => option.correct)
                  .map((option) => (
                    <li key={option.id}>
                      <OptionContent option={option} />
                    </li>
                  ))}
              </ul>
            </details>
          </article>
        ))}
    </section>
  );
}
