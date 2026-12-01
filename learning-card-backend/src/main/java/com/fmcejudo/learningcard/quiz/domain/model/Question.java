package com.fmcejudo.learningcard.quiz.domain.model;

import tools.jackson.databind.annotation.JsonNaming;

public record Question(QuestionId questionId, Prompt prompt, Interaction interaction) {
}
