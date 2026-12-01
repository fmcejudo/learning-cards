package com.fmcejudo.learningcard.quiz.domain.model;

public record OptionChoice(OptionId id, OptionType optionType, Text text, Correct correct) {
}
