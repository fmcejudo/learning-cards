package com.fmcejudo.learningcard.quiz.application.port.out;

import com.fmcejudo.learningcard.quiz.domain.model.Quiz;

public interface QuizRepository {

    Quiz findById(String quizId);
}
