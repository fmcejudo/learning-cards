package com.fmcejudo.learningcard.quiz.domain.model;

import java.util.Arrays;

public enum QuestionType {

    SINGLE_CHOICE("single-choice"), MULTIPLE_CHOICE("multiple-choice"), TEXT("text");

    private final String name;

    QuestionType(String name) {
        this.name = name;
    }

    public static QuestionType findType(String type) {
        return Arrays.stream(QuestionType.values())
                .filter(q -> q.name.equalsIgnoreCase(type))
                .findFirst()
                .orElseThrow();
    }

    public String value() {
        return name;
    }
}
