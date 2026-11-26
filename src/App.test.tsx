// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";
import { yamlSubjectRepository } from "./components/study/subject/infrastructure/YamlSubjectRepository";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe("app navigation", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  it.each([
    ["/", "Home", "A galaxy of knowledge."],
    ["/study", "Study", "Study"],
    ["/topics", "Topics", "Topics"],
    ["/topics/", "Topics", "Topics"],
    ["/statistics", "Statistics", "Statistics"],
  ])(
    "renders %s with the correct active link",
    async (path, label, heading) => {
      await act(async () => {
        root.render(
          <MemoryRouter initialEntries={[path]}>
            <App />
          </MemoryRouter>,
        );
      });

      expect(container.querySelector("main h1")?.textContent).toBe(heading);
      expect(
        container.querySelector('[aria-current="page"]')?.textContent,
      ).toBe(label);
      expect(document.title).toBe(`${label} | Learning Cards`);
      if (path !== "/" && path !== "/study") {
        expect(container.querySelector("main")?.textContent).toContain(
          "coming soon",
        );
      }
    },
  );

  it("navigates between pages and moves focus to the new content", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <App />
        </MemoryRouter>,
      );
    });

    const topicsLink =
      container.querySelector<HTMLAnchorElement>('a[href="/topics"]');
    expect(topicsLink).not.toBeNull();
    await act(async () => {
      topicsLink?.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }),
      );
    });

    expect(container.querySelector("main h1")?.textContent).toBe("Topics");
    expect(container.querySelector('[aria-current="page"]')?.textContent).toBe(
      "Topics",
    );
    expect(document.title).toBe("Topics | Learning Cards");
    expect(document.activeElement).toBe(container.querySelector("main"));
  });

  it("opens study from the home page", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <App />
        </MemoryRouter>,
      );
    });

    const heroImage =
      container.querySelector<HTMLImageElement>(".home-hero-image");
    expect(heroImage?.getAttribute("alt")).toBe("");
    expect(heroImage?.getAttribute("fetchpriority")).toBe("high");
    const studyLink = container.querySelector<HTMLAnchorElement>(".home-link");
    expect(studyLink?.textContent).toContain("Explore topics");
    expect(studyLink?.getAttribute("href")).toBe("/study");
    await act(async () => studyLink?.click());
    expect(container.querySelector("main h1")?.textContent).toBe("Study");
  });

  it("renders the study topics from the YAML file", async () => {
    const result = yamlSubjectRepository.getSubjects();
    expect(result).toHaveProperty("subjects");
    if (!("subjects" in result)) throw new Error(result.error);

    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/study"]}>
          <App />
        </MemoryRouter>,
      );
    });

    const cards = container.querySelectorAll(".study-card");
    expect(cards).toHaveLength(result.subjects.length);
    result.subjects.forEach((topic, index) => {
      expect(cards[index].querySelector("h2")?.textContent).toBe(topic.title);
      expect(cards[index].querySelector("p")?.textContent).toBe(
        topic.description,
      );
      expect(cards[index].closest("a")?.getAttribute("href")).toBe(
        `/study/${encodeURIComponent(topic.id)}`,
      );
    });
  });

  it("opens a topic, browses its questions, and returns to study", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/study"]}>
          <App />
        </MemoryRouter>,
      );
    });

    const topic = container.querySelector<HTMLAnchorElement>(
      'a[href="/study/example-vocabulary"]',
    );
    expect(topic).not.toBeNull();
    await act(async () => topic?.click());

    expect(container.querySelector(".sidebar")).toBeNull();
    expect(container.querySelector("main h1")?.textContent).toBe(
      "Example: English vocabulary",
    );
    expect(document.title).toBe("Example: English vocabulary | Learning Cards");
    expect(container.querySelector(".question-card h2")?.textContent).toBe(
      "What does “serendipity” mean?",
    );
    expect(document.activeElement).toBe(container.querySelector("main h1"));

    const buttons = container.querySelectorAll<HTMLButtonElement>(
      ".question-controls button",
    );
    expect(buttons[0].getAttribute("aria-disabled")).toBe("true");
    await act(async () => buttons[0].click());
    expect(container.querySelector(".question-card h2")?.textContent).toBe(
      "What does “serendipity” mean?",
    );
    await act(async () => buttons[1].click());
    expect(container.querySelector(".question-card h2")?.textContent).toBe(
      "What does it mean to be curious?",
    );
    expect(buttons[1].getAttribute("aria-disabled")).toBe("true");
    await act(async () => buttons[1].click());
    expect(container.querySelector(".question-card h2")?.textContent).toBe(
      "What does it mean to be curious?",
    );
    await act(async () => buttons[0].click());
    expect(container.querySelector(".question-card h2")?.textContent).toBe(
      "What does “serendipity” mean?",
    );

    const back = container.querySelector<HTMLAnchorElement>(".questions-back");
    expect(back?.getAttribute("href")).toBe("/study");
    await act(async () => back?.click());
    expect(container.querySelector("main h1")?.textContent).toBe("Study");
    expect(document.title).toBe("Study | Learning Cards");
    expect(document.activeElement).toBe(container.querySelector("main"));
  });

  it.each([
    ["example-vocabulary", "What does “serendipity” mean?"],
    ["example-questions", "What are the main stages of the water cycle?"],
    ["example-listening", "What is the main idea of the passage?"],
  ])("loads the matching file for %s", async (id, prompt) => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={[`/study/${id}`]}>
          <App />
        </MemoryRouter>,
      );
    });
    expect(container.querySelector(".question-card h2")?.textContent).toBe(
      prompt,
    );
  });

  it("handles an unknown topic with a way back", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/study/not-a-topic"]}>
          <App />
        </MemoryRouter>,
      );
    });
    expect(container.querySelector("main h1")?.textContent).toBe(
      "Topic not found",
    );
    expect(container.querySelector("main")?.textContent).toContain(
      "isn’t in the study list",
    );
    expect(
      container.querySelector(".questions-back")?.getAttribute("href"),
    ).toBe("/study");
  });

  it("shows a not-found page for unknown paths", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/unknown"]}>
          <App />
        </MemoryRouter>,
      );
    });

    expect(container.querySelector("main h1")?.textContent).toBe(
      "Page not found",
    );
    expect(container.querySelector('[aria-current="page"]')).toBeNull();
    expect(document.title).toBe("Page not found | Learning Cards");
  });
});
