// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { waitForQuestions } from "../../../../test/waitForQuestions";
import type {
  QuestionsRepository,
  QuestionsResult,
} from "../application/QuestionsRepository";
import { Questions } from "./Questions";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe("Questions", () => {
  let container: HTMLDivElement;
  let root: Root;
  let queryClient: QueryClient;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    queryClient = new QueryClient();
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    queryClient.clear();
    container.remove();
  });

  async function render(questions: QuestionsRepository, path = "/study/words") {
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={[path]}>
            <Link to="/study/other">Other</Link>
            <Link to="/study/words">Words</Link>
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
                          {
                            id: "other",
                            title: "Other",
                            description: "Other topic",
                          },
                        ],
                      }),
                    }}
                    questions={questions}
                  />
                }
              />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>,
      );
    });
  }

  it("loads questions for the selected subject and shows loading first", async () => {
    let resolve!: (result: QuestionsResult) => void;
    const getQuestions = vi.fn(
      () =>
        new Promise<QuestionsResult>((done) => {
          resolve = done;
        }),
    );
    await render({ getQuestions });
    expect(container.querySelector('[role="status"]')?.textContent).toContain(
      "Loading",
    );
    expect(getQuestions).toHaveBeenCalledWith("words");
    await act(async () =>
      resolve({
        questions: [{ id: "one", prompt: "What does this word mean?" }],
      }),
    );
    await waitForQuestions(queryClient, "words");
    expect(container.textContent).toContain("Question 1 of 1");
    expect(container.textContent).toContain("What does this word mean?");
    expect(container.querySelector(".question-controls")).toBeNull();
  });

  it("shows an error and offers a way back", async () => {
    const getQuestions = vi.fn(async () => ({
      error: "Couldn’t load questions.",
    }));
    await render({
      getQuestions,
    });
    await waitForQuestions(queryClient, "words");
    expect(queryClient.getQueryState(["questions", "words"])?.status).toBe(
      "error",
    );
    expect(getQuestions).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      "Couldn’t load questions",
    );
    expect(
      container.querySelector(".questions-back")?.getAttribute("href"),
    ).toBe("/study");
  });

  it("does not load questions when the subject is unknown", async () => {
    const getQuestions = vi.fn(async () => ({ questions: [] }));
    await render({ getQuestions }, "/study/unknown");
    expect(container.textContent).toContain("Topic not found");
    expect(getQuestions).not.toHaveBeenCalled();
  });

  it("renders an empty quiz without a question card", async () => {
    await render({ getQuestions: async () => ({ questions: [] }) });
    await waitForQuestions(queryClient, "words");
    expect(container.querySelector("main h1")?.textContent).toBe("Words");
    expect(container.querySelector(".question-card")).toBeNull();
    expect(container.querySelector('[role="status"]')).toBeNull();
  });

  it("ignores a late response after navigating to another topic", async () => {
    let resolve!: (result: QuestionsResult) => void;
    const getQuestions = vi.fn<QuestionsRepository["getQuestions"]>((id) =>
      id === "words"
        ? new Promise<QuestionsResult>((done) => {
            resolve = done;
          })
        : Promise.resolve({
            questions: [{ id: "other", prompt: "Other question" }],
          }),
    );
    await render({ getQuestions });
    await act(async () =>
      container
        .querySelector<HTMLAnchorElement>('a[href="/study/other"]')
        ?.click(),
    );
    await waitForQuestions(queryClient, "other");
    await act(async () =>
      resolve({ questions: [{ id: "old", prompt: "Old question" }] }),
    );
    expect(container.textContent).toContain("Other question");
    expect(container.textContent).not.toContain("Old question");
  });

  it("reuses cached questions when returning to a topic", async () => {
    const getQuestions = vi.fn(async (id: string) => ({
      questions: [{ id, prompt: `${id} question` }],
    }));
    await render({ getQuestions });
    await waitForQuestions(queryClient, "words");
    await act(async () =>
      container
        .querySelector<HTMLAnchorElement>('a[href="/study/other"]')
        ?.click(),
    );
    await waitForQuestions(queryClient, "other");
    await act(async () =>
      container
        .querySelector<HTMLAnchorElement>('a[href="/study/words"]')
        ?.click(),
    );
    expect(container.textContent).toContain("words question");
    expect(getQuestions.mock.calls).toEqual([["words"], ["other"]]);
  });
});
