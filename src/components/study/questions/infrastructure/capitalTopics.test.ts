import { describe, expect, it } from "vitest";
import { yamlQuestionsRepository } from "./YamlQuestionsRepository";

const europeanCapitals = {
  albania: "Tirana",
  andorra: "Andorra la Vella",
  armenia: "Yerevan",
  austria: "Vienna",
  azerbaijan: "Baku",
  belarus: "Minsk",
  belgium: "Brussels",
  "bosnia-and-herzegovina": "Sarajevo",
  bulgaria: "Sofia",
  croatia: "Zagreb",
  cyprus: "Nicosia",
  czechia: "Prague",
  denmark: "Copenhagen",
  estonia: "Tallinn",
  finland: "Helsinki",
  france: "Paris",
  georgia: "Tbilisi",
  germany: "Berlin",
  greece: "Athens",
  hungary: "Budapest",
  iceland: "Reykjavík",
  ireland: "Dublin",
  italy: "Rome",
  kazakhstan: "Astana",
  kosovo: "Pristina",
  latvia: "Riga",
  liechtenstein: "Vaduz",
  lithuania: "Vilnius",
  luxembourg: "Luxembourg City",
  malta: "Valletta",
  moldova: "Chișinău",
  monaco: "Monaco",
  montenegro: "Podgorica",
  netherlands: "Amsterdam",
  "north-macedonia": "Skopje",
  norway: "Oslo",
  poland: "Warsaw",
  portugal: "Lisbon",
  romania: "Bucharest",
  russia: "Moscow",
  "san-marino": "San Marino",
  serbia: "Belgrade",
  slovakia: "Bratislava",
  slovenia: "Ljubljana",
  spain: "Madrid",
  sweden: "Stockholm",
  switzerland: "Bern",
  turkey: "Ankara",
  ukraine: "Kyiv",
  "united-kingdom": "London",
  "vatican-city": "Vatican City",
};

const worldCapitals = {
  japan: "Tokyo",
  china: "Beijing",
  india: "New Delhi",
  pakistan: "Islamabad",
  philippines: "Manila",
  "south-korea": "Seoul",
  thailand: "Bangkok",
  vietnam: "Hanoi",
  australia: "Canberra",
  "new-zealand": "Wellington",
  brazil: "Brasília",
  argentina: "Buenos Aires",
  canada: "Ottawa",
  "united-states": "Washington D.C.",
  mexico: "Mexico City",
  egypt: "Cairo",
  kenya: "Nairobi",
  nigeria: "Abuja",
  morocco: "Rabat",
  "south-africa": "Pretoria",
};

describe("capital topics", () => {
  it.each([
    ["european-capitals", 51, europeanCapitals],
    ["world-capitals", 20, worldCapitals],
  ])("loads %s with %i verified answers", (topicId, count, capitals) => {
    const result = yamlQuestionsRepository.getQuestions(topicId);
    if (!("questions" in result)) throw new Error(result.error);

    expect(result.questions).toHaveLength(count);
    const answers: Record<string, string> = {};
    for (const question of result.questions) {
      expect(question.interaction?.type).toBe("single-choice");
      const options = question.interaction?.options ?? [];
      expect(options).toHaveLength(4);
      expect(options.every((option) => option.type === "text")).toBe(true);
      const texts = options.map((option) =>
        option.type === "text" ? option.text : "",
      );
      expect(new Set(texts).size).toBe(4);
      const correct = options.filter((option) => option.correct);
      expect(correct).toHaveLength(1);
      const answer = correct[0];
      if (answer.type !== "text") throw new Error("Expected a text option");
      answers[question.id] = answer.text;
    }
    expect(answers).toEqual(capitals);
  });
});
