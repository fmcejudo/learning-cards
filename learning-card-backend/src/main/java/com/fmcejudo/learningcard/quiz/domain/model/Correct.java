package com.fmcejudo.learningcard.quiz.domain.model;

public enum Correct {
    TRUE, FALSE;

    public static Correct select(boolean correct) {
        if (correct) {
            return Correct.TRUE;
        }
        return Correct.FALSE;
    }
}
