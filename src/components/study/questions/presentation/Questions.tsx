import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { Link, useParams } from "react-router";
import type { SubjectRepository } from "../../subject/application/SubjectRepository";
import type {
  QuestionsRepository,
  QuestionsResult,
} from "../application/QuestionsRepository";
import "./Questions.css";

import type { Question } from "../domain/Question";

type QuestionsProps = {
  subjects: SubjectRepository;
  questions: QuestionsRepository;
};

function ErrorComponent({ error }: { error: string }) {
  return <p className="questions-message">{error}</p>;
}

function QuestionCard({
  index,
  questions,
  setIndex,
}: {
  index: number;
  questions: Question[];
  setIndex: Dispatch<SetStateAction<number>>;
}) {
  return (
    <>
      <article className="question-card" aria-live="polite" aria-atomic="true">
        <p className="question-count">
          Question {index + 1} of {questions.length}
        </p>
        <h2>{questions[index]?.prompt}</h2>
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

export function Questions({ subjects, questions }: QuestionsProps) {
  const { topicId = "" } = useParams();
  return (
    <QuestionsView
      key={topicId}
      topicId={topicId}
      subjects={subjects}
      questions={questions}
    />
  );
}

function findTopic(
  studyContent: ReturnType<SubjectRepository["getSubjects"]>,
  topicId: string,
) {
  if ("subjects" in studyContent) {
    return studyContent.subjects.find((item) => item.id === topicId);
  }
  return undefined;
}

function QuestionsView({
  topicId,
  subjects,
  questions,
}: QuestionsProps & { topicId: string }) {
  const [index, setIndex] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const studyContent = subjects.getSubjects();
  const topic = findTopic(studyContent, topicId);
  const title = topic?.title ?? "Topic not found";
  const result: QuestionsResult | undefined = topic
    ? questions.getQuestions(topicId)
    : undefined;

  useEffect(() => {
    document.title = `${title} | Learning Cards`;
    headingRef.current?.focus();
  }, [title]);

  return (
    <div className="questions-page">
      <header className="questions-header">
        <Link
          className="questions-back"
          to="/study"
          state={{ fromQuestions: true }}
        >
          <span aria-hidden="true">←</span> Back to study
        </Link>
      </header>
      <main className="questions-main">
        <h1 ref={headingRef} tabIndex={-1}>
          {title}
        </h1>
        {result && "error" in result && <ErrorComponent error={result.error} />}
        {result && "questions" in result && result.questions.length > 0 && (
          <QuestionCard
            index={index}
            questions={result.questions}
            setIndex={setIndex}
          />
        )}
      </main>
    </div>
  );
}
