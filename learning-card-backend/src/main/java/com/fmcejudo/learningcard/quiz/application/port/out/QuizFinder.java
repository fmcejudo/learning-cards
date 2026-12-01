package com.fmcejudo.learningcard.quiz.application.port.out;

import com.fmcejudo.learningcard.quiz.domain.model.Quiz;

public interface QuizFinder {

    Quiz findQuiz(String quizId);
}
