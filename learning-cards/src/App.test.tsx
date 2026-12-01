// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App as AppRoutes } from "./App";
import { yamlSubjectRepository } from "./components/study/subject/infrastructure/YamlSubjectRepository";
import { waitForQuestions } from "./test/waitForQuestions";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe("app navigation", () => {
  let container: HTMLDivElement;
  let root: Root;
  let queryClient: QueryClient;

  function App() {
    return (
      <QueryClientProvider client={queryClient}>
        <AppRoutes />
      </QueryClientProvider>
    );
  }

  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        const id = decodeURIComponent(url.split("/").at(-1) ?? "");
        const prompts: Record<string, string> = {
          "english-3-unit-3": "Which of these animals are wild animals?",
          "football-player-teams": "Which team does Martín Zubimendi play for?",
          "la-liga-player-teams": "Which team does Arda Güler play for?",
          "la-liga-player-teams-2":
            "Which team does Eduardo Camavinga play for?",
          "european-capitals": "What is the capital of Albania?",
          "world-capitals": "What is the capital of Japan?",
        };
        if (!Object.hasOwn(prompts, id)) return { ok: false, status: 404 };
        return {
          ok: true,
          json: async () => ({
            questions: [
              {
                id: "question-1",
                prompt: prompts[id],
                type: "single-choice",
                options: ["a", "b", "c", "d"].map((option, index) => ({
                  id: option,
                  type: "text",
                  text: option,
                  correct: index === 0,
                })),
              },
            ],
          }),
        };
      }),
    );
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    queryClient = new QueryClient();
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    queryClient.clear();
    container.remove();
    vi.unstubAllGlobals();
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
    expect(result.subjects).toEqual([
      {
        id: "english-3-unit-3",
        title: "English - Unit 3",
        description: "Review from unit 3",
      },
      {
        id: "football-player-teams",
        title: "Football - Player Teams",
        description:
          "Match footballers to their 2026/27 Champions League teams.",
      },
      {
        id: "la-liga-player-teams",
        title: "La Liga - Player Teams",
        description: "Match footballers to their 2026/27 La Liga clubs.",
      },
      {
        id: "la-liga-player-teams-2",
        title: "La Liga - Player Teams 2",
        description: "Match more footballers to their 2026/27 La Liga clubs.",
      },
      {
        id: "european-capitals",
        title: "European Capitals",
        description: "Learn the capital cities of European countries.",
      },
      {
        id: "world-capitals",
        title: "World Capitals",
        description:
          "Practice the capital cities of countries around the world.",
      },
    ]);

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

  it("opens the topic and returns to study", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/study"]}>
          <App />
        </MemoryRouter>,
      );
    });

    const topic = container.querySelector<HTMLAnchorElement>(
      'a[href="/study/english-3-unit-3"]',
    );
    expect(topic).not.toBeNull();
    await act(async () => topic?.click());
    await waitForQuestions(queryClient, "english-3-unit-3");
    expect(fetch).toHaveBeenCalledWith("/api/quiz/english-3-unit-3");

    expect(container.querySelector(".sidebar")).toBeNull();
    expect(container.querySelector("main h1")?.textContent).toBe(
      "English - Unit 3",
    );
    expect(document.title).toBe("English - Unit 3 | Learning Cards");
    expect(container.querySelector(".questions-message")).toBeNull();
    expect(container.querySelector(".question-card h2")?.textContent).toBe(
      "Which of these animals are wild animals?",
    );
    expect(document.activeElement).toBe(container.querySelector("main h1"));

    const back = container.querySelector<HTMLAnchorElement>(".questions-back");
    expect(back?.getAttribute("href")).toBe("/study");
    await act(async () => back?.click());
    expect(container.querySelector("main h1")?.textContent).toBe("Study");
    expect(document.title).toBe("Study | Learning Cards");
    expect(document.activeElement).toBe(container.querySelector("main"));
  });

  it("opens the football topic from the study page", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/study"]}>
          <App />
        </MemoryRouter>,
      );
    });

    const topic = container.querySelector<HTMLAnchorElement>(
      'a[href="/study/football-player-teams"]',
    );
    expect(topic).not.toBeNull();
    await act(async () => topic?.click());
    await waitForQuestions(queryClient, "football-player-teams");

    expect(container.querySelector("main h1")?.textContent).toBe(
      "Football - Player Teams",
    );
    expect(container.querySelector(".questions-message")).toBeNull();
    expect(container.querySelector(".question-card h2")?.textContent).toContain(
      "Martín Zubimendi",
    );
    expect(container.querySelectorAll('input[type="radio"]')).toHaveLength(4);
  });

  it("opens the La Liga topic from the study page", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/study"]}>
          <App />
        </MemoryRouter>,
      );
    });

    const topic = container.querySelector<HTMLAnchorElement>(
      'a[href="/study/la-liga-player-teams"]',
    );
    expect(topic).not.toBeNull();
    await act(async () => topic?.click());
    await waitForQuestions(queryClient, "la-liga-player-teams");

    expect(container.querySelector("main h1")?.textContent).toBe(
      "La Liga - Player Teams",
    );
    expect(container.querySelector(".questions-message")).toBeNull();
    expect(container.querySelector(".question-card h2")?.textContent).toContain(
      "Arda Güler",
    );
    expect(container.querySelectorAll('input[type="radio"]')).toHaveLength(4);
  });

  it("opens the second La Liga topic from the study page", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/study"]}>
          <App />
        </MemoryRouter>,
      );
    });

    const topic = container.querySelector<HTMLAnchorElement>(
      'a[href="/study/la-liga-player-teams-2"]',
    );
    expect(topic).not.toBeNull();
    await act(async () => topic?.click());
    await waitForQuestions(queryClient, "la-liga-player-teams-2");

    expect(container.querySelector("main h1")?.textContent).toBe(
      "La Liga - Player Teams 2",
    );
    expect(container.querySelector(".questions-message")).toBeNull();
    expect(container.querySelector(".question-card h2")?.textContent).toContain(
      "Eduardo Camavinga",
    );
    expect(container.querySelectorAll('input[type="radio"]')).toHaveLength(4);
  });

  it.each([
    ["european-capitals", "European Capitals", "Albania"],
    ["world-capitals", "World Capitals", "Japan"],
  ])("opens the %s topic", async (id, title, firstCountry) => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/study"]}>
          <App />
        </MemoryRouter>,
      );
    });

    const topic = container.querySelector<HTMLAnchorElement>(
      `a[href="/study/${id}"]`,
    );
    expect(topic).not.toBeNull();
    await act(async () => topic?.click());
    await waitForQuestions(queryClient, id);

    expect(container.querySelector("main h1")?.textContent).toBe(title);
    expect(container.querySelector(".questions-message")).toBeNull();
    expect(container.querySelector(".question-card h2")?.textContent).toContain(
      firstCountry,
    );
    expect(container.querySelectorAll('input[type="radio"]')).toHaveLength(4);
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
    expect(document.title).toBe("Topic not found | Learning Cards");
    expect(document.activeElement).toBe(container.querySelector("main h1"));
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
