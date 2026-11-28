import {
  useEffect,
  useId,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";
import type { Selections } from "../application/scoreSession";
import type { AnswerOption, Question } from "../domain/Question";

function TextOption({ text }: { text: string }) {
  return <span>{text}</span>;
}

function ImageOption({ src, alt }: { src: string; alt: string }) {
  if (src.startsWith("/")) {
    const actualSrc = `${import.meta.env.BASE_URL}${src.slice(1)}`;
    return <img className="question-option-image" src={actualSrc} alt={alt} />;
  } else {
    return <img className="question-option-image" src={src} alt={alt} />;
  }
}

export function OptionContent({ option }: { option: AnswerOption }) {
  switch (option.type) {
    case "text":
      return <TextOption text={option.text} />;
    case "image":
      return <ImageOption src={option.src} alt={option.alt} />;
  }
}

export function QuestionCard({
  index,
  questions,
  setIndex,
  selections,
  onSelect,
}: {
  index: number;
  questions: Question[];
  setIndex: Dispatch<SetStateAction<number>>;
  selections: Selections;
  onSelect: (question: Question, optionId: string, checked: boolean) => void;
}) {
  const question = questions[index];
  const groupId = useId();
  const questionRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
    } else {
      questionRef.current?.focus();
    }
  }, [index]);

  if (!question) return null;

  return (
    <>
      <article className="question-card">
        <p className="question-count">
          Question {index + 1} of {questions.length}
        </p>
        <h2 ref={questionRef} tabIndex={-1}>
          {question.prompt}
        </h2>
        {question.interaction && (
          <fieldset className="question-options">
            <legend>
              {question.interaction.type === "single-choice"
                ? "Select one answer (required)"
                : "Select one or more answers (required)"}
            </legend>
            {question.interaction.options.map((option, optionIndex) => {
              const id = `${groupId}-${optionIndex}`;
              return (
                <div className="question-option" key={option.id}>
                  <input
                    id={id}
                    name={groupId}
                    type={
                      question.interaction?.type === "single-choice"
                        ? "radio"
                        : "checkbox"
                    }
                    checked={
                      selections.get(question.id)?.includes(option.id) ?? false
                    }
                    onChange={(event) =>
                      onSelect(question, option.id, event.target.checked)
                    }
                  />
                  <label htmlFor={id}>
                    <OptionContent option={option} />
                  </label>
                </div>
              );
            })}
          </fieldset>
        )}
      </article>
      {questions.length > 1 && (
        <div className="question-controls">
          <button
            type="button"
            aria-disabled={index === 0}
            onClick={() => setIndex((current) => Math.max(0, current - 1))}
          >
            Previous
          </button>
          <button
            type="button"
            aria-disabled={index === questions.length - 1}
            onClick={() =>
              setIndex((current) => Math.min(questions.length - 1, current + 1))
            }
          >
            Next one
          </button>
        </div>
      )}
    </>
  );
}
