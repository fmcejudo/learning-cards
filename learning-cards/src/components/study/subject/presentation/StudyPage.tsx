import { Link } from "react-router";
import type { SubjectRepository } from "../application/SubjectRepository";
import "./StudyPage.css";

export function StudyPage({ subjects }: { subjects: SubjectRepository }) {
  const studyContent = subjects.getSubjects();
  return (
    <div className="study-page">
      <header className="study-header">
        <p className="study-eyebrow">A little time for yourself</p>
        <h1>Study</h1>
        <p>Choose a topic to explore its questions.</p>
      </header>

      {"error" in studyContent ? (
        <div className="study-message">
          <h2>Couldn’t load topics</h2>
          <p>{studyContent.error}</p>
        </div>
      ) : studyContent.subjects.length === 0 ? (
        <div className="study-message">
          <h2>No topics yet</h2>
          <p>Add topics to src/components/study/study.yml to see them here.</p>
        </div>
      ) : (
        <ul className="study-topics" role="list" aria-label="Study topics">
          {studyContent.subjects.map((topic) => (
            <li key={topic.id}>
              <Link
                className="study-card-link"
                to={`/study/${encodeURIComponent(topic.id)}`}
              >
                <article className="study-card">
                  <h2>{topic.title}</h2>
                  <p>{topic.description}</p>
                </article>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
