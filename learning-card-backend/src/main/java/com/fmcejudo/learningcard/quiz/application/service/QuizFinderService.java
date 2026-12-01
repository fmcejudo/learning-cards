package com.fmcejudo.learningcard.quiz.application.service;


import com.fmcejudo.learningcard.quiz.application.port.out.QuizFinder;
import com.fmcejudo.learningcard.quiz.application.port.out.QuizRepository;
import com.fmcejudo.learningcard.quiz.domain.model.Quiz;
import org.springframework.stereotype.Component;

@Component
class QuizFinderService implements QuizFinder {

    private final QuizRepository quizRepository;

    QuizFinderService(QuizRepository quizRepository) {
        this.quizRepository = quizRepository;
    }

    @Override public
    Quiz findQuiz(String quizId) {
        return quizRepository.findById(quizId);
    }
}
