export type AnswerOption =
  | { id: string; type: "text"; text: string; correct: boolean }
  | { id: string; type: "image"; src: string; alt: string; correct: boolean };

export type ChoiceInteraction = {
  type: "single-choice" | "multiple-choice";
  options: AnswerOption[];
};

export type Question = {
  id: string;
  prompt: string;
  interaction?: ChoiceInteraction;
};
