import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { Questions } from "./Questions";

describe("Questions", () => {
  it("explains when a topic file is missing and offers a way back", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/study/missing-file"]}>
        <Routes>
          <Route
            path="study/:topicId"
            element={
              <Questions
                subjects={{
                  getSubjects: () => ({
                    subjects: [
                      {
                        id: "missing-file",
                        title: "Missing file",
                        description: "Test",
                      },
                    ],
                  }),
                }}
                questions={{
                  getQuestions: () => ({
                    error:
                      "Couldn’t find missing-file.yml in src/components/study.",
                  }),
                }}
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    );
    expect(html).toContain("Couldn’t find missing-file.yml");
    expect(html).toContain('href="/study"');
  });

  it("does not load questions when the subject is unknown", () => {
    const getQuestions = vi.fn(() => ({ questions: [] }));
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/study/unknown"]}>
        <Routes>
          <Route
            path="study/:topicId"
            element={
              <Questions
                subjects={{ getSubjects: () => ({ subjects: [] }) }}
                questions={{ getQuestions }}
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    );
    expect(html).toContain("Topic not found");
    expect(getQuestions).not.toHaveBeenCalled();
  });

  it("requests questions using the selected subject id", () => {
    const getQuestions = vi.fn(() => ({
      questions: [{ id: "one", prompt: "What does this word mean?" }],
    }));
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/study/words"]}>
        <Routes>
          <Route
            path="study/:topicId"
            element={
              <Questions
                subjects={{
                  getSubjects: () => ({
                    subjects: [
                      {
                        id: "words",
                        title: "Words",
                        description: "Vocabulary",
                      },
                    ],
                  }),
                }}
                questions={{ getQuestions }}
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    );
    expect(getQuestions).toHaveBeenCalledWith("words");
    expect(html).toContain("Question 1 of 1");
    expect(html).toContain("What does this word mean?");
    expect(html).not.toContain('class="question-controls"');
  });

  it("renders the topic without a question card when there are no questions", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/study/words"]}>
        <Routes>
          <Route
            path="study/:topicId"
            element={
              <Questions
                subjects={{
                  getSubjects: () => ({
                    subjects: [
                      {
                        id: "words",
                        title: "Words",
                        description: "Vocabulary",
                      },
                    ],
                  }),
                }}
                questions={{ getQuestions: () => ({ questions: [] }) }}
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(html).toContain("Words</h1>");
    expect(html).not.toContain('class="question-card"');
    expect(html).not.toContain('class="question-controls"');
  });
});
