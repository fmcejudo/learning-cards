package com.fmcejudo.learningcard.quiz.domain.model;

import java.util.List;

public record Interaction(QuestionType questionType, List<OptionChoice> options) {
}
