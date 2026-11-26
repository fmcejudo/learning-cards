import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StudyPage } from "./StudyPage";

describe("StudyPage", () => {
  it("explains how to add topics when the list is empty", () => {
    const html = renderToStaticMarkup(
      <StudyPage subjects={{ getSubjects: () => ({ subjects: [] }) }} />,
    );
    expect(html).toContain("No topics yet");
    expect(html).toContain("src/components/study/study.yml");
  });

  it("shows a useful error when the topic file is invalid", () => {
    const html = renderToStaticMarkup(
      <StudyPage
        subjects={{
          getSubjects: () => ({ error: "study.yml: Add a topics list" }),
        }}
      />,
    );
    expect(html).toContain("Couldn’t load topics");
    expect(html).toContain("study.yml: Add a topics list");
  });
});
