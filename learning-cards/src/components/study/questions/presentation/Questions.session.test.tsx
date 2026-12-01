// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { waitForQuestions } from "../../../../test/waitForQuestions";
import type { Question } from "../domain/Question";
import { Questions } from "./Questions";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const questions: Question[] = [
  {
    id: "planet",
    prompt: "Choose a planet",
    interaction: {
      type: "single-choice",
      options: [
        {
          id: "mars",
          type: "image",
          src: "/images/mars.png",
          alt: "Red planet",
          correct: true,
        },
        { id: "sun", type: "text", text: "Sun", correct: false },
      ],
    },
  },
  {
    id: "colors",
    prompt: "Choose colors",
    interaction: {
      type: "multiple-choice",
      options: [
        { id: "red", type: "text", text: "Red", correct: true },
        { id: "blue", type: "text", text: "Blue", correct: true },
        { id: "rock", type: "text", text: "Rock", correct: false },
      ],
    },
  },
  { id: "recall", prompt: "Recall something" },
];

describe("choice sessions", () => {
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

  async function renderSession() {
    await act(async () =>
      root.render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={["/study/one"]}>
            <Link to="/study/other">Other topic</Link>
            <Link to="/study/one">First topic</Link>
            <Routes>
              <Route
                path="study/:topicId"
                element={
                  <Questions
                    subjects={{
                      getSubjects: () => ({
                        subjects: [
                          { id: "one", title: "First", description: "" },
                          { id: "other", title: "Other", description: "" },
                        ],
                      }),
                    }}
                    questions={{ getQuestions: async () => ({ questions }) }}
                  />
                }
              />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>,
      ),
    );
    await waitForQuestions(queryClient, "one");
  }

  async function clickButton(text: string) {
    const button = [...container.querySelectorAll("button")].find(
      (item) => item.textContent === text,
    );
    if (!button) throw new Error(`Missing button: ${text}`);
    await act(async () => button.click());
  }

  async function clickInput(index: number) {
    const input = container.querySelectorAll<HTMLInputElement>(
      ".question-options input",
    )[index];
    if (!input) throw new Error(`Missing input: ${index}`);
    await act(async () => input.click());
  }

  it("requires all choices, retains selections, and reveals answers only after finishing", async () => {
    await renderSession();
    expect(container.querySelector("img")?.getAttribute("alt")).toBe(
      "Red planet",
    );
    expect(container.querySelectorAll('input[type="radio"]')).toHaveLength(2);
    expect(container.querySelector("details")).toBeNull();
    expect(container.textContent).not.toContain("Score:");

    await clickButton("Next one");
    expect(document.activeElement?.textContent).toBe("Choose colors");
    expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(
      3,
    );
    await clickInput(0);
    await clickInput(2);
    await clickButton("Next one");
    await clickButton("Finish session");
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      "1 remaining",
    );
    expect(container.querySelector("h2")?.textContent).toBe("Choose a planet");
    expect(container.querySelector("details")).toBeNull();
    expect(container.textContent).not.toContain("Score:");

    await clickInput(0);
    await clickButton("Next one");
    const checks = container.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"]',
    );
    expect([...checks].map((input) => input.checked)).toEqual([
      true,
      false,
      true,
    ]);
    await clickInput(2);
    await clickInput(1);
    await clickButton("Previous");
    expect(
      container.querySelector<HTMLInputElement>('input[type="radio"]')?.checked,
    ).toBe(true);
    await clickInput(1);
    await clickButton("Next one");
    await clickButton("Next one");
    await clickButton("Finish session");

    expect(document.activeElement?.textContent).toBe("Session complete");
    expect(container.textContent).toContain("Score: 1 of 2 correct");
    expect(container.textContent).toContain("Your selection:");
    expect(container.querySelectorAll("details")).toHaveLength(2);
    expect(container.querySelector("details")?.open).toBe(false);
    expect(container.textContent).not.toContain("Recall something");
    const reviews = container.querySelectorAll(".review-question");
    expect(reviews[0].querySelector("ul")?.textContent).toBe("Sun");
    expect(reviews[1].querySelector("ul")?.textContent).toBe("RedBlue");
  });

  it("treats a cleared multiple-choice answer as unanswered", async () => {
    await renderSession();
    await clickInput(0);
    await clickButton("Next one");
    await clickInput(0);
    await clickInput(0);
    await clickButton("Next one");
    await clickButton("Finish session");

    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      "1 remaining",
    );
    expect(container.querySelector("h2")?.textContent).toBe("Choose colors");
    expect(container.textContent).not.toContain("Score:");
  });

  it("starts a fresh session when navigating to another topic and back", async () => {
    await renderSession();
    await clickInput(0);
    const links =
      container.querySelectorAll<HTMLAnchorElement>('a[href^="/study/"]');
    await act(async () => links[0].click());
    await waitForQuestions(queryClient, "other");
    expect(container.querySelector("main h1")?.textContent).toBe("Other");
    expect(
      container.querySelector<HTMLInputElement>('input[type="radio"]')?.checked,
    ).toBe(false);
    await act(async () => links[1].click());
    expect(
      container.querySelector<HTMLInputElement>('input[type="radio"]')?.checked,
    ).toBe(false);
  });
});
