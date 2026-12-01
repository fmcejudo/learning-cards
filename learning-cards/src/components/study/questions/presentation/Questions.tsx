import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import type { SubjectRepository } from "../../subject/application/SubjectRepository";
import type { QuestionsRepository } from "../application/QuestionsRepository";
import { scoreSession } from "../application/scoreSession";
import type { Question } from "../domain/Question";
import { QuestionCard } from "./QuestionCard";
import { SessionResults } from "./SessionResults";
import { useAnswers } from "./useAnswers";
import "./Questions.css";

type QuestionsProps = {
  subjects: SubjectRepository;
  questions: QuestionsRepository;
};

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
  const { answers, selectAnswer } = useAnswers();
  const [finished, setFinished] = useState(false);
  const [message, setMessage] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const studyContent = subjects.getSubjects();
  const topic = findTopic(studyContent, topicId);
  const hasTopic = Boolean(topic);
  const title = topic?.title ?? "Topic not found";

  const {
    data: result,
    error,
    isPending,
  } = useQuery({
    queryKey: ["questions", topicId],
    queryFn: async () => {
      const loaded = await questions.getQuestions(topicId);
      if ("error" in loaded) throw new Error(loaded.error);
      return loaded;
    },
    enabled: hasTopic,
    staleTime: Infinity,
    retry: false,
  });

  function selectOption(
    question: Question,
    optionId: string,
    checked: boolean,
  ) {
    selectAnswer(question, optionId, checked);
    setMessage("");
  }

  function finishSession(items: Question[]) {
    const { unanswered } = scoreSession(items, answers);
    if (unanswered.length > 0) {
      setIndex(items.findIndex((question) => question.id === unanswered[0].id));
      setMessage(
        `Answer every selectable question before finishing. ${unanswered.length} remaining.`,
      );
      return;
    }
    setMessage("");
    setFinished(true);
  }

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
        {topic && isPending && (
          <p className="questions-message" role="status">
            Loading questions…
          </p>
        )}
        {topic && error && (
          <p className="questions-message" role="alert">
            {error.message}
          </p>
        )}
        {result &&
          result.questions.length > 0 &&
          (finished ? (
            <SessionResults questions={result.questions} selections={answers} />
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                finishSession(result.questions);
              }}
            >
              <QuestionCard
                index={index}
                questions={result.questions}
                setIndex={setIndex}
                selections={answers}
                onSelect={selectOption}
              />
              {message && (
                <p className="session-message" role="alert">
                  {message}
                </p>
              )}
              {index === result.questions.length - 1 &&
                result.questions.some((question) => question.interaction) && (
                  <button className="finish-session" type="submit">
                    Finish session
                  </button>
                )}
            </form>
          ))}
      </main>
    </div>
  );
}
