package com.fmcejudo.learningcard.quiz.domain.model;

import java.util.Arrays;

public enum OptionType {
    TEXT("text");

    private final String name;

    OptionType(String name) {
        this.name = name;
    }

    public static OptionType findByName(String name)  {
        return Arrays.stream(OptionType.values())
                .filter(o -> o.name.equalsIgnoreCase(name))
                .findFirst()
                .orElseThrow();
    }

    public String value() {
        return name;
    }
}
