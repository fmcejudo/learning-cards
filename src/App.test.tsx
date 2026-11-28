// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";
import { yamlQuestionsRepository } from "./components/study/questions/infrastructure/YamlQuestionsRepository";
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

  it("loads the matching questions file for the new topic", () => {
    const result = yamlQuestionsRepository.getQuestions("english-3-unit-3");
    if (!("questions" in result)) throw new Error(result.error);
    expect(result.questions).toHaveLength(7);
    expect(
      result.questions.slice(0, 2).map((question) => question.prompt),
    ).toEqual([
      "Which of these animals are wild animals?",
      "Which adjectives can describe wild animals?",
    ]);
    expect(
      result.questions.slice(0, 2).map((question) => ({
        type: question.interaction?.type,
        options: question.interaction?.options.map((option) => ({
          id: option.id,
          correct: option.correct,
        })),
      })),
    ).toEqual([
      {
        type: "multiple-choice",
        options: [
          { id: "lion", correct: true },
          { id: "dog", correct: false },
          { id: "shark", correct: true },
          { id: "cat", correct: false },
        ],
      },
      {
        type: "multiple-choice",
        options: [
          { id: "frightening", correct: true },
          { id: "wooden", correct: false },
          { id: "intelligent", correct: true },
          { id: "electronic", correct: false },
          { id: "ugly", correct: true },
          { id: "plastic", correct: false },
        ],
      },
    ]);
    expect(
      result.questions.slice(2).map((question) => ({
        type: question.interaction?.type,
        total: question.interaction?.options.length,
        correct: question.interaction?.options
          .filter((option) => option.correct)
          .map((option) => option.id),
      })),
    ).toEqual([
      {
        type: "multiple-choice",
        total: 5,
        correct: [
          "lion-bigger-mouse",
          "giraffe-taller-lion",
          "cheetah-faster-elephant",
        ],
      },
      {
        type: "multiple-choice",
        total: 5,
        correct: [
          "mouse-smaller-elephant",
          "elephant-heavier-mouse",
          "turtle-slower-cheetah",
        ],
      },
      {
        type: "multiple-choice",
        total: 5,
        correct: [
          "lion-more-dangerous-rabbit",
          "peacock-more-colourful-sparrow",
          "lion-more-frightening-mouse",
        ],
      },
      {
        type: "multiple-choice",
        total: 5,
        correct: [
          "peacock-prettier-vulture",
          "vulture-uglier-peacock",
          "dolphin-more-intelligent-insect",
        ],
      },
      {
        type: "multiple-choice",
        total: 5,
        correct: [
          "tiger-more-dangerous-rabbit",
          "parrot-more-colourful-crow",
          "butterfly-prettier-moth",
        ],
      },
    ]);
  });

  it("loads ten single-choice Champions League questions", () => {
    const result = yamlQuestionsRepository.getQuestions(
      "football-player-teams",
    );
    if (!("questions" in result)) throw new Error(result.error);

    expect(result.questions).toHaveLength(10);
    for (const question of result.questions) {
      expect(question.interaction?.type).toBe("single-choice");
      expect(question.interaction?.options).toHaveLength(4);
      expect(
        question.interaction?.options.filter((option) => option.correct),
      ).toHaveLength(1);
    }
    expect(
      result.questions.map((question) => [
        question.id,
        question.interaction?.options.find((option) => option.correct)?.id,
      ]),
    ).toEqual([
      ["martin-zubimendi", "arsenal"],
      ["serhou-guirassy", "borussia-dortmund"],
      ["nico-paz", "como"],
      ["joao-neves", "paris-saint-germain"],
      ["rayan-cherki", "manchester-city"],
      ["arda-guler", "real-madrid"],
      ["jeremie-frimpong", "liverpool"],
      ["scott-mctominay", "napoli"],
      ["nicolo-barella", "inter"],
      ["jules-kounde", "barcelona"],
    ]);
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

    expect(container.querySelector("main h1")?.textContent).toBe(
      "Football - Player Teams",
    );
    expect(container.querySelector(".questions-message")).toBeNull();
    expect(container.querySelector(".question-card h2")?.textContent).toContain(
      "Martín Zubimendi",
    );
    expect(container.querySelectorAll('input[type="radio"]')).toHaveLength(4);
  });

  it("loads 30 La Liga player questions with one correct club each", () => {
    const result = yamlQuestionsRepository.getQuestions("la-liga-player-teams");
    if (!("questions" in result)) throw new Error(result.error);

    const clubs = new Set([
      "madrid",
      "barcelona",
      "atletico",
      "athletic",
      "sociedad",
      "villarreal",
      "betis",
      "sevilla",
      "valencia",
      "celta",
    ]);
    expect(result.questions).toHaveLength(30);
    for (const question of result.questions) {
      expect(question.prompt).toContain("November 2026");
      expect(question.interaction?.type).toBe("single-choice");
      expect(question.interaction?.options).toHaveLength(4);
      expect(
        question.interaction?.options.filter((option) => option.correct),
      ).toHaveLength(1);
      expect(
        question.interaction?.options.every((option) => clubs.has(option.id)),
      ).toBe(true);
    }
    expect(
      Object.fromEntries(
        result.questions.map((question) => [
          question.id,
          question.interaction?.options.find((option) => option.correct)?.id,
        ]),
      ),
    ).toEqual({
      "arda-guler": "madrid",
      "alex-baena": "atletico",
      pedri: "barcelona",
      "oihan-sancet": "athletic",
      "takefusa-kubo": "sociedad",
      "pape-gueye": "villarreal",
      isco: "betis",
      "isaac-romero": "sevilla",
      "hugo-duro": "valencia",
      "iago-aspas": "celta",
      "federico-valverde": "madrid",
      "pau-cubarsi": "barcelona",
      "julian-alvarez": "atletico",
      "inaki-williams": "athletic",
      "mikel-oyarzabal": "sociedad",
      "gerard-moreno": "villarreal",
      antony: "betis",
      "lucien-agoume": "sevilla",
      pepelu: "valencia",
      "borja-iglesias": "celta",
      "dean-huijsen": "madrid",
      raphinha: "barcelona",
      "pablo-barrios": "atletico",
      "unai-simon": "athletic",
      "luka-sucic": "sociedad",
      "alberto-moleiro": "villarreal",
      "giovani-lo-celso": "betis",
      "kike-salas": "sevilla",
      "jose-gaya": "valencia",
      "ilaix-moriba": "celta",
    });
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
